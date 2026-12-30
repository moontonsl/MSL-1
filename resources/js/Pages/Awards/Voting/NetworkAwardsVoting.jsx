import React, { useMemo, useState } from 'react';
import MainLayout from '@/Layouts/MainLayout.jsx';
import { Head } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';

const HERO_BANNER_SRC = '/images/Awards/Top%20Image.png';
const INDIVIDUAL_BTN_SRC = '/images/Awards/Individual%20Button.png';
const ORG_BTN_SRC = '/images/Awards/Organization%20Button.png';

const VOTING_BASE = '/MNA';

function AwardVoteButton({ href, src, alt, delayClass = '' }) {
  return (
    <a
      href={href}
      aria-label={alt}
      className={`relative w-full rounded-2xl overflow-hidden block cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]/60 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:shadow-[0_18px_28px_rgba(251,191,36,0.35)] hover:brightness-110 active:scale-[0.97] ${delayClass}`}
    >
      <img src={src} alt={alt} className="w-full h-auto object-contain relative z-0" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 z-10 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 group-hover:opacity-100 group-hover:translate-x-[220%] transition-all duration-700 ease-out"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] rounded-2xl ring-0 group-hover:ring-2 ring-[#FFC107]/40 transition-all duration-300"
      />
    </a>
  );
}

export default function NetworkAwardsVoting() {
  const faqs = useMemo(
    () => [
      {
        id: 'who-can-vote',
        q: 'Who can vote in MSL Network Awards?',
        a: 'Verified MSL community members with a linked Mobile Legends: Bang Bang account can cast votes for eligible award categories during the voting period.',
      },
      {
        id: 'how-to-vote',
        q: 'How do I cast my vote?',
        a: 'Choose Individual or Organization voting, select your preferred nominee, then confirm your vote. Each account may vote once per category.',
      },
      {
        id: 'benefits',
        q: 'What benefits do MSL Communities receive?',
        a: 'Access to official programs, resources, and support for campus initiatives—plus opportunities to participate in events and recognition programs like Network Awards.',
      },
      {
        id: 'tournament-support',
        q: 'How does MSL support campus tournaments?',
        a: 'MSL provides guidance, coordination support, and tools to help organize campus tournaments, from registration to roster verification and reporting.',
      },
      {
        id: 'partners',
        q: 'Can brands and partners collaborate with MSL?',
        a: 'Yes. Partners can work with MSL for events, initiatives, and campus programs. Reach out through the official contact channels for collaboration proposals.',
      },
    ],
    []
  );

  const [openId, setOpenId] = useState(null);

  return (
    <MainLayout>
      <Head title="MSL Network Awards Voting" />

      <div className="w-full min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center pb-24">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 md:mt-8 mb-8 md:mb-16">
          <img
            src={HERO_BANNER_SRC}
            alt="MSL Network Awards"
            className="w-full h-auto object-cover rounded-2xl shadow-2xl"
          />
        </div>

        <section className="w-full max-w-3xl mx-auto px-4 text-center mb-20">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight mb-4 md:mb-6">
            About MSL Network Awards
          </h2>
          <p className="text-gray-300 font-sans leading-relaxed text-sm md:text-base mx-auto">
            The MSL Network Awards is an annual recognition program that celebrates excellence, innovation, and outstanding
            contributions within the MSL community. It honors individuals, teams, and organizations who demonstrate
            commitment, professionalism, and impact in their respective fields—while inspiring continuous improvement,
            collaboration, and excellence across the network.
          </p>
        </section>

        <section className="w-full">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black font-heading tracking-tight text-center mb-6 md:mb-10 px-4">
            MSL Network Awards Voting
          </h2>

          <div className="w-full max-w-5xl mx-auto px-4 grid grid-cols-2 gap-4 md:gap-8 lg:gap-12 mb-16 md:mb-24">
            <AwardVoteButton
              href={`${VOTING_BASE}/v/Student`}
              src={INDIVIDUAL_BTN_SRC}
              alt="Individual Awards Voting"
            />
            <AwardVoteButton
              href={`${VOTING_BASE}/v/Org`}
              src={ORG_BTN_SRC}
              alt="Organization Awards Voting"
            />
          </div>
        </section>

        <section className="w-full">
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
                    className="w-full flex justify-between items-center p-3 md:p-4 text-left transition-colors"
                  >
                    <span
                      className={`text-sm md:text-base font-medium font-sans ${
                        isOpen ? 'text-[#FFC107]' : 'text-gray-300 hover:text-white'
                      }`}
                    >
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#FFC107]' : 'text-gray-500'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="p-3 md:p-4 border-t border-neutral-800">
                      <p className="text-gray-400 text-sm md:text-base leading-relaxed font-sans">{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
