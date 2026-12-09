import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#0c1633] text-slate-300">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Identity */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/brand/app-icon.png"
                alt="Fresher2Work"
                className="h-8 w-8 rounded-lg bg-white p-1 object-contain"
              />
              <span className="text-base font-extrabold tracking-tight text-white">
                Fresher2Work
              </span>
            </Link>

            <p className="max-w-xs text-xs leading-relaxed text-slate-400">
              Verified fresher proof-of-work portfolios built directly from live GitHub, Google Analytics, Search Console, and PageSpeed telemetry.
            </p>

            <div className="space-y-1 text-xs text-slate-400">
              <div className="font-semibold text-white">Velvetbyte PVT Ltd</div>
              <div>Calicut &amp; Kochi, Kerala, India</div>
              <div className="pt-1 flex flex-wrap gap-3 text-[11px]">
                <a
                  href="mailto:infovelvetbyte@gmail.com"
                  className="text-[#4ad1c7] hover:underline"
                >
                  infovelvetbyte@gmail.com
                </a>
                <span>•</span>
                <a href="tel:+918921658090" className="hover:text-white">
                  +91 8921658090
                </a>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Candidates
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href="/Fresher2Work.apk"
                    download="Fresher2Work.apk"
                    className="hover:text-white transition-colors"
                  >
                    Download Android APK
                  </a>
                </li>
                <li>
                  <Link href="/activate" className="hover:text-white transition-colors">
                    Discovery Pass (₹499)
                  </Link>
                </li>
                <li>
                  <Link href="/u/arjun_p" className="hover:text-white transition-colors">
                    Sample Passport
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">
                    Candidate Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Recruiters
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link href="/discover" className="hover:text-white transition-colors">
                    Discover Talent
                  </Link>
                </li>
                <li>
                  <Link href="/recruiter" className="hover:text-white transition-colors">
                    Recruiter Portal
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white transition-colors">
                    Post Fresher Opening
                  </Link>
                </li>
                <li>
                  <Link href="/company" className="hover:text-white transition-colors">
                    Company Directory
                  </Link>
                </li>
                <li>
                  <Link href="/superadmin" className="hover:text-white transition-colors">
                    Super Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Legal &amp; DPDP
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="hover:text-white transition-colors">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/delete-account"
                    className="text-rose-400 hover:text-rose-300 transition-colors"
                  >
                    Delete Account Data
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Grievance &amp; Support
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-[11px] text-slate-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#4ad1c7]" />
            <span className="font-semibold text-white">All Systems Operational</span>
            <span className="text-slate-600">•</span>
            <span>© {new Date().getFullYear()} Fresher2Work · Velvetbyte PVT Ltd</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
