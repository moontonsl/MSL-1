import React from 'react';

export default function VerificationModal({ isOpen, onContinue, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#121212] border border-white/10 rounded-2xl p-8 md:p-10 w-full max-w-[480px] shadow-[0_0_70px_rgba(251,191,36,0.18)] relative">
        <h2 className="text-2xl md:text-3xl font-black font-heading text-white text-center mb-5">
          Verify your MLBB Account
        </h2>

        <p className="text-gray-300 font-sans text-center text-sm md:text-base leading-relaxed mb-8">
          You will be redirected to log in and verify your Mobile Legends account. This step confirms your MLBB profile
          before submitting your vote.
        </p>

        <div className="flex flex-col gap-3.5">
          <button
            type="button"
            onClick={onContinue}
            className="w-full bg-[#FBBF24] text-black font-bold font-sans py-3.5 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all"
          >
            Continue
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full bg-[#282930] text-white font-bold font-sans py-3.5 rounded-lg hover:bg-[#34353E] active:scale-[0.98] transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
