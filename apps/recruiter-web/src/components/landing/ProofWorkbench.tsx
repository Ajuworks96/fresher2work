'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowUpRight,
} from 'lucide-react';
import { WORKBENCH_TRACKS, ProofTrackId } from './landingData';

export default function ProofWorkbench() {
  const [activeId, setActiveId] = useState<ProofTrackId>('engineering');
  const active =
    WORKBENCH_TRACKS.find((t) => t.id === activeId) ?? WORKBENCH_TRACKS[0];

  return (
    <div className="mx-auto max-w-5xl">
      {/* Track Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Select candidate skill track"
        className="mx-auto mb-6 flex w-fit flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200/90 bg-[#F8FAFC] p-1.5"
      >
        {WORKBENCH_TRACKS.map((track) => {
          const isSelected = track.id === active.id;
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(track.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#0c1633] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1f357c]'
              }`}
            >
              {track.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Original Structured Two-Pane Audit Workbench */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-20px_rgba(12,22,51,0.12)]">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#F8FAFC]/80 px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1f357c] text-white">
              <ShieldCheck className="h-4 w-4 text-[#4ad1c7]" />
            </span>
            <div>
              <div className="text-xs font-bold text-[#0c1633]">
                {active.roleTitle}
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                {active.passportHandle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#4ad1c7]/20 px-3 py-1 text-[11px] font-bold text-[#1f357c]">
              {active.statusTag}
            </span>
          </div>
        </div>

        {/* Two-Pane Body: Static Claim vs Verified Source Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Pane: Unverified Resume Blindspot */}
          <div className="flex flex-col justify-between border-b border-slate-100 bg-slate-50/60 p-6 lg:col-span-5 lg:border-b-0 lg:border-r sm:p-8">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-200/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                <AlertCircle className="h-3 w-3 text-slate-500" />
                <span>Plain Resume Claim</span>
              </div>

              <blockquote className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-4 text-sm font-medium leading-relaxed text-slate-700">
                &ldquo;{active.resumeClaim}&rdquo;
              </blockquote>

              <div className="mt-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Why Recruiters Hesitate
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {active.auditRisk}
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-[#0c1633] p-4 text-white">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Fresher2Work Trust Index</span>
                <span className="font-mono text-[10px] text-[#4ad1c7]">
                  {active.proofHash}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-white">
                  {active.trustScore}
                </span>
                <span className="text-xs font-semibold text-[#4ad1c7]">
                  / 100 Verified Score
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${active.trustScore}%` }}
                  className="h-full rounded-full bg-[#4ad1c7] transition-all duration-300"
                />
              </div>
            </div>
          </div>

          {/* Right Pane: Real API Checks */}
          <div className="flex flex-col justify-between bg-white p-6 lg:col-span-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1f357c]">
                  Live Source Signals Checked
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Lock className="h-3 w-3 text-[#3e7aa7]" /> Read-Only OAuth &amp; URL Probe
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {active.verifiedChecks.map((check) => (
                  <div
                    key={check.source}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/60 p-4 transition-colors hover:border-[#3e7aa7]/40"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3e7aa7]" />
                      <div>
                        <div className="text-sm font-bold text-[#0c1633]">
                          {check.source}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {check.detail}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[#4ad1c7]/40 bg-[#4ad1c7]/15 px-2.5 py-1 text-[11px] font-bold text-[#1f357c]">
                      {check.result}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <span className="text-xs text-slate-500">
                Recruiters inspect live evidence directly without downloading resumes.
              </span>
              <Link
                href="/u/arjun_p"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1f357c] hover:text-[#3e7aa7]"
              >
                <span>Open live sample passport</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
