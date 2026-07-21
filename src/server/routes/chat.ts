import express from "express";
import { apiChatSchema } from "../../schemas/api";
import { ai, generateContentWithRetryAndFallback, getCharacterSystemInstruction, safeParseJSON } from "../lib/gemini";
import { Type, ThinkingLevel } from "@google/genai";
import {
  ACTIVE_RELATIONSHIPS,
  REPLY_DESCRIPTION,
  IMAGE_PROMPT_DESCRIPTION,
  NEW_SHARED_FACTS_DESCRIPTION,
  DYNAMIC_STATUS_DESCRIPTION,
  DYNAMIC_ATTITUDE_DESCRIPTION,
  TRUST_DESCRIPTION,
  LOVE_DESCRIPTION,
  LUST_DESCRIPTION,
  ANGER_DESCRIPTION,
  INTIMACY_DESCRIPTION,
  BALL_FULLNESS_DESCRIPTION,
  EJAC_PHOTO_DESCRIPTION,
  EJAC_INSIDE_DESCRIPTION,
  EJAC_VAGINA_DESCRIPTION,
  EJAC_ANUS_DESCRIPTION,
  EJAC_MOUTH_DESCRIPTION,
  SEX_COUNT_DESCRIPTION,
  PENIS_DISCOVERED_DESCRIPTION,
  FACE_UPDATE_DESCRIPTION,
  CHEST_UPDATE_DESCRIPTION,
  WAIST_UPDATE_DESCRIPTION,
  HIPS_UPDATE_DESCRIPTION,
  INTIMATE_UPDATE_DESCRIPTION,
  LEGS_UPDATE_DESCRIPTION,
  OVERALL_UPDATE_DESCRIPTION,
  RELATIONSHIP_NOTE_DESCRIPTION,
  QUICK_REPLIES_DESCRIPTION
} from "../prompts/chat";

const router = express.Router();

router.post("/chat", async (req: express.Request, res: express.Response): Promise<void> => {
  const validationResult = apiChatSchema.safeParse(req.body);
  if (!validationResult.success) {
    res.status(400).json({
      code: "INVALID_INPUT",
      message: "Некорректные входные данные: " + validationResult.error.issues.map(e => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: validationResult.error.issues
    });
    return;
  }

  const { character, messages, sharedFacts, isVoice, attachedImage, userProfile, groupParticipants, isCall, isLive, aiMode, storyLog } = validationResult.data;

  if (!ai) {
    res.status(503).json({
      code: "AI_NOT_CONFIGURED",
      message: "Gemini API недоступен: не задан GEMINI_API_KEY."
    });
    return;
  }

  try {
    // Prepare contents
    const contents: any[] = [];

    // Map messages history to Gemini-friendly structure (increased from 15 to 40 for deep context memory)
    const sliceStart = Math.max(0, messages.length - 40);
    const recentMessages = messages.slice(sliceStart);

    recentMessages.forEach((msg: any) => {
      const parts: any[] = [];
      let role: "user" | "model" = "user";

      if (msg.role === "user") {
        role = "user";
        let textMsg = msg.content;
        if (msg.isLive) {
          textMsg = `[Личный разговор вживую лицом к лицу, вы находитесь рядом вживую]: ${msg.content}`;
        } else if (msg.isCall) {
          textMsg = `[Телефонный звонок от пользователя]: ${msg.content}`;
        } else if (msg.isVoice) {
          textMsg = `[Голосовое сообщение от пользователя]: ${msg.content}`;
        }
        parts.push({ text: textMsg });
        
        // If there's an image attached to this message (and it's the last message)
        if (msg.id === recentMessages[recentMessages.length - 1].id) {
          if (msg.image) {
            try {
              const base64Data = msg.image.split(",")[1] || msg.image;
              const mimeType = msg.image.split(";")[0].split(":")[1] || "image/jpeg";
              parts.push({
                text: "[ПРИКРЕПЛЕННАЯ ФОТОГРАФИЯ ИЗ ЧАТА]: (Пользователь прислал эту фотографию тебе в чат прямо сейчас. Отреагируй на неё реалистично в соответствии со своим характером!)"
              });
              parts.push({
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
                }
              });
            } catch (e) {
              // Ignore parse exception
            }
          }

          if (userProfile && userProfile.photo) {
            parts.push({
              text: `[ФОТОГРАФИЯ ГЛАВНОГО ГЕРОЯ (${userProfile.name}) УСТАНОВЛЕНА]: (В её профиле установлена фотография привлекательной внешности. Все параметры тела и привлекательности уже описаны в твоих системных инструкциях. Пожалуйста, общайся с ней с учётом её высокой привлекательности и параметров!)`
            });
          }
        }
      } else if (msg.role === "narrator") {
        role = "user";
        parts.push({ text: `[ВМЕШАТЕЛЬСТВО РАССКАЗЧИКА / НАРРАТИВНОЕ СОБЫТИЕ СЮЖЕТА]: ${msg.content}\n(Обязательно отреагируй на это событие или изменение обстановки в своей следующей реплике!)` });
      } else {
        role = "model";
        parts.push({ text: msg.content });
      }

      // To ensure strict alternating roles in Gemini, combine consecutive roles
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts.push(...parts);
      } else {
        contents.push({
          role: role,
          parts: parts
        });
      }
    });

    const systemInstruction = getCharacterSystemInstruction(
      character,
      sharedFacts || [],
      ACTIVE_RELATIONSHIPS,
      userProfile,
      groupParticipants,
      { isCall: !!isCall, isLive: !!isLive, isVoice: !!isVoice },
      storyLog
    );

    // Determine the model and thinking config based on aiMode and media presence
    let selectedModel = "gemini-3.5-flash";
    let thinkingConfig: any = undefined;

    const hasMedia = !!attachedImage || (messages && messages[messages.length - 1]?.image);

    if (aiMode === "high_thinking") {
      selectedModel = "gemini-3.1-pro-preview";
      thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    } else if (aiMode === "low_latency") {
      selectedModel = "gemini-3.1-flash-lite";
    } else if (hasMedia) {
      selectedModel = "gemini-3.1-pro-preview";
    }

    // Call Gemini with Structured JSON Output using robust retry and fallback mechanism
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
              reply: {
                type: Type.STRING,
                description: REPLY_DESCRIPTION
              },
              imagePrompt: {
                type: Type.STRING,
                description: IMAGE_PROMPT_DESCRIPTION
              },
              newSharedFacts: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: NEW_SHARED_FACTS_DESCRIPTION
              },
              dynamicStatus: {
                type: Type.STRING,
                description: DYNAMIC_STATUS_DESCRIPTION
              },
              dynamicAttitude: {
                type: Type.STRING,
                description: DYNAMIC_ATTITUDE_DESCRIPTION
              },
              scaleAdjustments: {
                type: Type.OBJECT,
                properties: {
                  trust: { type: Type.INTEGER, description: TRUST_DESCRIPTION },
                  love: { type: Type.INTEGER, description: LOVE_DESCRIPTION },
                  lust: { type: Type.INTEGER, description: LUST_DESCRIPTION },
                  anger: { type: Type.INTEGER, description: ANGER_DESCRIPTION },
                  intimacy: { type: Type.INTEGER, description: INTIMACY_DESCRIPTION }
                },
                required: ["trust", "love", "lust", "anger", "intimacy"],
                description: "Динамические корректировки показателей отношений на основе реплики пользователя. Положительные числа увеличивают показатель, отрицательные уменьшают."
              },
              ballFullness: {
                type: Type.INTEGER,
                description: BALL_FULLNESS_DESCRIPTION
              },
              ejaculatedOnPhotoAdjustment: {
                type: Type.INTEGER,
                description: EJAC_PHOTO_DESCRIPTION
              },
              ejaculatedInsideAdjustment: {
                type: Type.INTEGER,
                description: EJAC_INSIDE_DESCRIPTION
              },
              ejaculatedVagina: {
                type: Type.INTEGER,
                description: EJAC_VAGINA_DESCRIPTION
              },
              ejaculatedAnus: {
                type: Type.INTEGER,
                description: EJAC_ANUS_DESCRIPTION
              },
              ejaculatedMouth: {
                type: Type.INTEGER,
                description: EJAC_MOUTH_DESCRIPTION
              },
              sexCountIncrement: {
                type: Type.INTEGER,
                description: SEX_COUNT_DESCRIPTION
              },
              penisSizeDiscovered: {
                type: Type.BOOLEAN,
                description: PENIS_DISCOVERED_DESCRIPTION
              },
              appearanceUpdate: {
                type: Type.OBJECT,
                properties: {
                  face: { type: Type.STRING, description: FACE_UPDATE_DESCRIPTION },
                  chest: { type: Type.STRING, description: CHEST_UPDATE_DESCRIPTION },
                  waist: { type: Type.STRING, description: WAIST_UPDATE_DESCRIPTION },
                  hips: { type: Type.STRING, description: HIPS_UPDATE_DESCRIPTION },
                  intimate: { type: Type.STRING, description: INTIMATE_UPDATE_DESCRIPTION },
                  legs: { type: Type.STRING, description: LEGS_UPDATE_DESCRIPTION },
                  overall: { type: Type.STRING, description: OVERALL_UPDATE_DESCRIPTION }
                },
                description: "Обновления внешности ГГ на основе присланного им нового изображения (заполнять только если ГГ запечатлен на фото и видны изменения)."
              },
              relationshipNote: {
                type: Type.STRING,
                description: RELATIONSHIP_NOTE_DESCRIPTION
              },
              quickReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: QUICK_REPLIES_DESCRIPTION
              }
            },
            required: ["reply", "newSharedFacts", "dynamicStatus", "dynamicAttitude", "scaleAdjustments", "quickReplies"]
          }
        }
      });
    } catch (err: any) {
      throw err;
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response text received from Gemini.");
    }

    const resultJson = safeParseJSON(textResult);

    // Instead of actual image generation (which takes too long and gets censored), simulate photo via detailed description!
    if (resultJson.imagePrompt && resultJson.imagePrompt.trim().length > 0) {
      resultJson.generatedImage = resultJson.imagePrompt;
      console.log(`Character simulated an image: "${resultJson.imagePrompt}"`);
    }

    res.json(resultJson);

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
