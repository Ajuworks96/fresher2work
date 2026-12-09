'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#verify', label: 'What We Verify' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '/discover', label: 'Discover Talent' },
  { href: '/activate', label: '₹499 Pass' },
  { href: '#faq', label: 'FAQ' },
];

export default function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c1633]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/brand/app-icon.png"
            alt="Fresher2Work"
            className="h-8 w-8 rounded-lg bg-white p-1 object-contain"
          />
          <span className="text-base font-extrabold tracking-tight text-white">
            Fresher<span className="text-[#4ad1c7]">2</span>Work
          </span>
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
                className="text-[13px] font-medium text-slate-300 transition-colors hover:text-[#4ad1c7]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-slate-300 transition-colors hover:text-[#4ad1c7]"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/recruiter"
            className="hidden sm:inline-flex items-center rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#4ad1c7] hover:text-[#4ad1c7]"
          >
            Recruiter Portal
          </Link>

          <a
            href="/Fresher2Work.apk"
            download="Fresher2Work.apk"
            className="inline-flex items-center rounded-lg bg-[#4ad1c7] px-4 py-2 text-xs font-bold text-[#0c1633] transition-colors hover:bg-[#38beb4]"
          >
            Download APK
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0c1633] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) =>
              item.href.startsWith('#') ? (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-sm font-medium text-slate-200"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-sm font-medium text-slate-200"
                >
                  {item.label}
                </Link>
              ),
            )}
            <Link
              href="/recruiter"
              onClick={() => setMobileOpen(false)}
              className="border-t border-white/10 pt-2.5 text-sm font-semibold text-[#4ad1c7]"
            >
              Recruiter Portal →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
