import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VoteConfirmModal({ isOpen, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vote-confirm-title"
            className="bg-[#151515] rounded-[12px] border border-white/5 px-6 py-10 md:px-10 md:py-12 w-[95%] max-w-[560px] shadow-[0_4px_80px_0_rgba(251,191,36,0.25)] flex flex-col items-center text-center"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <h2
              id="vote-confirm-title"
              className="text-2xl md:text-[28px] font-bold text-white mb-10 tracking-wide leading-snug"
            >
              Are you sure you want to submit your vote?
            </h2>

            <div className="flex flex-row gap-3 md:gap-5 w-full">
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 bg-[#FBBF24] text-black font-bold font-sans py-3.5 md:py-4 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all text-sm md:text-base shadow-[0_0_24px_rgba(251,191,36,0.25)]"
              >
                Yes, submit vote
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-[#28282B] text-white font-bold font-sans py-3.5 md:py-4 rounded-xl hover:bg-[#333333] active:scale-[0.98] transition-all text-sm md:text-base border border-white/10"
              >
                No, Change Vote.
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
