import express from "express";
import { apiInteractiveSeductionSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type, ThinkingLevel } from "@google/genai";
import {
  getInteractiveSeductionSystemInstruction,
  NARRATIVE_FIELD_DESCRIPTION,
  SUGGESTED_CHOICES_FIELD_DESCRIPTION,
  SEDUCTION_REACTION_PROMPT
} from "../prompts/interactive-seduction";

const router = express.Router();

router.post("/interactive-seduction", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiInteractiveSeductionSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { character, choice, history, userProfile, aiMode } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const historyText = history.map((h: any) => {
      const sender = h.role === "user" ? "Главная Героиня (Ты)" : h.role === "narrator" ? "Рассказчик" : character.name;
      return `${sender}: ${h.content}`;
    }).join("\n");

    const systemInstruction = getInteractiveSeductionSystemInstruction({
      character,
      userProfile,
      choice
    });

    const contents = [
      {
        role: "user",
        parts: [{ text: SEDUCTION_REACTION_PROMPT(character.name, choice, historyText) }]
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
    } else {
      selectedModel = "gemini-3.1-pro-preview"; // Default to pro for sex scenes to ensure high quality descriptions
    }

    let response;
    try {
      response = await generateContentWithRetryAndFallback(ai, {
        model: selectedModel,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.95,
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
              narrative: {
                type: Type.STRING,
                description: NARRATIVE_FIELD_DESCRIPTION
              },
              scaleAdjustments: {
                type: Type.OBJECT,
                properties: {
                  trust: { type: Type.INTEGER },
                  love: { type: Type.INTEGER },
                  lust: { type: Type.INTEGER },
                  anger: { type: Type.INTEGER },
                  intimacy: { type: Type.INTEGER }
                },
                required: ["trust", "love", "lust", "anger", "intimacy"]
              },
              ballFullness: { type: Type.INTEGER },
              ejaculatedOnPhoto: { type: Type.INTEGER, description: "мл кончил наружу / на тело" },
              ejaculatedInside: { type: Type.INTEGER, description: "мл кончил внутрь ГГ" },
              ejaculatedVagina: { type: Type.INTEGER, description: "мл в вагину" },
              ejaculatedAnus: { type: Type.INTEGER, description: "мл в анус" },
              ejaculatedMouth: { type: Type.INTEGER, description: "мл в рот" },
              sexCountIncrement: { type: Type.INTEGER, description: "1 если был секс, иначе 0" },
              penisSizeDiscovered: { type: Type.BOOLEAN },
              suggestedChoices: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: SUGGESTED_CHOICES_FIELD_DESCRIPTION
              },
              isFinished: { type: Type.BOOLEAN, description: "true если сцена завершилась" }
            },
            required: [
              "narrative", "scaleAdjustments", "ballFullness",
              "ejaculatedOnPhoto", "ejaculatedInside",
              "ejaculatedVagina", "ejaculatedAnus", "ejaculatedMouth",
              "sexCountIncrement", "penisSizeDiscovered", "suggestedChoices", "isFinished"
            ]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from interactive seduction generator.");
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
