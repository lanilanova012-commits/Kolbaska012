import express from "express";
import { apiGenerateHeroineChatReplySchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, safeParseJSON } from "../lib/gemini";
import { Type } from "@google/genai";
import {
  getHeroineChatReplySystemInstruction,
  REPLY_FIELD_DESCRIPTION,
  USER_CHAT_REPLY_CONTENTS_PROMPT
} from "../prompts/generate-heroine-chat-reply";

const router = express.Router();

router.post("/generate-heroine-chat-reply", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiGenerateHeroineChatReplySchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { character, messages, userProfile, storyLog } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    const chatHistoryText = messages.slice(-20).map((m: any) => {
      const sender = m.role === "user" ? "Главная Героиня (Ты)" : m.role === "narrator" ? "Рассказчик" : character.name;
      return `${sender}: ${m.content}`;
    }).join("\n");

    const systemInstruction = getHeroineChatReplySystemInstruction({
      userProfile,
      character,
      storyLog
    });

    const contents = [
      {
        role: "user",
        parts: [{ text: USER_CHAT_REPLY_CONTENTS_PROMPT(chatHistoryText) }]
      }
    ];

    let response;
    try {
      response = await generateContentWithRetryAndFallback(ai, {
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
              reply: {
                type: Type.STRING,
                description: REPLY_FIELD_DESCRIPTION
              }
            },
            required: ["reply"]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from heroine chat reply generator.");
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
