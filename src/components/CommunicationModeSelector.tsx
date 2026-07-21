import React from "react";
import { Character, GroupChat } from "../types";

interface CommunicationModeSelectorProps {
  activeGroup?: GroupChat;
  activeChar?: Character;
  currentCommMode: "chat" | "call" | "live";
  handleSwitchCommMode: (mode: "chat" | "call" | "live") => void;
}

export const CommunicationModeSelector: React.FC<CommunicationModeSelectorProps> = ({
  activeGroup,
  activeChar,
  currentCommMode,
  handleSwitchCommMode,
}) => {
  if (!activeGroup && !activeChar) return null;

  return (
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
  );
};
