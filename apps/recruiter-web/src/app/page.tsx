import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Code2,
  Gauge,
  BarChart3,
  ShieldCheck,
  Smartphone,
  Building2,
  Download,
} from 'lucide-react';
import LandingNavbar from '@/components/landing/LandingNavbar';
import ProofWorkbench from '@/components/landing/ProofWorkbench';
import {
  PIPELINE_STAGES,
  TELEMETRY_PILLARS,
  DIRECT_PORTALS,
} from '@/components/landing/landingData';

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  code: <Code2 className="h-4 w-4 text-[#1f357c]" />,
  seo: <Gauge className="h-4 w-4 text-[#3e7aa7]" />,
  analytics: <BarChart3 className="h-4 w-4 text-[#1f357c]" />,
  privacy: <ShieldCheck className="h-4 w-4 text-[#3e7aa7]" />,
};

const INTEGRATIONS_LIST = [
  'GitHub OAuth',
  'Google Search Console',
  'GA4 Property Auth',
  'PageSpeed Insights',
  'Live SERP Rank',
];

const FRESHER_FEATURES = [
  'Submit repos, websites & live campaigns inside the Android app',
  'Verify real commit ownership and live Google SEO rankings via OAuth',
  'Generate a shareable /u/username passport link in minutes',
  'Optional ₹499 Discovery Pass for priority recruiter visibility',
];

const RECRUITER_FEATURES = [
  'Browse freshers ranked by authentic API-verified proof scores',
  'Inspect commit originality & Search Console data before interviewing',
  'Post fresher openings and manage team shortlists seamlessly',
  'Built with IT Act & DPDP 2023 security and encrypted token handling',
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#0c1633]">
      <LandingNavbar />

      {/* 1. HERO SECTION */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-20">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#1f357c]">
          <span className="h-2 w-2 rounded-full bg-[#4ad1c7]" />
          <span>Proof-of-Work Fresher Hiring Ecosystem · India</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0c1633] sm:text-[54px]">
          Hire Skills Proven Live.
          <br />
          <span className="text-[#1f357c]">Not Claims Written on Paper.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-500 sm:text-lg">
          Fresher2Work connects directly to official GitHub repositories, Google Search Console, GA4, and PageSpeed APIs so genuine candidates prove real skill before interviews begin.
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center gap-2 rounded-full bg-[#0c1633] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1f357c] active:scale-[0.98]"
          >
            <Download className="h-4 w-4 text-[#4ad1c7]" />
            <span>Download Android App (.apk)</span>
          </a>

          <Link
            href="/recruiter"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-[#0c1633] transition-all hover:border-[#3e7aa7]/50 hover:bg-slate-50 active:scale-[0.98]"
          >
            <span>Open Recruiter Portal</span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </Link>
        </div>

        {/* Clean Source API Strip */}
        <div className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-2">
          {INTEGRATIONS_LIST.map((item) => (
            <span
              key={item}
              className="rounded-full border border-slate-200/80 bg-[#F8FAFC] px-3 py-1 text-[11px] font-medium text-slate-600"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* 2. INTERACTIVE MULTI-DOMAIN PROOF WORKBENCH */}
      <section
        id="proof-workbench"
        className="mx-auto max-w-5xl px-4 pt-4 pb-20 sm:px-6 sm:pb-24"
      >
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Live Source Audits Across Dev, SEO &amp; Ads
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-500">
            Select a candidate skill track to see how static resume statements are replaced with verified telemetry.
          </p>
        </div>

        <ProofWorkbench />
      </section>

      {/* 3. THREE-STAGE ANTI-FAKE PIPELINE */}
      <section
        id="how-it-audits"
        className="mx-auto max-w-5xl px-4 pb-20 sm:px-6"
      >
        <div className="rounded-3xl border border-slate-200/75 bg-[#F8FAFC] px-6 py-12 sm:px-10 sm:py-16">
          <div className="max-w-xl">
            <div className="text-xs font-bold uppercase tracking-wider text-[#3e7aa7]">
              How Verification Works
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
              Three Automated Gates Before Shortlisting
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PIPELINE_STAGES.map((stage) => (
              <div
                key={stage.number}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f357c] font-mono text-xs font-bold text-[#4ad1c7]">
                  {stage.number}
                </div>
                <h3 className="mt-5 text-base font-bold text-[#0c1633]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DUAL ECOSYSTEM SPLIT: CANDIDATES VS RECRUITERS */}
      <section
        id="ecosystems"
        className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
      >
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            Built for Both Sides of Fresher Hiring
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            One unified verification layer powering mobile candidates and hiring teams.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Candidate Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-[#F8FAFC] p-7 sm:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1f357c] shadow-sm">
                <Smartphone className="h-3.5 w-3.5 text-[#3e7aa7]" />
                <span>For Freshers &amp; Students</span>
              </div>

              <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#0c1633]">
                Turn Practice Projects Into Hired Proof
              </h3>

              <ul className="mt-6 space-y-3">
                {FRESHER_FEATURES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-600"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4ad1c7]/25 text-[#1f357c]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="/Fresher2Work.apk"
                download="Fresher2Work.apk"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1f357c] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0c1633]"
              >
                Download APK
              </a>
              <Link
                href="/activate"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#0c1633] transition-colors hover:border-[#3e7aa7]/50"
              >
                <span>Discovery Pass (₹499)</span>
              </Link>
            </div>
          </div>

          {/* Recruiter Card */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#0c1633] p-7 text-white sm:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-[#4ad1c7]">
                <Building2 className="h-3.5 w-3.5" />
                <span>For Startups &amp; Recruiters</span>
              </div>

              <h3 className="mt-5 text-2xl font-bold tracking-tight text-white">
                Shortlist Genuine Talent in Half the Time
              </h3>

              <ul className="mt-6 space-y-3">
                {RECRUITER_FEATURES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-300"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4ad1c7] text-[#0c1633]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/recruiter"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4ad1c7] px-5 py-2.5 text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#3cc4ba]"
              >
                <span>Enter Recruiter Portal</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                Post Fresher Opening
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 2x2 TELEMETRY & COMPLIANCE BENTO */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#0c1633] sm:text-3xl">
            API Forensics &amp; Privacy Standards
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
            Every passport backs candidate skills with verifiable source data while keeping user privacy protected under Indian compliance rules.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {TELEMETRY_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="rounded-2xl border border-slate-200/85 bg-white p-6 transition-colors hover:border-[#3e7aa7]/45"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#F8FAFC] px-3 py-1 text-[11px] font-bold text-[#3e7aa7]">
                  {pillar.eyebrow}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4ad1c7]/15">
                  {PILLAR_ICONS[pillar.id]}
                </div>
              </div>

              <h3 className="mt-4 text-base font-bold text-[#0c1633]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. DIRECT PORTALS & PASSPORT STRIP */}
      <section className="mx-auto max-w-5xl px-4 pt-4 pb-24 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {DIRECT_PORTALS.map((portal) => (
            <div
              key={portal.id}
              className={`flex flex-col justify-between rounded-2xl p-6 ${
                portal.highlight
                  ? 'border border-[#4ad1c7] bg-[#F0FBF9]'
                  : 'border border-slate-200/85 bg-white'
              }`}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#3e7aa7]">
                  {portal.eyebrow}
                </div>
                <h3 className="mt-2 text-base font-bold text-[#0c1633]">
                  {portal.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {portal.description}
                </p>
              </div>

              <Link
                href={portal.href}
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                  portal.highlight
                    ? 'bg-[#0c1633] text-white hover:bg-[#1f357c]'
                    : 'border border-slate-200 bg-[#F8FAFC] text-[#0c1633] hover:border-[#3e7aa7]/45'
                }`}
              >
                <span>{portal.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
