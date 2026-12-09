'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AUDIENCE_ROLES, AudienceRoleId } from './landingData';

export default function RoleExplorer() {
  const [selectedId, setSelectedId] = useState<AudienceRoleId>('developer');
  const active =
    AUDIENCE_ROLES.find((r) => r.id === selectedId) ?? AUDIENCE_ROLES[0];

  const isApk = active.ctaHref.endsWith('.apk');

  return (
    <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
      {/* Clean Underline Tab Bar */}
      <div
        role="tablist"
        aria-label="Choose verification discipline"
        className="flex flex-wrap border-b border-slate-200 bg-[#F8FAFC] px-2 sm:px-6"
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
              className={`relative px-4 py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'text-[#1f357c] border-b-2 border-[#1f357c] -mb-[1px] bg-white sm:bg-transparent'
                  : 'text-slate-500 hover:text-[#0c1633]'
              }`}
            >
              {role.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Specification View */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-5 lg:border-r lg:border-slate-200">
          <div>
            <h3 className="text-xl font-bold leading-snug text-[#0c1633] sm:text-2xl">
              {active.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {active.summary}
            </p>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Submitted by candidate
              </div>
              <div className="mt-1 text-sm font-medium text-[#0c1633]">
                {active.whatYouSubmit}
              </div>
            </div>
          </div>

          <div className="mt-7">
            {isApk ? (
              <a
                href={active.ctaHref}
                download="Fresher2Work.apk"
                className="inline-block text-sm font-semibold text-[#1f357c] hover:text-[#3e7aa7] transition-colors"
              >
                {active.ctaLabel}
              </a>
            ) : (
              <Link
                href={active.ctaHref}
                className="inline-block text-sm font-semibold text-[#1f357c] hover:text-[#3e7aa7] transition-colors"
              >
                {active.ctaLabel}
              </Link>
            )}
          </div>
        </div>

        {/* Crisp Audit Ledger Table */}
        <div className="p-6 sm:p-9 lg:col-span-7 bg-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-4">
            Automated Verification Checks
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {active.auditTable.map((row) => (
              <div
                key={row.source}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <div className="sm:col-span-4 text-sm font-bold text-[#0c1633]">
                  {row.source}
                </div>
                <div className="sm:col-span-5 text-xs sm:text-sm text-slate-600">
                  {row.check}
                </div>
                <div className="sm:col-span-3 sm:text-right text-xs font-semibold text-[#1f357c]">
                  {row.outcome}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
