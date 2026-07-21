import { useState, useEffect, useCallback } from "react";
import { Character, Message, SharedFact, UserProfile, StoryLog } from "../types";
import { api } from "../api/client";

export function useCharacterThoughts(
  activeChar: Character | null,
  characters: Character[],
  messages: Record<string, Message[]>,
  sharedFacts: SharedFact[],
  userProfile: UserProfile | null,
  aiMode: string,
  storyLog: StoryLog | null,
  setShowThoughtsModal: (show: boolean) => void
) {
  const [charThoughts, setCharThoughts] = useState<
    Record<
      string,
      {
        thoughts: string;
        motives: string;
        visualAttitude: string;
        nextActionPlan: string;
      }
    >
  >({});
  const [charThoughtsLoading, setCharThoughtsLoading] = useState<Record<string, boolean>>({});
  const [thoughtsError, setThoughtsError] = useState<string | null>(null);

  const fetchThoughtsForCharacter = useCallback(
    async (charId: string) => {
      const charObj = characters.find((c) => c.id === charId);
      if (!charObj) return;

      setCharThoughtsLoading((prev) => ({ ...prev, [charId]: true }));
      setThoughtsError(null);

      try {
        const currentMessages = messages[charId] || [];
        const data = await api.getThoughts({
          character: charObj,
          messages: currentMessages,
          sharedFacts: sharedFacts.map((f) => f.text),
          userProfile,
          aiMode,
          storyLog,
        });

        setCharThoughts((prev) => ({ ...prev, [charId]: data }));
      } catch (err: any) {
        console.warn("Thoughts fetch handled with error/fallback:", err?.message || err);
        setThoughtsError(err.message || String(err));
      } finally {
        setCharThoughtsLoading((prev) => ({ ...prev, [charId]: false }));
      }
    },
    [characters, messages, sharedFacts, userProfile, aiMode, storyLog]
  );


  const handleFetchThoughts = useCallback(async () => {
    if (!activeChar) return;
    setShowThoughtsModal(true);
    await fetchThoughtsForCharacter(activeChar.id);
  }, [activeChar, fetchThoughtsForCharacter, setShowThoughtsModal]);

  // Auto-fetch thoughts when active character changes
  useEffect(() => {
    if (activeChar && !charThoughts[activeChar.id] && !charThoughtsLoading[activeChar.id]) {
      fetchThoughtsForCharacter(activeChar.id);
    }
  }, [activeChar?.id, charThoughts, charThoughtsLoading, fetchThoughtsForCharacter]);

  // Auto-refresh thoughts when character speaks
  useEffect(() => {
    if (!activeChar) return;
    const currentMessages = messages[activeChar.id] || [];
    if (currentMessages.length > 0) {
      const lastMsg = currentMessages[currentMessages.length - 1];
      if (lastMsg.role === "model") {
        fetchThoughtsForCharacter(activeChar.id);
      }
    }
  }, [messages[activeChar?.id || ""]?.length, activeChar?.id, fetchThoughtsForCharacter]);

  return {
    charThoughts,
    charThoughtsLoading,
    thoughtsError,
    fetchThoughtsForCharacter,
    handleFetchThoughts,
  };
}
