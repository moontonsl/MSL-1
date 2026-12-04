import React, { useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head } from '@inertiajs/react';
import { Check, ChevronLeft } from 'lucide-react';
import VoteConfirmModal from '@/Components/VoteConfirmModal.jsx';
import VoteSuccessModal from '@/Components/VoteSuccessModal.jsx';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';
const VOTING_BASE = '/MNA';

function NomineeCard({ nominee, selected, hasSelection, onSelect }) {
  const isDimmed = hasSelection && !selected;

  return (
    <button
      type="button"
      onClick={() => onSelect(nominee.id)}
      className={`relative w-full max-w-[240px] text-left rounded-xl overflow-hidden bg-[#141414] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]/60 transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.98] ${
        selected
          ? 'ring-2 ring-[#FBBF24] shadow-[0_0_28px_rgba(251,191,36,0.35)]'
          : 'ring-1 ring-white/10 hover:ring-[#FBBF24]/40'
      } ${isDimmed ? 'opacity-45 grayscale-[35%]' : 'opacity-100'}`}
      aria-pressed={selected}
      aria-label={`Vote for ${nominee.name}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={nominee.image}
          alt={nominee.name}
          className="w-full h-full object-cover"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

        {selected && (
          <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#22C55E] flex items-center justify-center shadow-lg animate-in zoom-in duration-200">
            <Check className="w-4 h-4 text-white" strokeWidth={3} />
          </span>
        )}
      </div>

      <div className="px-3 py-3.5 bg-[#121212]">
        <p
          className={`font-bold font-sans text-sm md:text-base leading-tight transition-colors duration-300 ${
            selected ? 'text-[#FBBF24]' : 'text-white'
          }`}
        >
          {nominee.name}
        </p>
        <p className="text-gray-400 text-xs md:text-sm mt-1 font-sans">{nominee.subtitle}</p>
      </div>
    </button>
  );
}

export default function VoteBallot({ title, headTitle, nominees }) {
  const [selectedId, setSelectedId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitClick = () => {
    if (!selectedId || submitting) return;
    setConfirmOpen(true);
  };

  const handleConfirmVote = () => {
    setSubmitting(true);
    setConfirmOpen(false);
    window.setTimeout(() => {
      setSubmitting(false);
      setSuccessOpen(true);
    }, 350);
  };

  return (
    <MainLayout>
      <Head title={headTitle} />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-24">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-6 md:mb-8">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl"
          />
        </div>

        <div className="w-full max-w-5xl mx-auto px-4 mb-4 md:mb-6">
          <a
            href={VOTING_BASE}
            className="inline-flex items-center gap-2 text-[#FFC107] font-bold font-sans hover:-translate-x-1 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </a>
        </div>

        <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold font-sans tracking-tight text-center mb-8 md:mb-12 px-4 text-gray-200">
          {title}
        </h1>

        <div className="w-full max-w-5xl mx-auto px-4 flex flex-wrap justify-center gap-4 md:gap-6 lg:gap-8 mb-10 md:mb-14">
          {nominees.map((nominee) => (
            <div key={nominee.id} className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] max-w-[240px]">
              <NomineeCard
                nominee={nominee}
                selected={selectedId === nominee.id}
                hasSelection={Boolean(selectedId)}
                onSelect={setSelectedId}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={!selectedId || submitting}
          onClick={handleSubmitClick}
          className={`relative overflow-hidden w-full max-w-[280px] md:max-w-[320px] mx-auto py-3.5 md:py-4 rounded-xl font-bold font-sans text-base md:text-lg transition-all duration-300 ${
            selectedId
              ? 'bg-[#FBBF24] text-black shadow-[0_0_32px_rgba(251,191,36,0.35)] hover:brightness-110 hover:scale-[1.03] active:scale-[0.97]'
              : 'bg-[#FBBF24]/35 text-black/50 cursor-not-allowed'
          }`}
        >
          {submitting ? 'Submitting…' : 'Submit'}
        </button>
      </div>

      <VoteConfirmModal
        isOpen={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmVote}
      />

      <VoteSuccessModal
        isOpen={successOpen}
        onYes={() => {
          setSuccessOpen(false);
          setSelectedId(null);
          window.location.assign(VOTING_BASE);
        }}
        onNo={() => {
          setSuccessOpen(false);
          window.location.assign('/');
        }}
      />
    </MainLayout>
  );
}
