import React, { useEffect, useMemo, useRef, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Check, ChevronLeft, Lock, MapPin, Search } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import MLLoginVoting from '@/Pages/MCC/Voting/Voting Sign In/MLLoginVoting.jsx';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';

export default function MnaBallot() {
  const {
    basePath = '/MNA',
    group,
    category,
    isMlAuthenticated = false,
    existingVote: initialExistingVote = null,
    votingClosed = false,
  } = usePage().props;

  const isOrg = group?.key === 'org';
  const nominees = category?.nominees || [];
  const hubHref = `${basePath}/v/${group?.path_segment || (isOrg ? 'Org' : 'Student')}`;

  const [existingVote, setExistingVote] = useState(initialExistingVote);
  const [selectedId, setSelectedId] = useState(initialExistingVote?.nominee_id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mlLoginRef = useRef(null);

  const isLocked = votingClosed || Boolean(existingVote);

  useEffect(() => {
    if (!votingClosed && isMlAuthenticated === false && mlLoginRef.current) {
      mlLoginRef.current.triggerLogin();
    }
  }, [votingClosed, isMlAuthenticated]);

  const filteredNominees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return nominees;
    return nominees.filter((n) =>
      `${n.name} ${n.short_name || ''} ${n.school || ''}`.toLowerCase().includes(q)
    );
  }, [nominees, searchQuery]);

  const selectedNominee = useMemo(
    () => nominees.find((n) => n.id === selectedId) || null,
    [nominees, selectedId]
  );

  const handleSubmitClick = () => {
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
        toast.error(data?.message || 'Failed to submit vote. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <Head title={`${category?.title || 'Voting'} - MSL Network Awards`} />
      <MLLoginVoting ref={mlLoginRef} onLoginSuccess={() => window.location.reload()} />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-24">
        {/* Hero Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-6 md:mb-8">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl"
          />
        </div>

        {/* Back */}
        <div className="w-full max-w-5xl mx-auto px-4 mb-6">
          <Link
            href={hubHref}
            className="inline-flex items-center gap-2 text-[#FFC107] font-bold font-sans hover:-translate-x-1 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </Link>
        </div>

        {/* Category Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-heading tracking-tight text-white text-center mb-6 md:mb-10 px-4">
          {category?.title}
        </h1>

        {/* Voting Closed / Locked Notice */}
        {votingClosed ? (
          <div className="w-full max-w-2xl mx-auto px-4 mb-8">
            <div className="rounded-2xl bg-[#141414] border border-neutral-700/80 px-5 py-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-gray-300" />
              </div>
              <div className="text-left">
                <p className="text-sm md:text-base font-bold text-white">Voting is Now Closed</p>
                <p className="text-xs md:text-sm text-gray-400">
                  Official voting for {category?.title} has ended. Thank you for participating!
                </p>
              </div>
            </div>
          </div>
        ) : isLocked ? (
          <div className="w-full max-w-2xl mx-auto px-4 mb-8">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 px-5 py-3.5 text-center text-sm text-emerald-200">
              You have already voted for <strong className="text-[#FBBF24]">{existingVote.nominee_name}</strong> in this
              category. Your vote is locked.
            </div>
          </div>
        ) : null}

        {/* Search input when there are many nominees (e.g. 18 orgs) */}
        {nominees.length > 9 && (
          <div className="w-full max-w-md mx-auto px-4 mb-8">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nominee or school..."
                aria-label="Search nominees"
                className="w-full bg-[#121212] border border-neutral-800 focus:border-[#FBBF24] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {/* Nominees Grid — Matches Figma 3-column centered card layout */}
        <div className="w-full max-w-5xl mx-auto px-4">
          {filteredNominees.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-12">
              No nominees matched &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
              {filteredNominees.map((nominee) => {
                const isSelected = selectedId === nominee.id;
                const isVotedNominee = existingVote?.nominee_id === nominee.id;
                const highlight = isVotedNominee || isSelected;

                return (
                  <button
                    key={nominee.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => !isLocked && setSelectedId(nominee.id)}
                    aria-pressed={highlight}
                    className={`group relative w-full max-w-[320px] rounded-xl overflow-hidden bg-[#121212] text-center transition-all duration-200 flex flex-col focus:outline-none ${
                      highlight
                        ? 'border-2 border-[#FBBF24] shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                        : isLocked
                          ? 'border border-neutral-800/80 opacity-45 cursor-not-allowed'
                          : 'border border-neutral-800/80 hover:border-[#FBBF24]/50 hover:-translate-y-1 cursor-pointer'
                    }`}
                  >
                    {/* Green Checkmark Badge (Top Right) */}
                    {highlight && (
                      <span className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}

                    {/* Image Area */}
                    {isOrg ? (
                      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-[#1E1E1E] to-[#121212] flex items-center justify-center p-6 overflow-hidden">
                        <img
                          src={nominee.image}
                          alt={nominee.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)] transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#121212] to-transparent" />
                      </div>
                    ) : (
                      <div className="relative w-full aspect-[4/3] bg-[#181818] overflow-hidden">
                        <img
                          src={nominee.image}
                          alt={nominee.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#121212] via-[#121212]/40 to-transparent" />
                      </div>
                    )}

                    {/* Text Area (Centered) */}
                    <div className="px-4 pt-2 pb-5 flex-1 flex flex-col items-center justify-center">
                      <h3
                        className={`text-sm md:text-base font-bold leading-snug transition-colors ${
                          highlight ? 'text-[#FBBF24]' : 'text-white'
                        }`}
                      >
                        {nominee.short_name || nominee.name}
                      </h3>
                      {nominee.school && (
                        <p className="mt-1.5 text-xs text-gray-400 flex items-center justify-center gap-1 leading-snug">
                          <MapPin className="w-3 h-3 shrink-0 text-gray-500" />
                          <span>{nominee.school}</span>
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Centered Submit Button — Matches Figma Screenshots 9 & 10 */}
          <div className="w-full max-w-md mx-auto mt-10 md:mt-12 flex justify-center">
            {votingClosed ? (
              <button
                type="button"
                disabled
                className="w-full bg-[#282930] text-gray-400 font-bold font-sans py-3.5 rounded-lg cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Voting Closed
              </button>
            ) : isLocked ? (
              <Link
                href={hubHref}
                className="w-full bg-[#FBBF24] text-black font-bold font-sans py-3.5 rounded-lg text-center hover:brightness-110 transition-all"
              >
                Back to Awards
              </Link>
            ) : (
              <button
                type="button"
                disabled={!selectedNominee || isSubmitting}
                onClick={handleSubmitClick}
                className={`w-full font-bold font-sans py-3.5 rounded-lg transition-all ${
                  selectedNominee && !isSubmitting
                    ? 'bg-[#FBBF24] text-black hover:brightness-110 active:scale-[0.98]'
                    : 'bg-[#282930] text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            )}
          </div>
        </div>

        {/* Vote Confirmation Modal — Matches Figma Screenshot 11 */}
        {confirmOpen && selectedNominee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="bg-[#121212] border border-white/10 rounded-2xl px-7 py-10 md:px-10 md:py-12 w-full max-w-[480px] shadow-[0_0_70px_rgba(251,191,36,0.18)] text-center">
              <h2 className="text-2xl md:text-[26px] font-bold text-white leading-snug mb-8">
                Are you sure you want to submit your vote?
              </h2>

              <div className="flex flex-row gap-4 w-full">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmVote}
                  className="flex-1 bg-[#FBBF24] text-black font-bold font-sans py-3.5 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all text-sm md:text-base disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting...' : 'Yes, submit vote'}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmOpen(false)}
                  className="flex-1 bg-[#282930] text-white font-bold font-sans py-3.5 rounded-lg hover:bg-[#34353E] active:scale-[0.98] transition-all text-sm md:text-base"
                >
                  No, Change Vote.
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Vote Submitted Modal — Matches Figma Screenshot 12 */}
        {successOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="bg-[#121212] border border-white/10 rounded-2xl px-7 py-10 md:px-10 md:py-12 w-full max-w-[480px] shadow-[0_0_70px_rgba(251,191,36,0.18)] text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 tracking-wide">
                Successfully Submitted!
              </h2>

              <div className="flex flex-col items-center justify-center gap-1 mb-8 text-[#E5E5E5] text-sm md:text-[15px]">
                <p>Your vote has been recorded by the MSL Network Awards committee.</p>
                <p>Thank you!</p>
                <p className="mt-6">Do you want to vote again in other awards?</p>
              </div>

              <div className="flex flex-row gap-4 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setSuccessOpen(false);
                    router.visit(hubHref);
                  }}
                  className="flex-1 bg-[#FBBF24] text-black font-bold font-sans py-3.5 rounded-lg hover:brightness-110 active:scale-[0.98] transition-all text-base"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setSuccessOpen(false)}
                  className="flex-1 bg-[#282930] text-white font-bold font-sans py-3.5 rounded-lg hover:bg-[#34353E] active:scale-[0.98] transition-all text-base"
                >
                  No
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
