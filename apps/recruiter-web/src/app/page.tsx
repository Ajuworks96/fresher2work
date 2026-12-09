import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  GitBranch,
  BarChart3,
  Gauge,
  ShieldCheck,
  KeyRound,
  Send,
  Check,
  Code2,
  TrendingUp,
} from 'lucide-react';
import LandingNavbar from '@/components/landing/LandingNavbar';
import BeforeAfterShowcase from '@/components/landing/BeforeAfterShowcase';
import ProofMosaicGraphic from '@/components/landing/ProofMosaicGraphic';
import {
  PROOF_CHANNELS,
  HOW_IT_WORKS_STEPS,
  SHOWCASE_CARDS,
} from '@/components/landing/landingData';

const CHANNEL_ICONS: Record<string, React.ReactNode> = {
  github: <GitBranch className="h-4 w-4" />,
  'ga4-gsc': <BarChart3 className="h-4 w-4" />,
  'seo-psi': <Gauge className="h-4 w-4" />,
  'meta-ads': <ShieldCheck className="h-4 w-4" />,
};

const STEP_ICONS = [
  <KeyRound key="key" className="h-4 w-4" />,
  <ShieldCheck key="shield" className="h-4 w-4" />,
  <Send key="send" className="h-4 w-4" />,
];

const HERO_STATS = [
  { value: '0–100', label: 'Anti-Fake Proof Score' },
  { value: '4 APIs', label: 'GitHub · GA4 · GSC · SERP' },
  { value: 'DPDP', label: 'IT Act Compliant India' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. HERO SECTION */}
      <section className="mx-auto max-w-5xl px-4 pt-14 pb-16 text-center sm:px-6 sm:pt-20 sm:pb-20">
        {/* Micro community & proof pill */}
        <Link
          href="/discover"
          className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-all hover:border-[#3e7aa7]/40 hover:text-[#1f357c]"
        >
          <span className="flex -space-x-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white bg-[#1f357c] text-[9px] font-bold text-white">
              AP
            </span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white bg-[#3e7aa7] text-[9px] font-bold text-white">
              GH
            </span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white bg-[#4ad1c7] text-[9px] font-bold text-[#0c1633]">
              GA
            </span>
          </span>
          <span>Live API-Verified Freshers &amp; Recruiters</span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
        </Link>

        {/* Display Headline with inline miniature UI pills */}
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.14] tracking-[-0.035em] text-[#0c1633] sm:text-[54px]">
          Verified{' '}
          <span className="mx-1 inline-flex -rotate-2 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 align-middle text-xs font-bold text-[#1f357c] shadow-sm sm:text-sm">
            <Code2 className="h-3.5 w-3.5 text-[#3e7aa7] sm:h-4 sm:w-4" />
            <span>Code</span>
          </span>{' '}
          Portfolios
          <br className="hidden sm:block" /> for{' '}
          <span className="mx-1 inline-flex rotate-2 items-center gap-1 rounded-xl border border-[#3e7aa7]/25 bg-[#EEF5FB] px-2.5 py-1 align-middle text-xs font-bold text-[#1f357c] shadow-sm sm:text-sm">
            <TrendingUp className="h-3.5 w-3.5 text-[#3e7aa7] sm:h-4 sm:w-4" />
            <span>SEO</span>
          </span>{' '}
          Hiring Ready{' '}
          <span className="mx-0.5 inline-flex -rotate-3 items-center justify-center rounded-xl border border-[#3bc0b6] bg-[#4ad1c7] p-1.5 align-middle text-[#0c1633] shadow-sm">
            <Check className="h-3.5 w-3.5 stroke-[3] sm:h-4 sm:w-4" />
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
          Turn authentic GitHub commits, Google Analytics traffic, live SEO rankings, and PageSpeed audits into one tamper-proof talent passport.
        </p>

        {/* Primary & Secondary Pill CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center justify-center rounded-full bg-[#0c1633] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1f357c] active:scale-[0.98]"
          >
            Download App (.apk)
          </a>
          <Link
            href="/recruiter"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0c1633] transition-all hover:border-[#3e7aa7]/50 hover:bg-slate-50 active:scale-[0.98]"
          >
            <span>Recruiter Portal</span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
        </div>

        {/* Clean Borderless 3-Column Metrics */}
        <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 sm:gap-8">
          {HERO_STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-xl font-extrabold tracking-tight text-[#0c1633] sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-500 sm:text-xs">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. INTERACTIVE BEFORE & AFTER SHOWCASE */}
      <section
        id="before-after"
        className="mx-auto max-w-5xl px-4 pt-4 pb-20 sm:px-6 sm:pb-24"
      >
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Before &amp; After
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            See the transformation from static unverified resume claims to an API-verified talent passport.
          </p>
        </div>

        <BeforeAfterShowcase />
      </section>

      {/* 3. EDITORIAL TWO-COLUMN FEATURE SPLIT */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2 lg:gap-16">
          <ProofMosaicGraphic />

          <div className="text-left">
            <h2 className="text-2xl font-bold leading-[1.18] tracking-tight text-[#0c1633] sm:text-4xl">
              Stop Resume Guesswork.
              <br />
              Prove Real Work.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
              Anyone can paste screenshots into a portfolio PDF. Fresher2Work inspects live source repositories, Search Console ownership, PageSpeed telemetry, and SHA-256 verification hashes so genuine talent stands out instantly.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/u/arjun_p"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f357c] transition-colors hover:text-[#3e7aa7]"
              >
                <span>View live sample passport</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/activate"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-[#0c1633]"
              >
                <span>₹499 Discovery Pass →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TINTED VERIFICATION IDENTITY BAND */}
      <section
        id="proof-identity"
        className="mx-auto max-w-5xl px-4 pb-20 sm:px-6"
      >
        <div className="rounded-3xl border border-slate-200/70 bg-[#F8FAFC] px-6 py-12 sm:px-10 sm:py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
              Connect Your Proof Identity
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              One platform to verify real engineering commits, organic SEO visibility, and ad performance.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROOF_CHANNELS.map((channel) => (
              <div
                key={channel.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5 ${channel.cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${channel.iconBgClass}`}
                    >
                      {CHANNEL_ICONS[channel.id]}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${channel.badgeClass}`}
                    >
                      {channel.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-[#0c1633]">
                    {channel.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                    {channel.description}
                  </p>
                </div>

                {channel.featured && (
                  <Link
                    href="/discover"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#0c1633] hover:underline"
                  >
                    <span>Explore verified scores</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS (3 STEPS) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            How It Works
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Turn authentic fresher projects into verified recruiter interviews in minutes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-colors hover:border-[#3e7aa7]/40"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4ad1c7]/25 text-[#1f357c]">
                  {STEP_ICONS[idx]}
                </div>
                <span className="font-mono text-xs font-bold text-slate-400">
                  {item.step}
                </span>
              </div>

              <h3 className="text-base font-bold text-[#0c1633]">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. 4-COLUMN SHOWCASE GRID */}
      <section
        id="passports"
        className="mx-auto max-w-5xl px-4 pt-12 pb-24 sm:px-6"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Verified Passports &amp; Tracks
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Explore live audited passports, candidate skill tracks, and recruiter portals.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_CARDS.map((card) => {
            const isApk = card.href.endsWith('.apk');
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-2.5 shadow-sm transition-all hover:border-[#3e7aa7]/40 hover:shadow-md"
              >
                <div>
                  {/* Square Visual Tile */}
                  <div
                    className={`aspect-square w-full rounded-xl p-4 flex flex-col justify-between ${card.surfaceClass}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-10 min-w-[40px] items-center justify-center rounded-xl px-2.5 text-sm font-extrabold shadow-sm ${card.accentClass}`}
                      >
                        {card.glyph}
                      </span>
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#0c1633] shadow-sm">
                        {card.tag}
                      </span>
                    </div>

                    <div className="rounded-lg bg-white/90 px-3 py-2 backdrop-blur-sm shadow-sm">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Verified Stack
                      </div>
                      <div className="mt-0.5 truncate text-xs font-bold text-[#0c1633]">
                        {card.metrics}
                      </div>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="mt-3 px-1">
                    <h3 className="text-sm font-bold text-[#0c1633]">
                      {card.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {card.subtitle}
                    </p>
                  </div>
                </div>

                {isApk ? (
                  <a
                    href={card.href}
                    download="Fresher2Work.apk"
                    className="mt-3 block w-full rounded-lg bg-[#4ad1c7] py-2 text-center text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
                  >
                    {card.ctaLabel}
                  </a>
                ) : (
                  <Link
                    href={card.href}
                    className="mt-3 block w-full rounded-lg bg-[#4ad1c7] py-2 text-center text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
                  >
                    {card.ctaLabel}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
