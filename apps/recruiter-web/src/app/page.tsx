import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  X as XIcon,
  Download,
  ShieldCheck,
  Globe,
  GitBranch,
  BarChart3,
  Sparkles,
  Building2,
} from 'lucide-react';
import LandingNavbar from '@/components/landing/LandingNavbar';
import RoleExplorer from '@/components/landing/RoleExplorer';
import FaqAccordion from '@/components/landing/FaqAccordion';
import { PROCESS_STEPS } from '@/components/landing/landingData';

const OLD_WAY_POINTS = [
  'Copied college resumes look identical to every other applicant',
  'Edited screenshots of ads or traffic fail recruiter trust checks',
  'HR spends weeks filtering candidates instead of hiring real skill',
];

const FRESHER2WORK_POINTS = [
  'Connect GitHub, Google Analytics, or Search Console once in read-only mode',
  'Every project URL is checked live for speed, ownership & search rank',
  'One clean /u/yourname link works on WhatsApp, LinkedIn & job portals',
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. HERO SECTION: CLEAR VALUE + PRODUCT PREVIEW */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F9FD] via-white to-white pt-12 pb-16 sm:pt-16 sm:pb-24">
        {/* Subtle decorative soft glows */}
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#4ad1c7]/15 blur-3xl" />
        <div className="pointer-events-none absolute top-24 -left-24 h-72 w-72 rounded-full bg-[#3e7aa7]/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Column: Clear, Practical Copy */}
          <div className="text-left lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3e7aa7]/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1f357c] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#3e7aa7]" />
              <span>For Tech Freshers, Digital Marketers &amp; Recruiters</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0c1633] sm:text-5xl">
              Prove Your Real Work.{' '}
              <span className="text-[#1f357c]">Get Shortlisted Faster.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Whether you write code, rank websites on Google, or run ad campaigns — Fresher2Work turns your real projects into one trusted digital profile HR teams verify in seconds.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="/Fresher2Work.apk"
                download="Fresher2Work.apk"
                className="inline-flex items-center gap-2 rounded-full bg-[#1f357c] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#0c1633] active:scale-[0.98]"
              >
                <Download className="h-4 w-4 text-[#4ad1c7]" />
                <span>Download Fresher App (.apk)</span>
              </a>

              <Link
                href="/recruiter"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#0c1633] transition-all hover:border-[#1f357c] hover:bg-slate-50 active:scale-[0.98]"
              >
                <span>Hire Freshers</span>
                <ArrowRight className="h-4 w-4 text-[#3e7aa7]" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#3e7aa7]" /> Free for candidates
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#3e7aa7]" /> Live Google &amp; GitHub checks
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#3e7aa7]" /> Ready in 2 minutes
              </span>
            </div>
          </div>

          {/* Right Column: Visual App + Web Passport Showcase */}
          <div className="relative lg:col-span-6">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_28px_70px_-20px_rgba(12,22,51,0.16)] sm:p-6">
              {/* Top Browser Strip */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <span className="ml-1 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600">
                    fresher2work.com/u/arjun_p
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#4ad1c7]/20 px-2.5 py-1 text-[10px] font-bold text-[#1f357c]">
                  <ShieldCheck className="h-3 w-3" /> Verified Passport
                </span>
              </div>

              {/* Candidate Profile Card Header */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1f357c] to-[#3e7aa7] text-base font-extrabold text-white shadow-sm">
                    AP
                  </div>
                  <div>
                    <div className="text-base font-bold text-[#0c1633]">Arjun P</div>
                    <div className="text-xs text-slate-500">
                      Full-Stack Developer &amp; SEO Specialist · Kerala
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0c1633] px-3.5 py-2 text-right text-white">
                  <div className="text-[10px] font-medium text-[#4ad1c7]">Trust Score</div>
                  <div className="text-lg font-extrabold leading-tight">93 / 100</div>
                </div>
              </div>

              {/* Real Checked Proof Lines */}
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EDF9F8] text-[#1f357c]">
                      <GitBranch className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#0c1633]">GitHub Codebase</div>
                      <div className="text-[11px] text-slate-500">42 original commits verified</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3e7aa7]">Verified ✓</span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF5FB] text-[#3e7aa7]">
                      <Globe className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#0c1633]">Website Speed &amp; SEO</div>
                      <div className="text-[11px] text-slate-500">Google PageSpeed score 98/100</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3e7aa7]">Passed ✓</span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF2F9] text-[#1f357c]">
                      <BarChart3 className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#0c1633]">Search Rank &amp; Analytics</div>
                      <div className="text-[11px] text-slate-500">Live Google SERP Rank #1</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3e7aa7]">Active ✓</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  Recruiters see real proof before scheduling interviews.
                </span>
                <Link
                  href="/u/arjun_p"
                  className="text-xs font-bold text-[#1f357c] hover:text-[#3e7aa7]"
                >
                  View live passport →
                </Link>
              </div>
            </div>

            {/* Overlapping Mobile App Sync Pill */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0c1633] px-4 py-3 text-white shadow-xl sm:absolute sm:-bottom-5 sm:right-6 sm:mt-0 sm:w-72">
              <div className="flex items-center gap-3">
                <img
                  src="/brand/app-icon.png"
                  alt="Fresher2Work App"
                  className="h-9 w-9 rounded-xl bg-white p-1 object-contain"
                />
                <div>
                  <div className="text-xs font-bold text-white">Android App Synced</div>
                  <div className="text-[10px] text-slate-400">OTP Login · Live Audit</div>
                </div>
              </div>
              <span className="rounded-full bg-[#4ad1c7] px-2.5 py-1 text-[10px] font-extrabold text-[#0c1633]">
                Live
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHO IT'S FOR — INTERACTIVE ROLE EXPLORER */}
      <section id="tracks" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-[#3e7aa7]">
            Useful For Every Modern Fresher Track
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0c1633] sm:text-4xl">
            How Fresher2Work Helps You
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Pick your background below to see how your actual work gets verified and noticed.
          </p>
        </div>

        <RoleExplorer />
      </section>

      {/* 3. CLEAR SIDE-BY-SIDE DIFFERENCE */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Without Fresher2Work */}
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-7 sm:p-8">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Traditional Hiring Problem
            </div>
            <h3 className="mt-2 text-xl font-bold text-[#0c1633]">
              Why Plain Resumes Get Ignored
            </h3>

            <ul className="mt-6 space-y-4">
              {OLD_WAY_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-slate-600">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                    <XIcon className="h-3 w-3 stroke-[2.5]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* With Fresher2Work */}
          <div className="relative overflow-hidden rounded-3xl border border-[#3e7aa7]/35 bg-white p-7 shadow-[0_18px_50px_-20px_rgba(31,53,124,0.16)] sm:p-8">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#1f357c] via-[#3e7aa7] to-[#4ad1c7]" />

            <div className="text-xs font-bold uppercase tracking-wider text-[#3e7aa7]">
              The Fresher2Work Difference
            </div>
            <h3 className="mt-2 text-xl font-bold text-[#0c1633]">
              Proof That Speaks Before You Talk
            </h3>

            <ul className="mt-6 space-y-4">
              {FRESHER2WORK_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm font-medium text-[#0c1633]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4ad1c7] text-[#0c1633]">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS: 3 EASY STEPS */}
      <section id="how-it-works" className="bg-[#F4F8FB] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-[#3e7aa7]">
              Simple Setup · 2 Minutes
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0c1633] sm:text-4xl">
              From App Download to Verified Link
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-slate-200/85 bg-white p-7 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1f357c] text-xs font-extrabold text-[#4ad1c7]">
                  {item.step}
                </span>
                <h3 className="mt-5 text-lg font-bold text-[#0c1633]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRANSPARENT PLANS (FREE + OPTIONAL ₹499 DISCOVERY PASS) */}
      <section id="pricing" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-[#3e7aa7]">
            Clear &amp; Honest Pricing
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0c1633] sm:text-4xl">
            Start Free. Upgrade Only for Priority Reach.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
            No monthly subscription traps for students. Every core verification feature works on the free Android app.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Free Candidate Plan */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8">
            <div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                Standard Candidate
              </span>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-[#0c1633]">₹0</span>
                <span className="text-xs font-medium text-slate-500">Free Forever</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Everything a fresher needs to build a live verified portfolio link.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#3e7aa7]" /> Android app with OTP sign-in
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#3e7aa7]" /> GitHub, Google &amp; Website live audits
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#3e7aa7]" /> Shareable fresher2work.com/u/you passport
                </li>
              </ul>
            </div>

            <a
              href="/Fresher2Work.apk"
              download="Fresher2Work.apk"
              className="mt-8 block w-full rounded-full border border-slate-300 bg-[#F8FAFC] py-3 text-center text-sm font-bold text-[#0c1633] transition-colors hover:border-[#1f357c] hover:bg-slate-100"
            >
              Download Free App (.apk)
            </a>
          </div>

          {/* Discovery Pass ₹499 */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#0c1633] p-8 text-white shadow-xl">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#4ad1c7] px-3 py-1 text-xs font-extrabold text-[#0c1633]">
                  Discovery Pass
                </span>
                <span className="text-xs font-semibold text-[#4ad1c7]">Optional Upgrade</span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-white">₹499</span>
                <span className="text-xs font-medium text-slate-300">One-time activation</span>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Boost your verified profile straight to active HR discovery feeds &amp; shortlists.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#4ad1c7]" /> Everything in Standard Candidate
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#4ad1c7]" /> Priority placement in Recruiter Discovery
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-[#4ad1c7]" /> Verified Discovery Pass trust badge via Razorpay
                </li>
              </ul>
            </div>

            <Link
              href="/activate"
              className="mt-8 block w-full rounded-full bg-[#4ad1c7] py-3 text-center text-sm font-extrabold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
            >
              Activate Discovery Pass →
            </Link>
          </div>
        </div>

        {/* Clean Bar for Hiring Teams */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-6 py-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f357c] text-[#4ad1c7]">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#0c1633]">
                Hiring freshers for your company or startup?
              </div>
              <div className="text-xs text-slate-500">
                Browse audited talent profiles, save shortlists, or post fresher openings anytime.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/discover"
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0c1633] hover:border-[#1f357c]"
            >
              Browse Talent
            </Link>
            <Link
              href="/recruiter"
              className="rounded-full bg-[#1f357c] px-4 py-2 text-xs font-bold text-white hover:bg-[#0c1633]"
            >
              Recruiter Portal →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. COMMON QUESTIONS (FAQ) */}
      <section id="faq" className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0c1633] sm:text-3xl">
            Common Questions Answered Clearly
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Everything students, digital marketers, and HR managers ask before getting started.
          </p>
        </div>

        <FaqAccordion />
      </section>

      {/* 7. CLEAN FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0c1633] via-[#1f357c] to-[#17306b] px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-2xl font-extrabold tracking-tight sm:text-4xl">
            Ready to Show Real Proof Instead of a Paper Resume?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
            Download the Fresher2Work Android app to verify your projects today, or enter our Recruiter Portal to discover verified talent.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="/Fresher2Work.apk"
              download="Fresher2Work.apk"
              className="inline-flex items-center gap-2 rounded-full bg-[#4ad1c7] px-6 py-3.5 text-sm font-extrabold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
            >
              <Download className="h-4 w-4" />
              <span>Download Android App</span>
            </a>

            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <span>Post a Fresher Role</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
