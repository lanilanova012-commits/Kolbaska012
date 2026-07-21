import express from "express";
import { apiStorytellerSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type, ThinkingLevel } from "@google/genai";
import {
  STORYTELLER_SYSTEM_INSTRUCTION,
  STORY_SUMMARY_DESCRIPTION,
  KEY_CHAPTERS_DESCRIPTION,
  NEW_SHARED_FACTS_DESCRIPTION
} from "../prompts/storyteller";

const router = express.Router();

router.post("/storyteller", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiStorytellerSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { userProfile, sharedFacts, messagesSummary, customDirective, aiMode } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `ПРОФИЛЬ ИГРОКА:
Имя: ${userProfile?.name || "Неизвестно"}
Пол: ${userProfile?.gender || "Не указан"}
Возраст: ${userProfile?.age || "Не указан"}
Био: ${userProfile?.bio || "Отсутствует"}
Черты характера: ${userProfile?.traits || "Отсутствуют"}

РАДАР СЛУХОВ И СПЛЕТЕН:
${sharedFacts && sharedFacts.length > 0 ? sharedFacts.map((f: any) => `- [От ${f.sourceCharacterId || "Пользователь"}]: ${f.text}`).join("\n") : "- Пока нет подтвержденных слухов и событий."}

ТЕКУЩАЯ СВОДКА ПЕРЕПИСОК (ПОСЛЕДНИЕ РЕПЛИКИ):
${messagesSummary || "Переписок пока не происходило. Диалоги ещё чисты."}

${customDirective ? `ДИРЕКТИВА КОРРЕКТИРОВКИ СЮЖЕТА ОТ ПОЛЬЗОВАТЕЛЯ (Обязательно воплоти это):
"${customDirective}"` : ""}

Сформируй красивую историю развития событий и выдели новые факты/слухи, если они возникли.`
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
          systemInstruction: STORYTELLER_SYSTEM_INSTRUCTION,
          temperature: 0.85,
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
              storySummary: {
                type: Type.STRING,
                description: STORY_SUMMARY_DESCRIPTION
              },
              keyChapters: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: KEY_CHAPTERS_DESCRIPTION
              },
              newSharedFacts: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: NEW_SHARED_FACTS_DESCRIPTION
              }
            },
            required: ["storySummary", "keyChapters", "newSharedFacts"]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text from storyteller.");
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
