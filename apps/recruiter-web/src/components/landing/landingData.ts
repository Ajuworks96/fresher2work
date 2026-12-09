export type ProofTrackId = 'engineering' | 'seo-growth' | 'performance-ads';

export interface WorkbenchTrack {
  id: ProofTrackId;
  tabLabel: string;
  roleTitle: string;
  passportHandle: string;
  trustScore: number;
  statusTag: string;
  resumeClaim: string;
  auditRisk: string;
  verifiedChecks: {
    source: string;
    result: string;
    detail: string;
  }[];
  proofHash: string;
}

export const WORKBENCH_TRACKS: WorkbenchTrack[] = [
  {
    id: 'engineering',
    tabLabel: 'Full-Stack & Mobile',
    roleTitle: 'Software Developer Passport',
    passportHandle: 'fresher2work.com/u/arjun_p',
    trustScore: 93,
    statusTag: 'GitHub OAuth + Live URL Verified',
    resumeClaim:
      'Built production Next.js & Flutter marketplace with authentication and REST APIs.',
    auditRisk:
      'Generic resumes hide forked starter templates and AI-copied repos.',
    verifiedChecks: [
      {
        source: 'GitHub Forensics',
        result: 'Original Author',
        detail: '42 verified commits · 0 fork flags · TypeScript & Dart',
      },
      {
        source: 'Deployment Check',
        result: 'HTTP 200 · TLS',
        detail: 'Live hosted app responded & passed ownership probe',
      },
      {
        source: 'PageSpeed Audit',
        result: '98 / 100',
        detail: 'First-party Lighthouse check · LCP 1.5s',
      },
    ],
    proofHash: 'sha256:9f4a...c18e',
  },
  {
    id: 'seo-growth',
    tabLabel: 'SEO & Search Growth',
    roleTitle: 'Organic Growth Specialist Passport',
    passportHandle: 'fresher2work.com/discover',
    trustScore: 96,
    statusTag: 'GSC + GA4 + SERP Live Checked',
    resumeClaim:
      'Ranked client pages on Google Page 1 and grew organic traffic.',
    auditRisk:
      'Static analytics screenshots can be edited in seconds without proof.',
    verifiedChecks: [
      {
        source: 'Google Search Console',
        result: 'Owner Verified',
        detail: 'OAuth read-only property permission confirmed live',
      },
      {
        source: 'Live SERP Ranker',
        result: 'Position #1',
        detail: 'Real-time search check verified domain in top results',
      },
      {
        source: 'GA4 Telemetry',
        result: 'Active Sessions',
        detail: 'Organic user engagement synced from source property',
      },
    ],
    proofHash: 'sha256:3b71...a409',
  },
  {
    id: 'performance-ads',
    tabLabel: 'Performance Ads',
    roleTitle: 'Digital Campaign Strategist Passport',
    passportHandle: 'fresher2work.com/discover',
    trustScore: 89,
    statusTag: 'Pixel + Funnel Telemetry Checked',
    resumeClaim:
      'Managed conversion campaigns and set up landing page pixel tracking.',
    auditRisk:
      'Slide-deck ROAS claims rarely verify whether real pixels fired.',
    verifiedChecks: [
      {
        source: 'Landing Page Audit',
        result: 'Meta Pixel Live',
        detail: 'Live DOM & script scan confirmed active tracking events',
      },
      {
        source: 'Meta Ads OAuth',
        result: 'ads_read Scope',
        detail: 'Read-only ad account verification pipeline integrated',
      },
      {
        source: 'Conversion Speed',
        result: 'Mobile Ready',
        detail: 'Mobile PageSpeed & Core Web Vitals checked live',
      },
    ],
    proofHash: 'sha256:7d12...e852',
  },
];

export const PIPELINE_STAGES = [
  {
    number: '01',
    title: 'Connect Official Accounts',
    description:
      'Candidates sign in via mobile OTP and connect read-only GitHub, Google Search Console, or GA4 inside the Android app.',
  },
  {
    number: '02',
    title: 'Automated Anti-Fake Forensics',
    description:
      'Fresher2Work inspects commit authorship, checks forked repos, runs live PageSpeed + SERP rank tests, and scans ad pixels.',
  },
  {
    number: '03',
    title: 'Seal Passport & Meet Recruiters',
    description:
      'Verified work locks with a cryptographic audit hash and surfaces directly inside recruiter shortlists on fresher2work.com.',
  },
];

export const TELEMETRY_PILLARS = [
  {
    id: 'code',
    eyebrow: 'GitHub OAuth',
    title: 'Code Originality & Authorship',
    description:
      'Verifies real commit frequency, non-fork status, primary languages, and contributor attribution directly from source repositories.',
  },
  {
    id: 'seo',
    eyebrow: 'Google PSI + SERP',
    title: 'Live Speed & Keyword Rankings',
    description:
      'Queries Google PageSpeed Insights and live SERP rankings automatically so SEO & web skills rely on live URLs, never static claims.',
  },
  {
    id: 'analytics',
    eyebrow: 'GA4 + Search Console',
    title: 'Verified Property Ownership',
    description:
      'Read-only Google OAuth verifies actual access to live analytics and Search Console properties before attaching growth metrics.',
  },
  {
    id: 'privacy',
    eyebrow: 'IT Act & DPDP 2023',
    title: 'Encrypted & Candidate-Controlled',
    description:
      'Zero raw token exposure to browsers, strict rate limits, grievance support, and direct self-service erasure at /delete-account.',
  },
];

export const DIRECT_PORTALS = [
  {
    id: 'passport',
    eyebrow: 'Public Talent Passport',
    title: 'Inspect a Live Audited Profile',
    description:
      'Open Arjun P’s sample passport to see how commits, live SEO metrics, and verification timestamps appear to HR teams.',
    href: '/u/arjun_p',
    cta: 'View /u/arjun_p',
    highlight: false,
  },
  {
    id: 'pass',
    eyebrow: 'Candidate Upgrade · Optional',
    title: '₹499 Discovery Pass',
    description:
      'Activate priority candidate verification & recruiter discovery badge securely via live Razorpay checkout.',
    href: '/activate',
    cta: 'Explore Discovery Pass',
    highlight: true,
  },
  {
    id: 'discover',
    eyebrow: 'For Hiring Teams',
    title: 'Browse Verified Talent Pool',
    description:
      'Filter pre-audited freshers across software development, SEO growth, and marketing with live proof scores.',
    href: '/discover',
    cta: 'Open Talent Discovery',
    highlight: false,
  },
];
