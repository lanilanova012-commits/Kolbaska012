import express from "express";
import { apiThoughtsSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type, ThinkingLevel } from "@google/genai";
import { getCompactOutfitSummary } from "../../utils/wardrobe";
import {
  THOUGHTS_SYSTEM_INSTRUCTION,
  THOUGHTS_DESCRIPTION,
  MOTIVES_DESCRIPTION,
  VISUAL_ATTITUDE_DESCRIPTION,
  NEXT_ACTION_PLAN_DESCRIPTION
} from "../prompts/thoughts";

const router = express.Router();

router.post("/thoughts", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiThoughtsSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { character, messages, sharedFacts, userProfile, aiMode, storyLog } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    // Build context (increased from 15 to 40 to evaluate deep thoughts and plans across long dialogs)
    const chatHistoryText = messages.slice(-40).map((m: any) => {
      const sender = m.role === "user" ? "Пользователь (ГГ)" : m.role === "narrator" ? "Рассказчик" : character.name;
      return `${sender}: ${m.content}`;
    }).join("\n");

    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `ПЕРСОНАЖ:
Имя: ${character.name}
Роль: ${character.role}
Характер: ${character.personality}
Отношение к ГГ: ${character.attitude}
Показатели отношений: ${character.scales ? `Доверие: ${character.scales.trust}%, Любовь: ${character.scales.love}%, Вожделение: ${character.scales.lust}%, Гнев: ${character.scales.anger}%, Близость: ${character.scales.intimacy ?? 20}%` : "Стандартные"}
${character.penisSize !== undefined ? `Размер члена: ${character.penisSize} см (${character.penisSizeDiscovered ? "Раскрыт героине" : "Скрыт в её досье"})` : ""}
${character.ejaculatedOnPhoto !== undefined ? `Всего спустил на фото: ${character.ejaculatedOnPhoto} мл` : ""}
${character.ejaculatedInside !== undefined ? `Всего залил внутрь ГГ: ${character.ejaculatedInside} мл` : ""}
Скрытые фетиши: ${character.fetishes && character.fetishes.length > 0 ? character.fetishes.join(", ") : "Отсутствуют"}
Склонности: ${character.inclinations && character.inclinations.length > 0 ? character.inclinations.join(", ") : "Отсутствуют"}

ПРОФИЛЬ ГЛАВНОГО ГЕРОЯ (ГГ):
Имя: ${userProfile?.name || "Неизвестно"}
Пол: ${userProfile?.gender || "Не указан"}
Возраст: ${userProfile?.age || "Не указан"}
Био: ${userProfile?.bio || "Отсутствует"}
Черты: ${userProfile?.traits || "Отсутствуют"}
${userProfile?.appearance ? `Внешний вид тела ГГ:
- Лицо: ${userProfile.appearance.face}
- Грудь: ${userProfile.appearance.chest}
- Талия: ${userProfile.appearance.waist}
- Бёдра: ${userProfile.appearance.hips}
- Интимные зоны: ${userProfile.appearance.intimate}
- Ноги: ${userProfile.appearance.legs}
- Общее тело: ${userProfile.appearance.overall}` : ""}
${userProfile?.wardrobe?.active ? `- Текущий наряд ГГ: ${getCompactOutfitSummary(userProfile.wardrobe.active as any)}` : ""}

ИЗВЕСТНЫЕ В МИРЕ ФАКТЫ / СЛУХИ:
${sharedFacts && sharedFacts.length > 0 ? sharedFacts.join("\n") : "Нет слухов."}

${storyLog && storyLog.storySummary ? `ТЕКУЩИЙ ОБЩИЙ СЮЖЕТ И ХРОНОЛОГИЯ ИГРЫ (ОТ РАССКАЗЧИКА):
- Описание сюжета на текущий момент: "${storyLog.storySummary}"
- Разблокированные вехи/события сюжета: ${storyLog.keyChapters && storyLog.keyChapters.length > 0 ? storyLog.keyChapters.join(", ") : "начало истории"}\n` : ""}

ПОСЛЕДНИЕ РЕПЛИКИ В ДИАЛОГЕ:
${chatHistoryText}

${userProfile?.photo ? "ВНИМАНИЕ: У ГГ есть загруженная фотография внешности. Пожалуйста, учти её вид!" : ""}`
          }
        ]
      }
    ];

    // Determine the model and thinking config based on aiMode
    let selectedModel = "gemini-3.5-flash";
    let thinkingConfig: any = undefined;

    if (aiMode === "high_thinking") {
      selectedModel = "gemini-3.1-pro-preview";
      thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    } else if (aiMode === "low_latency") {
      selectedModel = "gemini-3.1-flash-lite";
    }

    let response;
    try {
      response = await generateContentWithRetryAndFallback(ai, {
        model: selectedModel,
        contents: contents,
        config: {
          systemInstruction: THOUGHTS_SYSTEM_INSTRUCTION,
          temperature: 0.9,
          responseMimeType: "application/json",
          thinkingConfig: thinkingConfig,
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_CIVIC_INTEGRITY", threshold: "BLOCK_NONE" }
          ] as any,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              thoughts: {
                type: Type.STRING,
                description: THOUGHTS_DESCRIPTION
              },
              motives: {
                type: Type.STRING,
                description: MOTIVES_DESCRIPTION
              },
              visualAttitude: {
                type: Type.STRING,
                description: VISUAL_ATTITUDE_DESCRIPTION
              },
              nextActionPlan: {
                type: Type.STRING,
                description: NEXT_ACTION_PLAN_DESCRIPTION
              }
            },
            required: ["thoughts", "motives", "visualAttitude", "nextActionPlan"]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text from thoughts model.");
    }

    res.json(safeParseJSON(textResult));

  } catch (error: any) {
    console.error("[Gemini API Error]", error?.message || error);
    res.status(502).json({
      code: "AI_REQUEST_FAILED",
      message: "Не удалось получить ответ от Gemini API.",
      details: error?.message || String(error)
    });
  }
});

export default router;
