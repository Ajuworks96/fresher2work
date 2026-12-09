import React from 'react';
import Link from 'next/link';
import LandingNavbar from '@/components/landing/LandingNavbar';
import PassportCompareSlider from '@/components/landing/PassportCompareSlider';
import TelemetryMatrixArt from '@/components/landing/TelemetryMatrixArt';
import FaqAccordion from '@/components/landing/FaqAccordion';
import {
  HERO_METRICS,
  VERIFICATION_CARDS,
  HOW_IT_WORKS_ITEMS,
  SHOWCASE_GRID,
} from '@/components/landing/landingData';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. CENTERED HIGH-IMPACT HERO */}
      <section className="mx-auto max-w-5xl px-4 pt-14 pb-16 text-center sm:px-6 sm:pt-20 sm:pb-20">
        <Link
          href="/discover"
          className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-all hover:border-[#3e7aa7]/45 hover:text-[#1f357c]"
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
          <span>Live Verified Portfolios · Coding &amp; Digital Marketing →</span>
        </Link>

        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.14] tracking-[-0.035em] text-[#0c1633] sm:text-[54px]">
          Verified{' '}
          <span className="mx-1 inline-flex -rotate-2 items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 align-middle font-mono text-xs font-bold text-[#1f357c] shadow-sm sm:text-sm">
            &lt;/&gt; Code
          </span>{' '}
          Portfolios
          <br className="hidden sm:block" /> for{' '}
          <span className="mx-1 inline-flex rotate-2 items-center rounded-xl border border-[#3e7aa7]/25 bg-[#EEF5FB] px-2.5 py-1 align-middle font-mono text-xs font-bold text-[#1f357c] shadow-sm sm:text-sm">
            #1 SEO
          </span>{' '}
          Fresh Talent{' '}
          <span className="mx-0.5 inline-flex -rotate-3 items-center justify-center rounded-xl border border-[#38beb4] bg-[#4ad1c7] px-2.5 py-1 align-middle text-xs font-extrabold text-[#0c1633] shadow-sm sm:text-sm">
            ✓
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
          Turn real websites, GitHub commits, Google Search Console traffic, and live speed checks into one verified link HR teams trust immediately.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center justify-center rounded-full bg-[#0c1633] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1f357c] active:scale-[0.98]"
          >
            Download Android App (.apk)
          </a>

          <Link
            href="/recruiter"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0c1633] transition-all hover:border-[#3e7aa7]/50 hover:bg-slate-50 active:scale-[0.98]"
          >
            For Companies &amp; Recruiters →
          </Link>
        </div>

        {/* Clean Borderless 3-Number Metric Strip */}
        <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 sm:gap-8">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="text-center">
              <div className="text-xl font-extrabold tracking-tight text-[#0c1633] sm:text-3xl">
                {item.value}
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-500 sm:text-xs">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. INTERACTIVE SPLIT COMPARISON SHOWCASE */}
      <section
        id="showcase"
        className="mx-auto max-w-5xl px-4 pt-4 pb-20 sm:px-6 sm:pb-24"
      >
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            See Your Real Work Stand Out
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Drag the divider below to compare a static fresher PDF against an API-verified Fresher2Work Passport.
          </p>
        </div>

        <PassportCompareSlider />
      </section>

      {/* 3. GEOMETRIC TELEMETRY MOSAIC + EDITORIAL SPLIT */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2 lg:gap-16">
          <TelemetryMatrixArt />

          <div className="text-left">
            <h2 className="text-2xl font-bold leading-[1.18] tracking-tight text-[#0c1633] sm:text-4xl">
              Stop Sending Fakeable PDFs.
              <br />
              Prove Real Skill Live.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
              Anyone can paste screenshots into a Canva resume. Fresher2Work connects read-only to GitHub, Google Analytics, Search Console, and live site speed tests so genuine talent never gets lost in the crowd.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link
                href="/u/arjun_p"
                className="inline-flex items-center text-sm font-bold text-[#1f357c] transition-colors hover:text-[#3e7aa7]"
              >
                Inspect live passport (/u/arjun_p) →
              </Link>
              <Link
                href="/activate"
                className="inline-flex items-center text-sm font-semibold text-slate-500 transition-colors hover:text-[#0c1633]"
              >
                ₹499 Discovery Pass →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TINTED VERIFICATION CHANNEL BAND (4 COLOR CARDS) */}
      <section
        id="proof-channels"
        className="mx-auto max-w-5xl px-4 pb-20 sm:px-6"
      >
        <div className="rounded-3xl border border-slate-200/75 bg-[#F8FAFC] px-6 py-12 sm:px-10 sm:py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
              Verify Every Skill in One Place
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              Built for software engineering, SEO growth, and paid campaign roles—with zero manual screenshots.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFICATION_CARDS.map((card) => (
              <div
                key={card.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5 ${card.cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-9 min-w-[40px] items-center justify-center rounded-xl px-2 font-mono text-[11px] font-extrabold ${card.codeBoxClass}`}
                    >
                      {card.shortCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${card.tagClass}`}
                    >
                      {card.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-[#0c1633]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                    {card.description}
                  </p>
                </div>

                {card.featured && (
                  <Link
                    href="/discover"
                    className="mt-5 inline-flex items-center text-xs font-bold text-[#0c1633] hover:underline"
                  >
                    Explore verified talent →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS (3 CLEAN STEPS) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            How It Works
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Free to start on Android (₹0). Upgrade to Discovery Pass (₹499) anytime only if you want priority reach.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {HOW_IT_WORKS_ITEMS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-sm transition-colors hover:border-[#3e7aa7]/45"
            >
              <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#4ad1c7]/25 font-mono text-xs font-extrabold text-[#1f357c]">
                {item.step}
              </div>

              <h3 className="text-base font-bold text-[#0c1633]">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. 4-COLUMN VIBRANT SHOWCASE GRID (8 ORIGINAL CARDS) */}
      <section
        id="tracks"
        className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Explore Passports &amp; Tracks
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Open live verified portfolios, browse skilled tracks, download the Android app, or start hiring.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_GRID.map((card) => {
            const isApk = card.href.endsWith('.apk');
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-2.5 shadow-sm transition-all hover:border-[#3e7aa7]/45 hover:shadow-md"
              >
                <div>
                  <div
                    className={`aspect-square w-full rounded-xl p-4 flex flex-col justify-between ${card.tileBgClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {card.useAppIcon ? (
                        <img
                          src="/brand/app-icon.png"
                          alt="Fresher2Work App"
                          className="h-10 w-10 rounded-xl bg-white p-1 object-contain shadow-sm"
                        />
                      ) : (
                        <span
                          className={`inline-flex h-10 min-w-[42px] items-center justify-center rounded-xl px-2.5 font-mono text-xs font-extrabold shadow-sm ${card.codePillClass}`}
                        >
                          {card.codeLabel}
                        </span>
                      )}
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0c1633] shadow-sm">
                        {card.badge}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white/95 px-3 py-2.5 shadow-sm">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {card.metricTitle}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-bold text-[#0c1633]">
                        {card.metricValue}
                      </div>
                    </div>
                  </div>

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
                    className="mt-3 block w-full rounded-lg bg-[#4ad1c7] py-2 text-center text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#38beb4]"
                  >
                    {card.cta}
                  </a>
                ) : (
                  <Link
                    href={card.href}
                    className="mt-3 block w-full rounded-lg bg-[#4ad1c7] py-2 text-center text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#38beb4]"
                  >
                    {card.cta}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. CLEAN FAQ SECTION FOR INSTANT CLARITY */}
      <section
        id="faq"
        className="mx-auto max-w-3xl px-4 pb-24 sm:px-6"
      >
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Common Questions
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Quick answers for freshers, digital marketers, and hiring teams.
          </p>
        </div>

        <FaqAccordion />
      </section>
    </div>
  );
}
