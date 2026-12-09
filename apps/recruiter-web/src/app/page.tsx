import React from 'react';
import Link from 'next/link';
import LandingNavbar from '@/components/landing/LandingNavbar';
import FaqAccordion from '@/components/landing/FaqAccordion';
import {
  HERO_STATS,
  PASSPORT_LEDGER_ROWS,
  VERIFY_PILLARS,
  CANDIDATE_STEPS,
  RECRUITER_STEPS,
} from '@/components/landing/landingData';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. DARK-HERO MODERN SAAS SECTION (#0c1633 WITH #4ad1c7 ACCENTS) */}
      <section className="relative bg-gradient-to-b from-[#0c1633] via-[#101e47] to-[#142556] text-white">
        {/* Crisp architectural grid hairline background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px]"
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:grid-cols-12 lg:px-8">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4ad1c7]/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4ad1c7]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ad1c7]" />
              <span>Proof-of-Work Hiring · India</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[52px]">
              Hire Proven Talent.
              <br />
              <span className="text-[#4ad1c7]">Skip Fake Resumes.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Fresher2Work verifies real websites, GitHub codebases, Google Search Console traffic, and live speed metrics directly from source accounts—so candidates prove skill cleanly and companies hire faster.
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="/Fresher2Work.apk"
                download="Fresher2Work.apk"
                className="inline-flex items-center justify-center rounded-lg bg-[#4ad1c7] px-6 py-3.5 text-sm font-bold text-[#0c1633] shadow-sm transition-colors hover:bg-[#38beb4]"
              >
                Download Android App (.apk)
              </a>

              <Link
                href="/discover"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#4ad1c7] hover:bg-white/10"
              >
                Browse Verified Talent →
              </Link>
            </div>

            <div className="mt-5 text-xs text-slate-300">
              Hiring for your team?{' '}
              <Link
                href="/recruiter"
                className="font-semibold text-[#4ad1c7] underline underline-offset-4 hover:text-white"
              >
                Open Recruiter Portal
              </Link>
              {' · '}
              <Link
                href="/register"
                className="font-semibold text-slate-200 underline underline-offset-4 hover:text-[#4ad1c7]"
              >
                Post Fresher Opening
              </Link>
            </div>

            {/* Hero Bottom Metric Bar */}
            <div className="mt-10 grid grid-cols-3 gap-5 border-t border-white/10 pt-7">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="text-lg font-extrabold text-white sm:text-2xl">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Full Complete Dark Passport Record (No Clipping) */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#09122b]/95 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
                <span className="font-mono text-[11px] font-semibold text-slate-300">
                  fresher2work.com/u/arjun_p
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4ad1c7]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#4ad1c7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ad1c7]" />
                  Verified · 93/100
                </span>
              </div>

              <div className="divide-y divide-white/10 px-5">
                {PASSPORT_LEDGER_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {row.label}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-white">
                        {row.value}
                      </div>
                    </div>

                    <span className="w-fit font-mono text-[11px] font-bold text-[#4ad1c7]">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-white/[0.02] px-5 py-3.5 text-xs text-slate-300">
                <span>Live read-only OAuth &amp; URL telemetry</span>
                <Link
                  href="/u/arjun_p"
                  className="font-bold text-[#4ad1c7] hover:underline"
                >
                  Inspect full passport →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHITE SECTION: VERIFICATION DETAILS */}
      <section
        id="verify"
        className="mx-auto max-w-6xl bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
            What Gets Verified
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Real source checks across Software Dev, SEO &amp; Digital Ads.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Every project submitted through Fresher2Work is audited automatically using read-only official integrations and live URL diagnostics—not self-reported resumes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {VERIFY_PILLARS.map((pillar) => (
            <div
              key={pillar.tag}
              className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#3e7aa7]/50 sm:p-7"
            >
              <div className="inline-block rounded-md bg-[#EEF5FB] px-2.5 py-1 font-mono text-[11px] font-bold text-[#1f357c]">
                {pillar.tag}
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0c1633]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SOFT SURFACE SECTION: FOR CANDIDATES & RECRUITERS */}
      <section
        id="how-it-works"
        className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
              How Fresher2Work Works
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
              Clear next steps for both freshers and hiring teams.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Candidate Track */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <span className="text-sm font-bold text-[#1f357c]">
                    For Students &amp; Freshers
                  </span>
                  <span className="rounded-full bg-[#EEF5FB] px-3 py-0.5 text-xs font-bold text-[#1f357c]">
                    ₹0 Free Start
                  </span>
                </div>

                <div className="mt-6 divide-y divide-slate-100">
                  {CANDIDATE_STEPS.map((item) => (
                    <div key={item.step} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="font-mono text-xs font-bold text-[#3e7aa7] pt-0.5">
                        {item.step}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[#0c1633]">
                          {item.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-slate-100 pt-6">
                <a
                  href="/Fresher2Work.apk"
                  download="Fresher2Work.apk"
                  className="rounded-lg bg-[#1f357c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0c1633]"
                >
                  Download Android APK
                </a>
                <Link
                  href="/activate"
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0c1633] transition-colors hover:border-[#1f357c]"
                >
                  ₹499 Discovery Pass →
                </Link>
              </div>
            </div>

            {/* Recruiter Track */}
            <div className="flex flex-col justify-between rounded-xl bg-[#0c1633] p-6 text-white sm:p-8">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-sm font-bold text-[#4ad1c7]">
                    For Startups &amp; Recruiters
                  </span>
                  <span className="rounded-full border border-[#4ad1c7]/30 bg-white/5 px-3 py-0.5 text-xs font-semibold text-[#4ad1c7]">
                    Direct Access
                  </span>
                </div>

                <div className="mt-6 divide-y divide-white/10">
                  {RECRUITER_STEPS.map((item) => (
                    <div key={item.step} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="font-mono text-xs font-bold text-[#4ad1c7] pt-0.5">
                        {item.step}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white">
                          {item.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-white/10 pt-6">
                <Link
                  href="/discover"
                  className="rounded-lg bg-[#4ad1c7] px-5 py-2.5 text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#38beb4]"
                >
                  Browse Verified Talent (/discover) →
                </Link>
                <Link
                  href="/recruiter"
                  className="rounded-lg border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#4ad1c7] hover:text-[#4ad1c7]"
                >
                  Open Recruiter Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHITE SECTION: CLEAN FAQ & DIRECT DISCOVERY LINKS */}
      <section
        id="faq"
        className="mx-auto max-w-6xl bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
              Common Questions
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633]">
              Everything you need to know upfront.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Need team onboarding, Razorpay invoice help, or support?{' '}
              <Link
                href="/contact"
                className="font-semibold text-[#1f357c] underline underline-offset-4 hover:text-[#3e7aa7]"
              >
                Reach out here
              </Link>
              .
            </p>

            <div className="mt-6 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs font-semibold">
              <Link
                href="/discover"
                className="text-[#1f357c] hover:text-[#3e7aa7]"
              >
                Browse Candidate Discovery (/discover) →
              </Link>
              <Link
                href="/recruiter"
                className="text-[#1f357c] hover:text-[#3e7aa7]"
              >
                Recruiter Portal Login (/recruiter) →
              </Link>
              <Link
                href="/u/arjun_p"
                className="text-[#1f357c] hover:text-[#3e7aa7]"
              >
                Sample Verified Passport (/u/arjun_p) →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </div>
  );
}
