import React from 'react';
import Link from 'next/link';
import LandingNavbar from '@/components/landing/LandingNavbar';
import RoleExplorer from '@/components/landing/RoleExplorer';
import FaqAccordion from '@/components/landing/FaqAccordion';
import { VERIFICATION_STEPS } from '@/components/landing/landingData';

const PASSPORT_ROWS = [
  { label: 'Candidate', value: 'Arjun P · Full-Stack & SEO · Kerala', badge: 'VERIFIED' },
  { label: 'GitHub Codebase', value: '42 original commits · 0 forked templates', badge: 'PASSED' },
  { label: 'Google PageSpeed', value: '98 / 100 Performance · 1.5s LCP', badge: 'PASSED' },
  { label: 'Search Console & SERP', value: 'Owner verified · Live keyword rank #1', badge: 'PASSED' },
  { label: 'Composite Proof Score', value: '93 / 100 verifiable portfolio strength', badge: 'HIGH TRUST' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. EDITORIAL HERO SECTION */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
              Fresher2Work · Proof-of-Work Hiring
            </div>

            <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[#0c1633] sm:text-5xl">
              Get hired for work companies can verify.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
              Resumes are easy to pad and screenshots are easy to edit. Fresher2Work connects directly to your GitHub commits, live websites, and Google analytics—turning real effort into one clean link recruiters trust.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="/Fresher2Work.apk"
                download="Fresher2Work.apk"
                className="inline-flex items-center justify-center rounded-lg bg-[#1f357c] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0c1633]"
              >
                Download Android App (.apk)
              </a>

              <Link
                href="/recruiter"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0c1633] transition-colors hover:border-[#0c1633]"
              >
                For Companies &amp; Recruiters →
              </Link>
            </div>

            <div className="mt-6 text-xs text-slate-500">
              Free for freshers · Works for Coding, SEO &amp; Marketing ·{' '}
              <Link
                href="/u/arjun_p"
                className="font-semibold text-[#1f357c] underline underline-offset-4 hover:text-[#3e7aa7]"
              >
                Inspect live passport (/u/arjun_p)
              </Link>
            </div>
          </div>

          {/* Right Verification Ledger Table */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-[#F8FAFC] px-5 py-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  Passport Record · /u/arjun_p
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1f357c]">
                  <span className="h-2 w-2 rounded-full bg-[#4ad1c7]" />
                  Live Verified
                </span>
              </div>

              <div className="divide-y divide-slate-200 px-5">
                {PASSPORT_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {row.label}
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#0c1633]">
                        {row.value}
                      </div>
                    </div>

                    <span className="w-fit font-mono text-[11px] font-bold text-[#1f357c]">
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0c1633] px-5 py-3.5 text-xs text-slate-300">
                <span>Synced from Fresher2Work Android App</span>
                <Link
                  href="/u/arjun_p"
                  className="font-semibold text-[#4ad1c7] hover:underline"
                >
                  Open full record →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT WE VERIFY — TABBED SPECIFICATION */}
      <section
        id="what-we-verify"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-10 max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
            Evidence By Track
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Built for Software Developers, SEO Specialists &amp; Performance Marketers.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Select any track below to see what candidates actually submit and which source signals companies inspect.
          </p>
        </div>

        <RoleExplorer />
      </section>

      {/* 3. HOW IT WORKS — CLEAN ARCHITECTURAL COLUMNS */}
      <section
        id="how-it-works"
        className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
              How It Works
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
              Three direct steps from phone setup to verified portfolio.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 divide-y divide-slate-200 border-t border-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
            {VERIFICATION_STEPS.map((item, idx) => (
              <div
                key={item.num}
                className={`py-7 md:py-8 ${
                  idx === 0
                    ? 'md:pr-8'
                    : idx === 1
                    ? 'md:px-8'
                    : 'md:pl-8'
                }`}
              >
                <div className="font-mono text-xs font-bold text-[#3e7aa7]">
                  STEP {item.num}
                </div>
                <h3 className="mt-3 text-lg font-bold text-[#0c1633]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ACCESS & PRICING SPLIT */}
      <section
        id="access"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-10 max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
            Clear Access For Everyone
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Free for candidates to verify skills. Direct access for hiring teams.
          </h2>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 md:grid-cols-2">
          {/* Candidate Access */}
          <div className="flex flex-col justify-between border-b border-slate-200 bg-white p-7 sm:p-10 md:border-b-0 md:border-r">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3e7aa7]">
                For Candidates &amp; Students
              </div>
              <h3 className="mt-2 text-2xl font-bold text-[#0c1633]">
                Free App + Optional ₹499 Discovery Pass
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Download the Android app, connect your GitHub or Google accounts read-only, and publish your shareable `/u/yourname` passport link at ₹0. Upgrade only if you want priority discovery placement.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
                <li>— ₹0 Free: Mobile OTP account, API checks &amp; public passport</li>
                <li>— ₹499 One-Time: Priority Recruiter Discovery badge via Razorpay</li>
                <li>— Candidate-controlled links &amp; self-service account deletion</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="/Fresher2Work.apk"
                download="Fresher2Work.apk"
                className="rounded-lg bg-[#1f357c] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0c1633]"
              >
                Download Android APK
              </a>
              <Link
                href="/activate"
                className="text-xs font-semibold text-[#1f357c] hover:underline"
              >
                View ₹499 Discovery Pass →
              </Link>
            </div>
          </div>

          {/* Recruiter Access */}
          <div className="flex flex-col justify-between bg-[#0c1633] p-7 text-white sm:p-10">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4ad1c7]">
                For Startups &amp; Recruiters
              </div>
              <h3 className="mt-2 text-2xl font-bold text-white">
                Review Proven Work Before Scheduling Interviews
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Stop sorting through hundreds of copied resumes. Open the Recruiter Portal to filter candidates by verified domain scores, inspect live URLs and Git metrics, and shortlist directly.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm text-slate-300">
                <li>— Browse verified Software, SEO &amp; Marketing freshers</li>
                <li>— Inspect source proof links in seconds without guesswork</li>
                <li>— Post fresher openings and manage team shortlists</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/recruiter"
                className="rounded-lg bg-[#4ad1c7] px-5 py-2.5 text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
              >
                Open Recruiter Portal
              </Link>
              <Link
                href="/discover"
                className="text-xs font-semibold text-slate-200 hover:text-[#4ad1c7]"
              >
                Browse Candidate Directory →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section
        id="faq"
        className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3e7aa7]">
              Questions &amp; Answers
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633]">
              Clear answers before you begin.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Need team onboarding or grievance support?{' '}
              <Link
                href="/contact"
                className="font-semibold text-[#1f357c] underline underline-offset-4 hover:text-[#3e7aa7]"
              >
                Contact us directly
              </Link>
              .
            </p>
          </div>

          <div className="lg:col-span-8">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </div>
  );
}
