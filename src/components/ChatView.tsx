import React from "react";
import { User, X, AlertTriangle, MessageSquare, Mic, Send, Plus, Users, Image as ImageIcon } from "lucide-react";
import { Character, GroupChat, Message, UserProfile } from "../types";
import { ChatHeader } from "./ChatHeader";
import { MessageItem } from "./MessageItem";

interface ChatViewProps {
  // Characters / Groups
  activeGroup: GroupChat | null;
  activeChar: Character | null;
  activeGroupParticipants: Character[];
  characters: Character[];
  groupChats: GroupChat[];
  userProfile: UserProfile | null;

  // Active chat state
  selectedChatId: string | null;
  setSelectedChatId: (id: string | null) => void;
  displayedChatMessages: Message[];
  isLoading: boolean;
  systemStatusMessage: string;
  systemError: string | null;
  setSystemError: (err: string | null) => void;

  // Attachment state
  attachedImage: string | null;
  setAttachedImage: (img: string | null) => void;

  // Form input state
  inputText: string;
  setInputText: (text: string) => void;
  sendAsNarrator: boolean;
  setSendAsNarrator: (val: boolean) => void;
  sendAsCharacter: boolean;
  setSendAsCharacter: (val: boolean) => void;
  isVoiceMode: boolean;
  setIsVoiceMode: (val: boolean) => void;
  currentCommMode: string;
  handleSwitchCommMode: (mode: string) => void;

  // Group responder configuration
  groupResponders: Record<string, string>;
  setGroupResponders: (responders: Record<string, string>) => void;

  // Quick replies
  quickReplies: Record<string, string[]>;

  // Refs and handlers
  chatEndRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleImageFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  triggerImageUpload: () => void;
  handleSendMessage: (e: React.FormEvent) => void;
  handleDeleteMessage: (id: string) => void;
  setZoomImageUrl: (url: string | null) => void;
  handleSendSuggestedGreeting: (greet: string) => void;
  handleCreateLiveMeetingEvent: () => void;

  // Header Modal Actions
  setShowChatSwitcherModal: (show: boolean) => void;
  setShowCharInfoModal: (show: boolean) => void;
  handleFetchThoughts: () => void;
  handleStartCall: () => void;
  handleStartSeduction: () => void;
  openCharacterModal: (char: Character | null) => void;
  setShowGroupModal: (val: boolean) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  activeGroup,
  activeChar,
  activeGroupParticipants,
  characters,
  groupChats,
  userProfile,
  selectedChatId,
  setSelectedChatId,
  displayedChatMessages,
  isLoading,
  systemStatusMessage,
  systemError,
  setSystemError,
  attachedImage,
  setAttachedImage,
  inputText,
  setInputText,
  sendAsNarrator,
  setSendAsNarrator,
  sendAsCharacter,
  setSendAsCharacter,
  isVoiceMode,
  setIsVoiceMode,
  currentCommMode,
  handleSwitchCommMode,
  groupResponders,
  setGroupResponders,
  quickReplies,
  chatEndRef,
  fileInputRef,
  handleImageFile,
  triggerImageUpload,
  handleSendMessage,
  handleDeleteMessage,
  setZoomImageUrl,
  handleSendSuggestedGreeting,
  handleCreateLiveMeetingEvent,
  setShowChatSwitcherModal,
  setShowCharInfoModal,
  handleFetchThoughts,
  handleStartCall,
  handleStartSeduction,
  openCharacterModal,
  setShowGroupModal
}) => {
  return (
    <div id="chat-view-root" className="flex-1 flex flex-col min-w-0 bg-neutral-950 overflow-hidden relative">
      
      {/* Horizontal Chat Selector for Mobile (visible only on mobile) */}
      <div id="mobile-horizontal-chat-selector" className="md:hidden flex items-center gap-2.5 p-2 bg-neutral-950 border-b border-neutral-850 overflow-x-auto shrink-0 scrollbar-none select-none">
        {/* Create Actions inside mobile menu */}
        <button
          onClick={() => openCharacterModal(null)}
          title="Добавить персонажа"
          className="w-9 h-9 rounded-xl bg-neutral-900 hover:bg-neutral-850 flex items-center justify-center text-indigo-400 border border-neutral-800 shrink-0 cursor-pointer active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowGroupModal(true)}
          title="Создать группу"
          className="w-9 h-9 rounded-xl bg-neutral-900 hover:bg-neutral-850 flex items-center justify-center text-indigo-400 border border-neutral-800 shrink-0 cursor-pointer active:scale-95 transition-all"
        >
          <Users className="w-4 h-4" />
        </button>
        <div className="w-[1px] h-6 bg-neutral-800 shrink-0 mx-1"></div>

        {groupChats.map(group => {
          const isSelected = group.id === selectedChatId;
          return (
            <button
              key={group.id}
              onClick={() => setSelectedChatId(group.id)}
              className={`relative shrink-0 flex flex-col items-center gap-0.5 p-1 rounded-xl transition-all cursor-pointer ${
                isSelected 
                  ? "bg-indigo-600/15 border border-indigo-500/25 text-white" 
                  : "border border-transparent text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${group.avatarColor} flex items-center justify-center text-white font-extrabold text-[10px] shadow-sm`}>
                {group.name.substring(0, 2).toUpperCase()}
              </div>
              <span className="text-[8px] max-w-[45px] truncate font-semibold mt-0.5">
                {group.name}
              </span>
            </button>
          );
        })}

        {characters.map(char => {
          const isSelected = char.id === selectedChatId;
          return (
            <button
              key={char.id}
              onClick={() => setSelectedChatId(char.id)}
              className={`relative shrink-0 flex flex-col items-center gap-0.5 p-1 rounded-xl transition-all cursor-pointer ${
                isSelected 
                  ? "bg-indigo-600/15 border border-indigo-500/25 text-white" 
                  : "border border-transparent text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${char.avatarColor} flex items-center justify-center text-white font-bold text-[12px] shadow-sm relative`}>
                {char.name[0]}
                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-neutral-900 ${
                  char.status === "В сети" ? "bg-emerald-500" :
                  char.status === "Занят" ? "bg-amber-500" :
                  char.status === "Играет" ? "bg-purple-500" :
                  char.status === "Печатает..." ? "bg-cyan-500 animate-pulse" : "bg-neutral-500"
                }`}></span>
              </div>
              <span className="text-[8px] max-w-[45px] truncate font-semibold mt-0.5">
                {char.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Top Slider Horizontal Bar with Avatars for quick access (Desktop) */}
      <div id="desktop-horizontal-chat-avatars" className="hidden lg:flex items-center gap-2 p-2 border-b border-neutral-850 bg-neutral-900/10 overflow-x-auto shrink-0 select-none custom-scrollbar">
        {characters.map((char) => {
          const isSelected = selectedChatId === char.id;
          return (
            <button
              key={char.id}
              onClick={() => setSelectedChatId(char.id)}
              className={`relative shrink-0 flex flex-col items-center gap-0.5 p-1 rounded-xl transition-all cursor-pointer ${
                isSelected 
                  ? "bg-indigo-600/15 border border-indigo-500/25 text-white" 
                  : "border border-transparent text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${char.avatarColor} flex items-center justify-center text-white font-bold text-[12px] shadow-sm relative`}>
                {char.name[0]}
                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-neutral-900 ${
                  char.status === "В сети" ? "bg-emerald-500" :
                  char.status === "Занят" ? "bg-amber-500" :
                  char.status === "Играет" ? "bg-purple-500" :
                  char.status === "Печатает..." ? "bg-cyan-500 animate-pulse" : "bg-neutral-500"
                }`}></span>
              </div>
              <span className="text-[8px] max-w-[45px] truncate font-semibold mt-0.5">
                {char.name}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Chat Header */}
      <ChatHeader
        activeGroup={activeGroup}
        activeChar={activeChar}
        activeGroupParticipants={activeGroupParticipants}
        setShowChatSwitcherModal={setShowChatSwitcherModal}
        setShowCharInfoModal={setShowCharInfoModal}
        handleFetchThoughts={handleFetchThoughts}
        handleStartCall={handleStartCall}
        handleStartSeduction={handleStartSeduction}
        openCharacterModal={openCharacterModal}
      />

      {/* Segmented Control for Communication Modes */}
      {(activeGroup || activeChar) && (
        <div className="px-4 py-2 bg-neutral-900/40 border-b border-neutral-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">
              ГДЕ ИДЕТ ОБЩЕНИЕ:
            </span>
            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wide border flex items-center gap-1.5 ${
              currentCommMode === "live"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 animate-pulse"
                : currentCommMode === "call"
                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/25"
                : "bg-blue-500/10 text-blue-400 border-blue-500/25"
            }`}>
              <span className="relative flex h-1.5 w-1.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  currentCommMode === "live" ? "bg-emerald-400" : currentCommMode === "call" ? "bg-indigo-400" : "bg-blue-400"
                }`}></span>
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                  currentCommMode === "live" ? "bg-emerald-500" : currentCommMode === "call" ? "bg-indigo-500" : "bg-blue-500"
                }`}></span>
              </span>
              {activeGroup ? (
                currentCommMode === "live" ? "Реальная встреча всей компании вживую" : "Групповой чат (Мессенджер)"
              ) : (
                currentCommMode === "live" ? "Реальный разговор вживую" : currentCommMode === "call" ? "Телефонный звонок" : "Чат телефона (Мессенджер)"
              )}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800/60 self-start sm:self-auto shadow-inner">
            <button
              onClick={() => handleSwitchCommMode("chat")}
              className={`px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentCommMode === "chat"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/25 shadow-sm font-extrabold"
                  : "text-neutral-500 hover:text-neutral-300 border border-transparent"
              }`}
            >
              <span>📱</span>
              <span>Чат</span>
            </button>
            {!activeGroup && (
              <button
                onClick={() => handleSwitchCommMode("call")}
                className={`px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentCommMode === "call"
                    ? "bg-indigo-600/20 text-indigo-400 border-indigo-500/25 shadow-sm font-extrabold"
                    : "text-neutral-500 hover:text-neutral-300 border border-transparent"
                }`}
              >
                <span>📞</span>
                <span>Звонок</span>
              </button>
            )}
            <button
              onClick={() => handleSwitchCommMode("live")}
              className={`px-3 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentCommMode === "live"
                  ? "bg-emerald-600/20 text-emerald-400 border-emerald-500/25 shadow-sm font-extrabold"
                  : "text-neutral-500 hover:text-neutral-300 border border-transparent"
              }`}
            >
              <span>👥</span>
              <span>Вживую</span>
            </button>
          </div>
        </div>
      )}

      {/* Chat Message Bubble Viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[radial-gradient(#1e1e1e_1px,transparent_1px)] [background-size:16px_16px]">
        
        {/* System Error & Diagnostics Dashboard Banner */}
        {systemError && (
          <div className="max-w-xl mx-auto my-3 bg-red-950/45 border border-red-900/60 p-4 rounded-2xl text-left space-y-2 backdrop-blur-md relative overflow-hidden shadow-xl shadow-red-950/20">
            <div className="absolute top-0 right-0 p-2">
              <button 
                onClick={() => setSystemError(null)} 
                className="text-red-400 hover:text-white transition-all cursor-pointer"
                title="Закрыть уведомление"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-500/10 rounded-xl text-red-400 shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5 animate-bounce" />
              </div>
              <div className="space-y-1 pr-6">
                <h4 className="font-bold text-xs text-red-200">⚠️ Неполадка в ИИ-подсистеме (Диагностика)</h4>
                <p className="text-[11px] text-neutral-300 leading-relaxed">
                  Нейросеть вернула ошибку при генерации ответа. Проверьте диагностические данные ниже:
                </p>
                <div className="mt-2 bg-neutral-950/80 rounded-lg p-2.5 border border-red-900/30 font-mono text-[9px] text-rose-300 select-all overflow-x-auto max-h-32 custom-scrollbar">
                  {systemError}
                </div>
                <p className="text-[10px] text-neutral-400 leading-normal pt-1.5">
                  💡 **Что делать:** Вероятно, превышена квота или отсутствует ключ API. Убедитесь, что `GEMINI_API_KEY` задан в панели Secrets в AI Studio.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Character/Group context card */}
        <div className="bg-neutral-900/40 border border-neutral-800/80 p-4 rounded-2xl max-w-xl mx-auto my-3 text-center flex flex-col items-center gap-2 backdrop-blur-md">
          {activeGroup ? (
            <>
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${activeGroup.avatarColor} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}>
                {activeGroup.name.substring(0, 2).toUpperCase()}
              </div>
              <h3 className="font-bold text-sm mt-1">{activeGroup.name}</h3>
              <p className="text-[10px] text-indigo-400 font-semibold">Групповое сюжетное приключение</p>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-sm mt-1">
                Вы общаетесь в группе с несколькими ИИ-персонажами одновременно. Выбирайте, кто ответит на ваше сообщение, или запрашивайте реплики по очереди!
              </p>
            </>
          ) : (
            activeChar && (
              <>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${activeChar.avatarColor} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}>
                  {activeChar.name[0]}
                </div>
                <h3 className="font-bold text-sm mt-1">{activeChar.name}</h3>
                <p className="text-[10px] text-indigo-400 font-semibold">{activeChar.role} • Круг «{activeChar.group}»</p>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  Подробное досье, фетиши, показатели отношений и интимные характеристики персонажа доступны по кнопке <strong className="text-indigo-400">«Досье»</strong> в верхнем меню чата.
                </p>
              </>
            )
          )}
        </div>

        {/* Empty State Screen when no messages exist */}
        {displayedChatMessages.length === 0 && (
          <div className="py-12 max-w-sm mx-auto text-center space-y-4">
            <div className="p-4 bg-neutral-900/60 rounded-2xl border border-neutral-800">
              <MessageSquare className="w-8 h-8 text-indigo-400 mx-auto opacity-50 mb-2" />
              <h4 className="font-bold text-xs text-neutral-200">Диалог пуст</h4>
              <p className="text-[11px] text-neutral-400 mt-1">
                Все переписки начинаете именно вы. Напишите сообщение ниже или воспользуйтесь подсказками, чтобы завязать беседу.
              </p>
            </div>

            {activeChar && activeChar.suggestedGreetings && activeChar.suggestedGreetings.length > 0 && (
              <div className="space-y-1.5 text-left">
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block text-center">Начать с готовой фразы:</span>
                <div className="flex flex-col gap-1.5">
                  {activeChar.suggestedGreetings.map((greet, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendSuggestedGreeting(greet)}
                      className="text-left text-xs bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-300 rounded-xl p-2.5 transition-all font-medium cursor-pointer"
                    >
                      💬 "{greet}"
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rendering Chat Messages */}
        {displayedChatMessages.map((msg) => (
          <MessageItem
            key={msg.id}
            msg={msg}
            userProfile={userProfile}
            characters={characters}
            activeChar={activeChar}
            activeGroup={activeGroup}
            onDelete={handleDeleteMessage}
            onZoomImage={setZoomImageUrl}
          />
        ))}

        {/* Bot Typing Simulator & Detailed System Loading Feedback */}
        {isLoading && (
          <div className="flex justify-start items-center gap-2.5">
            <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-2xl rounded-bl-none px-4 py-3 shadow-md space-y-2 max-w-sm animate-pulse">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">ИИ-Собеседник генерирует ответ...</span>
              </div>
              
              <p className="text-[11px] text-neutral-300 font-medium">
                {systemStatusMessage || "Анализ контекста и генерация реплики..."}
              </p>

              <div className="flex items-center gap-1.5 pt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Attached Image or Video Preview bar */}
      {attachedImage && (
        <div className="px-4 py-2 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-700">
              {attachedImage.startsWith("data:video/") ? (
                <video src={attachedImage} className="w-full h-full object-cover" muted playsInline />
              ) : (
                <img src={attachedImage} alt="Preview" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="text-xs">
              <div className="font-semibold text-neutral-200">
                {attachedImage.startsWith("data:video/") ? "Видео прикреплено" : "Изображение прикреплено"}
              </div>
              <div className="text-[10px] text-neutral-400">
                {attachedImage.startsWith("data:video/") ? "Персонаж проанализирует это видео в ответе" : "Персонаж проанализирует это фото в ответе"}
              </div>
            </div>
          </div>
          <button
            onClick={() => setAttachedImage(null)}
            className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-lg transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Chat Input & Controller Bar */}
      <div className="border-t border-neutral-850 bg-neutral-900/30 shrink-0 flex flex-col gap-1">
        
        {/* Narrator/Hero/NPC Writer Mode Toggle */}
        <div className="px-4 py-1.5 bg-neutral-950/40 border-b border-neutral-850 flex items-center justify-between text-[10px] flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-neutral-500 font-bold uppercase select-none">Вы пишете как:</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSendAsNarrator(false);
                  setSendAsCharacter(false);
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
                  !sendAsNarrator && !sendAsCharacter
                    ? "bg-indigo-600/15 text-indigo-400 border-indigo-500/30 font-extrabold"
                    : "bg-transparent text-neutral-500 border-transparent hover:text-neutral-300"
                }`}
              >
                <User className="w-3 h-3" />
                <span>Герой ({userProfile?.name})</span>
              </button>

              {!activeGroup && activeChar && (
                <button
                  type="button"
                  onClick={() => {
                    setSendAsNarrator(false);
                    setSendAsCharacter(true);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
                    sendAsCharacter
                      ? "bg-pink-500/15 text-pink-400 border-pink-500/30 font-extrabold"
                      : "bg-transparent text-neutral-500 border-transparent hover:text-neutral-300"
                  }`}
                >
                  <span>💬</span>
                  <span>{activeChar.name} (Реплика ИИ)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSendAsNarrator(true);
                  setSendAsCharacter(false);
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
                  sendAsNarrator
                    ? "bg-amber-500/15 text-amber-400 border-amber-500/30 font-extrabold"
                    : "bg-transparent text-neutral-500 border-transparent hover:text-neutral-300"
                }`}
              >
                <span>🎭</span>
                <span>Рассказчик (Сюжет)</span>
              </button>
            </div>
          </div>
          {sendAsNarrator && (
            <span className="text-[9px] text-amber-500 animate-pulse font-semibold">
              ✨ Свободная корректировка сцены и поведения персонажей!
            </span>
          )}
          {sendAsCharacter && (
            <span className="text-[9px] text-pink-400 animate-pulse font-semibold">
              🗣️ Напишите реплику за {activeChar?.name}, чтобы увидеть реакцию героини!
            </span>
          )}
          {!activeGroup && currentCommMode !== "live" && (
            <button
              type="button"
              onClick={handleCreateLiveMeetingEvent}
              className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 rounded-md text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1.5 md:ml-auto"
              title="Начать личную встречу через Рассказчика"
            >
              <span>🤝</span>
              <span>Устроить встречу вживую</span>
            </button>
          )}
        </div>

        {/* Group Chat responder control row */}
        {activeGroup && (
          <div className="px-4 py-2 bg-neutral-950/80 border-b border-neutral-850 flex flex-wrap items-center gap-2 text-[10px]">
            <span className="text-neutral-400 font-bold uppercase shrink-0">Кто ответит?</span>
            <button
              onClick={() => {
                setGroupResponders({ ...groupResponders, [activeGroup.id]: "auto" });
              }}
              className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold cursor-pointer transition-all ${
                (groupResponders[activeGroup.id] || "auto") === "auto"
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-neutral-200"
              }`}
            >
              🤖 Авто-выбор ИИ
            </button>

            {activeGroupParticipants.map(participant => (
              <button
                key={participant.id}
                onClick={() => {
                  setGroupResponders({ ...groupResponders, [activeGroup.id]: participant.id });
                }}
                className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold cursor-pointer transition-all ${
                  groupResponders[activeGroup.id] === participant.id
                    ? "bg-indigo-600 text-white border-indigo-500"
                    : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-neutral-200"
                }`}
              >
                🗣️ {participant.name}
              </button>
            ))}
          </div>
        )}

        {/* Quick Replies Suggestions */}
        {selectedChatId && quickReplies[selectedChatId] && quickReplies[selectedChatId].length > 0 && (
          <div className="px-4 py-2 bg-neutral-950/20 border-b border-neutral-850/60 flex flex-col gap-1.5 text-xs">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
              💡 Предлагаемые быстрые ответы ГГ:
            </span>
            <div className="flex flex-wrap gap-2">
              {quickReplies[selectedChatId].map((replyText, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInputText(replyText)}
                  className="px-3.5 py-2 bg-indigo-600/10 hover:bg-indigo-600/25 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-300 hover:text-indigo-200 rounded-xl transition-all font-semibold text-xs text-left cursor-pointer truncate max-w-full"
                  title={replyText}
                >
                  {replyText}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar Form */}
        <form onSubmit={(e) => handleSendMessage(e)} className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            
            {/* Photo & Video Attachment Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageFile}
              accept="image/*,video/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={triggerImageUpload}
              title="Прикрепить изображение или видео"
              className="p-3 bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-indigo-400 rounded-xl border border-neutral-800 transition-all cursor-pointer shrink-0"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            {/* Text Input Container with Dynamic Label */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  sendAsNarrator
                    ? "Опишите событие/действие от лица Рассказчика... (например: 'Внезапно гаснет свет...')"
                    : sendAsCharacter
                      ? `Напишите реплику или действие за ${activeChar?.name}...`
                      : isVoiceMode
                        ? "Запись голосового (введите текст, который вы скажете)..."
                        : activeGroup 
                          ? `Написать в группу "${activeGroup.name}"...`
                          : `Написать сообщение для ${activeChar?.name}...`
                }
                className={`w-full bg-neutral-900 border ${
                  sendAsNarrator
                    ? "border-amber-500/60 focus:border-amber-500 focus:ring-amber-500/20"
                    : sendAsCharacter
                      ? "border-pink-500/60 focus:border-pink-500 focus:ring-pink-500/20"
                      : isVoiceMode 
                        ? "border-amber-500/50 focus:border-amber-500 focus:ring-amber-500/20" 
                        : "border-neutral-850 focus:border-indigo-500 focus:ring-indigo-500/20"
                } rounded-xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 placeholder-neutral-500 text-neutral-100 font-serif italic`}
              />
              
              {/* Voice or Narrator or Character mode visual icon indicator inside input */}
              {isVoiceMode && !sendAsNarrator && !sendAsCharacter && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                </span>
              )}
              {sendAsNarrator && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                </span>
              )}
              {sendAsCharacter && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500"></span>
                </span>
              )}
            </div>

            {/* Toggle Voice Simulation Button */}
            <button
              type="button"
              onClick={() => {
                setSendAsNarrator(false);
                setSendAsCharacter(false);
                setIsVoiceMode(!isVoiceMode);
              }}
              title={isVoiceMode ? "Переключить на текстовое" : "Переключить на голосовое"}
              className={`p-3 rounded-xl border transition-all cursor-pointer shrink-0 ${
                isVoiceMode && !sendAsNarrator && !sendAsCharacter
                  ? "bg-amber-500/10 border-amber-500 text-amber-400 hover:bg-amber-500/20"
                  : "bg-neutral-900 border-neutral-850 text-neutral-400 hover:text-amber-500 hover:bg-neutral-800"
              }`}
            >
              <Mic className="w-5 h-5" />
            </button>

            {/* Send Button */}
            <button
              type="submit"
              disabled={(!inputText.trim() && !attachedImage) || isLoading}
              className={`p-3 text-white rounded-xl shadow-lg transition-all cursor-pointer shrink-0 ${
                sendAsNarrator
                  ? "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400"
                  : sendAsCharacter
                    ? "bg-gradient-to-r from-pink-600 to-pink-500 hover:from-pink-500 hover:to-pink-400"
                    : "bg-indigo-600 hover:bg-indigo-500"
              } disabled:bg-neutral-850 disabled:text-neutral-600`}
            >
              {sendAsNarrator ? <span>🎭</span> : sendAsCharacter ? <span>🗣️</span> : <Send className="w-5 h-5" />}
            </button>

          </div>

          {/* Input helper line */}
          <div className="flex items-center justify-between px-1 text-[9px] text-neutral-500 select-none">
            <span>
              {sendAsNarrator
                ? "🎭 Вмешательство рассказчика: ИИ сразу отреагирует на описанное вами событие!"
                : sendAsCharacter
                  ? `🗣️ От лица ${activeChar?.name}: Вы пишете его реплику, а Героиня мгновенно ответит!`
                  : isVoiceMode 
                    ? "🎙️ Голосовой режим: Описание окружения и шумов в ответе будет расширенным!" 
                    : "💬 Обычный чат"}
            </span>
            <span>Enter для отправки</span>
          </div>
        </form>

      </div>

    </div>
  );
};
