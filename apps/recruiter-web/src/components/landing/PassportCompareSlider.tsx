'use client';

import React, { useRef, useState } from 'react';

const MATRIX_ROWS = [
  [0, 1, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3],
  [1, 3, 2, 2, 1, 3, 2, 1, 3, 2, 3, 1],
  [2, 2, 0, 3, 3, 1, 3, 2, 1, 3, 2, 2],
  [1, 2, 3, 2, 0, 3, 2, 3, 2, 1, 3, 3],
];

const MATRIX_TONES = [
  'bg-slate-100',
  'bg-[#4ad1c7]/45',
  'bg-[#3e7aa7]/75',
  'bg-[#4ad1c7]',
];

export default function PassportCompareSlider() {
  const [splitPercent, setSplitPercent] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateSplit = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(88, Math.max(12, Math.round(raw))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplit(e.clientX);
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
        className="relative h-[430px] sm:h-[405px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-slate-200/90 bg-[#0c1633] shadow-[0_28px_70px_-18px_rgba(12,22,51,0.22)] touch-none"
      >
        {/* RIGHT BASE LAYER: Unverified Plain Resume (Dark Contrast) */}
        <div className="absolute inset-0 flex flex-col justify-between bg-[#0c1633] p-5 sm:p-8 text-slate-300">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
              <span className="ml-2 font-mono text-[11px] text-slate-400">
                fresher_resume_final.pdf
              </span>
            </div>
            <span className="rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-rose-300">
              Unverified PDF
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 py-2 sm:grid-cols-12 my-auto">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:col-span-4 flex flex-col justify-between">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 font-mono text-xs font-bold text-slate-300">
                  PDF
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  Static CV Document
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Word template · Zero source links
                </div>
              </div>
              <div className="mt-4 border-t border-white/10 pt-2.5 font-mono text-[10px] text-slate-400">
                Trust Check: None attached
              </div>
            </div>

            <div className="space-y-3 font-mono text-[11px] sm:col-span-8">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="flex items-center justify-between text-slate-200 font-semibold">
                  <span>README.md &amp; Screenshot Folder</span>
                  <span className="text-[10px] text-rose-300">No Live API</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                  &ldquo;Ranked client pages #1 &amp; built ecommerce store&rdquo; — copied template repo, static cropped screenshots, cannot verify owner.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <div className="text-[10px] text-slate-500">Code Authorship</div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-300">
                    Unchecked Fork?
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <div className="text-[10px] text-slate-500">Google Ranking</div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-300">
                    Screenshot Only
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-dashed border-white/15 px-3 py-2 text-[10px] text-slate-400">
                Recruiter impression: Looks identical to 300 unverified applications.
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Plain Resume View</span>
            <span className="font-mono text-[10px] text-slate-500">Static · Unverified</span>
          </div>
        </div>

        {/* LEFT CLIPPED LAYER: Fresher2Work Bright Verified Passport */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          className="absolute inset-0 flex flex-col justify-between bg-white p-5 sm:p-8 text-[#0c1633]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <img
                src="/brand/app-icon.png"
                alt=""
                className="h-5 w-5 rounded-md object-contain"
              />
              <span className="font-mono text-xs font-bold text-[#1f357c]">
                fresher2work.com/u/arjun_p
              </span>
            </div>
            <span className="rounded-full bg-[#4ad1c7]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#1f357c]">
              Verified Talent Passport
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 py-2 sm:grid-cols-12 my-auto">
            {/* Identity Card with Bright Brand Header Strip */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] sm:col-span-5 flex flex-col justify-between">
              <div className="h-2.5 w-full bg-gradient-to-r from-[#4ad1c7] via-[#3e7aa7] to-[#1f357c]" />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1f357c] text-sm font-extrabold text-white">
                    AP
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#0c1633]">Arjun P</div>
                    <div className="text-[11px] text-slate-500">
                      Full-Stack &amp; SEO · Kerala
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-[#4ad1c7]/30 px-2 py-0.5 text-[10px] font-bold text-[#0c1633]">
                    Score 93/100
                  </span>
                  <span className="rounded-md bg-[#1f357c]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1f357c]">
                    Live API Checked
                  </span>
                </div>

                <div className="mt-3 border-t border-slate-200/80 pt-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-slate-500">
                    <span>Proof Activity Matrix</span>
                    <span className="text-[#1f357c]">Active</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {MATRIX_ROWS.map((row, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-12 gap-1">
                        {row.map((cell, cIdx) => (
                          <span
                            key={cIdx}
                            className={`h-2.5 rounded-[3px] ${MATRIX_TONES[cell]}`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Signal Cards */}
            <div className="space-y-2.5 sm:col-span-7">
              <div className="rounded-xl border border-[#4ad1c7]/60 bg-[#EDF9F8] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0c1633]">
                    GitHub Original Codebase
                  </span>
                  <span className="rounded-full bg-[#4ad1c7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0c1633]">
                    96% Original
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  42 verified commits across React &amp; Flutter repositories. Zero forked template penalty.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-[10px] font-semibold text-slate-500">
                    Google PageSpeed
                  </div>
                  <div className="mt-1 text-base font-extrabold text-[#1f357c]">
                    98 / 100
                  </div>
                  <div className="text-[10px] font-medium text-[#3e7aa7]">
                    LCP 1.5s · SEO 100
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-[10px] font-semibold text-slate-500">
                    Search Console + SERP
                  </div>
                  <div className="mt-1 text-base font-extrabold text-[#1f357c]">
                    Rank #1
                  </div>
                  <div className="text-[10px] font-medium text-[#3e7aa7]">
                    Property Owner ✓
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-[#0c1633] px-3.5 py-2 text-[11px] text-white">
                <span className="font-medium">Ready for HR Shortlist</span>
                <span className="font-bold text-[#4ad1c7]">Verified Live ✓</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-bold text-[#1f357c]">
              Fresher2Work Passport View
            </span>
            <span className="text-[10px] text-slate-400">
              Drag divider to compare →
            </span>
          </div>
        </div>

        {/* CENTER DRAGGABLE VERTICAL HANDLE */}
        <div
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2 flex flex-col items-center"
        >
          <div className="w-[2px] flex-1 bg-gradient-to-b from-[#4ad1c7] via-[#3e7aa7] to-[#4ad1c7]" />
          <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1f357c] bg-white text-xs font-bold text-[#1f357c] shadow-lg">
            ⇄
          </div>
          <div className="w-[2px] flex-1 bg-gradient-to-b from-[#4ad1c7] via-[#3e7aa7] to-[#4ad1c7]" />
        </div>
      </div>

      {/* Accessible Slider Bar */}
      <div className="mt-4 flex flex-col items-center justify-between gap-2 px-1 sm:flex-row">
        <span className="text-xs font-semibold text-[#1f357c]">
          ← After: Live API-Verified Passport
        </span>
        <input
          type="range"
          min={12}
          max={88}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Compare Fresher2Work verified passport with static PDF resume"
          className="w-48 accent-[#1f357c] cursor-pointer"
        />
        <span className="text-xs font-medium text-slate-500">
          Before: Unverified Static PDF →
        </span>
      </div>
    </div>
  );
}
