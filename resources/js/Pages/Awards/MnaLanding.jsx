import React, { useMemo, useRef, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Lock,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import VerificationModal from '@/Components/VerificationModal.jsx';
import MLLoginVoting from '@/Pages/MCC/Voting/Voting Sign In/MLLoginVoting.jsx';
import { Toaster } from 'react-hot-toast';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';

export default function MnaLanding() {
  const {
    basePath = '/MNA',
    isMlAuthenticated = false,
    mlUser = null,
    categories = [],
    userVotes = {},
  } = usePage().props;

  const [openFaqId, setOpenFaqId] = useState(null);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState(null);
  const mlLoginRef = useRef(null);

  const votedCount = Object.keys(userVotes || {}).length;
  const totalCategories = categories.length;

  const faqs = useMemo(
    () => [
      {
        id: 'who-can-vote',
        q: 'Who is eligible to vote in the MSL Network Awards?',
        a: 'Any verified Mobile Legends: Bang Bang player can cast their vote after signing in with their MLBB account.',
      },
      {
        id: 'vote-limit',
        q: 'How many times can I vote?',
        a: 'Each verified MLBB account is allowed one (1) vote per award category. Once your vote is submitted, it is final and locked.',
      },
      {
        id: 'change-vote',
        q: 'Can I change my vote after submitting?',
        a: 'No. To ensure fair and transparent results, all cast ballots are locked immediately after confirmation.',
      },
      {
        id: 'categories',
        q: 'Which awards are open for public voting?',
        a: 'Organization of the Year and Student Talent of the Year are open for official community voting.',
      },
    ],
    []
  );

  const handleBallotClick = (e, href) => {
    if (isMlAuthenticated) return;
    e.preventDefault();
    setPendingHref(href);
    setVerifyOpen(true);
  };

  return (
    <MainLayout>
      <Head title="MSL Network Awards — Official Voting" />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-24">
        {/* Hero Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-8 md:mb-12">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl border border-white/10"
          />
        </div>

        {/* Intro & Voter Status Bar */}
        <section className="w-full max-w-4xl mx-auto px-4 text-center mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FBBF24]/10 border border-[#FBBF24]/30 text-[#FBBF24] text-xs md:text-sm font-bold tracking-wider uppercase mb-5">
            <Trophy className="w-4 h-4" />
            Official Community Voting
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black font-heading tracking-tight mb-4">
            MSL Network Awards 2026
          </h1>

          <p className="text-gray-300 font-sans leading-relaxed text-sm md:text-base max-w-2xl mx-auto mb-8">
            Cast your official vote to celebrate the most outstanding MSL campus organizations and student talents
            across the Philippines. One verified MLBB account gets one final vote per category.
          </p>

          {/* Account Status Card */}
          <div className="max-w-2xl mx-auto rounded-2xl bg-[#111111] border border-neutral-800 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            {isMlAuthenticated && mlUser ? (
              <>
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
                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A1A] border border-neutral-700 text-xs font-semibold text-gray-200">
                  <CheckCircle2 className="w-4 h-4 text-[#FBBF24]" />
                  {votedCount} / {totalCategories} Ballots Cast
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-[#FBBF24]/10 border border-[#FBBF24]/30 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-[#FBBF24]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">MLBB Account Verification Required</p>
                    <p className="text-xs text-gray-400">Verify your MLBB account once to unlock both official ballots.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingHref(null);
                    setVerifyOpen(true);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#FBBF24] text-black font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shrink-0"
                >
                  Verify Account
                </button>
              </>
            )}
          </div>
        </section>

        {/* Voting Ballots Grid */}
        <section className="w-full max-w-5xl mx-auto px-4 mb-16 md:mb-24">
          <h2 className="text-2xl md:text-3xl font-black font-heading tracking-tight text-center mb-8">
            Choose a Ballot
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {categories.map((cat) => {
              const ballotHref = `${basePath}/v/${cat.path_segment}`;
              const castVote = userVotes?.[cat.key];
              const isOrg = cat.key === 'org';

              return (
                <Link
                  key={cat.key}
                  href={ballotHref}
                  onClick={(e) => handleBallotClick(e, ballotHref)}
                  className={`group relative rounded-2xl overflow-hidden bg-[#111111] border transition-all duration-300 flex flex-col justify-between p-6 md:p-8 hover:-translate-y-1 hover:shadow-2xl ${
                    castVote
                      ? 'border-emerald-500/50 hover:border-emerald-400'
                      : 'border-neutral-800 hover:border-[#FBBF24]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBBF24]/10 border border-[#FBBF24]/30 text-[#FBBF24] text-xs font-bold uppercase tracking-wider">
                        {isOrg ? <Users className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />}
                        {cat.badge}
                      </span>

                      {castVote ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Voted
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-gray-400">
                          {cat.nominee_count} Nominees
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl md:text-3xl font-black font-heading text-white group-hover:text-[#FBBF24] transition-colors mb-3">
                      {cat.title}
                    </h3>

                    <p className="text-gray-400 text-sm leading-relaxed mb-6">
                      {cat.description}
                    </p>
                  </div>

                  <div>
                    {castVote ? (
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 mb-5">
                        <p className="text-[11px] uppercase tracking-wider text-emerald-300/80 font-bold mb-0.5">
                          Your Recorded Vote
                        </p>
                        <p className="text-sm font-bold text-white truncate">{castVote.nominee_name}</p>
                      </div>
                    ) : null}

                    <div
                      className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                        castVote
                          ? 'bg-[#1D1D1D] text-gray-200 border border-neutral-700 group-hover:border-emerald-400/60'
                          : 'bg-[#FBBF24] text-black group-hover:brightness-110'
                      }`}
                    >
                      <span>{castVote ? 'View Ballot' : 'Open Ballot & Vote'}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Voting Mechanics */}
        <section className="w-full max-w-5xl mx-auto px-4 mb-16 md:mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: '01',
                title: 'Verify MLBB Account',
                desc: 'Sign in with your Mobile Legends: Bang Bang account to confirm eligibility.',
              },
              {
                step: '02',
                title: 'Select Your Nominee',
                desc: 'Browse the official finalists for Organization of the Year and Student Talent of the Year.',
              },
              {
                step: '03',
                title: 'Confirm & Lock Vote',
                desc: 'Each MLBB account gets one final, locked vote per category.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#111111] border border-neutral-800 p-5 flex flex-col gap-2"
              >
                <span className="text-xs font-black tracking-widest text-[#FBBF24]">STEP {item.step}</span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs md:text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="w-full">
          <h2 className="text-2xl md:text-3xl font-black font-heading tracking-tight text-center mb-6 md:mb-8 px-4">
            Frequently Asked Questions
          </h2>

          <div className="w-full max-w-4xl mx-auto px-4 flex flex-col gap-3">
            {faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-[#111111] border border-neutral-800 rounded-xl overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                    className="w-full flex justify-between items-center p-4 text-left transition-colors"
                  >
                    <span
                      className={`text-sm md:text-base font-medium font-sans ${
                        isOpen ? 'text-[#FFC107]' : 'text-gray-300 hover:text-white'
                      }`}
                    >
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#FFC107]' : 'text-gray-500'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-neutral-800">
                      <p className="text-gray-400 text-sm md:text-base leading-relaxed font-sans">{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <VerificationModal
          isOpen={verifyOpen}
          onCancel={() => {
            setVerifyOpen(false);
            setPendingHref(null);
          }}
          onContinue={() => {
            setVerifyOpen(false);
            if (mlLoginRef.current) {
              mlLoginRef.current.triggerLogin();
            }
          }}
        />

        <MLLoginVoting
          ref={mlLoginRef}
          onLoginSuccess={() => {
            if (pendingHref) {
              window.location.assign(pendingHref);
            } else {
              window.location.reload();
            }
          }}
        />
        <Toaster position="top-center" />
      </div>
    </MainLayout>
  );
}
