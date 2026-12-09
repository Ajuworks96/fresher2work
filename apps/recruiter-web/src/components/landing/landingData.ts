export interface ProofChannelCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  featured?: boolean;
  cardClass: string;
  iconBgClass: string;
  badgeClass: string;
}

export interface ShowcaseTrackCard {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  href: string;
  ctaLabel: string;
  surfaceClass: string;
  accentClass: string;
  glyph: string;
  metrics: string;
}

export const PROOF_CHANNELS: ProofChannelCard[] = [
  {
    id: 'github',
    badge: 'Live OAuth',
    title: 'GitHub Forensics',
    description:
      'Audits commit history, original code ratio, fork flags, and language depth directly via OAuth.',
    featured: true,
    cardClass: 'bg-[#4ad1c7] text-[#0c1633] border border-[#3bc0b6]',
    iconBgClass: 'bg-[#0c1633] text-[#4ad1c7]',
    badgeClass: 'bg-[#0c1633]/10 text-[#0c1633]',
  },
  {
    id: 'ga4-gsc',
    badge: 'Live OAuth',
    title: 'GA4 & Search Console',
    description:
      'Verifies verified website ownership, organic impressions, and active user traffic sessions.',
    cardClass: 'bg-[#EEF5FB] text-[#0c1633] border border-[#3e7aa7]/20',
    iconBgClass: 'bg-white text-[#3e7aa7] shadow-sm',
    badgeClass: 'bg-white/80 text-[#3e7aa7]',
  },
  {
    id: 'seo-psi',
    badge: 'Live API',
    title: 'PageSpeed & SERP',
    description:
      'Fetches Google Lighthouse performance, Core Web Vitals, and live keyword rank positions.',
    cardClass: 'bg-[#EFF2F9] text-[#0c1633] border border-[#1f357c]/15',
    iconBgClass: 'bg-white text-[#1f357c] shadow-sm',
    badgeClass: 'bg-white/80 text-[#1f357c]',
  },
  {
    id: 'meta-ads',
    badge: 'Pixel + Review',
    title: 'Meta Campaign Audit',
    description:
      'Detects live Meta Pixel instrumentation on landing pages with read-only ad proof verification.',
    cardClass: 'bg-[#EDF9F8] text-[#0c1633] border border-[#4ad1c7]/40',
    iconBgClass: 'bg-white text-[#0c1633] shadow-sm',
    badgeClass: 'bg-white/80 text-[#1f357c]',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Connect Official Sources',
    description:
      'Authenticate GitHub, Google Analytics, or Search Console and submit live project URLs in the mobile app.',
  },
  {
    step: '02',
    title: 'Pass Automated Audits',
    description:
      'Our engine checks original commits, PageSpeed scores, live Google SERP rank, and SHA-256 ownership hashes.',
  },
  {
    step: '03',
    title: 'Get Hired With Proof',
    description:
      'Share your tamper-proof Talent Passport link or appear directly in verified recruiter talent discovery.',
  },
];

export const SHOWCASE_CARDS: ShowcaseTrackCard[] = [
  {
    id: 'arjun-passport',
    title: 'Arjun P',
    subtitle: 'u/arjun_p · Full-Stack & SEO',
    tag: 'Live Passport',
    href: '/u/arjun_p',
    ctaLabel: 'View Passport →',
    surfaceClass: 'bg-gradient-to-br from-[#4ad1c7]/30 via-[#EBF9F8] to-white',
    accentClass: 'bg-[#0c1633] text-[#4ad1c7]',
    glyph: 'AP',
    metrics: 'GitHub · GA4 · PSI 98',
  },
  {
    id: 'fullstack-track',
    title: 'Full-Stack Dev',
    subtitle: 'Commit & Deployment Audits',
    tag: 'GitHub + URL',
    href: '/discover',
    ctaLabel: 'Browse Talent →',
    surfaceClass: 'bg-[#0c1633]',
    accentClass: 'bg-[#4ad1c7] text-[#0c1633]',
    glyph: '</>',
    metrics: 'Next.js · Node · Flutter',
  },
  {
    id: 'seo-growth',
    title: 'SEO & Growth',
    subtitle: 'GSC + Live SERP Positions',
    tag: 'Google APIs',
    href: '/discover',
    ctaLabel: 'Inspect Scores →',
    surfaceClass: 'bg-[#EEF5FB]',
    accentClass: 'bg-[#3e7aa7] text-white',
    glyph: '#1',
    metrics: 'GSC · LCP · SERP Rank',
  },
  {
    id: 'performance-ads',
    title: 'Performance Ads',
    subtitle: 'Pixel & Funnel Attribution',
    tag: 'Campaign Audit',
    href: '/discover',
    ctaLabel: 'Explore Track →',
    surfaceClass: 'bg-gradient-to-br from-[#1f357c] to-[#0c1633]',
    accentClass: 'bg-[#4ad1c7] text-[#0c1633]',
    glyph: 'ROI',
    metrics: 'Meta Pixel · UTM · ROAS',
  },
  {
    id: 'mobile-engineering',
    title: 'Mobile Android',
    subtitle: 'Direct APK Candidate Suite',
    tag: 'Fresher2Work APK',
    href: '/Fresher2Work.apk',
    ctaLabel: 'Download APK →',
    surfaceClass: 'bg-[#ECF9F7]',
    accentClass: 'bg-[#1f357c] text-white',
    glyph: 'APK',
    metrics: 'OTP · OAuth · Instant Audit',
  },
  {
    id: 'recruiter-desk',
    title: 'Recruiter Desk',
    subtitle: 'Shortlist & Score Filters',
    tag: 'For Teams',
    href: '/recruiter',
    ctaLabel: 'Open Portal →',
    surfaceClass: 'bg-slate-900',
    accentClass: 'bg-white text-[#0c1633]',
    glyph: 'HR',
    metrics: 'Verified Freshers Ready',
  },
  {
    id: 'discovery-pass',
    title: 'Discovery Pass',
    subtitle: '₹499 Priority Verification',
    tag: 'Razorpay Live',
    href: '/activate',
    ctaLabel: 'Activate Pass →',
    surfaceClass: 'bg-gradient-to-br from-[#3e7aa7]/20 to-[#4ad1c7]/25',
    accentClass: 'bg-[#1f357c] text-white',
    glyph: '₹499',
    metrics: 'Priority Recruiter Visibility',
  },
  {
    id: 'company-hiring',
    title: 'Hire Freshers',
    subtitle: 'Zero-Resume Screening',
    tag: 'Startups & SMEs',
    href: '/register',
    ctaLabel: 'Create Account →',
    surfaceClass: 'bg-[#1f357c]',
    accentClass: 'bg-[#4ad1c7] text-[#0c1633]',
    glyph: '24h',
    metrics: 'Direct Candidate Contact',
  },
];
