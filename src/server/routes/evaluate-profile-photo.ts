import express from "express";
import { apiEvaluateProfilePhotoSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type } from "@google/genai";
import {
  PHOTO_EVAL_SYSTEM_INSTRUCTION_PROMPT,
  PHOTO_EVAL_TEXT_ONLY_FALLBACK_PROMPT,
  FACE_DESCRIPTION,
  CHEST_DESCRIPTION,
  WAIST_DESCRIPTION,
  HIPS_DESCRIPTION,
  INTIMATE_DESCRIPTION,
  VAGINA_DESCRIPTION,
  ANUS_DESCRIPTION,
  LEGS_DESCRIPTION,
  OVERALL_DESCRIPTION,
  FACE_SCORE_DESCRIPTION,
  CHEST_SCORE_DESCRIPTION,
  WAIST_SCORE_DESCRIPTION,
  HIPS_SCORE_DESCRIPTION,
  VAGINA_SCORE_DESCRIPTION,
  ANUS_SCORE_DESCRIPTION,
  LEGS_SCORE_DESCRIPTION,
  DETAILED_ANALYSIS_DESCRIPTION,
  IMAGE_SCENE_DESCRIPTION,
  PLOT_CONTEXT_DESCRIPTION,
  DETAILED_ANALYSIS_TEXT_ONLY_DESCRIPTION,
  IMAGE_SCENE_TEXT_ONLY_DESCRIPTION,
  PLOT_CONTEXT_TEXT_ONLY_DESCRIPTION
} from "../prompts/evaluate-profile-photo";

const router = express.Router();

router.post("/evaluate-profile-photo", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiEvaluateProfilePhotoSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { photo } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const base64Data = photo.split(",")[1] || photo;
    const mimeType = photo.split(";")[0].split(":")[1] || "image/jpeg";

    const contents = [
      {
        role: "user",
        parts: [
          {
            text: "Проанализируй лицо, фигуру и телосложение человека на этой фотографии. Заполни все параметры привлекательности и вожделения в соответствии со схемой."
          },
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          }
        ]
      }
    ];

    let response;
    try {
      response = await generateContentWithRetryAndFallback(ai, {
        model: "gemini-3.1-pro-preview", // Use high-quality pro model for photo analysis
        contents: contents,
        config: {
          systemInstruction: PHOTO_EVAL_SYSTEM_INSTRUCTION_PROMPT,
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
              face: { type: Type.STRING, description: FACE_DESCRIPTION },
              chest: { type: Type.STRING, description: CHEST_DESCRIPTION },
              waist: { type: Type.STRING, description: WAIST_DESCRIPTION },
              hips: { type: Type.STRING, description: HIPS_DESCRIPTION },
              intimate: { type: Type.STRING, description: INTIMATE_DESCRIPTION },
              vagina: { type: Type.STRING, description: VAGINA_DESCRIPTION },
              anus: { type: Type.STRING, description: ANUS_DESCRIPTION },
              legs: { type: Type.STRING, description: LEGS_DESCRIPTION },
              overall: { type: Type.STRING, description: OVERALL_DESCRIPTION },
              faceScore: { type: Type.INTEGER, description: FACE_SCORE_DESCRIPTION },
              chestScore: { type: Type.INTEGER, description: CHEST_SCORE_DESCRIPTION },
              waistScore: { type: Type.INTEGER, description: WAIST_SCORE_DESCRIPTION },
              hipsScore: { type: Type.INTEGER, description: HIPS_SCORE_DESCRIPTION },
              vaginaScore: { type: Type.INTEGER, description: VAGINA_SCORE_DESCRIPTION },
              anusScore: { type: Type.INTEGER, description: ANUS_SCORE_DESCRIPTION },
              legsScore: { type: Type.INTEGER, description: LEGS_SCORE_DESCRIPTION },
              detailedAnalysis: { type: Type.STRING, description: DETAILED_ANALYSIS_DESCRIPTION },
              imageSceneDescription: { type: Type.STRING, description: IMAGE_SCENE_DESCRIPTION },
              plotContext: { type: Type.STRING, description: PLOT_CONTEXT_DESCRIPTION },
              lustScores: {
                type: Type.OBJECT,
                properties: {
                  max: { type: Type.INTEGER, description: "Степень вожделения мужа Макса (0-100)" },
                  masha: { type: Type.INTEGER, description: "Степень вожделения подруги Маши (0-100)" },
                  artem: { type: Type.INTEGER, description: "Степень вожделения друга Артема (0-100)" },
                  father: { type: Type.INTEGER, description: "Скрытое инцест-вожделение отца (0-100)" },
                  mother: { type: Type.INTEGER, description: "Скрытое вожделение мамы (0-100, строго 0)" },
                  brother: { type: Type.INTEGER, description: "Скрытое инцест-вожделение брата Кирилла (0-100)" },
                  grandfather: { type: Type.INTEGER, description: "Скрытое вожделение дедушки (0-100, строго 0)" },
                  colleague: { type: Type.INTEGER, description: "Степень вожделения Сергея (коллеги) (0-100)" },
                  neighbor: { type: Type.INTEGER, description: "Степень вожделения соседа дяди Толи (0-100)" },
                  semenych: { type: Type.INTEGER, description: "Степень вожделения Семёныча (0-100)" },
                  mihalych: { type: Type.INTEGER, description: "Степень вожделения Михалыча (0-100)" }
                },
                required: ["max", "masha", "artem", "father", "mother", "brother", "grandfather", "colleague", "neighbor", "semenych", "mihalych"]
              }
            },
            required: [
              "face", "chest", "waist", "hips", "intimate", "vagina", "anus", "legs", "overall",
              "faceScore", "chestScore", "waistScore", "hipsScore", "vaginaScore", "anusScore", "legsScore",
              "detailedAnalysis", "imageSceneDescription", "plotContext", "lustScores"
            ]
          }
        }
      });
    } catch (multimodalErr: any) {
      console.log("[Gemini API Info] Switching from multimodal to text-only profile evaluation.");
      
      // Fallback to text-only generation of a beautiful profile
      const textOnlyContents = [
        {
          role: "user",
          parts: [{ text: "Сгенерируй привлекательное спортивное описание внешности главного героя и баллы вожделения." }]
        }
      ];

      response = await generateContentWithRetryAndFallback(ai, {
        model: "gemini-3.5-flash",
        contents: textOnlyContents,
        config: {
          systemInstruction: PHOTO_EVAL_TEXT_ONLY_FALLBACK_PROMPT,
          temperature: 0.9,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              face: { type: Type.STRING },
              chest: { type: Type.STRING },
              waist: { type: Type.STRING },
              hips: { type: Type.STRING },
              intimate: { type: Type.STRING },
              vagina: { type: Type.STRING },
              anus: { type: Type.STRING },
              legs: { type: Type.STRING },
              overall: { type: Type.STRING },
              faceScore: { type: Type.INTEGER },
              chestScore: { type: Type.INTEGER },
              waistScore: { type: Type.INTEGER },
              hipsScore: { type: Type.INTEGER },
              vaginaScore: { type: Type.INTEGER },
              anusScore: { type: Type.INTEGER },
              legsScore: { type: Type.INTEGER },
              detailedAnalysis: { type: Type.STRING, description: DETAILED_ANALYSIS_TEXT_ONLY_DESCRIPTION },
              imageSceneDescription: { type: Type.STRING, description: IMAGE_SCENE_TEXT_ONLY_DESCRIPTION },
              plotContext: { type: Type.STRING, description: PLOT_CONTEXT_TEXT_ONLY_DESCRIPTION },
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
            required: [
              "face", "chest", "waist", "hips", "intimate", "vagina", "anus", "legs", "overall",
              "faceScore", "chestScore", "waistScore", "hipsScore", "vaginaScore", "anusScore", "legsScore",
              "detailedAnalysis", "imageSceneDescription", "plotContext", "lustScores"
            ]
          }
        }
      });
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from photo evaluator.");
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
