import React from "react";
import { motion, AnimatePresence } from "motion/react";

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-neutral-950/85 backdrop-blur-sm p-4 text-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl relative"
          >
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center text-xl mx-auto select-none">
                ⚠️
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Начать всё сначала?</h3>
                <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                  Вы уверены, что хотите полностью стереть историю переписок, созданные группы, измененные характеры персонажей и сюжет? Это действие необратимо.
                </p>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-750 text-neutral-300 font-bold rounded-xl transition-all cursor-pointer text-[11px]"
                >
                  Отмена
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-red-950/40 text-[11px]"
                >
                  Да, стереть всё
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface DeleteCharacterConfirmModalProps {
  charIdToDelete: string | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export const DeleteCharacterConfirmModal: React.FC<DeleteCharacterConfirmModalProps> = ({
  charIdToDelete,
  onClose,
  onConfirm,
}) => {
  return (
    <AnimatePresence>
      {charIdToDelete && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-neutral-950/85 backdrop-blur-sm p-4 text-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl relative"
          >
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center text-xl mx-auto select-none">
                🗑️
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white">Удалить персонажа?</h3>
                <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                  Вы уверены, что хотите удалить этого персонажа? Вся переписка и история чата с ним будут безвозвратно стерты.
                </p>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-750 text-neutral-300 font-bold rounded-xl transition-all cursor-pointer text-[11px]"
                >
                  Отмена
                </button>
                <button
                  onClick={() => onConfirm(charIdToDelete)}
                  className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-amber-950/40 text-[11px]"
                >
                  Удалить
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
