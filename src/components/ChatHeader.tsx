import React from "react";
import { Users, MessageSquare, User, Brain, Phone, Flame, PenSquare } from "lucide-react";
import { Character, GroupChat } from "../types";

interface ChatHeaderProps {
  activeGroup?: GroupChat;
  activeChar?: Character;
  activeGroupParticipants: Character[];
  setShowChatSwitcherModal: (val: boolean) => void;
  setShowCharInfoModal: (val: boolean) => void;
  handleFetchThoughts: () => void;
  handleStartCall: (mode: "phone" | "in_person") => void;
  handleStartSeduction: (char: Character) => void;
  openCharacterModal: (id: string | null) => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  activeGroup,
  activeChar,
  activeGroupParticipants,
  setShowChatSwitcherModal,
  setShowCharInfoModal,
  handleFetchThoughts,
  handleStartCall,
  handleStartSeduction,
  openCharacterModal,
}) => {
  return (
    <div className="px-4 py-2.5 border-b border-neutral-800 bg-neutral-900/20 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {activeGroup ? (
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${activeGroup.avatarColor} flex items-center justify-center text-white font-extrabold text-sm shadow-md`}>
            {activeGroup.name.substring(0, 2).toUpperCase()}
          </div>
        ) : (
          activeChar && (
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${activeChar.avatarColor} flex items-center justify-center text-white font-bold text-base shadow-md`}>
              {activeChar.name[0]}
            </div>
          )
        )}

        <div className="min-w-0">
          <h2 className="font-bold text-xs text-neutral-50 flex items-center gap-1.5">
            {activeGroup ? activeGroup.name : activeChar?.name}
            <span className="text-[9px] px-2 py-0.5 bg-neutral-850 border border-neutral-800 text-neutral-400 rounded-full font-normal">
              {activeGroup ? "Групповой чат" : activeChar?.role}
            </span>
          </h2>
          
          <div className="text-[10px] text-neutral-400 flex items-center gap-1 mt-0.5 truncate">
            {activeGroup ? (
              <>
                <Users className="w-3 h-3 text-neutral-500 shrink-0" />
                <span className="truncate">Участники: {activeGroupParticipants.map(p => p.name).join(", ")}</span>
              </>
            ) : (
              activeChar && (
                <>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{activeChar.status}</span>
                  <span className="text-neutral-700">•</span>
                  <span className="text-indigo-400 font-semibold">{activeChar.attitude}</span>
                </>
              )
            )}
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setShowChatSwitcherModal(true)}
          className="px-2.5 py-1.5 sm:px-3 bg-indigo-600/15 border border-indigo-500/30 hover:bg-indigo-600/25 text-indigo-400 rounded-xl flex items-center gap-1.5 cursor-pointer font-bold select-none transition-all text-[11px] sm:text-xs"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Все чаты</span>
          <span className="inline xs:hidden">Чаты</span>
        </button>

        {activeChar && (
          <>
            {/* Dossier Button */}
            <button
              onClick={() => setShowCharInfoModal(true)}
              title={`Показать досье и характеристики ${activeChar.name}`}
              className="px-2.5 py-1.5 bg-indigo-600/15 hover:bg-indigo-600/30 border border-indigo-500/35 text-indigo-400 hover:text-indigo-300 rounded-xl transition-all cursor-pointer flex items-center gap-1 font-semibold text-[11px] sm:text-xs select-none animate-pulse"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Досье</span>
            </button>

            {/* Thoughts Button */}
            <button
              onClick={handleFetchThoughts}
              title={`Узнать мысли и скрытые мотивы ${activeChar.name}`}
              className="px-2.5 py-1.5 bg-purple-600/15 hover:bg-purple-600/30 border border-purple-500/35 text-purple-400 hover:text-purple-300 rounded-xl transition-all cursor-pointer flex items-center gap-1 font-semibold text-[11px] sm:text-xs select-none"
            >
              <Brain className="w-3.5 h-3.5 animate-pulse text-purple-400" />
              <span>Мысли</span>
            </button>

            {/* Call Trigger Button */}
            <button
              onClick={() => handleStartCall("phone")}
              title={`Позвонить ${activeChar.name}`}
              className="p-2 bg-indigo-600/10 hover:bg-indigo-600/25 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-xl transition-all cursor-pointer"
            >
              <Phone className="w-4 h-4" />
            </button>

            {/* Live In-person Talk Trigger Button */}
            <button
              onClick={() => handleStartCall("in_person")}
              title={`Разговор вживую с ${activeChar.name} (отыгрыш встречи)`}
              className="p-2 bg-emerald-600/10 hover:bg-emerald-600/25 border border-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded-xl transition-all cursor-pointer"
            >
              <Users className="w-4 h-4 text-emerald-400" />
            </button>

            {/* Seduction / Intimacy Trigger Button */}
            <button
              onClick={() => handleStartSeduction(activeChar)}
              title={`Интимная близость / Соблазнить ${activeChar.name}`}
              className="p-2 bg-rose-600/15 hover:bg-rose-600/30 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 hover:text-rose-300 rounded-xl transition-all cursor-pointer animate-pulse"
            >
              <Flame className="w-4 h-4 text-rose-400" />
            </button>

            {/* Manual Edit Button */}
            <button
              onClick={() => openCharacterModal(activeChar.id)}
              title="Настроить характер персонажа вручную"
              className="p-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl transition-all cursor-pointer"
            >
              <PenSquare className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
