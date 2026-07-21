import { useState, useCallback } from "react";
import { Character, UserProfile } from "../types";
import { api } from "../api/client";

export function useChatSeduction(
  userProfile: UserProfile | null,
  aiMode: string,
  updateCharacterMetrics: (charId: string, data: any) => void
) {
  const [activeSeductionChar, setActiveSeductionChar] = useState<Character | null>(null);
  const [seductionHistory, setSeductionHistory] = useState<
    { role: "user" | "model" | "narrator"; content: string; timestamp: string }[]
  >([]);
  const [seductionChoices, setSeductionChoices] = useState<string[]>([]);
  const [isSeductionLoading, setIsSeductionLoading] = useState(false);
  const [customSeductionInput, setCustomSeductionInput] = useState("");
  const [seductionIsFinished, setSeductionIsFinished] = useState(false);

  const handleStartSeduction = useCallback(async (char: Character) => {
    setActiveSeductionChar(char);
    setIsSeductionLoading(true);
    setSeductionIsFinished(false);

    const initialText = `*Вы приглушили свет, сели ближе к ${char.name}... В воздухе повисло сильное эротическое напряжение. Вы заглядываете ему в глаза и нежно прикасаетесь к его руке...*`;
    const initialStep = {
      role: "narrator" as const,
      content: initialText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setSeductionHistory([initialStep]);

    try {
      const data = await api.interactiveSeduction({
        character: char,
        choice: "Начать соблазнение и интимное сближение",
        history: [initialStep],
        userProfile,
        aiMode,
      });

      const modelStep = {
        role: "model" as const,
        content: data.narrative,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setSeductionHistory([initialStep, modelStep]);
      setSeductionChoices(data.suggestedChoices || []);
      setSeductionIsFinished(data.isFinished || false);

      updateCharacterMetrics(char.id, data);
    } catch (e) {
      console.error("Error starting seduction:", e);
      const modelStep = {
        role: "model" as const,
        content: `*${char.name} с удивлением и восторгом смотрит на тебя. Его дыхание учащается, он притягивает тебя за талию к себе и страстно шепчет:* "Боже, какая ты горячая... Я так этого хотел!"`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setSeductionHistory([initialStep, modelStep]);
      setSeductionChoices([
        "Позволить ему медленно расстегнуть твою блузку",
        "Обнять его за шею и поцеловать в губы",
        "Провести рукой по его бедру ближе к ширинке",
      ]);
    } finally {
      setIsSeductionLoading(false);
    }
  }, [userProfile, aiMode, updateCharacterMetrics]);

  const handleSeductionStep = useCallback(async (choiceText: string) => {
    if (!activeSeductionChar || isSeductionLoading) return;

    setIsSeductionLoading(true);
    setCustomSeductionInput("");

    const userStep = {
      role: "user" as const,
      content: choiceText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newHistory = [...seductionHistory, userStep];
    setSeductionHistory(newHistory);

    try {
      const data = await api.interactiveSeduction({
        character: activeSeductionChar,
        choice: choiceText,
        history: newHistory,
        userProfile,
        aiMode,
      });

      const modelStep = {
        role: "model" as const,
        content: data.narrative,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setSeductionHistory((prev) => [...prev, modelStep]);
      setSeductionChoices(data.suggestedChoices || []);
      setSeductionIsFinished(data.isFinished || false);

      updateCharacterMetrics(activeSeductionChar.id, data);

      setActiveSeductionChar((prev) => {
        if (!prev) return null;
        const currentScales = prev.scales || { trust: 50, love: 50, lust: 50, anger: 0, intimacy: 30 };
        const adj = data.scaleAdjustments || { trust: 0, love: 0, lust: 0, anger: 0, intimacy: 0 };
        const div3 = (val: number) => Math.round(val / 3);

        return {
          ...prev,
          scales: {
            trust: Math.max(0, Math.min(100, currentScales.trust + div3(adj.trust || 0))),
            love: Math.max(0, Math.min(100, currentScales.love + div3(adj.love || 0))),
            lust: Math.max(0, Math.min(100, currentScales.lust + div3(adj.lust || 0))),
            anger: Math.max(0, Math.min(100, currentScales.anger + div3(adj.anger || 0))),
            intimacy: Math.max(0, Math.min(100, (currentScales.intimacy || 30) + div3(adj.intimacy || 0))),
          },
          ballFullness: data.ballFullness !== undefined ? data.ballFullness : prev.ballFullness,
          ejaculatedOnPhoto: (prev.ejaculatedOnPhoto || 0) + (data.ejaculatedOnPhoto || data.ejaculatedOnPhotoAdjustment || 0),
          ejaculatedInside: (prev.ejaculatedInside || 0) + (data.ejaculatedInside || data.ejaculatedInsideAdjustment || 0),
          ejaculatedVagina: (prev.ejaculatedVagina || 0) + (data.ejaculatedVagina || data.ejaculatedVaginaAdjustment || 0),
          ejaculatedAnus: (prev.ejaculatedAnus || 0) + (data.ejaculatedAnus || data.ejaculatedAnusAdjustment || 0),
          ejaculatedMouth: (prev.ejaculatedMouth || 0) + (data.ejaculatedMouth || data.ejaculatedMouthAdjustment || 0),
          sexCount: (prev.sexCount || 0) + (data.sexCountIncrement || 0),
          penisSizeDiscovered: data.penisSizeDiscovered ? true : prev.penisSizeDiscovered,
        };
      });
    } catch (e) {
      console.error("Error in seduction step:", e);
      const modelStep = {
        role: "model" as const,
        content: `*${activeSeductionChar.name} страстно стонет, полностью отдаваясь вашим ласкам. Его кожа горит, он шепчет безумные признания на ушко и ласкает твоё тело с невероятной нежностью и силой.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setSeductionHistory((prev) => [...prev, modelStep]);
      setSeductionChoices([
        "Попросить его войти в тебя",
        "Повернуться спиной и встать раком",
        "Нежно поцеловать его в губы и прошептать слова любви",
      ]);
    } finally {
      setIsSeductionLoading(false);
    }
  }, [activeSeductionChar, seductionHistory, userProfile, aiMode, isSeductionLoading, updateCharacterMetrics]);

  const handleCloseSeduction = useCallback(() => {
    setActiveSeductionChar(null);
    setSeductionHistory([]);
    setSeductionChoices([]);
    setSeductionIsFinished(false);
  }, []);

  return {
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
    handleCloseSeduction,
  };
}
