'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Briefcase,
  CheckCircle2,
  Globe,
  Share2,
  Copy,
  Check,
  FileText,
  Building,
  Sparkles,
  ShieldCheck,
  Code2,
  TrendingUp,
  Search,
  Activity,
  ExternalLink,
  Award,
} from 'lucide-react';

export default function TalentPassportPage() {
  const params = useParams();
  const rawUsername = (params?.username as string) || '';
  const username = decodeURIComponent(rawUsername).replace(/^@/, '');

  const [profile, setProfile] = useState<any>(null);
  const [passport, setPassport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!username) return;
    const fetchPassport = async () => {
      try {
        const res = await fetch(`/api/v1/students/u/${encodeURIComponent(username)}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.profile) {
          setError(data.error || 'Talent Passport not found or candidate profile is private.');
          return;
        }
        setProfile(data.profile);
        setPassport(data.passport || data.profile);
      } catch (err: any) {
        setError(err.message || 'Failed to load Talent Passport.');
      } finally {
        setLoading(false);
      }
    };
    fetchPassport();
  }, [username]);

  const passportUrl = typeof window !== 'undefined' ? window.location.href : `https://fresher2work.com/u/${username}`;

  const handleCopyLink = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(passportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const shareText = encodeURIComponent(
    `Check out my verified Talent Passport on Fresher2Work: ${passportUrl}`
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-300 font-semibold text-sm tracking-wide">
            Verifying & Loading Talent Passport...
          </p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 p-8 rounded-3xl max-w-md w-full text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mx-auto text-2xl font-black">
            !
          </div>
          <h2 className="text-xl font-extrabold text-white">Talent Passport Not Found</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            {error || 'Talent Passport not found or candidate profile is private.'}
          </p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/discover"
              className="w-full px-5 py-3 rounded-2xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-500 transition shadow-lg shadow-blue-500/20"
            >
              Explore Verified Talent Pool
            </Link>
            <Link
              href="/"
              className="w-full px-5 py-3 rounded-2xl bg-slate-700/60 text-slate-300 font-semibold text-sm hover:bg-slate-700 transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const candidateName = profile.fullName || 'Candidate';
  const roleTitle = profile.headline || profile.roleTitle || 'Specialized Talent';
  const skillsList: string[] = Array.isArray(profile.skills)
    ? profile.skills.map((s: any) => (typeof s === 'string' ? s : s.skillName || s.name)).filter(Boolean)
    : [];

  const projects: any[] = profile.projects || [];
  const apiInt = profile.apiIntegrations || {};
  const openToTypes = profile.openTo?.types || profile.lookingFor || ['Full-time', 'Internship'];
  const openToModes = profile.openTo?.workModes || profile.workModes || profile.workMode || ['Remote', 'Hybrid'];
  const locations = profile.openTo?.locations || profile.preferredLocations || ['Kochi', 'Kozhikode', 'Bangalore', 'Remote'];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Top Navbar */}
      <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <img
            src="/brand/logo.png"
            alt="Fresher2Work"
            className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
          />
          <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#1f357c]/40 text-[#4ad1c7] px-2.5 py-0.5 rounded-full border border-[#3e7aa7]/40 ml-1">
            Talent Passport
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyLink}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#4ad1c7]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Passport URL'}
          </button>
          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1f357c] via-[#243e8f] to-[#3e7aa7] hover:from-[#17285c] hover:to-[#326489] text-white text-xs font-bold transition shadow-md shadow-[#1f357c]/20"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share WhatsApp
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl w-full mx-auto py-8 sm:py-12 px-4 sm:px-6 space-y-8 flex-1">
        {/* THE SIGNATURE TALENT PASSPORT CARD */}
        <div className="relative overflow-hidden rounded-3xl border border-[#3e7aa7]/40 bg-gradient-to-b from-[#0c1633] via-[#0c1633]/95 to-[#070d1f] p-6 sm:p-10 shadow-2xl shadow-[#1f357c]/20">
          <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-[#3e7aa7]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-[#1f357c]/20 blur-3xl pointer-events-none" />

          {/* Passport Top Header */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-800/80 gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#3e7aa7]/15 border border-[#3e7aa7]/30 flex items-center justify-center text-[#4ad1c7]">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <p className="text-[10px] font-black tracking-widest uppercase text-[#4ad1c7]">
                  Fresher2Work • Official Talent Passport
                </p>
                <p className="text-xs text-slate-400 font-mono font-medium">
                  ID: FTW-{profile.id ? String(profile.id).slice(0, 8).toUpperCase() : 'VERIFIED'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {profile.hasApiVerifiedProof && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 px-3 py-1 text-xs font-bold tracking-wide">
                  <Activity className="w-3.5 h-3.5" />
                  Live API Telemetry Verified
                </span>
              )}
              {profile.isActivated && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4ad1c7]/10 border border-[#4ad1c7]/30 text-[#4ad1c7] px-3 py-1 text-xs font-bold tracking-wide">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Discovery Pass Active
                </span>
              )}
            </div>
          </div>

          {/* Candidate Identity */}
          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-[#1f357c] to-[#3e7aa7] p-1 shadow-xl">
                <div className="w-full h-full rounded-[22px] bg-slate-900 flex items-center justify-center text-3xl font-black text-white overflow-hidden">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt={candidateName} className="w-full h-full object-cover" />
                  ) : (
                    candidateName.charAt(0).toUpperCase()
                  )}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-[#4ad1c7] border-2 border-slate-900 flex items-center justify-center text-[#0c1633] shadow-md font-bold">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {candidateName}
                </h1>
                <span className="text-xs font-mono font-semibold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-lg border border-blue-500/20">
                  @{passport?.username || username || 'talent'}
                </span>
              </div>

              <p className="text-base sm:text-lg font-bold text-slate-200">{roleTitle}</p>
              {profile.about && (
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{profile.about}</p>
              )}

              {profile.college && (
                <p className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                  <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  {profile.college}
                </p>
              )}

              {/* Skills Pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                {skillsList.slice(0, 6).map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-800 text-slate-200 px-3 py-1 rounded-xl border border-slate-700/80"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Metrics Counter Grid */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-8 pt-8 border-t border-slate-800/80">
            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Projects</p>
              <p className="text-2xl sm:text-3xl font-black text-white">{String(projects.length).padStart(2, '0')}</p>
              <p className="text-[10px] text-[#4ad1c7] font-semibold">
                {projects.filter((p) => p.isApiVerified).length} API Verified
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Skills</p>
              <p className="text-2xl sm:text-3xl font-black text-white">{String(skillsList.length).padStart(2, '0')}</p>
              <p className="text-[10px] text-[#3e7aa7] font-semibold">Core Stack</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 text-center space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Completeness</p>
              <p className="text-2xl sm:text-3xl font-black text-white">{profile.completenessScore || 75}%</p>
              <p className="text-[10px] text-indigo-400 font-semibold">Profile Index</p>
            </div>
          </div>

          {/* Open to Opportunities */}
          <div className="mt-6 p-4 rounded-2xl bg-[#1f357c]/10 border border-[#3e7aa7]/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4ad1c7] uppercase tracking-wider">
              <Briefcase className="w-4 h-4" />
              Open to Opportunities
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <span className="text-slate-500 font-semibold">Role Types:</span>
                <span className="text-white font-bold">{openToTypes.join(' • ')}</span>
              </div>
              <span className="text-slate-700">•</span>
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <span className="text-slate-500 font-semibold">Work Mode:</span>
                <span className="text-white font-bold">{openToModes.join(' • ')}</span>
              </div>
              <span className="text-slate-700">•</span>
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-white font-bold">{locations.slice(0, 3).join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Passport Footer URL */}
          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Globe className="w-3.5 h-3.5 text-[#4ad1c7]" />
              <span>fresher2work.com/u/<strong className="text-white">{username}</strong></span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={handleCopyLink}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#4ad1c7]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Link Copied!' : 'Copy Link'}
              </button>

              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1f357c] via-[#243e8f] to-[#3e7aa7] hover:from-[#17285c] hover:to-[#326489] text-white text-xs font-bold transition shadow-lg shadow-[#1f357c]/20"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share Passport
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CONNECTED LIVE TELEMETRY ACCOUNTS (GITHUB / GA4 / GSC / META) */}
        {/* ============================================================ */}
        {(apiInt.github || apiInt.websiteSeo || apiInt.google || apiInt.meta) && (
          <div className="rounded-3xl border border-emerald-500/30 bg-emerald-950/15 p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                Verified API Telemetry & Connected Sources
              </h2>
              <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25">
                Platform-Fetched (Tamper-Proof)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {apiInt.github && (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-[#4ad1c7]" />
                      GitHub Code Verified
                    </span>
                    <a
                      href={apiInt.github.profileUrl || `https://github.com/${apiInt.github.username}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-blue-400 hover:underline flex items-center gap-1"
                    >
                      @{apiInt.github.username} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-400">
                    {apiInt.github.originalReposCount != null
                      ? `${apiInt.github.originalReposCount} Original Repos • ${apiInt.github.publicRepos || 0} Total Public`
                      : `Verified Repository: ${apiInt.github.lastVerifiedRepo || 'Active'}`}
                  </p>
                </div>
              )}

              {apiInt.websiteSeo && (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Search className="w-4 h-4 text-amber-400" />
                      Website SEO & Pixel Verified
                    </span>
                    <span className="text-xs font-black text-emerald-400">
                      SEO {apiInt.websiteSeo.seoScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    Domain: <strong className="text-slate-200">{apiInt.websiteSeo.domain}</strong>
                    {apiInt.websiteSeo.pagespeedPerformance != null &&
                      ` • PageSpeed ${apiInt.websiteSeo.pagespeedPerformance}/100`}
                  </p>
                </div>
              )}

              {apiInt.google?.searchConsole?.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-blue-400" />
                      Google Search Console (90d)
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400">OAuth Live</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {apiInt.google.searchConsole[0].totalClicks} Clicks •{' '}
                    {apiInt.google.searchConsole[0].totalImpressions} Impressions
                  </p>
                </div>
              )}

              {apiInt.meta && (
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-pink-400" />
                      Meta Ads Marketing API (90d)
                    </span>
                    <span className={`text-[10px] font-bold ${apiInt.meta.isGenuineCampaign ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {apiInt.meta.isGenuineCampaign ? 'Live Spend Verified' : 'Meta Connected'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {apiInt.meta.adInsights?.length > 0
                      ? `${apiInt.meta.adInsights[0].currency || 'INR'} ${apiInt.meta.totalSpend ?? apiInt.meta.adInsights[0].spend} Spend • Reach: ${apiInt.meta.adInsights[0].reach} • CTR: ${apiInt.meta.adInsights[0].ctr}%`
                      : 'Meta Ad Account Linked'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROOF OF WORK SHOWCASE */}
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#4ad1c7]" />
              Proof of Work Showcase ({projects.length})
            </h2>
            <span className="text-xs text-slate-400">Live Metrics, API Audits & Deliverables</span>
          </div>

          {projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj: any, idx: number) => {
                const gh = proj.githubVerification;
                const seo = proj.seoAudit;
                const liveLink = proj.liveDemoUrl || proj.clientProjectUrl || proj.projectLink || proj.personalPortfolioUrl;
                const ghLink = proj.githubRepoUrl || gh?.htmlUrl;
                const files: any[] = Array.isArray(proj.attachedFiles) ? proj.attachedFiles : [];

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4 hover:border-[#3e7aa7]/50 transition flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {proj.categoryBadge && (
                            <span className="inline-block text-[10px] font-bold text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md mb-1.5">
                              {proj.categoryBadge}
                            </span>
                          )}
                          <h3 className="font-extrabold text-white text-base leading-snug">{proj.title}</h3>
                        </div>
                        {proj.isApiVerified ? (
                          <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-md border border-emerald-500/30 shrink-0 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> API Verified
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700 shrink-0">
                            Submitted Proof
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed">{proj.description}</p>

                      {/* Real Structured Metrics Grid */}
                      {Array.isArray(proj.metrics) && proj.metrics.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {proj.metrics.map((m: any, mIdx: number) => (
                            <div key={mIdx} className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60">
                              <div className="text-sm font-black text-[#4ad1c7]">{m.val}</div>
                              <div className="text-[10px] font-semibold text-slate-400">{m.label}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Live GitHub Forensics Block */}
                      {gh && (
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                              <Code2 className="w-3.5 h-3.5" /> GitHub Forensics ({gh.authenticityScore}/100)
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">{gh.verificationHash}</span>
                          </div>
                          <div className="text-slate-300">
                            Repo: <strong>{gh.repoFullName}</strong> • {gh.totalCommitsInspected} commits over{' '}
                            {gh.uniqueCommitDays} active days {gh.isFork ? '• ⚠️ Forked' : '• ✓ Original Repo'}
                          </div>
                          <div className="text-[10px] font-semibold">
                            {gh.ownershipVerified ? (
                              <span className="text-emerald-300">✓ Authorship/Ownership Verified ({gh.ownershipMethod})</span>
                            ) : (
                              <span className="text-amber-300">⚠ Public Repo Audit Only (Ownership not linked)</span>
                            )}
                          </div>
                          {Array.isArray(gh.languages) && gh.languages.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {gh.languages.map((l: any, li: number) => (
                                <span key={li} className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                                  {l.name} {l.percent}%
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Live Website SEO & Pixel Audit Block */}
                      {seo && (
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-blue-500/30 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-blue-400 flex items-center gap-1.5">
                              <Search className="w-3.5 h-3.5" /> Live SEO Audit ({seo.seoScore}/100)
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">{seo.verificationHash}</span>
                          </div>
                          <div className="text-[10px] font-semibold">
                            {seo.ownershipVerified ? (
                              <span className="text-emerald-300">✓ Domain Ownership Verified ({seo.ownershipMethod})</span>
                            ) : (
                              <span className="text-amber-300">⚠ Live Technical Audit Only (Unverified Site Ownership)</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {seo.pagespeedScores?.performance != null && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-semibold text-[10px]">
                                PageSpeed {seo.pagespeedScores.performance}/100
                              </span>
                            )}
                            {seo.hasGoogleAnalytics && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold text-[10px]">
                                GA4 {seo.ga4Ids?.[0] || 'Detected'}
                              </span>
                            )}
                            {seo.hasMetaPixel && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-pink-300 font-semibold text-[10px]">
                                Meta Pixel {seo.metaPixelIds?.[0] || 'Active'}
                              </span>
                            )}
                            {(seo.hasGoogleAds || (Array.isArray(seo.googleAdsIds) && seo.googleAdsIds.length > 0)) && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-semibold text-[10px]">
                                Google Ads {seo.googleAdsIds?.[0] || 'Tag Active'}
                              </span>
                            )}
                          </div>
                          {Array.isArray(seo.keywordChecks) && seo.keywordChecks.length > 0 && (
                            <div className="space-y-1 pt-1 border-t border-slate-800">
                              {seo.keywordChecks.map((kw: any, ki: number) => (
                                <div key={ki} className="flex items-center justify-between text-[10px] text-slate-300">
                                  <span>Keyword: &quot;{kw.keyword}&quot;</span>
                                  <span className="font-bold text-[#4ad1c7]">
                                    {kw.serpPosition ? `Google Rank #${kw.serpPosition}` : kw.inTitle ? 'Title & On-Page ✓' : `${kw.occurrencesInBody}x on page`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Live Meta Ads Verification Block */}
                      {proj.metaAdsVerification && (
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-pink-500/30 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-pink-400 flex items-center gap-1.5">
                              <Activity className="w-3.5 h-3.5" />
                              {proj.metaAdsVerification.isGenuineCampaign
                                ? 'Meta Ads Graph API Verified'
                                : 'Meta Ad Reference'}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {proj.metaAdsVerification.verificationHash}
                            </span>
                          </div>
                          {proj.metaAdsVerification.isGenuineCampaign ? (
                            <div className="text-slate-300 space-y-1">
                              <div>
                                Spend: <strong>{proj.metaAdsVerification.totalSpend}</strong> •{' '}
                                {proj.metaAdsVerification.totalClicks} Clicks •{' '}
                                {proj.metaAdsVerification.genuineCampaignsCount} Delivered Campaigns
                              </div>
                              {proj.metaAdsVerification.pixelWebsiteMatch && (
                                <div className="text-[10px] text-emerald-300 font-semibold">
                                  ✓ Landing Page Meta Pixel Cross-Matched with Ad Account
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-[10px] text-amber-300">
                              {proj.metaAdsVerification.note || 'Meta Ads OAuth spend verification pending.'}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Attached Visual Files / PDF Reports */}
                      {files.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {files.map((f: any, fi: number) => {
                            const fName = typeof f === 'string' ? f : f.name || 'Proof File';
                            const fUrl = typeof f === 'object' && f.url ? f.url : null;
                            return fUrl ? (
                              <a
                                key={fi}
                                href={fUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-[#4ad1c7] px-2.5 py-1 rounded-lg border border-slate-700"
                              >
                                <FileText className="w-3 h-3" /> {fName} ↗
                              </a>
                            ) : (
                              <span
                                key={fi}
                                className="inline-flex items-center gap-1 text-[10px] font-semibold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700"
                              >
                                <FileText className="w-3 h-3" /> {fName}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Tech stack */}
                      {proj.techStack && proj.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.techStack.map((tech: string, tIdx: number) => (
                            <span
                              key={tIdx}
                              className="text-[10px] font-semibold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Links Footer */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs gap-2 flex-wrap">
                      <div className="flex items-center gap-3">
                        {liveLink && (
                          <a
                            href={liveLink.startsWith('http') ? liveLink : `https://${liveLink}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#4ad1c7] hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5" /> Live Proof ↗
                          </a>
                        )}
                        {ghLink && ghLink !== liveLink && (
                          <a
                            href={ghLink.startsWith('http') ? ghLink : `https://${ghLink}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-slate-300 hover:text-white"
                          >
                            <Code2 className="w-3.5 h-3.5" /> GitHub Repo ↗
                          </a>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">Proof #{idx + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
              <p className="text-sm font-bold text-slate-300">No proof projects uploaded yet</p>
              <p className="text-xs text-slate-500">
                Candidate can upload GitHub repos, website SEO audits, and campaign deliverables in the mobile app.
              </p>
            </div>
          )}
        </div>

        {/* RESUME / CV DOWNLOAD */}
        {profile.cvFileUrl && (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#4ad1c7]/10 border border-[#4ad1c7]/30 text-[#4ad1c7] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {profile.cvFileName || 'Candidate Original PDF Resume'}
                </p>
                <p className="text-xs text-slate-400">Hosted document uploaded by candidate</p>
              </div>
            </div>

            <a
              href={profile.cvFileUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1f357c] via-[#243e8f] to-[#3e7aa7] hover:from-[#17285c] hover:to-[#326489] text-white text-xs font-bold transition shadow-md shadow-[#1f357c]/20"
            >
              <FileText className="w-3.5 h-3.5 text-[#4ad1c7]" />
              Download Resume ↗
            </a>
          </div>
        )}

        {/* RECRUITER CONTACT CALLOUT */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/40 border border-blue-500/30 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold">
            <Building className="w-3.5 h-3.5" />
            Recruiter & Employer Discovery
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Interested in hiring {candidateName}?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Fresher2Work connects verified candidates directly with technical recruiters across Bangalore, Kochi, and Calicut. Zero agency commissions.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/discover"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-xl shadow-blue-600/30"
            >
              Discover & Shortlist via Recruiter App →
            </Link>
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700"
            >
              Create Free Recruiter Account
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500 space-y-1">
        <p>© 2026 Fresher2Work (Operated by Velvetbyte PVT Ltd) • Calicut & Kochi</p>
        <p>Verified Talent Passport System • DPDP Act 2023 Compliant</p>
      </footer>
    </div>
  );
}
