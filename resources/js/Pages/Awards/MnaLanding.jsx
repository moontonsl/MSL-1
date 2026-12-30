import React, { useMemo, useRef, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, ChevronDown, Lock, LogOut, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import VerificationModal from '@/Components/VerificationModal.jsx';
import MLLoginVoting from '@/Pages/MCC/Voting/Voting Sign In/MLLoginVoting.jsx';
import { Toaster, toast } from 'react-hot-toast';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';
const INDIVIDUAL_BTN_SRC = '/images/Awards/Individual%20Button.png';
const ORG_BTN_SRC = '/images/Awards/Organization%20Button.png';

export default function MnaLanding() {
  const {
    basePath = '/MNA',
    isMlAuthenticated = false,
    mlUser = null,
    votedCount = 0,
    totalCategories = 9,
    votingClosed = false,
  } = usePage().props;

  const faqs = useMemo(
    () => [
      {
        id: 'who-can-join',
        q: 'Who can join MSL?',
        a: 'Any student, campus esports organization, or recognized school-based group with a passion for Mobile Legends and esports development can be part of MSL.',
      },
      {
        id: 'how-to-join',
        q: "How can I join if I'm just an individual student?",
        a: 'Create an account, complete your profile, and follow the application flow. Once submitted, your application will go through verification and approval.',
      },
      {
        id: 'start-community',
        q: 'How do we start an MSL Community in our school?',
        a: 'Gather passionate MLBB student leaders in your campus and apply through the official MSL Philippines portal for community onboarding and recognition.',
      },
      {
        id: 'benefits',
        q: 'What benefits do MSL Communities receive?',
        a: 'Access to official programs, resources, and support for campus initiatives—plus opportunities to participate in events and recognition programs like the MSL Network Awards.',
      },
      {
        id: 'tournament-support',
        q: 'How does MSL support esports tournaments?',
        a: 'MSL provides guidance, coordination support, and tools to help organize campus tournaments, from registration to roster verification and reporting.',
      },
      {
        id: 'partners',
        q: 'Can brands and partners collaborate with MSL?',
        a: 'Yes. Partners can work with MSL for events, initiatives, and campus programs. Reach out through the official contact channels for collaboration proposals.',
      },
      {
        id: 'partner-benefits',
        q: 'What benefits do partners gain when collaborating with MSL?',
        a: 'Direct engagement with nationwide collegiate gaming communities, brand visibility across campus events, and meaningful student esports partnerships.',
      },
      {
        id: 'training',
        q: 'Do MSL members receive training or development opportunities?',
        a: 'Yes. MSL hosts workshops, mentorship sessions, and leadership programs to help student leaders grow in esports management, broadcasting, and production.',
      },
      {
        id: 'exclusive-mlbb',
        q: 'Is MSL exclusive to Mobile Legends?',
        a: 'MSL Philippines focuses primarily on Mobile Legends: Bang Bang campus communities, tournaments, and student leadership initiatives under Moonton.',
      },
      {
        id: 'contact',
        q: 'How can we contact MSL Philippines?',
        a: 'You may reach out through our official social media pages or email us at contact@moontonslph.org.',
      },
    ],
    []
  );

  const [openId, setOpenId] = useState('who-can-join');
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const mlLoginRef = useRef(null);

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

  const handleCategoryClick = (e, href) => {
    if (isMlAuthenticated) return;
    e.preventDefault();
    setPendingHref(href);
    setVerifyOpen(true);
  };

  return (
    <MainLayout>
      <Head title="MSL Network Awards" />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-24">
        {/* Hero Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-12 md:mb-16">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl"
          />
        </div>

        {/* About */}
        <section id="about" className="w-full max-w-3xl mx-auto px-4 text-center mb-16 md:mb-24">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight mb-4 md:mb-6">
            About MSL Network Awards
          </h2>
          <p className="text-gray-300 font-sans leading-relaxed text-sm md:text-base mx-auto">
            The MSL Network Awards is an annual recognition program that celebrates excellence, innovation, and
            outstanding contributions within the MSL Network community. It honors individuals, teams, and organizations
            who demonstrate commitment, professionalism, and impact in their respective fields. The awards aim to
            inspire continuous improvement, collaboration, and excellence across the network.
          </p>
        </section>

        {/* Voting Category Cards */}
        <section id="voting" className="w-full">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight text-center mb-6 md:mb-10 px-4">
            MSL Network Awards Voting
          </h2>

          {votingClosed && (
            <div className="w-full max-w-2xl mx-auto px-4 mb-8">
              <div className="rounded-2xl bg-[#141414] border border-neutral-700/80 px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-gray-300" />
                </div>
                <div className="text-left">
                  <p className="text-sm md:text-base font-bold text-white">Voting is Now Closed</p>
                  <p className="text-xs md:text-sm text-gray-400">
                    Thank you for participating in the MSL Network Awards 2026! Stay tuned for the announcement of
                    winners.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isMlAuthenticated && mlUser && (
            <div className="w-full max-w-2xl mx-auto px-4 mb-8">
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
                    {votedCount} / {totalCategories} Awards Voted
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

          {votingClosed ? (
            <div className="w-full max-w-4xl mx-auto px-4 grid grid-cols-2 gap-4 md:gap-8 lg:gap-12 mb-16 md:mb-24">
              {[
                { src: INDIVIDUAL_BTN_SRC, alt: 'Individual Awards' },
                { src: ORG_BTN_SRC, alt: 'Organization Awards' },
              ].map((card) => (
                <div
                  key={card.alt}
                  aria-disabled="true"
                  className="relative w-full rounded-2xl overflow-hidden block cursor-not-allowed select-none"
                >
                  <img
                    src={card.src}
                    alt={card.alt}
                    className="w-full h-auto object-contain grayscale opacity-45"
                  />
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center p-3">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141414]/95 border border-neutral-600 text-gray-200 text-xs md:text-sm font-bold tracking-wide shadow-lg">
                      <Lock className="w-3.5 h-3.5" />
                      Voting Closed
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full max-w-4xl mx-auto px-4 grid grid-cols-2 gap-4 md:gap-8 lg:gap-12 mb-16 md:mb-24">
              <Link
                href={`${basePath}/v/Student`}
                onClick={(e) => handleCategoryClick(e, `${basePath}/v/Student`)}
                className="relative w-full rounded-2xl overflow-hidden block transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC107]/50"
              >
                <img src={INDIVIDUAL_BTN_SRC} alt="Individual Awards" className="w-full h-auto object-contain" />
              </Link>

              <Link
                href={`${basePath}/v/Org`}
                onClick={(e) => handleCategoryClick(e, `${basePath}/v/Org`)}
                className="relative w-full rounded-2xl overflow-hidden block transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC107]/50"
              >
                <img src={ORG_BTN_SRC} alt="Organization Awards" className="w-full h-auto object-contain" />
              </Link>
            </div>
          )}
        </section>

        {/* FAQs */}
        <section id="faqs" className="w-full">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight text-center mb-6 md:mb-10 px-4">
            Frequently Asked Questions
          </h2>

          <div className="w-full max-w-4xl mx-auto px-4 flex flex-col gap-3">
            {faqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-[#111111] border border-neutral-800 rounded-lg overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                    className="w-full flex justify-between items-center p-3.5 md:p-4 text-left transition-colors"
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
                    <div className="p-3.5 md:p-4 border-t border-neutral-800">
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
