import { useState, useEffect, FormEvent, Dispatch, SetStateAction } from "react";
import { Message, Character, GroupChat, UserProfile, SharedFact, StoryLog, CallState } from "../types";
import { safeSetLocalStorage } from "../utils/helpers";
import { api } from "../api/client";

// Import sub-hooks
import { useCharacterMetrics } from "./useCharacterMetrics";
import { useChatImageHandler } from "./useChatImageHandler";
import { useChatSeduction } from "./useChatSeduction";

export function useChatMessages(
  userProfile: UserProfile | null,
  characters: Character[],
  setCharacters: Dispatch<SetStateAction<Character[]>>,
  sharedFacts: SharedFact[],
  setSharedFacts: Dispatch<SetStateAction<SharedFact[]>>,
  propagateRumors: (facts: SharedFact[], charactersList: Character[]) => SharedFact[],
  setGossipNotification: (text: string | null) => void,
  aiMode: string,
  storyLog: StoryLog | null
) {
  const [messages, setMessages] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem("roleplay_messages_v2");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedChatId, setSelectedChatId] = useState<string>(() => {
    const saved = localStorage.getItem("roleplay_selected_chat_id_v2");
    return saved || "max";
  });

  const [inputText, setInputText] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [quickReplies, setQuickReplies] = useState<Record<string, string[]>>({});
  const [systemError, setSystemError] = useState<string | null>(null);
  const [systemStatusMessage, setSystemStatusMessage] = useState<string>("Все системы работают стабильно");

  const [sendAsNarrator, setSendAsNarrator] = useState(false);
  const [sendAsCharacter, setSendAsCharacter] = useState(false);

  const [chatModes, setChatModes] = useState<Record<string, "chat" | "call" | "live">>((() => {
    try {
      const saved = localStorage.getItem("roleplay_chat_modes_v2");
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  })());

  const [activeCall, setActiveCall] = useState<CallState | null>(null);
  const [callInputText, setCallInputText] = useState("");

  // Sub-hooks instantiation
  const { updateCharacterMetrics } = useCharacterMetrics(setCharacters);
  const { attachedImage, setAttachedImage } = useChatImageHandler();
  
  const {
    activeSeductionChar,
    setActiveSeductionChar,
    seductionHistory,
    setSeductionHistory,
    seductionChoices,
    setSeductionChoices,
    isSeductionLoading,
    setIsSeductionLoading,
    customSeductionInput,
    setCustomSeductionInput,
    seductionIsFinished,
    setSeductionIsFinished,
    handleStartSeduction,
    handleSeductionStep,
    handleCloseSeduction
  } = useChatSeduction(userProfile, aiMode, updateCharacterMetrics);

  useEffect(() => {
    safeSetLocalStorage("roleplay_messages_v2", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    safeSetLocalStorage("roleplay_selected_chat_id_v2", selectedChatId);
  }, [selectedChatId]);

  const handleSwitchCommMode = (mode: "chat" | "call" | "live", chatId = selectedChatId) => {
    setChatModes(prev => {
      const updated = { ...prev, [chatId]: mode };
      safeSetLocalStorage("roleplay_chat_modes_v2", JSON.stringify(updated));
      return updated;
    });
  };

  const handleCreateLiveMeetingEvent = () => {
    setSendAsNarrator(true);
    handleSwitchCommMode("live");
    setInputText("*Вы договорились о встрече. Теперь вы находитесь в [место встречи], встретились вживую и находитесь рядом друг с общим собеседником...*");
  };

  const handleDeleteMessage = (msgId: string) => {
    if (!selectedChatId) return;
    setMessages(prev => {
      const chatMsgs = prev[selectedChatId] || [];
      const updated = chatMsgs.filter(m => m.id !== msgId);
      return {
        ...prev,
        [selectedChatId]: updated
      };
    });
    setGossipNotification("🗑️ Сообщение удалено. Вы можете переиграть ветку диалога с этого момента!");
    setTimeout(() => setGossipNotification(null), 3000);
  };

  const handleStartCall = (activeChar: Character | null, type: "phone" | "in_person" = "phone") => {
    if (!activeChar) return;

    handleSwitchCommMode(type === "in_person" ? "live" : "call");

    setActiveCall({
      characterId: activeChar.id,
      status: "calling",
      duration: 0,
      type
    });

    setTimeout(() => {
      setActiveCall(prev => {
        if (!prev) return null;
        return { ...prev, status: "connected" };
      });
    }, type === "in_person" ? 1500 : 2500);
  };

  const handleHangupCall = () => {
    if (activeCall) {
      const textDuration = `${Math.floor(activeCall.duration / 60)}м ${activeCall.duration % 60}с`;
      const isLive = activeCall.type === "in_person";
      const callLog: Message = {
        id: `call-log-${Date.now()}`,
        role: "model",
        content: isLive
          ? `🗣️ Личный разговор вживую завершен. Длительность беседы: ${textDuration}`
          : `📞 Телефонный разговор завершен. Длительность: ${textDuration}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isCall: !isLive,
        isLive: isLive
      };

      setMessages(prev => ({
        ...prev,
        [selectedChatId]: [...(prev[selectedChatId] || []), callLog]
      }));

      handleSwitchCommMode("chat");
      setActiveCall(null);
    }
  };

  const handleSendMessage = async (
    e: FormEvent | null,
    customText?: string,
    isFromCall = false,
    activeChar?: Character | null,
    activeGroup?: GroupChat | null,
    activeGroupParticipants: Character[] = []
  ) => {
    if (e) e.preventDefault();
    
    const textToSend = customText !== undefined ? customText : inputText;
    if ((!textToSend.trim() && !attachedImage) || isLoading) return;

    const currentText = textToSend.trim() || "Смотри прикрепленное изображение";
    const imageToSend = attachedImage;

    const isNpcSend = (customText === undefined && sendAsCharacter);

    if (selectedChatId) {
      setQuickReplies(prev => {
        const copy = { ...prev };
        delete copy[selectedChatId];
        return copy;
      });
    }

    if (!isFromCall) {
      setInputText("");
      setAttachedImage(null);
      setSendAsNarrator(false);
      setSendAsCharacter(false);
    } else {
      setCallInputText("");
    }

    const activeCommMode = chatModes[selectedChatId] || "chat";
    const isCallMode = isFromCall ? (activeCall?.type === "phone") : (activeCommMode === "call");
    const isLiveModeMessage = isFromCall ? (activeCall?.type === "in_person") : (activeCommMode === "live");

    let responder: Character;
    let groupPartNames: string[] = [];

    if (activeGroup) {
      const autoSelectedId = activeGroup.participantIds[Math.floor(Math.random() * activeGroup.participantIds.length)];
      const charObj = characters.find(c => c.id === autoSelectedId);
      if (!charObj) throw new Error("Участник группы не найден.");
      responder = charObj;
      groupPartNames = activeGroupParticipants.map(p => `${p.name} (${p.role})`);
    } else {
      if (!activeChar) throw new Error("Собеседник не выбран.");
      responder = activeChar;
    }

    const userMessage: Message = {
      id: isNpcSend ? `model-${Date.now()}` : `user-${Date.now()}`,
      role: isNpcSend ? "model" : ((customText === undefined && sendAsNarrator) ? "narrator" : "user"),
      senderId: isNpcSend ? responder.id : undefined,
      content: currentText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVoice: isVoiceMode || isFromCall,
      isCall: isCallMode,
      isLive: isLiveModeMessage,
      image: imageToSend || undefined
    };

    const currentHistory = messages[selectedChatId] || [];
    const updatedHistory = [...currentHistory, userMessage];
    setMessages(prev => ({
      ...prev,
      [selectedChatId]: updatedHistory
    }));

    setIsLoading(true);
    setSystemError(null);
    setSystemStatusMessage("ИИ анализирует контекст беседы...");

    try {
      if (isNpcSend) {
        setSystemStatusMessage("Главная Героиня обдумывает свой ответ...");
        const data = await api.generateHeroineChatReply({
          character: responder,
          messages: updatedHistory,
          userProfile,
          storyLog
        });

        const heroineMessage: Message = {
          id: `heroine-reply-${Date.now()}`,
          role: "user",
          content: data.reply || "*(Задумалась...)*",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isVoice: isVoiceMode || isFromCall,
          isCall: isCallMode,
          isLive: isLiveModeMessage
        };

        setMessages(prev => ({
          ...prev,
          [selectedChatId]: [...updatedHistory, heroineMessage]
        }));
        
        setIsLoading(false);
        setSystemStatusMessage("Все системы работают стабильно");
        return;
      }

      const visibleFacts = sharedFacts.filter(fact => {
        if (fact.group === "Все") return true;
        if (activeGroup) {
          return activeGroup.participantIds.includes(fact.sourceCharacterId) ||
                 fact.knownBy?.some(id => activeGroup.participantIds.includes(id));
        }
        return fact.sourceCharacterId === responder.id ||
               (fact.knownBy && fact.knownBy.includes(responder.id));
      });
      const factsTexts = visibleFacts.map(f => f.text);

      setSystemStatusMessage("Отправка запроса в Gemini ИИ и генерация ответа...");
      const data = await api.sendChatMessage({
        character: responder,
        messages: updatedHistory,
        sharedFacts: factsTexts,
        isVoice: isVoiceMode || isFromCall,
        isCall: isCallMode,
        isLive: isLiveModeMessage,
        attachedImage: imageToSend,
        userProfile,
        groupParticipants: activeGroup ? groupPartNames : undefined,
        aiMode,
        storyLog
      });

      setSystemStatusMessage("Обновление шкал отношений и извлечение слухов...");

      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: "model",
        senderId: responder.id,
        content: data.reply || "*(Молчание собеседника...)*",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVoice: isVoiceMode || isFromCall,
        isCall: isCallMode,
        isLive: isLiveModeMessage,
        image: data.generatedImage || undefined
      };

      setMessages(prev => ({
        ...prev,
        [selectedChatId]: [...updatedHistory, modelMessage]
      }));

      if (data.quickReplies && Array.isArray(data.quickReplies)) {
        setQuickReplies(prev => ({
          ...prev,
          [selectedChatId]: data.quickReplies
        }));
      }

      // Delegate character scales/metrics updates to our dedicated helper
      updateCharacterMetrics(responder.id, data, true);

      if (data.newSharedFacts && Array.isArray(data.newSharedFacts) && data.newSharedFacts.length > 0) {
        const addedFacts: SharedFact[] = [];
        data.newSharedFacts.forEach((factText: string) => {
          if (!sharedFacts.some(f => f.text.toLowerCase().trim() === factText.toLowerCase().trim())) {
            addedFacts.push({
              id: `extracted-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              text: factText,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              sourceCharacterId: responder.id,
              group: responder.group as any,
              knownBy: [responder.id]
            });
          }
        });

        if (addedFacts.length > 0) {
          setSharedFacts(prev => propagateRumors([...addedFacts, ...prev], characters));
          setGossipNotification(`🤫 Слух утек в память: "${addedFacts[0].text}"`);
          setTimeout(() => setGossipNotification(null), 5000);
        } else {
          setSharedFacts(prev => propagateRumors(prev, characters));
        }
      } else {
        setSharedFacts(prev => propagateRumors(prev, characters));
      }

    } catch (err: any) {
      console.warn("Chat API error:", err?.message || err);
      setSystemError(err?.message || String(err));
      
      const errText = isFromCall 
        ? `[Связь прервалась из-за помех на линии с ${activeChar?.name || "собеседником"}]`
        : `*(Сообщение не доставлено. Кажется, пропала связь с собеседником. Ошибка ИИ сохранена в логах.)*`;
      
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: "model",
        content: errText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => ({
        ...prev,
        [selectedChatId]: [...updatedHistory, errorMessage]
      }));
    } finally {
      setIsLoading(false);
      setIsVoiceMode(false);
    }
  };

  const handleSendSuggestedGreeting = async (
    greetingText: string,
    activeChar: Character
  ) => {
    if (isLoading || !userProfile) return;

    setIsLoading(true);
    setSystemError(null);
    setSystemStatusMessage("Персонаж начинает диалог...");

    const charMsg: Message = {
      id: `char-start-${Date.now()}`,
      role: "model",
      senderId: activeChar.id,
      content: greetingText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const currentHistory = messages[selectedChatId] || [];
    const withCharMsgHistory = [...currentHistory, charMsg];
    
    setMessages(prev => ({
      ...prev,
      [selectedChatId]: withCharMsgHistory
    }));

    setSystemStatusMessage("Генерация ответа главной героини...");

    try {
      const data = await api.generateHeroineReply({
        character: activeChar,
        greetingText,
        userProfile
      });

      const heroineMsg: Message = {
        id: `heroine-reply-${Date.now()}`,
        role: "user",
        content: data.reply || "*(Задумалась...)*",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const withHeroineHistory = [...withCharMsgHistory, heroineMsg];
      setMessages(prev => ({
        ...prev,
        [selectedChatId]: withHeroineHistory
      }));

      setSystemStatusMessage(`Подготовка ответа ${activeChar.name}...`);
      
      const chatData = await api.sendChatMessage({
        character: activeChar,
        messages: withHeroineHistory,
        sharedFacts: sharedFacts.map(f => f.text),
        isVoice: false,
        isCall: false,
        isLive: false,
        attachedImage: null,
        userProfile,
        aiMode,
        storyLog
      });

      const modelMessage: Message = {
        id: `model-${Date.now()}`,
        role: "model",
        senderId: activeChar.id,
        content: chatData.reply || "*(Молчание собеседника...)*",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => ({
        ...prev,
        [selectedChatId]: [...withHeroineHistory, modelMessage]
      }));

    } catch (e) {
      console.error("Error sending suggested greeting:", e);
    } finally {
      setIsLoading(false);
      setSystemStatusMessage("Все системы работают стабильно");
    }
  };

  return {
    messages,
    setMessages,
    selectedChatId,
    setSelectedChatId,
    inputText,
    setInputText,
    isVoiceMode,
    setIsVoiceMode,
    attachedImage,
    setAttachedImage,
    isLoading,
    setIsLoading,
    quickReplies,
    setQuickReplies,
    systemError,
    setSystemError,
    systemStatusMessage,
    setSystemStatusMessage,
    sendAsNarrator,
    setSendAsNarrator,
    sendAsCharacter,
    setSendAsCharacter,
    chatModes,
    setChatModes,
    activeCall,
    setActiveCall,
    callInputText,
    setCallInputText,
    activeSeductionChar,
    setActiveSeductionChar,
    seductionHistory,
    setSeductionHistory,
    seductionChoices,
    setSeductionChoices,
    isSeductionLoading,
    setIsSeductionLoading,
    customSeductionInput,
    setCustomSeductionInput,
    seductionIsFinished,
    setSeductionIsFinished,
    handleSwitchCommMode,
    handleCreateLiveMeetingEvent,
    handleDeleteMessage,
    handleStartSeduction,
    handleSeductionStep,
    handleCloseSeduction,
    handleSendMessage,
    handleSendSuggestedGreeting,
    handleStartCall,
    handleHangupCall
  };
}
