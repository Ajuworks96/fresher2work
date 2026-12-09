export interface VerificationPillarCard {
  id: string;
  tag: string;
  shortCode: string;
  title: string;
  description: string;
  featured?: boolean;
  cardClass: string;
  codeBoxClass: string;
  tagClass: string;
}

export interface ShowcaseTileCard {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  cta: string;
  tileBgClass: string;
  codePillClass: string;
  codeLabel: string;
  metricTitle: string;
  metricValue: string;
  useAppIcon?: boolean;
}

export const HERO_METRICS = [
  { value: '₹0 Free', label: 'Start on Android App' },
  { value: '4 Live APIs', label: 'GitHub · GA4 · GSC · PSI' },
  { value: '100% Real', label: 'No Editable Screenshots' },
];

export const VERIFICATION_CARDS: VerificationPillarCard[] = [
  {
    id: 'github',
    tag: 'Live OAuth',
    shortCode: 'GIT',
    title: 'GitHub Code Forensics',
    description:
      'Checks real commit authorship, original repositories, languages used, and cloned templates automatically.',
    featured: true,
    cardClass: 'bg-[#4ad1c7] text-[#0c1633] border border-[#38beb4]',
    codeBoxClass: 'bg-[#0c1633] text-[#4ad1c7]',
    tagClass: 'bg-[#0c1633]/10 text-[#0c1633]',
  },
  {
    id: 'google-analytics',
    tag: 'Read-Only',
    shortCode: 'GA4',
    title: 'Analytics & Search Console',
    description:
      'Verifies real property ownership, organic website traffic sessions, and search clicks directly via Google OAuth.',
    cardClass: 'bg-[#EEF5FB] text-[#0c1633] border border-[#3e7aa7]/20',
    codeBoxClass: 'bg-white text-[#3e7aa7] shadow-sm',
    tagClass: 'bg-white/90 text-[#3e7aa7]',
  },
  {
    id: 'pagespeed-serp',
    tag: 'Live Check',
    shortCode: 'SEO',
    title: 'PageSpeed & SERP Rank',
    description:
      'Runs live Google Lighthouse speed audits and checks real Google search rank positions for your target keywords.',
    cardClass: 'bg-[#EFF2FA] text-[#0c1633] border border-[#1f357c]/15',
    codeBoxClass: 'bg-white text-[#1f357c] shadow-sm',
    tagClass: 'bg-white/90 text-[#1f357c]',
  },
  {
    id: 'meta-ads',
    tag: 'Pixel Scan',
    shortCode: 'ADS',
    title: 'Meta Pixel & Campaigns',
    description:
      'Detects live Meta Pixel conversion scripts on landing pages with read-only ad campaign proof support.',
    cardClass: 'bg-[#ECFAF8] text-[#0c1633] border border-[#4ad1c7]/45',
    codeBoxClass: 'bg-white text-[#0c1633] shadow-sm',
    tagClass: 'bg-white/90 text-[#1f357c]',
  },
];

export const HOW_IT_WORKS_ITEMS = [
  {
    step: '01',
    title: 'Download App & Sign In',
    description:
      'Install the Fresher2Work Android app and verify your mobile number via OTP in seconds.',
  },
  {
    step: '02',
    title: 'Connect Real Accounts',
    description:
      'Submit your website URL or connect read-only GitHub and Google Search Console. Your password is never shared.',
  },
  {
    step: '03',
    title: 'Share & Get Shortlisted',
    description:
      'Get a shareable /u/yourname passport link for WhatsApp or LinkedIn, and appear in verified recruiter searches.',
  },
];

export const SHOWCASE_GRID: ShowcaseTileCard[] = [
  {
    id: 'arjun-passport',
    title: 'Arjun P',
    subtitle: 'u/arjun_p · Software & SEO',
    badge: 'Live Passport',
    href: '/u/arjun_p',
    cta: 'View Passport →',
    tileBgClass: 'bg-gradient-to-br from-[#4ad1c7] via-[#7ee3db] to-[#dcfaf7]',
    codePillClass: 'bg-[#0c1633] text-[#4ad1c7]',
    codeLabel: 'AP',
    metricTitle: 'Composite Score',
    metricValue: '93 / 100 Verified',
  },
  {
    id: 'software-track',
    title: 'Full-Stack & Apps',
    subtitle: 'Verified Git Commits & Live URLs',
    badge: 'Developers',
    href: '/discover',
    cta: 'Browse Developers →',
    tileBgClass: 'bg-[#0c1633]',
    codePillClass: 'bg-[#4ad1c7] text-[#0c1633]',
    codeLabel: '</>',
    metricTitle: 'Verified Stack',
    metricValue: 'Next.js · Node · Flutter',
  },
  {
    id: 'seo-track',
    title: 'SEO & Growth',
    subtitle: 'GSC + Live Keyword Positions',
    badge: 'Digital Marketing',
    href: '/discover',
    cta: 'Browse Marketers →',
    tileBgClass: 'bg-[#1f357c]',
    codePillClass: 'bg-[#4ad1c7] text-[#0c1633]',
    codeLabel: '#1',
    metricTitle: 'Live Google Check',
    metricValue: 'PSI 98 · Rank #1',
  },
  {
    id: 'ads-track',
    title: 'Performance Ads',
    subtitle: 'Pixel & Funnel Speed Telemetry',
    badge: 'Campaign Proof',
    href: '/discover',
    cta: 'Explore Track →',
    tileBgClass: 'bg-[#EEF5FB]',
    codePillClass: 'bg-[#1f357c] text-white',
    codeLabel: 'ROI',
    metricTitle: 'Landing Audit',
    metricValue: 'Meta Pixel Active · 1.5s',
  },
  {
    id: 'android-apk',
    title: 'Fresher2Work App',
    subtitle: 'Official Android Build (Direct)',
    badge: 'Free Download',
    href: '/Fresher2Work.apk',
    cta: 'Download APK →',
    tileBgClass: 'bg-[#ECFAF8]',
    codePillClass: 'bg-white text-[#0c1633]',
    codeLabel: 'APK',
    metricTitle: 'Candidate Mobile',
    metricValue: 'OTP · OAuth · Instant Audit',
    useAppIcon: true,
  },
  {
    id: 'recruiter-portal',
    title: 'Recruiter Portal',
    subtitle: 'Shortlist Pre-Audited Talent',
    badge: 'For Companies',
    href: '/recruiter',
    cta: 'Open Portal →',
    tileBgClass: 'bg-gradient-to-br from-[#0c1633] to-[#1f357c]',
    codePillClass: 'bg-white text-[#0c1633]',
    codeLabel: 'HR',
    metricTitle: 'Zero Resume Guesswork',
    metricValue: '10-Sec Proof Inspection',
  },
  {
    id: 'discovery-pass',
    title: 'Discovery Pass',
    subtitle: '₹499 One-Time Priority Boost',
    badge: 'Optional',
    href: '/activate',
    cta: 'Activate Pass →',
    tileBgClass: 'bg-gradient-to-br from-[#3e7aa7]/25 via-[#EEF5FB] to-[#4ad1c7]/30',
    codePillClass: 'bg-[#1f357c] text-[#4ad1c7]',
    codeLabel: '₹499',
    metricTitle: 'Razorpay Verified',
    metricValue: 'Priority Discovery Reach',
  },
  {
    id: 'hire-freshers',
    title: 'Post Openings',
    subtitle: 'Startups, Agencies & SMEs',
    badge: 'Team Sign Up',
    href: '/register',
    cta: 'Post Role →',
    tileBgClass: 'bg-[#0c1633]',
    codePillClass: 'bg-[#4ad1c7] text-[#0c1633]',
    codeLabel: 'HIRING',
    metricTitle: 'Direct Contact',
    metricValue: 'Software · SEO · Design',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Is Fresher2Work free for freshers and students?',
    answer:
      'Yes! Downloading the Android app, linking GitHub or Google Search Console, running live project audits, and sharing your /u/yourname passport is completely free (₹0). Only an optional ₹499 Discovery Pass exists for students wanting priority placement at the top of recruiter discovery.',
  },
  {
    question: 'Does it work for Digital Marketing & SEO, or only coders?',
    answer:
      'Built for both! Software developers prove original code commits, while digital marketers & SEO learners prove real Google PageSpeed scores, live keyword SERP rankings, Search Console ownership, and active Meta Pixel tracking.',
  },
  {
    question: 'How does Fresher2Work catch fake screenshots or copied resumes?',
    answer:
      'We connect read-only to official APIs (GitHub, Google Analytics, Search Console, Google PageSpeed, and live Google SERP lookup) instead of accepting editable screenshots or copied college Word docs.',
  },
  {
    question: 'How do companies and HR teams hire freshers here?',
    answer:
      'Companies open the Recruiter Portal (/recruiter) or Company Sign Up (/register), filter pre-audited freshers on /discover by real verified score, inspect live URLs, and contact shortlisted candidates directly.',
  },
];
