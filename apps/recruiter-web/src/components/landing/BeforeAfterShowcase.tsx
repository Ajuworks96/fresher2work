'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  MoveHorizontal,
  ShieldCheck,
  AlertTriangle,
  Globe,
  GitBranch,
  BarChart3,
  FileWarning,
} from 'lucide-react';

const MATRIX_ROWS = [
  [0, 1, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3],
  [1, 3, 2, 2, 1, 3, 2, 1, 3, 2, 3, 1],
  [2, 2, 0, 3, 3, 1, 3, 2, 1, 3, 2, 2],
  [1, 2, 3, 2, 0, 3, 2, 3, 2, 1, 3, 3],
];

const MATRIX_COLOR_CLASSES = [
  'bg-slate-100',
  'bg-[#4ad1c7]/45',
  'bg-[#3e7aa7]/75',
  'bg-[#4ad1c7]',
];

export default function BeforeAfterShowcase() {
  const [splitPercent, setSplitPercent] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updatePosition = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(88, Math.max(12, Math.round(raw)));
    setSplitPercent(clamped);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[430px] sm:h-[400px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-[#0d1424] shadow-[0_24px_60px_-18px_rgba(12,22,51,0.18)] touch-none"
      >
        {/* RIGHT BASE LAYER: Unverified Plain Resume / Generic Profile (Dark) */}
        <div className="absolute inset-0 flex flex-col justify-between bg-[#0c1633] p-5 sm:p-8 text-slate-300">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
              <span className="ml-2 font-mono text-[11px] text-slate-400">
                standard_fresher_resume.pdf
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-rose-300">
              <AlertTriangle className="h-3 w-3" /> Unverified Claims
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 my-auto py-3">
            <div className="sm:col-span-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center font-mono text-sm font-bold text-slate-400">
                PDF
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Candidate Resume</div>
                <div className="text-[11px] text-slate-400">Static self-written summary</div>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-white/10 font-mono text-[10px] text-slate-400">
                <div>Skills: SEO, React, Ads</div>
                <div>Proof: None attached</div>
              </div>
            </div>

            <div className="sm:col-span-8 space-y-3 font-mono text-[11px]">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex items-center justify-between text-slate-200 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <FileWarning className="h-3.5 w-3.5 text-amber-400" />
                    README.md / Screenshot Folder
                  </span>
                  <span className="text-[10px] text-rose-300">No API Link</span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
                  &quot;Managed client SEO &amp; built e-commerce app&quot; — forked repository, static screenshots, zero ownership hash or traffic proof.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[10px] text-slate-500">SERP Position</div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-300">Unchecked</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[10px] text-slate-500">Commit Originality</div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-300">Unknown Fork?</div>
                </div>
              </div>

              <div className="rounded-lg border border-dashed border-white/15 px-3 py-2 text-[10px] text-slate-400">
                Recruiter outcome: Rejected during manual screening due to zero verifiable proof.
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Generic Resume View</span>
            <span className="font-mono text-[10px] text-slate-500">Unverified · Static</span>
          </div>
        </div>

        {/* LEFT CLIPPED LAYER: Fresher2Work API-Verified Talent Passport (Light) */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          className="absolute inset-0 flex flex-col justify-between bg-white p-5 sm:p-8 text-[#0c1633]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <img src="/brand/app-icon.png" alt="" className="h-5 w-5 rounded-md object-contain" />
              <span className="text-xs font-bold text-[#1f357c]">fresher2work.com/u/arjun_p</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4ad1c7]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#1f357c]">
              <ShieldCheck className="h-3 w-3 text-[#1f357c]" /> Live API Verified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 my-auto py-2">
            {/* Left Passport Identity & Verification Matrix */}
            <div className="sm:col-span-5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#1f357c] to-[#3e7aa7] text-white flex items-center justify-center text-sm font-extrabold shadow-sm">
                  AP
                </div>
                <div>
                  <div className="flex items-center gap-1 text-sm font-bold text-[#0c1633]">
                    <span>Arjun P</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3e7aa7]" />
                  </div>
                  <div className="text-[11px] text-slate-500">Full-Stack &amp; SEO Fresher</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-md bg-[#4ad1c7]/25 px-2 py-0.5 text-[10px] font-bold text-[#1f357c]">
                  Proof Score 93/100
                </span>
                <span className="rounded-md bg-[#1f357c]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1f357c]">
                  SHA-256 Owner
                </span>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/70">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-slate-500">
                  <span>API Verification Matrix</span>
                  <span className="text-[#1f357c]">Live</span>
                </div>
                <div className="grid grid-rows-4 gap-1">
                  {MATRIX_ROWS.map((row, rowIdx) => (
                    <div key={rowIdx} className="grid grid-cols-12 gap-1">
                      {row.map((cell, colIdx) => (
                        <span
                          key={colIdx}
                          className={`h-2.5 rounded-[3px] ${MATRIX_COLOR_CLASSES[cell]}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Passport Live Project Cards */}
            <div className="sm:col-span-7 space-y-2.5">
              <div className="rounded-xl border border-[#4ad1c7]/50 bg-[#F0FBF9] p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0c1633]">
                    <GitBranch className="h-3.5 w-3.5 text-[#1f357c]" />
                    <span>Original Codebase + Live Deploy</span>
                  </div>
                  <span className="rounded-full bg-[#4ad1c7] px-2 py-0.5 text-[10px] font-bold text-[#0c1633]">
                    96% Match
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  GitHub OAuth verified 42 original commits; zero forked boilerplate penalty.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                    <Globe className="h-3 w-3 text-[#3e7aa7]" />
                    <span>Google PageSpeed</span>
                  </div>
                  <div className="mt-1 text-base font-extrabold text-[#1f357c]">98 / 100</div>
                  <div className="text-[10px] text-[#3e7aa7] font-medium">LCP 1.5s · SEO 100</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                    <BarChart3 className="h-3 w-3 text-[#3e7aa7]" />
                    <span>GA4 + GSC + SERP</span>
                  </div>
                  <div className="mt-1 text-base font-extrabold text-[#1f357c]">Rank #1</div>
                  <div className="text-[10px] text-[#3e7aa7] font-medium">Live Ownership Verified</div>
                </div>
              </div>

              <div className="rounded-lg bg-[#0c1633] px-3 py-2 flex items-center justify-between text-[11px] text-white">
                <span className="font-medium">Recruiter Shortlist Ready</span>
                <span className="font-bold text-[#4ad1c7]">Verified ✓</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-semibold text-[#1f357c]">Fresher2Work Passport View</span>
            <span className="text-[10px] text-slate-400">Drag slider to compare →</span>
          </div>
        </div>

        {/* CENTER VERTICAL DIVIDER + HANDLE */}
        <div
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2 flex flex-col items-center"
        >
          <div className="w-[2px] flex-1 bg-gradient-to-b from-[#4ad1c7] via-[#3e7aa7] to-[#4ad1c7]" />
          <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1f357c] bg-white text-[#1f357c] shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
          <div className="w-[2px] flex-1 bg-gradient-to-b from-[#4ad1c7] via-[#3e7aa7] to-[#4ad1c7]" />
        </div>
      </div>

      {/* Keyboard-Accessible Slider Control + Labels */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
        <span className="text-xs font-semibold text-[#1f357c]">
          ← After: Fresher2Work API Passport
        </span>
        <input
          type="range"
          min={12}
          max={88}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Compare verified passport against plain resume"
          className="w-48 accent-[#1f357c] cursor-pointer"
        />
        <span className="text-xs font-medium text-slate-500">
          Before: Unverified Plain Resume →
        </span>
      </div>
    </div>
  );
}
