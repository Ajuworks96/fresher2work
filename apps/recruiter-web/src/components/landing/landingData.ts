export type AudienceRoleId =
  | 'developer'
  | 'seo-marketer'
  | 'ads-specialist'
  | 'recruiter';

export interface AudienceRoleItem {
  id: AudienceRoleId;
  tabLabel: string;
  headline: string;
  summary: string;
  whatYouSubmit: string;
  auditTable: {
    source: string;
    check: string;
    outcome: string;
  }[];
  ctaLabel: string;
  ctaHref: string;
}

export const AUDIENCE_ROLES: AudienceRoleItem[] = [
  {
    id: 'developer',
    tabLabel: 'Software & Web Dev',
    headline: 'Separate real builders from forked college templates.',
    summary:
      'Instead of listing project titles on a Word doc, connect your GitHub account once and submit your live hosted website or app URL inside the Fresher2Work Android app.',
    whatYouSubmit: 'GitHub repository + deployed web or mobile project link',
    auditTable: [
      {
        source: 'GitHub OAuth',
        check: 'Commit history, authorship & fork status',
        outcome: '42 original commits confirmed',
      },
      {
        source: 'Live Deployment',
        check: 'Uptime, HTTPS status & response headers',
        outcome: 'Site reachable & owned',
      },
      {
        source: 'PageSpeed Insights',
        check: 'Google Lighthouse performance & best practices',
        outcome: '98 / 100 performance score',
      },
    ],
    ctaLabel: 'Inspect a live developer passport →',
    ctaHref: '/u/arjun_p',
  },
  {
    id: 'seo-marketer',
    tabLabel: 'SEO & Digital Marketing',
    headline: 'Prove organic traffic and Google rankings without static screenshots.',
    summary:
      'Screenshots of analytics dashboards are easy to fake. Connect Google Search Console or Google Analytics in read-only mode to back your SEO and content work with real numbers.',
    whatYouSubmit: 'Live blog/website URL + target keyword + Search Console read-only link',
    auditTable: [
      {
        source: 'Search Console',
        check: 'Verified property access via Google OAuth',
        outcome: 'Owner access confirmed',
      },
      {
        source: 'Live Google SERP',
        check: 'Real search engine ranking lookup for keyword',
        outcome: 'Page 1 · Position #1',
      },
      {
        source: 'Google PageSpeed',
        check: 'Core Web Vitals, SEO tags & mobile readiness',
        outcome: 'LCP 1.5s · SEO 100/100',
      },
    ],
    ctaLabel: 'Browse verified SEO profiles →',
    ctaHref: '/discover',
  },
  {
    id: 'ads-specialist',
    tabLabel: 'Performance Marketing',
    headline: 'Show live landing page conversion setup and pixel instrumentation.',
    summary:
      'Built landing pages or run paid campaigns during internships? Let recruiters verify that real tracking pixels, conversion readiness, and fast mobile pages actually exist on your live URLs.',
    whatYouSubmit: 'Campaign landing page URL + ad analytics link',
    auditTable: [
      {
        source: 'Landing Page DOM',
        check: 'Active Meta Pixel & event script detection',
        outcome: 'Tracking pixel active',
      },
      {
        source: 'Mobile Speed Audit',
        check: 'Google PSI mobile load latency for paid traffic',
        outcome: 'Mobile ready · 1.5s LCP',
      },
      {
        source: 'Meta Ads Scope',
        check: 'Read-only ads_read verification pipeline',
        outcome: 'Structured proof ready',
      },
    ],
    ctaLabel: 'Download Android app to submit work →',
    ctaHref: '/Fresher2Work.apk',
  },
  {
    id: 'recruiter',
    tabLabel: 'Companies & HR Teams',
    headline: 'Filter out exaggerated CVs before your team books a single call.',
    summary:
      'Review candidate passports sorted by verified domain scores. Check live websites, Git commit authenticity, and Search Console verification directly from the Recruiter Portal.',
    whatYouSubmit: 'Free company account + fresher role criteria',
    auditTable: [
      {
        source: 'Candidate Discovery',
        check: 'Browse freshers across Tech, SEO & Ads',
        outcome: 'Sorted by proof score',
      },
      {
        source: 'Live Audit Trail',
        check: 'Inspect source links & Google PSI telemetry',
        outcome: 'Zero resume guesswork',
      },
      {
        source: 'Shortlists & Hiring',
        check: 'Save shortlisted candidates & contact directly',
        outcome: 'Faster hiring decisions',
      },
    ],
    ctaLabel: 'Open Recruiter Portal →',
    ctaHref: '/recruiter',
  },
];

export const VERIFICATION_STEPS = [
  {
    num: '01',
    title: 'Sign in on Android with OTP',
    body: 'Install the Fresher2Work APK on Android and verify your mobile number in seconds. Your profile is private until you choose to publish projects.',
  },
  {
    num: '02',
    title: 'Connect source accounts read-only',
    body: 'Submit live project links or authorize read-only GitHub, Google Analytics, and Search Console checks. We never access passwords or modify your code.',
  },
  {
    num: '03',
    title: 'Share one verified link with employers',
    body: 'Publish a clean fresher2work.com/u/yourname passport to add on LinkedIn, WhatsApp, or job applications—and appear directly in recruiter searches.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Is Fresher2Work free for students and freshers?',
    answer:
      'Yes. Downloading the Android app, connecting accounts, verifying projects, and sharing your public passport URL (/u/yourname) costs ₹0. There is an optional ₹499 one-time Discovery Pass if you want priority placement inside recruiter searches.',
  },
  {
    question: 'Does this work for Digital Marketing and SEO roles, not just coding?',
    answer:
      'Yes. Digital marketers, SEO specialists, and performance marketers can verify live website PageSpeed scores, live Google SERP keyword positions, active Meta Pixel tracking, and read-only Google Search Console / GA4 ownership.',
  },
  {
    question: 'How does the system verify that submitted work is genuine?',
    answer:
      'Instead of trusting uploaded screenshots, Fresher2Work queries official source APIs directly—inspecting GitHub commit originality and fork status, checking live URLs with Google PageSpeed Insights and SERP ranking, and confirming OAuth property access.',
  },
  {
    question: 'How is user data and account security handled?',
    answer:
      'All third-party connections use official read-only OAuth consent screens. Tokens stay encrypted server-side and are never exposed to browsers. You can request complete data deletion anytime at fresher2work.com/delete-account.',
  },
  {
    question: 'How can companies and startups start hiring here?',
    answer:
      'Companies can visit the Recruiter Portal (/recruiter) or Company Registration (/register) directly on the web to browse verified candidates (/discover), inspect proof scores, save shortlists, and reach out directly.',
  },
];
