import React from "react";
import { X, User, Mic, Send, Image as ImageIcon } from "lucide-react";
import { Character, GroupChat, UserProfile } from "../types";

interface ChatInputBarProps {
  attachedImage: string | null;
  setAttachedImage: (val: string | null) => void;
  sendAsNarrator: boolean;
  setSendAsNarrator: (val: boolean) => void;
  sendAsCharacter: boolean;
  setSendAsCharacter: (val: boolean) => void;
  userProfile: UserProfile | null;
  activeGroup?: GroupChat;
  activeChar?: Character;
  currentCommMode: "chat" | "call" | "live";
  handleCreateLiveMeetingEvent: () => void;
  groupResponders: Record<string, string>;
  setGroupResponders: (val: Record<string, string>) => void;
  activeGroupParticipants: Character[];
  quickReplies: Record<string, string[]>;
  selectedChatId: string | null;
  inputText: string;
  setInputText: (val: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleImageFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  triggerImageUpload: () => void;
  isVoiceMode: boolean;
  setIsVoiceMode: (val: boolean) => void;
  isLoading: boolean;
  handleSendMessage: (e: React.FormEvent<HTMLFormElement>) => void;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  attachedImage,
  setAttachedImage,
  sendAsNarrator,
  setSendAsNarrator,
  sendAsCharacter,
  setSendAsCharacter,
  userProfile,
  activeGroup,
  activeChar,
  currentCommMode,
  handleCreateLiveMeetingEvent,
  groupResponders,
  setGroupResponders,
  activeGroupParticipants,
  quickReplies,
  selectedChatId,
  inputText,
  setInputText,
  fileInputRef,
  handleImageFile,
  triggerImageUpload,
  isVoiceMode,
  setIsVoiceMode,
  isLoading,
  handleSendMessage,
}) => {
  return (
    <div className="border-t border-neutral-850 bg-neutral-900/30 shrink-0 flex flex-col gap-1">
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
            type="button"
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
              type="button"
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
      <form onSubmit={handleSendMessage} className="p-3 flex flex-col gap-2">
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
            className="p-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-indigo-400 rounded-xl border border-neutral-800 transition-all cursor-pointer shrink-0"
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
                      ? "Запись голосового (введите text, который вы скажете)..."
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
                      : "border-neutral-800 focus:border-indigo-500 focus:ring-indigo-500/20"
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
                : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-amber-500 hover:bg-neutral-800"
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
            } disabled:bg-neutral-800 disabled:text-neutral-600`}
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
  );
};
