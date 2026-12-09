'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#what-we-verify', label: 'What We Verify' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#access', label: 'Plans & Access' },
  { href: '#faq', label: 'FAQ' },
  { href: '/u/arjun_p', label: 'Sample Passport' },
];

export default function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/brand/logo.png"
            alt="Fresher2Work"
            className="h-8 w-auto object-contain"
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
                className="text-[13px] font-medium text-slate-600 transition-colors hover:text-[#0c1633]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-slate-600 transition-colors hover:text-[#0c1633]"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/recruiter"
            className="hidden sm:inline-block text-xs font-semibold text-[#1f357c] hover:text-[#0c1633] transition-colors px-2 py-1.5"
          >
            For Companies
          </Link>

          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center rounded-lg bg-[#1f357c] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0c1633]"
          >
            Download APK
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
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
              className="border-t border-slate-100 pt-2.5 text-sm font-semibold text-[#1f357c]"
            >
              For Companies (Recruiter Portal) →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
