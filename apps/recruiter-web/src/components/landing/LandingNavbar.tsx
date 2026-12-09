'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Download } from 'lucide-react';

const NAV_LINKS = [
  { href: '#proof-workbench', label: 'Proof Engine' },
  { href: '#how-it-audits', label: 'Verification Flow' },
  { href: '#ecosystems', label: 'Candidates & HR' },
  { href: '/activate', label: 'Discovery Pass' },
  { href: '/discover', label: 'Browse Talent' },
];

export default function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img
            src="/brand/logo.png"
            alt="Fresher2Work"
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) =>
            item.href.startsWith('#') ? (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-slate-600 transition-colors hover:text-[#1f357c]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-slate-600 transition-colors hover:text-[#1f357c]"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/recruiter"
            className="hidden sm:inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0c1633] transition-colors hover:border-[#3e7aa7]/50 hover:text-[#1f357c]"
          >
            Recruiter Login
          </Link>

          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1f357c] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#0c1633] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5 text-[#4ad1c7]" />
            <span>Get Android App</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) =>
              item.href.startsWith('#') ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-sm font-medium text-slate-700"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-sm font-medium text-slate-700"
                >
                  {item.label}
                </Link>
              ),
            )}
            <Link
              href="/recruiter"
              onClick={() => setMobileOpen(false)}
              className="py-1 text-sm font-semibold text-[#1f357c]"
            >
              Recruiter Login →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
