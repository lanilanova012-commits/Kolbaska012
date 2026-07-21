import express from "express";
import { apiEvaluateOutfitReactionSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type } from "@google/genai";
import { getCompactOutfitSummary, evaluateOutfitChange } from "../../utils/wardrobe";
import { LOCATIONS } from "../../utils/locations";

const router = express.Router();

router.post("/evaluate-outfit-reaction", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiEvaluateOutfitReactionSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { character, userProfile, oldOutfit, newOutfit, locationId } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const loc = LOCATIONS.find(l => l.id === locationId);
    const locationName = loc ? loc.name : "Неизвестная локация";
    const locationPrivacy = loc ? loc.privacy_level : "semi_private";

    const oldOutfitText = oldOutfit ? getCompactOutfitSummary(oldOutfit as any) : "неизвестно";
    const newOutfitText = getCompactOutfitSummary(newOutfit as any);

    // Re-run evaluation on the backend for absolute robustness and change reason discovery
    const evalResult = evaluateOutfitChange(oldOutfit as any, newOutfit as any, [character]);
    const changeReason = evalResult.reason;

    const systemInstruction = `Ты — генератор мгновенных текстовых реакций персонажа на смену наряда Главной Героини. Твоя задача — написать сочную, живую, внутриигровую реакцию в теле диалога, полностью соответствующую характеру персонажа.`;

    const promptText = `Ты — персонаж по имени ${character.name} (${character.role}) в текстовой ролевой игре для взрослых (21+).
Твой характер: ${character.personality}
Твое отношение к Главной Героине (ГГ): ${character.attitude}
Показатели отношений: Доверие: ${character.scales?.trust || 50}%, Любовь: ${character.scales?.love || 50}%, Вожделение: ${character.scales?.lust || 50}%, Гнев: ${character.scales?.anger || 0}%
Твои фетиши: ${character.fetishes?.join(", ") || "не указаны"}

Контекст события:
- Локация, в которой вы оба находитесь: "${locationName}" (приватность: ${locationPrivacy})
- Предыдущий вид ГГ: "${oldOutfitText}"
- Новый вид ГГ: "${newOutfitText}"
- Что именно изменилось/послужило триггером: "${changeReason}"

Твоя задача — написать короткую, сочную, живую и эмоциональную реакцию (1-3 предложения) от первого лица на русском языке, комментирующую это изменение наряда или состояния одежды.
Учитывай свои фетиши, степень ревности и характер:
- Если ты муж Макс (max), строго ревнуй, если на ней нет золотого обручального кольца (wedding_ring_gold), начинай злиться и упрекать её. Также бурно реагируй на высокую открытость тела или отсутствие белья.
- Если изменение наряда затрагивает твои фетиши (например, кружевное белье, чулки или кожаный чокер), реагируй с явным вожделением и возбуждением.
- Говори живо, естественно, в твоем стиле. Можешь добавлять действия в звездочках (например, *оценивающе разглядывает твою фигуру*, *хмурится и складывает руки на груди*).

Верни ответ строго в формате JSON:
{
  "reaction": "Текст твоей реакции..."
}`;

    const contents = [
      {
        role: "user",
        parts: [{ text: promptText }]
      }
    ];

    const response = await generateContentWithRetryAndFallback(ai, {
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.9,
        responseMimeType: "application/json",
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
            reaction: {
              type: Type.STRING,
              description: "Короткая текстовая реакция персонажа на изменение внешнего вида ГГ."
            }
          },
          required: ["reaction"]
        }
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from outfit reaction generator.");
    }

    res.json(safeParseJSON(textResult));

  } catch (error: any) {
    console.error("[Outfit Reaction Gemini API Error]", error?.message || error);
    res.status(502).json({
      code: "AI_REQUEST_FAILED",
      message: "Не удалось получить ответ от Gemini API.",
      details: error?.message || String(error)
    });
  }
});

export default router;
