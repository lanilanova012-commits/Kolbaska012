import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  Radio,
  User,
  RefreshCw,
  Compass,
  BookOpen,
  Brain,
  X
} from "lucide-react";
import { Message, Character, SharedFact, UserProfile } from "./types";
import { CHARACTERS } from "./characters";
import { CityMap } from "./components/CityMap";

// Custom hooks
import { usePersistentStore } from "./hooks/usePersistentStore";
import { useUserProfile } from "./hooks/useUserProfile";
import { useCharacters } from "./hooks/useCharacters";
import { useStoryLog } from "./hooks/useStoryLog";
import { useGroupChats } from "./hooks/useGroupChats";
import { useChatMessages } from "./hooks/useChatMessages";
import { useAppUIState } from "./hooks/useAppUIState";
import { useCharacterThoughts } from "./hooks/useCharacterThoughts";

import { clearDb } from "./utils/db";

// Extracted Components and Modals
import { StoryView } from "./components/StoryView";
import { LoreView } from "./components/LoreView";
import { Sidebar } from "./components/Sidebar";
import { ThoughtsModal } from "./components/ThoughtsModal";
import { CharacteristicsModal } from "./components/CharacteristicsModal";
import { CreateGroupModal } from "./components/CreateGroupModal";
import { AddCharacterModal } from "./components/AddCharacterModal";
import { UserProfileEditor } from "./components/UserProfileEditor";
import { ProfileView } from "./components/ProfileView";
import { ChatView } from "./components/ChatView";
import { LiveVoiceCall } from "./components/LiveVoiceCall";
import { OnboardingProfile } from "./components/OnboardingProfile";
import { SeductionModal } from "./components/SeductionModal";
import { ChatSwitcherModal } from "./components/ChatSwitcherModal";
import { ResetConfirmModal, DeleteCharacterConfirmModal } from "./components/ConfirmationModals";

import { compressImage } from "./utils/helpers";
import { GOSSIP_CONNECTIONS } from "./utils/gossip";

export default function App() {
  // --- Persistent States from Unified Store ---
  const {
    aiMode, setAiMode,
    currentLocation, setCurrentLocation,
    gameClock, setGameClock,
    maxSuspicion, setMaxSuspicion,
  } = usePersistentStore();

  // --- UI/UX Interactive States via Custom Hook ---
  const {
    activeTab,
    setActiveTab,
    zoomImageUrl,
    setZoomImageUrl,
    gossipNotification,
    setGossipNotification,
    showChatSwitcherModal,
    setShowChatSwitcherModal,
    showThoughtsModal,
    setShowThoughtsModal,
    showCharInfoModal,
    setShowCharInfoModal,
    charIdToDelete,
    setCharIdToDelete,
    showResetConfirm,
    setShowResetConfirm,
    groupResponders,
    setGroupResponders,
  } = useAppUIState();

  // Refs for scroll and files
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Ref bridges to completely break circular dependencies between hooks
  const setCharactersRef = useRef<any>(null);
  const setCharactersBridge = useCallback((arg: any) => {
    if (setCharactersRef.current) {
      setCharactersRef.current(arg);
    }
  }, []);

  // --- Initialize Custom Business Logic Hooks ---
  const {
    userProfile,
    setUserProfile,
    showProfileModal,
    setShowProfileModal,
    profileFormError,
    setProfileFormError,
    isEvaluatingPhoto,
    evaluationError,
    isSavingProfile,
    setupStage,
    profileName,
    setProfileName,
    profileGender,
    setProfileGender,
    profileAge,
    setProfileAge,
    profileBio,
    setProfileBio,
    profileTraits,
    setProfileTraits,
    profileAttractiveness,
    setProfileAttractiveness,
    profileFace,
    setProfileFace,
    profileChest,
    setProfileChest,
    profileWaist,
    setProfileWaist,
    profileHips,
    setProfileHips,
    profileIntimate,
    setProfileIntimate,
    profileLegs,
    setProfileLegs,
    profileOverall,
    setProfileOverall,
    profileVagina,
    setProfileVagina,
    profileAnus,
    setProfileAnus,
    faceScore,
    setFaceScore,
    chestScore,
    setChestScore,
    waistScore,
    setWaistScore,
    hipsScore,
    setHipsScore,
    vaginaScore,
    setVaginaScore,
    anusScore,
    setAnusScore,
    legsScore,
    setLegsScore,
    profilePhoto,
    setProfilePhoto,
    profileDetailedAnalysis,
    profileImageSceneDescription,
    profilePlotContext,
    openProfileModal,
    handlePhotoUploadAndEvaluation,
    handleSaveProfile
  } = useUserProfile(setCharactersBridge, setGossipNotification);

  const {
    sharedFacts,
    setSharedFacts,
    rumorLogs,
    setRumorLogs,
    storyLog,
    setStoryLog,
    isStoryLoading,
    setIsStoryLoading,
    propagateRumors,
    handleUpdateStoryLog
  } = useStoryLog(userProfile, setGossipNotification);

  const {
    characters,
    setCharacters,
    showCharModal,
    setShowCharModal,
    editingCharId,
    setEditingCharId,
    charName,
    setCharName,
    charRole,
    setCharRole,
    charGroup,
    setCharGroup,
    charPersonality,
    setCharPersonality,
    charSpeech,
    setCharSpeech,
    charAttitude,
    setCharAttitude,
    charGreeting,
    setCharGreeting,
    charTrust,
    setCharTrust,
    charLove,
    setCharLove,
    charLust,
    setCharLust,
    charAnger,
    setCharAnger,
    charFetishes,
    setCharFetishes,
    charInclinations,
    setCharInclinations,
    charPenisSize,
    setCharPenisSize,
    charBallFullness,
    setCharBallFullness,
    handleDeleteCharacter,
    executeDeleteCharacter,
    openCharacterModal,
    handleSaveCharacter
  } = useCharacters(userProfile, setGossipNotification, useCallback((charId: string) => {
    setCharIdToDelete(charId);
  }, []));

  // Bind ref bridge
  setCharactersRef.current = setCharacters;

  const {
    groupChats,
    setGroupChats,
    showGroupModal,
    setShowGroupModal,
    groupName,
    setGroupName,
    selectedParticipants,
    setSelectedParticipants,
    handleCreateGroup
  } = useGroupChats(setGossipNotification, useCallback((groupId: string) => {
    setSelectedChatId(groupId);
  }, []));

  const {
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
  } = useChatMessages(
    userProfile,
    characters,
    setCharacters,
    sharedFacts,
    setSharedFacts,
    propagateRumors,
    setGossipNotification,
    aiMode,
    storyLog
  );

  // --- Computed States ---
  const activeGroup = useMemo(() => {
    return groupChats.find(g => g.id === selectedChatId) || null;
  }, [groupChats, selectedChatId]);

  const activeChar = useMemo(() => {
    if (activeGroup) return null;
    return characters.find(c => c.id === selectedChatId) || characters[0] || null;
  }, [characters, selectedChatId, activeGroup]);

  const {
    charThoughts,
    charThoughtsLoading,
    thoughtsError,
    fetchThoughtsForCharacter,
    handleFetchThoughts,
  } = useCharacterThoughts(
    activeChar,
    characters,
    messages,
    sharedFacts,
    userProfile,
    aiMode,
    storyLog,
    setShowThoughtsModal
  );

  const thoughtsData = activeChar ? charThoughts[activeChar.id] : null;
  const thoughtsLoading = activeChar ? !!charThoughtsLoading[activeChar.id] : false;

  const currentCommMode = chatModes[selectedChatId] || "chat";

  const activeGroupParticipants = useMemo(() => {
    if (!activeGroup) return [];
    return characters.filter(c => activeGroup.participantIds.includes(c.id));
  }, [activeGroup, characters]);

  const visibleFacts = useMemo(() => {
    if (activeGroup) {
      return sharedFacts.filter(fact => 
        fact.group === "Все" || 
        (fact.knownBy && activeGroup.participantIds.some(pid => fact.knownBy?.includes(pid))) ||
        activeGroup.participantIds.includes(fact.sourceCharacterId)
      );
    }
    if (!activeChar) return [];
    return sharedFacts.filter(fact => 
      fact.group === "Все" || 
      fact.sourceCharacterId === activeChar.id ||
      (fact.knownBy && fact.knownBy.includes(activeChar.id))
    );
  }, [sharedFacts, activeChar, activeGroup]);

  const currentChatMessages = useMemo(() => {
    return messages[selectedChatId] || [];
  }, [messages, selectedChatId]);

  const displayedChatMessages = useMemo(() => {
    return currentChatMessages.filter(msg => {
      if (currentCommMode === "live") {
        return msg.isLive === true;
      } else if (currentCommMode === "call") {
        return msg.isCall === true;
      } else {
        return !msg.isLive && !msg.isCall;
      }
    });
  }, [currentChatMessages, currentCommMode]);

  // --- Effects ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages[selectedChatId]?.length, selectedChatId, isLoading, activeCall]);

  const callTimerRef = useRef<any>(null);
  useEffect(() => {
    if (activeCall && activeCall.status === "connected") {
      callTimerRef.current = setInterval(() => {
        setActiveCall((prev: any) => {
          if (!prev) return null;
          return { ...prev, duration: prev.duration + 1 };
        });
      }, 1000);
    } else {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
        callTimerRef.current = null;
      }
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [activeCall?.status, setActiveCall]);

  // --- Callbacks and wrappers ---
  const handleTravel = useCallback((locId: string) => {
    setCurrentLocation(locId);
    setGameClock(prev => prev + 1);
  }, [setCurrentLocation, setGameClock]);

  const handleAddGossip = useCallback((text: string, sourceId: string) => {
    const newGossip: SharedFact = {
      id: "fact_" + Date.now(),
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sourceCharacterId: sourceId,
      group: "Все",
      knownBy: [sourceId]
    };
    setSharedFacts(prev => [newGossip, ...prev]);
  }, [setSharedFacts]);

  const handleUpdateWardrobe = useCallback((newWardrobe: any) => {
    if (userProfile) {
      setUserProfile({
        ...userProfile,
        wardrobe: newWardrobe
      });
    }
  }, [userProfile, setUserProfile]);

  const handleResetGame = useCallback(() => {
    setShowResetConfirm(true);
  }, []);

  const executeDeleteCharacterAction = useCallback(() => {
    if (charIdToDelete) {
      executeDeleteCharacter(charIdToDelete);
      // Clean messages
      setMessages(prev => {
        const copy = { ...prev };
        delete copy[charIdToDelete];
        return copy;
      });
      // Clean group chats containing this character
      setGroupChats(prev => prev.map(g => ({
        ...g,
        participantIds: g.participantIds.filter(id => id !== charIdToDelete)
      })).filter(g => g.participantIds.length > 0));

      setCharIdToDelete(null);
    }
  }, [charIdToDelete, executeDeleteCharacter, setMessages, setGroupChats]);

  const executeResetData = useCallback(async () => {
    try {
      localStorage.clear();
      await clearDb();
    } catch (e) {
      console.error("Error clearing data on reset:", e);
    }
    window.location.reload();
  }, []);

  const triggerImageUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImageFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawBase64 = reader.result as string;
        try {
          const compressed = await compressImage(rawBase64);
          setAttachedImage(compressed);
        } catch (err) {
          setAttachedImage(rawBase64);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [setAttachedImage]);

  const refreshStoryteller = useCallback(async (directive?: string) => {
    await handleUpdateStoryLog(directive || "", aiMode, messages, characters, groupChats);
  }, [handleUpdateStoryLog, aiMode, messages, characters, groupChats]);

  const startCallWithActiveChar = useCallback((type: "phone" | "in_person" = "phone") => {
    handleStartCall(activeChar, type);
  }, [activeChar, handleStartCall]);

  const startSeductionWithActiveChar = useCallback(() => {
    if (activeChar) {
      handleStartSeduction(activeChar);
    }
  }, [activeChar, handleStartSeduction]);

  // Render Onboarding Profile if no profile exists
  if (!userProfile) {
    return (
      <OnboardingProfile
        isSavingProfile={isSavingProfile}
        setupStage={setupStage}
        profileName={profileName}
        setProfileName={setProfileName}
        profileAge={profileAge}
        setProfileAge={setProfileAge}
        profileAttractiveness={profileAttractiveness}
        setProfileAttractiveness={setProfileAttractiveness}
        profileTraits={profileTraits}
        setProfileTraits={setProfileTraits}
        profileBio={profileBio}
        setProfileBio={setProfileBio}
        isEvaluatingPhoto={isEvaluatingPhoto}
        profilePhoto={profilePhoto}
        setProfilePhoto={setProfilePhoto}
        handlePhotoUploadAndEvaluation={handlePhotoUploadAndEvaluation}
        evaluationError={evaluationError}
        faceScore={faceScore}
        setFaceScore={setFaceScore}
        profileFace={profileFace}
        setProfileFace={setProfileFace}
        chestScore={chestScore}
        setChestScore={setChestScore}
        profileChest={profileChest}
        setProfileChest={setProfileChest}
        waistScore={waistScore}
        setWaistScore={setWaistScore}
        profileWaist={profileWaist}
        setProfileWaist={setProfileWaist}
        hipsScore={hipsScore}
        setHipsScore={setHipsScore}
        profileHips={profileHips}
        setProfileHips={setProfileHips}
        vaginaScore={vaginaScore}
        setVaginaScore={setVaginaScore}
        profileVagina={profileVagina}
        setProfileVagina={setProfileVagina}
        setProfileIntimate={setProfileIntimate}
        anusScore={anusScore}
        setAnusScore={setAnusScore}
        profileAnus={profileAnus}
        setProfileAnus={setProfileAnus}
        legsScore={legsScore}
        setLegsScore={setLegsScore}
        profileLegs={profileLegs}
        setProfileLegs={setProfileLegs}
        profileOverall={profileOverall}
        setProfileOverall={setProfileOverall}
        profileDetailedAnalysis={profileDetailedAnalysis}
        profileImageSceneDescription={profileImageSceneDescription}
        profilePlotContext={profilePlotContext}
        profileFormError={profileFormError}
        handleSaveProfile={handleSaveProfile}
      />
    );
  }

  return (
    <div id="app-root" className="min-h-screen bg-neutral-950 text-neutral-100 font-sans flex flex-col overflow-hidden relative">
      
      {/* Visual Overlay Notifications */}
      <AnimatePresence>
        {gossipNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-amber-500/90 text-neutral-950 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-md border border-amber-300 font-semibold text-xs"
          >
            <Radio className="w-5 h-5 animate-pulse shrink-0" />
            <div>{gossipNotification}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main App Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/20 shrink-0">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              <span className="hidden xs:inline">Интерактивная</span> ролевая переписка
              <span className="hidden sm:inline-block text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono font-medium">v2.0</span>
            </h1>
            <p className="hidden sm:flex text-[10px] text-neutral-400 items-center gap-1.5 select-none mt-0.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${isLoading ? "bg-amber-400 animate-ping" : "bg-emerald-500 animate-pulse"}`}></span>
              <span>{isLoading ? `ИИ-Анализ и Генерация...` : "Система: Активна и в порядке"}</span>
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          <div className="relative shrink-0">
            <select
              value={aiMode}
              onChange={(e) => setAiMode(e.target.value as any)}
              className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-lg px-2 py-1.5 text-[10px] sm:text-xs font-semibold text-neutral-300 focus:outline-none focus:border-indigo-500 cursor-pointer"
              title="Режим искусственного интеллекта"
            >
              <option value="standard">🤖 Обычный (Flash)</option>
              <option value="high_thinking">🧠 Мышление (Pro)</option>
              <option value="low_latency">⚡ Быстрый (Lite)</option>
            </select>
          </div>

          <button
            onClick={openProfileModal}
            title="Ваш Профиль"
            className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-semibold rounded-lg border border-neutral-800 transition-all cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Герой: {userProfile?.name}</span>
          </button>

          <button
            onClick={handleResetGame}
            title="Начать всё сначала"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-400 text-xs font-semibold rounded-lg transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Начать заново</span>
          </button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* PANEL 1: Left Column - Character Selection & Settings */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          openCharacterModal={openCharacterModal}
          setShowGroupModal={setShowGroupModal}
          groupChats={groupChats}
          selectedChatId={selectedChatId}
          setSelectedChatId={setSelectedChatId}
          messages={messages}
          characters={characters}
          gameClock={gameClock}
          currentLocation={currentLocation}
        />

        {/* PANEL 2: Central Column - Chat View or Scenario deck */}
        <main className="flex-1 flex flex-col bg-neutral-950 overflow-hidden relative">
          
          {/* Mobile Bottom Tab Selection for small screen devices */}
          <div className="md:hidden flex border-b border-neutral-800 p-1 bg-neutral-900/50 shrink-0">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                activeTab === "chat" ? "bg-neutral-800 text-white" : "text-neutral-400"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Чаты</span>
            </button>
            <button
              onClick={() => setActiveTab("map")}
              className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                activeTab === "map" ? "bg-neutral-800 text-white" : "text-neutral-400"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Карта</span>
            </button>
            <button
              onClick={() => setActiveTab("story")}
              className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                activeTab === "story" ? "bg-neutral-800 text-white" : "text-neutral-400"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Сюжет</span>
            </button>
            <button
              onClick={() => setActiveTab("lore")}
              className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                activeTab === "lore" ? "bg-neutral-800 text-white" : "text-neutral-400"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Сплетни</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg flex flex-col items-center gap-0.5 transition-all ${
                activeTab === "profile" ? "bg-neutral-800 text-white" : "text-neutral-400"
              }`}
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Профиль</span>
            </button>
          </div>

          {activeTab === "chat" ? (
            /* --- ACTIVE VIEW: CHAT INTERFACE --- */
            <ChatView
              activeGroup={activeGroup}
              activeChar={activeChar}
              activeGroupParticipants={activeGroupParticipants}
              characters={characters}
              groupChats={groupChats}
              userProfile={userProfile}
              selectedChatId={selectedChatId}
              setSelectedChatId={setSelectedChatId}
              displayedChatMessages={displayedChatMessages}
              isLoading={isLoading}
              systemStatusMessage={systemStatusMessage}
              systemError={systemError}
              setSystemError={setSystemError}
              attachedImage={attachedImage}
              setAttachedImage={setAttachedImage}
              inputText={inputText}
              setInputText={setInputText}
              sendAsNarrator={sendAsNarrator}
              setSendAsNarrator={setSendAsNarrator}
              sendAsCharacter={sendAsCharacter}
              setSendAsCharacter={setSendAsCharacter}
              isVoiceMode={isVoiceMode}
              setIsVoiceMode={setIsVoiceMode}
              currentCommMode={currentCommMode}
              handleSwitchCommMode={handleSwitchCommMode}
              groupResponders={groupResponders}
              setGroupResponders={setGroupResponders}
              quickReplies={quickReplies}
              chatEndRef={chatEndRef}
              fileInputRef={fileInputRef}
              handleImageFile={handleImageFile}
              triggerImageUpload={triggerImageUpload}
              handleSendMessage={handleSendMessage}
              handleDeleteMessage={handleDeleteMessage}
              setZoomImageUrl={setZoomImageUrl}
              handleSendSuggestedGreeting={handleSendSuggestedGreeting}
              handleCreateLiveMeetingEvent={handleCreateLiveMeetingEvent}
              setShowChatSwitcherModal={setShowChatSwitcherModal}
              setShowCharInfoModal={setShowCharInfoModal}
              handleFetchThoughts={handleFetchThoughts}
              handleStartCall={startCallWithActiveChar}
              handleStartSeduction={startSeductionWithActiveChar}
              openCharacterModal={openCharacterModal}
              setShowGroupModal={setShowGroupModal}
            />
          ) : activeTab === "map" ? (
            <CityMap 
              currentLocation={currentLocation}
              onTravel={handleTravel}
              gameClock={gameClock}
              maxSuspicion={maxSuspicion}
              onUpdateSuspicion={setMaxSuspicion}
              characters={characters}
              sharedFacts={sharedFacts}
              onAddGossip={handleAddGossip}
              onResetGame={handleResetGame}
            />
          ) : activeTab === "story" ? (
            <StoryView
              isStoryLoading={isStoryLoading}
              storyLog={storyLog}
              refreshStoryteller={refreshStoryteller}
            />
          ) : activeTab === "lore" ? (
            <LoreView
              characters={characters}
              sharedFacts={sharedFacts}
              setSharedFacts={setSharedFacts}
              rumorLogs={rumorLogs}
              setRumorLogs={setRumorLogs}
              setGossipNotification={setGossipNotification}
              propagateRumors={propagateRumors}
              gossipConnections={GOSSIP_CONNECTIONS}
            />
          ) : (
            /* --- ACTIVE VIEW: USER PROFILE & SETTINGS (MOBILE) --- */
            <ProfileView
              userProfile={userProfile}
              profileDetailedAnalysis={profileDetailedAnalysis}
              profileImageSceneDescription={profileImageSceneDescription}
              profilePlotContext={profilePlotContext}
              openEditProfile={openProfileModal}
              handleResetData={handleResetGame}
              onUpdateWardrobe={handleUpdateWardrobe}
              currentLocation={currentLocation}
              gameClock={gameClock}
              setGameClock={setGameClock}
            />
          )}

        </main>

        {/* PANEL 3: Right Column - Gossip radar panel (Desktop only) */}
        <aside className="w-80 border-l border-neutral-800 bg-neutral-900/10 flex flex-col shrink-0 hidden lg:flex overflow-y-auto p-4 space-y-4 custom-scrollbar">
          
          <div className="space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 select-none">
              <Radio className="w-4 h-4 text-amber-500 animate-pulse shrink-0" />
              <span>Мировая Память</span>
            </h3>
            <p className="text-[10px] text-neutral-500 leading-relaxed">
              Факты циркулируют между людьми. Сосед дядя Толя не узнает ваши дела с работы, если только Сергей не расскажет их ему напрямую в общей группе!
            </p>
          </div>

          {/* Quick Info User Profile card inside sidebar */}
          <div className="bg-neutral-900 border border-neutral-800 p-3.5 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5 mb-1">
              <span className="font-bold text-neutral-200 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                Личность Игрока
              </span>
              <button onClick={openProfileModal} className="text-[10px] text-indigo-400 hover:underline">
                Изм.
              </button>
            </div>
            <div className="flex gap-2.5 items-start">
              {userProfile && userProfile.photo && (
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-neutral-800 shrink-0">
                  <img src={userProfile.photo} alt="GG" className="w-full h-full object-cover" />
                </div>
              )}
              {userProfile ? (
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-neutral-300"><strong>Имя:</strong> {userProfile.name} ({userProfile.gender}, {userProfile.age} л.)</p>
                  <p className="text-[11px] text-neutral-400 truncate"><strong>Черты:</strong> {userProfile.traits}</p>
                  <p className="text-[11px] text-rose-400 font-semibold mt-0.5"><strong>Привлекательность:</strong> {userProfile.attractiveness ?? 80}%</p>
                </div>
              ) : (
                <div className="min-w-0 flex-1 text-neutral-500 text-[11px]">Профиль не создан</div>
              )}
            </div>
          </div>

          {/* Secret Thoughts & Motives of Active Character */}
          {activeChar && (
            <div className="bg-neutral-900 border border-neutral-800 p-3.5 rounded-xl space-y-2 text-xs flex flex-col shrink-0 shadow-md">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5 mb-1">
                <span className="font-bold text-neutral-200 flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Мысли: {activeChar.name}</span>
                </span>
                <button
                  onClick={() => fetchThoughtsForCharacter(activeChar.id)}
                  disabled={!!charThoughtsLoading[activeChar.id]}
                  className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 disabled:opacity-50 cursor-pointer font-bold shrink-0"
                  title="Обновить мысли и тайные мотивы"
                >
                  {charThoughtsLoading[activeChar.id] ? "Чтение..." : "Считать"}
                </button>
              </div>

              {charThoughtsLoading[activeChar.id] ? (
                <div className="py-4 text-center space-y-2">
                  <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-[10px] text-neutral-500 animate-pulse">Проникаем в подсознание...</p>
                </div>
              ) : charThoughts[activeChar.id] ? (
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                  <div>
                    <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wide block">💭 Внутренний монолог</span>
                    <p className="text-[10.5px] text-neutral-300 italic leading-relaxed bg-neutral-950/40 p-2 rounded-lg border border-neutral-800/40 mt-0.5">
                      «{charThoughts[activeChar.id].thoughts}»
                    </p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wide block">🎯 Скрытые мотивы и цели</span>
                    <p className="text-[10.5px] text-neutral-300 leading-normal mt-0.5">
                      {charThoughts[activeChar.id].motives}
                    </p>
                  </div>
                  {charThoughts[activeChar.id].visualAttitude && (
                    <div>
                      <span className="text-[9px] font-bold text-rose-400 uppercase tracking-wide block">🍓 Взгляд на тело ГГ</span>
                      <p className="text-[10.5px] text-neutral-300 leading-normal mt-0.5">
                        {charThoughts[activeChar.id].visualAttitude}
                      </p>
                    </div>
                  )}
                  {charThoughts[activeChar.id].nextActionPlan && (
                    <div>
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wide block">♟️ План действий</span>
                      <p className="text-[10.5px] text-neutral-300 leading-normal mt-0.5">
                        {charThoughts[activeChar.id].nextActionPlan}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-2 text-center text-[10px] text-neutral-500 space-y-1.5 leading-normal">
                  <p>Мысли персонажа еще не прочитаны или изменились после диалога.</p>
                  <button
                    onClick={() => fetchThoughtsForCharacter(activeChar.id)}
                    className="w-full py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/25 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                  >
                    Считать мысли 🧠
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Active rumor radar inside sidebar */}
          <div className="space-y-2 flex-1 flex flex-col min-h-0">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 select-none">
              Активные факты в мире ({sharedFacts.length})
            </h4>

            {sharedFacts.length === 0 ? (
              <div className="bg-neutral-950/40 border border-neutral-800/40 p-5 rounded-xl text-center text-[10px] text-neutral-500 leading-relaxed flex-1 flex flex-col items-center justify-center">
                <Radio className="w-5 h-5 text-neutral-700 mb-1.5" />
                <span>База воспоминаний пуста. Вбросьте слух во вкладке «Сплетни»!</span>
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto pr-1 flex-1 custom-scrollbar">
                {sharedFacts.map(fact => {
                  return (
                    <div
                      key={fact.id}
                      className="bg-neutral-900 border border-neutral-800/60 p-2.5 rounded-lg flex flex-col gap-1 relative group text-xs"
                    >
                      <button
                        onClick={() => setSharedFacts(prev => prev.filter(f => f.id !== fact.id))}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-red-400 p-0.5 rounded transition-all"
                        title="Удалить слух"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <p className="text-[11px] text-neutral-200 pr-3.5 leading-normal">
                        {fact.text}
                      </p>
                      
                      <div className="flex items-center justify-between text-[8px] text-neutral-500 mt-1">
                        <span className="text-indigo-400">
                          {fact.group === "Все" ? "Глобальный" : `Круг: ${fact.group}`}
                        </span>
                        <span>{fact.timestamp}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </aside>

      </div>

      {/* MODAL 1: Character Add / Edit Form */}
      <AddCharacterModal
        isOpen={showCharModal}
        onClose={() => setShowCharModal(false)}
        editingCharId={editingCharId}
        charName={charName}
        setCharName={setCharName}
        charRole={charRole}
        setCharRole={setCharRole}
        charGroup={charGroup}
        setCharGroup={setCharGroup}
        charPersonality={charPersonality}
        setCharPersonality={setCharPersonality}
        charAttitude={charAttitude}
        setCharAttitude={setCharAttitude}
        charSpeech={charSpeech}
        setCharSpeech={setCharSpeech}
        charGreeting={charGreeting}
        setCharGreeting={setCharGreeting}
        charTrust={charTrust}
        setCharTrust={setCharTrust}
        charLove={charLove}
        setCharLove={setCharLove}
        charLust={charLust}
        setCharLust={setCharLust}
        charAnger={charAnger}
        setCharAnger={setCharAnger}
        charFetishesText={charFetishes}
        setCharFetishesText={setCharFetishes}
        charInclinationsText={charInclinations}
        setCharInclinationsText={setCharInclinations}
        charPenisSize={charPenisSize}
        setCharPenisSize={setCharPenisSize}
        charBallFullness={charBallFullness}
        setCharBallFullness={setCharBallFullness}
        handleSaveCharacter={handleSaveCharacter}
      />

      {/* MODAL 2: Create Group Modal */}
      <CreateGroupModal
        isOpen={showGroupModal}
        onClose={() => setShowGroupModal(false)}
        characters={characters}
        handleCreateGroup={handleCreateGroup}
      />

      {/* MODAL 3: Photo Zoom View */}
      <AnimatePresence>
        {zoomImageUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
            <button
              onClick={() => setZoomImageUrl(null)}
              className="absolute top-4 right-4 p-2 bg-neutral-800/85 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-xl backdrop-blur-md cursor-pointer transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-[90vw] max-h-[90vh] rounded-xl overflow-hidden border border-neutral-800 shadow-2xl"
            >
              <img src={zoomImageUrl} alt="Zoomed" className="object-contain max-h-[90vh]" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: User Profile Editing */}
      <UserProfileEditor
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        userProfile={userProfile}
        profileName={profileName}
        setProfileName={setProfileName}
        profilePhoto={profilePhoto}
        setProfilePhoto={setProfilePhoto}
        isEvaluatingPhoto={isEvaluatingPhoto}
        evaluationError={evaluationError}
        handlePhotoUploadAndEvaluation={handlePhotoUploadAndEvaluation}
        profileAge={profileAge}
        setProfileAge={setProfileAge}
        profileAttractiveness={profileAttractiveness}
        setProfileAttractiveness={setProfileAttractiveness}
        profileTraits={profileTraits}
        setProfileTraits={setProfileTraits}
        profileBio={profileBio}
        setProfileBio={setProfileBio}
        faceScore={faceScore}
        setFaceScore={setFaceScore}
        profileFace={profileFace}
        setProfileFace={setProfileFace}
        chestScore={chestScore}
        setChestScore={setChestScore}
        profileChest={profileChest}
        setProfileChest={setProfileChest}
        waistScore={waistScore}
        setWaistScore={setWaistScore}
        profileWaist={profileWaist}
        setProfileWaist={setProfileWaist}
        hipsScore={hipsScore}
        setHipsScore={setHipsScore}
        profileHips={profileHips}
        setProfileHips={setProfileHips}
        vaginaScore={vaginaScore}
        setVaginaScore={setVaginaScore}
        profileVagina={profileVagina}
        setProfileVagina={setProfileVagina}
        setProfileIntimate={setProfileIntimate}
        anusScore={anusScore}
        setAnusScore={setAnusScore}
        profileAnus={profileAnus}
        setProfileAnus={setProfileAnus}
        legsScore={legsScore}
        setLegsScore={setLegsScore}
        profileLegs={profileLegs}
        setProfileLegs={setProfileLegs}
        profileOverall={profileOverall}
        setProfileOverall={setProfileOverall}
        profileDetailedAnalysis={profileDetailedAnalysis}
        profileImageSceneDescription={profileImageSceneDescription}
        profilePlotContext={profilePlotContext}
        handleSaveProfile={handleSaveProfile}
        handleResetData={handleResetGame}
      />

      {/* MODAL: Interactive Seduction & Sex Scene (21+ adult RPG) */}
      <SeductionModal
        activeSeductionChar={activeSeductionChar}
        handleCloseSeduction={handleCloseSeduction}
        seductionHistory={seductionHistory}
        userProfile={userProfile}
        isSeductionLoading={isSeductionLoading}
        seductionIsFinished={seductionIsFinished}
        seductionChoices={seductionChoices}
        customSeductionInput={customSeductionInput}
        setCustomSeductionInput={setCustomSeductionInput}
        handleSeductionStep={handleSeductionStep}
      />

      {/* MODAL 5: Character Thoughts and Motives */}
      <ThoughtsModal
        isOpen={showThoughtsModal}
        onClose={() => setShowThoughtsModal(false)}
        activeChar={activeChar}
        thoughtsLoading={thoughtsLoading}
        thoughtsError={thoughtsError}
        thoughtsData={thoughtsData}
        handleFetchThoughts={handleFetchThoughts}
      />

      {/* MODAL 5B: Character Characteristics (Optimized for Mobile and Desktop with Scroll and Close) */}
      <CharacteristicsModal
        isOpen={showCharInfoModal}
        onClose={() => setShowCharInfoModal(false)}
        activeChar={activeChar}
        visibleFacts={visibleFacts}
      />

      {/* MODAL 5: Immersive Voice Call Screen Overlay */}
      <LiveVoiceCall
        activeCall={activeCall}
        activeChar={activeChar}
        currentChatMessages={currentChatMessages}
        callInputText={callInputText}
        setCallInputText={setCallInputText}
        handleSendMessage={handleSendMessage}
        handleHangupCall={handleHangupCall}
        isLoading={isLoading}
      />

      {/* Chat Switcher Modal */}
      <ChatSwitcherModal
        isOpen={showChatSwitcherModal}
        onClose={() => setShowChatSwitcherModal(false)}
        selectedChatId={selectedChatId}
        setSelectedChatId={setSelectedChatId}
        groupChats={groupChats}
        characters={characters}
        userProfile={userProfile}
        openCharacterModal={openCharacterModal}
        setShowGroupModal={setShowGroupModal}
        setActiveCall={setActiveCall}
      />

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={executeResetData}
      />

      {/* Delete Character Confirmation Modal */}
      <DeleteCharacterConfirmModal
        charIdToDelete={charIdToDelete}
        onClose={() => setCharIdToDelete(null)}
        onConfirm={executeDeleteCharacterAction}
      />

    </div>
  );
}
