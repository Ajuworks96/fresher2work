export type AudienceRoleId = 'developer' | 'seo-marketer' | 'ads-specialist' | 'recruiter';

export interface AudienceRoleItem {
  id: AudienceRoleId;
  tabTitle: string;
  tabSubtitle: string;
  headline: string;
  summary: string;
  howWeCheck: string[];
  recruiterViewTitle: string;
  recruiterMetrics: { label: string; value: string }[];
  ctaLabel: string;
  ctaHref: string;
}

export const AUDIENCE_ROLES: AudienceRoleItem[] = [
  {
    id: 'developer',
    tabTitle: 'Software & Web Dev',
    tabSubtitle: 'Coding · Apps · Websites',
    headline: 'Prove you actually built your project, not just forked it.',
    summary:
      'Many college resumes list the exact same cloned shopping site. Fresher2Work checks your GitHub history directly and pairs it with your live deployed link so startups see your real coding work.',
    howWeCheck: [
      'Reads your commit timeline & original code ownership via GitHub',
      'Checks whether your hosted website or app is actually online & fast',
      'Shows your top real languages (React, Next.js, Flutter, Node, Python)',
    ],
    recruiterViewTitle: 'Verified Developer Snapshot',
    recruiterMetrics: [
      { label: 'Code Originality', value: '42 Own Commits' },
      { label: 'Live Site Health', value: '98 / 100 Speed' },
      { label: 'Template Clone Check', value: 'Passed (Original)' },
    ],
    ctaLabel: 'See Sample Dev Passport',
    ctaHref: '/u/arjun_p',
  },
  {
    id: 'seo-marketer',
    tabTitle: 'SEO & Digital Marketing',
    tabSubtitle: 'Rankings · Traffic · Blogs',
    headline: 'Show real Google search positions instead of editable PDFs.',
    summary:
      'Companies hesitate to hire digital marketing freshers because screenshots are easy to fake. Connect your blog, client page, or Search Console once to display live SEO proof.',
    howWeCheck: [
      'Confirms Google Search Console & Analytics ownership safely (read-only)',
      'Runs live Google PageSpeed & mobile usability audit on your site URL',
      'Verifies actual Google Search keyword rank positions automatically',
    ],
    recruiterViewTitle: 'Verified SEO Proof Card',
    recruiterMetrics: [
      { label: 'Google PageSpeed', value: '98 / 100 Score' },
      { label: 'Keyword Position', value: 'Page 1 · #1' },
      { label: 'Property Ownership', value: 'GSC Verified ✓' },
    ],
    ctaLabel: 'Browse Verified Talent',
    ctaHref: '/discover',
  },
  {
    id: 'ads-specialist',
    tabTitle: 'Performance Ads',
    tabSubtitle: 'Meta Pixel · Landing Pages',
    headline: 'Demonstrate live campaign setup & conversion tracking skill.',
    summary:
      'Built landing pages or managed Meta ad setups while learning? Let recruiters see active pixel instrumentation and conversion speed verified straight from your live pages.',
    howWeCheck: [
      'Scans live landing pages to verify active Meta Pixel & event tracking',
      'Audits landing page load speed (`LCP`) so ad spend isn’t wasted',
      'Supports read-only Meta Ads verification workflow for campaign attribution',
    ],
    recruiterViewTitle: 'Verified Marketing Snapshot',
    recruiterMetrics: [
      { label: 'Meta Pixel Status', value: 'Detected Live' },
      { label: 'Mobile Speed', value: 'Fast · 1.5s LCP' },
      { label: 'Audit Verification', value: 'Live URL Checked' },
    ],
    ctaLabel: 'Download Android App',
    ctaHref: '/Fresher2Work.apk',
  },
  {
    id: 'recruiter',
    tabTitle: 'Startups & HR Teams',
    tabSubtitle: 'Fast Shortlisting · Zero Guesswork',
    headline: 'Stop wasting days interviewing freshers who padded their CV.',
    summary:
      'Open our Recruiter Portal, pick the skills you need, and check each fresher’s live code commits, Google site speed, and verified portfolio links before sending a single interview invite.',
    howWeCheck: [
      'Filter pre-verified freshers across Engineering, Design & Marketing',
      'Inspect live project scorecards & links without downloading messy PDFs',
      'Post fresher openings and shortlist verified candidates in minutes',
    ],
    recruiterViewTitle: 'Recruiter Hiring Advantage',
    recruiterMetrics: [
      { label: 'Resume Fake Rate', value: 'Filtered Automatically' },
      { label: 'Profile Inspection', value: 'Under 15 Seconds' },
      { label: 'Team Shortlists', value: 'Included Free' },
    ],
    ctaLabel: 'Open Recruiter Portal',
    ctaHref: '/recruiter',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Download App & Sign In Quickly',
    description:
      'Install Fresher2Work on Android and verify your phone number via OTP in seconds.',
  },
  {
    step: '02',
    title: 'Add Real Work & Run Live Checks',
    description:
      'Submit your website URL, connect GitHub or Google Analytics read-only, and let our engine score authenticity automatically.',
  },
  {
    step: '03',
    title: 'Share Your Link Anywhere',
    description:
      'Get a clean fresher2work.com/u/yourname link for WhatsApp, LinkedIn & job portals — plus get discovered directly by HR teams.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Is Fresher2Work free for students and freshers?',
    answer:
      'Yes! Downloading the Android app, creating your profile, running project verifications, and sharing your public Talent Passport link is completely free. If you want priority placement at the top of recruiter discovery and a Verified Discovery badge, there is an optional one-time ₹499 Discovery Pass.',
  },
  {
    question: 'Is this only for coding students, or for Digital Marketers too?',
    answer:
      'It is built equally for Software Developers AND Digital Marketers (SEO, Google Analytics, Search Console, Performance Marketing & Landing Pages). Instead of needing fake certificates, marketers can prove real website traffic, live keyword ranking, PageSpeed health, and Pixel instrumentation.',
  },
  {
    question: 'How does Fresher2Work verify that a project is genuine?',
    answer:
      'When you submit work, our system queries official APIs in read-only mode — inspecting GitHub commit authorship & fork status, testing live website URLs via Google PageSpeed Insights, checking live Google SERP keyword rankings, and verifying Search Console / GA4 ownership.',
  },
  {
    question: 'Is my GitHub or Google account password safe?',
    answer:
      'Yes. You authenticate through official Google and GitHub OAuth consent screens with strictly read-only permissions. We never see your password, never modify your code or accounts, and comply with India’s IT Act & DPDP Act 2023 including full self-service deletion at /delete-account.',
  },
  {
    question: 'How do companies and HR teams start hiring on Fresher2Work?',
    answer:
      'Recruiters and startup founders can click "Recruiter Portal" (/recruiter) or "Post Opening" (/register) right on the website to browse verified fresher profiles, check project scores, save shortlists, and contact candidates directly.',
  },
];
