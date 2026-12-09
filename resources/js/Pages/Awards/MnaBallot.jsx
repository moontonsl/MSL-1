import React, { useEffect, useMemo, useRef, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Search,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import MLLoginVoting from '@/Pages/MCC/Voting/Voting Sign In/MLLoginVoting.jsx';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';

export default function MnaBallot() {
  const {
    basePath = '/MNA',
    category,
    isMlAuthenticated = false,
    mlUser = null,
    existingVote: initialExistingVote = null,
  } = usePage().props;

  const isOrg = category?.key === 'org';
  const nominees = category?.nominees || [];

  const [existingVote, setExistingVote] = useState(initialExistingVote);
  const [selectedId, setSelectedId] = useState(initialExistingVote?.nominee_id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mlLoginRef = useRef(null);

  const isLocked = Boolean(existingVote);
  const otherBallot = isOrg
    ? { title: 'Student Talent of the Year', href: `${basePath}/v/Student` }
    : { title: 'Organization of the Year', href: `${basePath}/v/Org` };

  useEffect(() => {
    if (isMlAuthenticated === false && mlLoginRef.current) {
      mlLoginRef.current.triggerLogin();
    }
  }, [isMlAuthenticated]);

  const filteredNominees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return nominees;
    return nominees.filter((n) =>
      `${n.name} ${n.short_name || ''} ${n.school || ''} ${n.chapter || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [nominees, searchQuery]);

  const selectedNominee = useMemo(
    () => nominees.find((n) => n.id === selectedId) || null,
    [nominees, selectedId]
  );

  const handleOpenConfirm = () => {
    if (!selectedNominee || isLocked) return;
    if (!isMlAuthenticated) {
      mlLoginRef.current?.triggerLogin();
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmVote = async () => {
    if (!selectedNominee || isSubmitting || isLocked) return;

    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/mna/vote', {
        category: category.key,
        nominee_id: selectedNominee.id,
      });

      if (response.data?.success) {
        setExistingVote(response.data.vote);
        setConfirmOpen(false);
        setSuccessOpen(true);
      }
    } catch (error) {
      const data = error.response?.data;
      if (data?.needs_verification) {
        setConfirmOpen(false);
        toast.error(data.message || 'Please verify your MLBB account first.');
        mlLoginRef.current?.triggerLogin();
      } else if (data?.already_voted) {
        setConfirmOpen(false);
        if (data.existing_vote) {
          setExistingVote(data.existing_vote);
          setSelectedId(data.existing_vote.nominee_id);
        }
        toast.error(data.message || 'You have already voted in this category.');
      } else {
        toast.error(data?.message || 'Failed to record your vote. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <Head title={`${category?.title || 'Ballot'} — MSL Network Awards Voting`} />
      <MLLoginVoting ref={mlLoginRef} onLoginSuccess={() => window.location.reload()} />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-36">
        {/* Hero Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-6">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl border border-white/10"
          />
        </div>

        {/* Navigation Row */}
        <div className="w-full max-w-6xl mx-auto px-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={basePath || '/'}
            className="inline-flex items-center gap-1.5 text-[#FBBF24] font-bold text-sm hover:-translate-x-1 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Ballots
          </Link>

          <Link
            href={otherBallot.href}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#151515] border border-neutral-800 hover:border-[#FBBF24]/60 text-xs font-semibold text-gray-300 hover:text-[#FBBF24] transition-colors"
          >
            <span>Switch to {otherBallot.title}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Ballot Header */}
        <div className="w-full max-w-4xl mx-auto px-4 text-center mb-8">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FBBF24]/10 border border-[#FBBF24]/30 text-[#FBBF24] text-xs font-bold uppercase tracking-wider mb-3">
            <Trophy className="w-3.5 h-3.5" />
            {category?.badge}
          </span>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black font-heading tracking-tight mb-3">
            {category?.title}
          </h1>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            {category?.description}
          </p>
        </div>

        {/* Status Banner (Locked / Verify / Verified) */}
        <div className="w-full max-w-6xl mx-auto px-4 mb-8">
          {isLocked ? (
            <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/40 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-0.5">
                    Vote Recorded & Locked
                  </p>
                  <p className="text-base font-bold text-white">
                    You voted for <span className="text-[#FBBF24]">{existingVote.nominee_name}</span>
                  </p>
                  {mlUser?.ml_id && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Verified MLBB Account: {mlUser.ign} (ID: {mlUser.ml_id})
                    </p>
                  )}
                </div>
              </div>
              <Link
                href={otherBallot.href}
                className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-[#FBBF24] text-black font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all shrink-0"
              >
                <span>Vote in {otherBallot.title}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : !isMlAuthenticated ? (
            <div className="rounded-2xl bg-[#1A1405] border border-[#FBBF24]/50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#FBBF24] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-white">Sign in with your MLBB Account to vote</p>
                  <p className="text-xs text-gray-300">1 final vote per verified MLBB account per category.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => mlLoginRef.current?.triggerLogin()}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FBBF24] text-black font-bold text-sm hover:brightness-110 transition-all shrink-0"
              >
                Verify MLBB Account
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-[#111111] border border-neutral-800 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-300">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Voting as <strong className="text-white">{mlUser?.ign || 'MLBB Player'}</strong> (ID: {mlUser?.ml_id})
              </span>
              <span className="text-[#FBBF24] font-semibold">Select 1 nominee below — votes are final once submitted</span>
            </div>
          )}
        </div>

        {/* Search Filter (for large nominee lists like Organization of the Year) */}
        {nominees.length > 6 && (
          <div className="w-full max-w-6xl mx-auto px-4 mb-6">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organization or school..."
                aria-label="Search nominees"
                className="w-full bg-[#111111] border border-neutral-800 focus:border-[#FBBF24] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {/* Nominees Grid */}
        <div className="w-full max-w-6xl mx-auto px-4">
          {filteredNominees.length === 0 ? (
            <div className="rounded-2xl bg-[#111111] border border-neutral-800 p-10 text-center text-gray-400 text-sm">
              No nominees matched &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div
              className={
                isOrg
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6'
              }
            >
              {filteredNominees.map((nominee) => {
                const isSelected = selectedId === nominee.id;
                const isVotedNominee = existingVote?.nominee_id === nominee.id;

                return (
                  <button
                    key={nominee.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => !isLocked && setSelectedId(nominee.id)}
                    aria-pressed={isSelected}
                    className={`group relative text-left rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col focus:outline-none focus:ring-2 focus:ring-[#FBBF24]/60 ${
                      isVotedNominee
                        ? 'bg-[#132018] border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.2)]'
                        : isSelected
                          ? 'bg-[#1A1508] border-[#FBBF24] shadow-[0_0_25px_rgba(251,191,36,0.22)] -translate-y-0.5'
                          : isLocked
                            ? 'bg-[#111111] border-neutral-800/80 opacity-50 cursor-not-allowed'
                            : 'bg-[#111111] border-neutral-800 hover:border-[#FBBF24]/60 hover:-translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    {/* Selection / Voted Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      {isVotedNominee ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-black text-xs font-extrabold shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          Your Vote
                        </span>
                      ) : isSelected ? (
                        <span className="w-7 h-7 rounded-full bg-[#FBBF24] text-black flex items-center justify-center shadow">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </span>
                      ) : !isLocked ? (
                        <span className="w-7 h-7 rounded-full bg-black/60 border border-white/20 group-hover:border-[#FBBF24]/70 flex items-center justify-center" />
                      ) : null}
                    </div>

                    {/* Nominee Visual */}
                    {isOrg ? (
                      <div className="w-full h-44 bg-gradient-to-b from-[#1B1B1B] to-[#111111] flex items-center justify-center p-6 border-b border-neutral-800/70">
                        <img
                          src={nominee.image}
                          alt={nominee.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="w-full aspect-[4/5] bg-[#161616] overflow-hidden border-b border-neutral-800/70">
                        <img
                          src={nominee.image}
                          alt={nominee.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}

                    {/* Nominee Info */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-base font-bold text-white leading-snug mb-1">
                          {nominee.short_name || nominee.name}
                        </h3>
                        {nominee.short_name && (
                          <p className="text-xs text-gray-400 leading-snug mb-1.5 line-clamp-2">
                            {nominee.name}
                          </p>
                        )}
                      </div>
                      <div className="mt-2 pt-2 border-t border-neutral-800/80">
                        <p className="text-xs text-[#FBBF24]/90 font-medium leading-snug">
                          {nominee.school}
                        </p>
                        {nominee.chapter && (
                          <p className="text-[11px] text-gray-400 mt-0.5">{nominee.chapter}</p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        {!isLocked && (
          <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0D0D0D]/95 backdrop-blur-md border-t border-neutral-800 px-4 py-3.5">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="min-w-0 text-center sm:text-left">
                {selectedNominee ? (
                  <>
                    <p className="text-[11px] uppercase tracking-wider text-[#FBBF24] font-bold">
                      Selected Nominee
                    </p>
                    <p className="text-sm md:text-base font-bold text-white truncate max-w-md">
                      {selectedNominee.short_name || selectedNominee.name}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-gray-400">
                    Select a nominee above to cast your vote for{' '}
                    <span className="text-white font-semibold">{category?.title}</span>.
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedNominee || isSubmitting}
                onClick={handleOpenConfirm}
                className={`w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-sm transition-all shrink-0 ${
                  selectedNominee && !isSubmitting
                    ? 'bg-[#FBBF24] text-black hover:brightness-110 active:scale-[0.98] shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                    : 'bg-[#262626] text-gray-500 cursor-not-allowed'
                }`}
              >
                {isMlAuthenticated ? 'Cast Final Vote' : 'Verify & Cast Vote'}
              </button>
            </div>
          </div>
        )}

        {/* Confirm Final Vote Modal */}
        {confirmOpen && selectedNominee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#141414] border-2 border-[#FBBF24] rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl relative">
              <button
                type="button"
                onClick={() => !isSubmitting && setConfirmOpen(false)}
                aria-label="Close"
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24] mb-2">
                Confirm Your Ballot
              </p>
              <h2 className="text-xl md:text-2xl font-black font-heading text-white mb-4">
                {category?.title}
              </h2>

              <div className="rounded-xl bg-[#1D1D1D] border border-neutral-700 p-4 flex items-center gap-4 mb-5">
                <img
                  src={selectedNominee.image}
                  alt={selectedNominee.name}
                  className={`w-16 h-16 rounded-lg shrink-0 bg-[#111111] ${
                    isOrg ? 'object-contain p-1.5' : 'object-cover object-top'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white leading-snug">
                    {selectedNominee.short_name || selectedNominee.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedNominee.school}</p>
                </div>
              </div>

              <p className="text-xs md:text-sm text-gray-300 leading-relaxed mb-6">
                Once submitted, your vote for this category is <strong className="text-white">final and locked</strong>{' '}
                for MLBB ID <strong className="text-[#FBBF24]">{mlUser?.ml_id}</strong>.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-[#262626] text-white font-bold text-sm hover:bg-[#333333] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmVote}
                  className="flex-1 py-3 rounded-xl bg-[#FBBF24] text-black font-bold text-sm hover:brightness-110 transition-all disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting...' : 'Confirm Vote'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Vote Recorded Success Modal */}
        {successOpen && existingVote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#141414] border-2 border-emerald-500/70 rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>

              <h2 className="text-2xl font-black font-heading text-white mb-2">Vote Recorded!</h2>
              <p className="text-sm text-gray-300 mb-5">
                Thank you for voting in <strong className="text-white">{category?.title}</strong>. Your vote for{' '}
                <strong className="text-[#FBBF24]">{existingVote.nominee_name}</strong> has been locked.
              </p>

              <div className="flex flex-col gap-3">
                <Link
                  href={otherBallot.href}
                  className="w-full py-3 rounded-xl bg-[#FBBF24] text-black font-bold text-sm hover:brightness-110 transition-all inline-flex items-center justify-center gap-2"
                >
                  <span>Vote in {otherBallot.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSuccessOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#262626] text-white font-bold text-sm hover:bg-[#333333] transition-colors"
                >
                  Stay on this Ballot
                </button>
              </div>
            </div>
          </div>
        )}

        <Toaster position="top-center" />
      </div>
    </MainLayout>
  );
}
