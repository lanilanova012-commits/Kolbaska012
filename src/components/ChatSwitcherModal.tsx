import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Users, Phone, PenSquare } from "lucide-react";
import { Character, GroupChat, UserProfile, CallState } from "../types";

interface ChatSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedChatId: string;
  setSelectedChatId: (id: string) => void;
  groupChats: GroupChat[];
  characters: Character[];
  userProfile: UserProfile | null;
  openCharacterModal: (id: string | null) => void;
  setShowGroupModal: (show: boolean) => void;
  setActiveCall: React.Dispatch<React.SetStateAction<CallState | null>>;
}

export const ChatSwitcherModal: React.FC<ChatSwitcherModalProps> = ({
  isOpen,
  onClose,
  selectedChatId,
  setSelectedChatId,
  groupChats,
  characters,
  userProfile,
  openCharacterModal,
  setShowGroupModal,
  setActiveCall,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/85 backdrop-blur-sm p-4 text-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-col h-[85vh] max-h-[600px] overflow-hidden shadow-2xl relative"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-neutral-800 bg-neutral-950/40 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center text-indigo-400 text-base font-bold select-none">
                  💬
                </div>
                <div className="text-left">
                  <h3 className="font-extrabold text-base text-white">Выбор собеседника</h3>
                  <p className="text-[10px] text-neutral-400">Выберите, кому вы хотите написать, или настройте персонажей</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-lg transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="px-5 py-3 border-b border-neutral-800/60 bg-neutral-950/20 flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  openCharacterModal(null);
                }}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer text-xs active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Новый персонаж</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  setShowGroupModal(true);
                }}
                className="flex-1 py-2 bg-neutral-850 hover:bg-neutral-800 text-indigo-400 font-semibold rounded-xl flex items-center justify-center gap-1.5 border border-neutral-850 transition-all cursor-pointer text-xs active:scale-95"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Создать группу</span>
              </button>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {/* Group Chats section */}
              {groupChats.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-1 text-left">Групповые чаты ({groupChats.length})</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {groupChats.map(group => {
                      const isSelected = group.id === selectedChatId;
                      return (
                        <button
                          key={group.id}
                          onClick={() => {
                            setSelectedChatId(group.id);
                            onClose();
                          }}
                          className={`flex items-center gap-3 p-2.5 rounded-xl text-left transition-all border cursor-pointer ${
                            isSelected
                              ? "bg-indigo-600/15 border-indigo-500/40 text-white"
                              : "bg-neutral-950/40 border-neutral-850 hover:bg-neutral-800/40 text-neutral-300"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${group.avatarColor} flex items-center justify-center text-white font-extrabold text-[11px] shadow-md shrink-0`}>
                            {group.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-xs truncate">{group.name}</div>
                            <div className="text-[10px] text-neutral-500 truncate">
                              {group.participantIds.length} участников
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Personal Chats Section */}
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest px-1 text-left">Личные чаты ({characters.length})</h4>
                <div className="space-y-2">
                  {characters.map(char => {
                    const isSelected = char.id === selectedChatId;
                    const hasCallOption = true;
                    return (
                      <div
                        key={char.id}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                          isSelected
                            ? "bg-indigo-600/15 border-indigo-500/40 text-white"
                            : "bg-neutral-950/40 border-neutral-850 hover:bg-neutral-800/40 text-neutral-300"
                        }`}
                      >
                        <button
                          onClick={() => {
                            setSelectedChatId(char.id);
                            onClose();
                          }}
                          className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                        >
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${char.avatarColor} flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0`}>
                            {char.name[0]}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs truncate text-neutral-100">{char.name}</span>
                              <span className="text-[8px] bg-neutral-800 text-indigo-400 px-1.5 py-0.5 rounded-full font-bold">
                                {char.group}
                              </span>
                            </div>
                            <div className="text-[10px] text-neutral-400 font-medium truncate mt-0.5">
                              {char.role}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[8px] flex-wrap">
                              <span className="text-emerald-400 font-semibold">● {char.status}</span>
                              <span className="text-neutral-500">• Отношение: <span className="text-pink-400 font-semibold">{char.attitude}</span></span>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 ml-2">
                          {hasCallOption && (
                            <button
                              onClick={() => {
                                setSelectedChatId(char.id);
                                onClose();
                                setActiveCall({
                                  characterId: char.id,
                                  status: "calling",
                                  duration: 0,
                                  type: "phone"
                                });
                                setTimeout(() => {
                                  setActiveCall(prev => {
                                    if (!prev) return null;
                                    return { ...prev, status: "connected" };
                                  });
                                }, 2500);
                              }}
                              title="Позвонить"
                              className="w-8 h-8 rounded-lg bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 flex items-center justify-center cursor-pointer transition-all active:scale-90"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              onClose();
                              openCharacterModal(char.id);
                            }}
                            title="Редактировать характер"
                            className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer transition-all active:scale-90"
                          >
                            <PenSquare className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-neutral-800 bg-neutral-950/60 text-center text-[10px] text-neutral-500 shrink-0 select-none font-bold">
              🔒 Все переписки хранятся локально на вашем устройстве
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
