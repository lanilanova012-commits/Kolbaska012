import express from "express";
import { apiEvaluateAppearanceTextSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type } from "@google/genai";
import { getEvaluateAppearanceTextPrompt } from "../prompts/evaluate-appearance-text";

const router = express.Router();

router.post("/evaluate-appearance-text", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiEvaluateAppearanceTextSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const {
    face, chest, waist, hips, intimate, vagina, anus, legs, overall,
    faceScore, chestScore, waistScore, hipsScore, vaginaScore, anusScore, legsScore,
    attractiveness
  } = validationResult.data;

  // Make sure to resolve a clear, dynamic baseline attractiveness (default to 80 if missing/null)
  const baseAttractiveness = attractiveness ?? 80;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const promptText = getEvaluateAppearanceTextPrompt({
      face, chest, waist, hips, intimate, vagina, anus, legs, overall,
      faceScore, chestScore, waistScore, hipsScore, vaginaScore, anusScore, legsScore,
      attractiveness: baseAttractiveness
    });

    const contents = [
      {
        role: "user",
        parts: [{ text: promptText }]
      }
    ];

    let response;
    try {
      response = await generateContentWithRetryAndFallback(ai, {
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: "Ты — игровой калькулятор отношений. Твоя задача — рассчитать баллы вожделения персонажей на основе текстового описания внешности.",
          temperature: 0.7,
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
              lustScores: {
                type: Type.OBJECT,
                properties: {
                  max: { type: Type.INTEGER },
                  masha: { type: Type.INTEGER },
                  artem: { type: Type.INTEGER },
                  father: { type: Type.INTEGER },
                  mother: { type: Type.INTEGER },
                  brother: { type: Type.INTEGER },
                  grandfather: { type: Type.INTEGER },
                  colleague: { type: Type.INTEGER },
                  neighbor: { type: Type.INTEGER },
                  semenych: { type: Type.INTEGER },
                  mihalych: { type: Type.INTEGER }
                },
                required: ["max", "masha", "artem", "father", "mother", "brother", "grandfather", "colleague", "neighbor", "semenych", "mihalych"]
              }
            },
            required: ["lustScores"]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from appearance text evaluator.");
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
