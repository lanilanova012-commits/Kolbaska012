import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Flame, X, Send } from "lucide-react";
import { Character, UserProfile } from "../types";

interface SeductionModalProps {
  activeSeductionChar: Character | null;
  handleCloseSeduction: () => void;
  seductionHistory: Array<{ role: string; content: string }>;
  userProfile: UserProfile | null;
  isSeductionLoading: boolean;
  seductionIsFinished: boolean;
  seductionChoices: string[];
  customSeductionInput: string;
  setCustomSeductionInput: (val: string) => void;
  handleSeductionStep: (text: string) => void;
}

export const SeductionModal: React.FC<SeductionModalProps> = ({
  activeSeductionChar,
  handleCloseSeduction,
  seductionHistory,
  userProfile,
  isSeductionLoading,
  seductionIsFinished,
  seductionChoices,
  customSeductionInput,
  setCustomSeductionInput,
  handleSeductionStep,
}) => {
  return (
    <AnimatePresence>
      {activeSeductionChar && (
        <div className="fixed inset-0 z-50 bg-neutral-950 flex flex-col md:flex-row overflow-hidden font-sans select-none">
          {/* Left Sidebar: Seduction Metrics & Scales */}
          <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-rose-950/40 bg-neutral-950 flex flex-col shrink-0 overflow-y-auto custom-scrollbar p-5 space-y-6 relative">
            <div className="absolute -left-20 -top-20 w-40 h-40 bg-rose-600/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-xs uppercase tracking-widest">
                <Flame className="w-4 h-4 animate-pulse" />
                <span>Интимный радар</span>
              </div>
              <button
                onClick={handleCloseSeduction}
                className="p-1 text-neutral-500 hover:text-white hover:bg-neutral-900 rounded-lg transition-all"
                title="Закончить близость"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Character Info Card */}
            <div className="bg-gradient-to-b from-neutral-900/50 to-rose-950/10 border border-rose-950/30 p-4 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${activeSeductionChar.avatarColor} flex items-center justify-center font-bold text-white shadow-md text-sm shrink-0`}>
                  {activeSeductionChar.name[0]}
                </div>
                <div className="min-w-0 text-left">
                  <h3 className="font-bold text-sm text-white truncate">{activeSeductionChar.name}</h3>
                  <p className="text-[10px] text-rose-400 font-semibold">{activeSeductionChar.role}</p>
                </div>
              </div>
              
              <p className="text-[11px] text-neutral-400 text-left italic border-t border-neutral-800/60 pt-2 leading-relaxed">
                "{activeSeductionChar.attitude || "Возбужден вашим присутствием"}"
              </p>
            </div>

            {/* Scales */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest text-left">Параметры возбуждения</h4>
              <div className="space-y-3 text-left">
                {/* Lust Scale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-rose-400">🔥 Вожделение (Lust)</span>
                    <span className="text-rose-400">{activeSeductionChar.scales?.lust || 0}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800/80">
                    <div
                      className="bg-gradient-to-r from-rose-500 to-amber-500 h-full transition-all duration-500"
                      style={{ width: `${activeSeductionChar.scales?.lust || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Intimacy Scale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-pink-400">💖 Близость (Intimacy)</span>
                    <span className="text-pink-400">{activeSeductionChar.scales?.intimacy || 0}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800/80">
                    <div
                      className="bg-gradient-to-r from-pink-500 to-rose-400 h-full transition-all duration-500"
                      style={{ width: `${activeSeductionChar.scales?.intimacy || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Love Scale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-rose-500">❤️ Любовь (Love)</span>
                    <span className="text-rose-500">{activeSeductionChar.scales?.love || 0}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800/80">
                    <div
                      className="bg-rose-500 h-full transition-all duration-500"
                      style={{ width: `${activeSeductionChar.scales?.love || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Trust Scale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-indigo-400">🤝 Доверие (Trust)</span>
                    <span className="text-indigo-400">{activeSeductionChar.scales?.trust || 0}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800/80">
                    <div
                      className="bg-indigo-500 h-full transition-all duration-500"
                      style={{ width: `${activeSeductionChar.scales?.trust || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Semen & Climax indicators */}
            <div className="border-t border-neutral-800/80 pt-4 space-y-4">
              <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest text-left">Физиологические параметры</h4>
              
              <div className="grid grid-cols-2 gap-2 text-left">
                <div className="bg-neutral-900/40 border border-neutral-800 p-2.5 rounded-xl text-center">
                  <div className="text-[9px] text-neutral-500 font-bold uppercase">Член</div>
                  <div className="text-xs font-mono font-bold text-neutral-200 mt-1">
                    {activeSeductionChar.penisSizeDiscovered ? `📏 ${activeSeductionChar.penisSize || 15} см` : "❓ Скрыт"}
                  </div>
                </div>
                <div className="bg-neutral-900/40 border border-neutral-800 p-2.5 rounded-xl text-center">
                  <div className="text-[9px] text-neutral-500 font-bold uppercase">Наполнение яиц</div>
                  <div className="text-xs font-mono font-bold text-rose-400 mt-1">
                    🍒 {activeSeductionChar.ballFullness ?? 50}%
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-left text-[11px] text-neutral-300">
                <div className="flex items-center justify-between py-1 border-b border-neutral-900">
                  <span className="text-neutral-500 font-medium">🌷 В вагину ГГ:</span>
                  <span className="font-mono font-bold text-rose-300">
                    {activeSeductionChar.ejaculatedVagina || 0} мл
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-900">
                  <span className="text-neutral-500 font-medium">🍩 В анус ГГ:</span>
                  <span className="font-mono font-bold text-rose-300">
                    {activeSeductionChar.ejaculatedAnus || 0} мл
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-900">
                  <span className="text-neutral-500 font-medium">👄 В рот ГГ:</span>
                  <span className="font-mono font-bold text-rose-300">
                    {activeSeductionChar.ejaculatedMouth || 0} мл
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-900">
                  <span className="text-neutral-500 font-medium">💦 На тело/лицо:</span>
                  <span className="font-mono font-bold text-pink-300">
                    {activeSeductionChar.ejaculatedOnPhoto || 0} мл
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-900">
                  <span className="text-neutral-500 font-medium">👉 Всего секса:</span>
                  <span className="font-mono font-bold text-indigo-300">
                    {activeSeductionChar.sexCount || 0} раз
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1"></div>

            {/* Info text */}
            <div className="text-[9px] text-neutral-600 bg-neutral-900/20 p-3 rounded-xl border border-neutral-900 text-left leading-relaxed">
              Каждое прикосновение повышает страсть. Выборы, которые вы совершаете, определяют глубину интимного оргазма.
            </div>
          </aside>

          {/* Right Main Column: Seduction Chat View & Actions */}
          <main className="flex-1 bg-neutral-950 flex flex-col overflow-hidden relative border-t md:border-t-0 border-rose-950/30">
            {/* Intimacy ambient glow background */}
            <div className="absolute right-0 bottom-0 w-96 h-96 bg-rose-600/5 rounded-full blur-[120px] pointer-events-none"></div>
            
            {/* Header */}
            <div className="p-4 bg-neutral-900/20 border-b border-rose-950/20 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <span className="text-xs font-bold text-rose-400 uppercase tracking-widest">Интерактивный сеанс близости</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-0.5 rounded-full font-bold">21+ NSFW RPG</span>
              </div>
            </div>

            {/* Chat Viewport */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar relative flex flex-col">
              <div className="space-y-4 text-left w-full">
                {seductionHistory.map((step, idx) => {
                  const isUser = step.role === "user";
                  const isNarrator = step.role === "narrator";
                  
                  if (isNarrator) {
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-rose-950/15 border border-rose-900/25 p-4 rounded-2xl text-rose-300 text-xs italic leading-relaxed text-center"
                      >
                        {step.content}
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse text-right" : "mr-auto text-left"}`}
                    >
                      {!isUser && (
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${activeSeductionChar.avatarColor} flex items-center justify-center font-bold text-white text-xs shrink-0 shadow`}>
                          {activeSeductionChar.name[0]}
                        </div>
                      )}
                      <div className="space-y-1 max-w-full">
                        <div className={`text-[10px] font-bold ${isUser ? "text-rose-400" : "text-neutral-400"}`}>
                          {isUser ? userProfile?.name : activeSeductionChar.name}
                        </div>
                        <div className={`p-3.5 rounded-2xl text-xs sm:text-xs leading-relaxed break-words whitespace-pre-wrap ${
                          isUser 
                            ? "bg-rose-600 text-white rounded-tr-none shadow-[0_2px_10px_rgba(244,63,94,0.2)]" 
                            : "bg-neutral-900 border border-neutral-800 text-neutral-100 rounded-tl-none"
                        }`}>
                          {step.content}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Pulse loader */}
                {isSeductionLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-rose-400/80 bg-rose-600/10 border border-rose-500/20 px-4 py-3 rounded-2xl max-w-sm mr-auto"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                    <span className="text-[11px] font-bold animate-pulse">
                      {activeSeductionChar.name} прикусывает губы и ласкает твоё тело...
                    </span>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Action Area: Choices grid and inputs */}
            <div className="p-4 bg-neutral-950 border-t border-rose-950/20 space-y-4 shrink-0">
              {seductionIsFinished ? (
                // Climax Finished State Screen
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-gradient-to-br from-rose-950/30 to-amber-950/20 border border-rose-500/30 p-5 rounded-2xl text-center space-y-4"
                >
                  <div className="flex justify-center text-3xl">🎉💦🥂</div>
                  <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">Кульминация близости достигнута!</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed max-w-md mx-auto">
                    Вы провели незабываемое и безумно жаркое время наедине. Шкала вожделения {activeSeductionChar.name} испытала невероятный взрыв, вы оба чувствуете сладкое изнеможение...
                  </p>
                  <div className="text-xs font-bold text-rose-400">
                    📈 Доверительные и интимные отношения поднялись до пиковых высот!
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseSeduction}
                    className="px-6 py-2.5 bg-rose-500 hover:bg-rose-400 text-white rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer"
                  >
                    Вернуться к чатам и переписке
                  </button>
                </motion.div>
              ) : (
                // Active Scene Choices
                <div className="space-y-3">
                  <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest text-left">Ваши эротические действия:</div>
                  
                  {/* Grid of options */}
                  {seductionChoices && seductionChoices.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {seductionChoices.map((choice, idx) => (
                        <button
                          key={idx}
                          disabled={isSeductionLoading}
                          onClick={() => handleSeductionStep(choice)}
                          className="p-3 text-left bg-neutral-900 hover:bg-rose-950/30 border border-neutral-800 hover:border-rose-500/30 rounded-xl text-neutral-200 hover:text-rose-200 text-[11px] font-bold transition-all disabled:opacity-50 disabled:hover:bg-neutral-900 disabled:hover:border-neutral-800 disabled:cursor-not-allowed cursor-pointer"
                        >
                          👉 {choice}
                        </button>
                      ))}
                    </div>
                  ) : !isSeductionLoading ? (
                    <div className="text-[10px] text-neutral-500 italic">Нет доступных готовых вариантов. Задайте свое действие ниже!</div>
                  ) : null}

                  {/* Custom text action input */}
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={customSeductionInput}
                      onChange={(e) => setCustomSeductionInput(e.target.value)}
                      placeholder="Опишите свое действие или реплику (например: 'Провести языком по его губам'...)"
                      disabled={isSeductionLoading}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && customSeductionInput.trim()) {
                          handleSeductionStep(customSeductionInput.trim());
                        }
                      }}
                      className="flex-1 bg-neutral-950 border border-neutral-800 focus:border-rose-500 rounded-xl px-4 py-2.5 text-neutral-100 text-xs placeholder-neutral-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={isSeductionLoading || !customSeductionInput.trim()}
                      onClick={() => handleSeductionStep(customSeductionInput.trim())}
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:bg-neutral-800 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Действовать</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      )}
    </AnimatePresence>
  );
};
