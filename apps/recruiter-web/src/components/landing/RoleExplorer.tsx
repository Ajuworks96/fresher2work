'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowRight,
  Code2,
  TrendingUp,
  Megaphone,
  Building2,
} from 'lucide-react';
import { AUDIENCE_ROLES, AudienceRoleId } from './landingData';

const ROLE_ICONS: Record<AudienceRoleId, React.ReactNode> = {
  developer: <Code2 className="h-4 w-4" />,
  'seo-marketer': <TrendingUp className="h-4 w-4" />,
  'ads-specialist': <Megaphone className="h-4 w-4" />,
  recruiter: <Building2 className="h-4 w-4" />,
};

export default function RoleExplorer() {
  const [selectedId, setSelectedId] = useState<AudienceRoleId>('developer');
  const active =
    AUDIENCE_ROLES.find((r) => r.id === selectedId) ?? AUDIENCE_ROLES[0];

  const isApk = active.ctaHref.endsWith('.apk');

  return (
    <div className="mx-auto max-w-5xl">
      {/* Clean 4-Card Role Switcher */}
      <div
        role="tablist"
        aria-label="Choose your track or role"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {AUDIENCE_ROLES.map((role) => {
          const isSelected = role.id === active.id;
          return (
            <button
              key={role.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(role.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#1f357c] bg-[#0c1633] text-white shadow-md'
                  : 'border-slate-200/90 bg-white text-[#0c1633] hover:border-[#3e7aa7]/50 hover:bg-[#F8FAFC]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isSelected
                    ? 'bg-[#4ad1c7] text-[#0c1633]'
                    : 'bg-[#F0F7FB] text-[#1f357c]'
                }`}
              >
                {ROLE_ICONS[role.id]}
              </span>
              <div>
                <div className="text-sm font-bold">{role.tabTitle}</div>
                <div
                  className={`mt-0.5 text-[11px] ${
                    isSelected ? 'text-[#4ad1c7]' : 'text-slate-500'
                  }`}
                >
                  {role.tabSubtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Clear Detailed Role Panel */}
      <div className="mt-5 grid grid-cols-1 gap-6 rounded-3xl border border-slate-200/85 bg-[#F8FAFC] p-6 sm:p-9 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <h3 className="text-xl font-bold leading-snug text-[#0c1633] sm:text-2xl">
              {active.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {active.summary}
            </p>

            <div className="mt-6 space-y-2.5">
              {active.howWeCheck.map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-2.5 text-sm text-[#0c1633]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3e7aa7]" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7">
            {isApk ? (
              <a
                href={active.ctaHref}
                download="Fresher2Work.apk"
                className="inline-flex items-center gap-2 rounded-full bg-[#1f357c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0c1633]"
              >
                <span>{active.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href={active.ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#1f357c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0c1633]"
              >
                <span>{active.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Right Side: Clean Live Signal Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 lg:col-span-5 shadow-sm">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-[#1f357c]">
                {active.recruiterViewTitle}
              </span>
              <span className="rounded-full bg-[#4ad1c7]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#1f357c]">
                Live Proof
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {active.recruiterMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-4 py-3"
                >
                  <span className="text-xs font-medium text-slate-500">
                    {metric.label}
                  </span>
                  <span className="text-xs font-bold text-[#0c1633]">
                    {metric.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#0c1633] px-4 py-3 text-[11px] leading-relaxed text-slate-300">
            <span className="font-bold text-[#4ad1c7]">Why this helps:</span> Clear,
            live-verified metrics give recruiters confidence in 10 seconds without long calls.
          </div>
        </div>
      </div>
    </div>
  );
}
