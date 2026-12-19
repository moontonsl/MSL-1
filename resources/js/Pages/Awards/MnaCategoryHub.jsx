import React, { useEffect, useRef, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Check, CheckCircle2, ChevronLeft, Lock, LogOut, ShieldCheck } from 'lucide-react';
import MLLoginVoting from '@/Pages/MCC/Voting/Voting Sign In/MLLoginVoting.jsx';
import { Toaster, toast } from 'react-hot-toast';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';

export default function MnaCategoryHub() {
  const {
    basePath = '/MNA',
    group,
    categories = [],
    isMlAuthenticated = false,
    mlUser = null,
    userVotes = {},
    votingClosed = false,
  } = usePage().props;

  const mlLoginRef = useRef(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isOrg = group?.key === 'org';
  const groupVotedCount = categories.filter((c) => Boolean(userVotes?.[c.key])).length;

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await axios.post('/ml/logout');
      toast.success('MLBB account removed.');
      window.location.assign(basePath || '/');
    } catch {
      toast.error('Failed to log out. Please try again.');
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    if (!votingClosed && isMlAuthenticated === false && mlLoginRef.current) {
      mlLoginRef.current.triggerLogin();
    }
  }, [votingClosed, isMlAuthenticated]);

  return (
    <MainLayout>
      <Head title={`${group?.short_title || 'Awards'} - MSL Network Awards`} />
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
        <div className="w-full max-w-5xl mx-auto px-4 mb-4 md:mb-8">
          <Link
            href={basePath || '/'}
            className="inline-flex items-center gap-2 text-[#FFC107] font-bold font-sans hover:-translate-x-1 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </Link>
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight text-center mb-6 md:mb-8 px-4">
          {group?.title}
        </h1>

        {votingClosed && (
          <div className="w-full max-w-2xl mx-auto px-4 mb-8">
            <div className="rounded-2xl bg-[#141414] border border-neutral-700/80 px-5 py-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-gray-300" />
              </div>
              <div className="text-left">
                <p className="text-sm md:text-base font-bold text-white">Voting is Now Closed</p>
                <p className="text-xs md:text-sm text-gray-400">
                  Official voting has ended. Stay tuned for the announcement of winners!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Verified Voter Status Card */}
        {isMlAuthenticated && mlUser && (
          <div className="w-full max-w-2xl mx-auto px-4 mb-8 md:mb-10">
            <div className="rounded-2xl bg-[#111111] border border-neutral-800 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Verified: <span className="text-[#FBBF24]">{mlUser.ign || 'MLBB Player'}</span>
                  </p>
                  <p className="text-xs text-gray-400">
                    ML ID: {mlUser.ml_id}
                    {mlUser.server_id ? ` (${mlUser.server_id})` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A1A] border border-neutral-700 text-xs font-semibold text-gray-200">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24]" />
                  {groupVotedCount} / {categories.length} Voted
                </div>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  title="Logout MLBB Account"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 hover:border-red-500/50 text-red-400 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {isLoggingOut ? 'Removing...' : 'Logout'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Category Cards Grid */}
        <div
          className={`w-full mx-auto px-4 flex flex-wrap justify-center gap-4 md:gap-6 lg:gap-8 ${
            isOrg ? 'max-w-6xl' : 'max-w-5xl'
          }`}
        >
          {categories.map((award) => {
            const hasVoted = Boolean(userVotes?.[award.key]);
            const cardSizeClass = isOrg
              ? 'w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.5rem)] max-w-[260px]'
              : 'w-[calc(50%-0.5rem)] sm:w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1.5rem)] max-w-[280px]';

            if (votingClosed) {
              return (
                <div
                  key={award.key}
                  aria-disabled="true"
                  className={`relative shrink-0 rounded-xl md:rounded-2xl overflow-hidden block cursor-not-allowed select-none ${cardSizeClass}`}
                >
                  <img
                    src={award.card_image}
                    alt={award.title}
                    className="w-full h-auto object-contain grayscale opacity-45"
                  />
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center p-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#141414]/95 border border-neutral-600 text-gray-200 text-xs font-bold shadow">
                      <Lock className="w-3 h-3" />
                      Voting Closed
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={award.key}
                href={`${basePath}/v/${group.path_segment}/${award.key}`}
                aria-label={award.title}
                title={award.title}
                className={`relative shrink-0 rounded-xl md:rounded-2xl overflow-hidden block transition-all duration-300 hover:-translate-y-1 md:hover:-translate-y-2 hover:shadow-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC107]/50 ${cardSizeClass}`}
              >
                {hasVoted && (
                  <span
                    title="Vote Recorded"
                    className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold shadow-lg"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    Voted
                  </span>
                )}
                <img src={award.card_image} alt={award.title} className="w-full h-auto object-contain" />
              </Link>
            );
          })}
        </div>

        <Toaster position="top-center" />
      </div>
    </MainLayout>
  );
}
