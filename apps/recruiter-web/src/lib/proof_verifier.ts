import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';

// =============================================================================
// SSRF PROTECTION HELPERS
// =============================================================================
function isPrivateOrBlockedIp(ip: string): boolean {
  if (!net.isIP(ip)) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  const normalized = ip.toLowerCase();
  if (
    normalized === '::1' ||
    normalized === '::' ||
    normalized.startsWith('fe80:') ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('::ffff:127.') ||
    normalized.startsWith('::ffff:10.') ||
    normalized.startsWith('::ffff:192.168.') ||
    normalized.startsWith('::ffff:169.254.')
  ) {
    return true;
  }
  return false;
}

export async function assertSafePublicHttpUrl(rawUrl: string): Promise<URL> {
  const candidate = rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format. Provide a valid https:// domain or link.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only HTTP/HTTPS URLs are permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local or internal hostnames cannot be verified.');
  }

  if (net.isIP(host)) {
    if (isPrivateOrBlockedIp(host)) {
      throw new Error('Private or loopback IP addresses are blocked.');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true }).catch(() => []);
  if (!records || records.length === 0) {
    throw new Error(`Domain "${host}" could not be resolved.`);
  }
  for (const r of records) {
    if (isPrivateOrBlockedIp(r.address)) {
      throw new Error(`Domain "${host}" resolves to a private network address.`);
    }
  }
  return parsed;
}

function buildVerificationStamp(subject: string, payload: Record<string, any>): {
  verifiedAt: string;
  verificationHash: string;
} {
  const verifiedAt = new Date().toISOString();
  const digest = crypto
    .createHash('sha256')
    .update(JSON.stringify({ subject, payload, verifiedAt }))
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
  return {
    verifiedAt,
    verificationHash: `FTW-${digest}`,
  };
}

// =============================================================================
// 1. REAL GITHUB REPOSITORY & OWNERSHIP FORENSICS VERIFIER
// =============================================================================
export interface GitHubVerificationOptions {
  oauthToken?: string;
  oauthGithubLogin?: string;
  candidateEmail?: string;
  challengeCode?: string;
}

export interface GitHubVerificationResult {
  verified: boolean;
  ownershipVerified: boolean;
  ownershipMethod: 'GITHUB_OAUTH' | 'CHALLENGE_TOKEN' | 'COMMIT_EMAIL_MATCH' | 'UNVERIFIED_PUBLIC_REPO';
  isGenuineWork: boolean;
  provider: 'GITHUB_API';
  repoFullName: string;
  htmlUrl: string;
  ownerLogin: string;
  ownerAvatarUrl: string;
  description: string;
  isFork: boolean;
  stars: number;
  forksCount: number;
  defaultBranch: string;
  homepageUrl: string | null;
  homepageLive: boolean;
  createdAt: string;
  pushedAt: string;
  languages: { name: string; percent: number }[];
  totalCommitsInspected: number;
  uniqueCommitDays: number;
  commitSpanDays: number;
  latestCommitSha: string | null;
  latestCommitDate: string | null;
  authorLogins: string[];
  contributorsCount: number;
  authenticityScore: number;
  authenticityFlags: string[];
  verifiedAt: string;
  verificationHash: string;
}

function parseGithubRepoUrl(rawUrl: string): { owner: string; repo: string } {
  const trimmed = (rawUrl || '').trim().replace(/\.git$/, '');
  const directMatch = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (directMatch) {
    return { owner: directMatch[1], repo: directMatch[2] };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    throw new Error('Invalid GitHub repository URL. Example: https://github.com/username/project');
  }
  if (!parsed.hostname.toLowerCase().includes('github.com')) {
    throw new Error('Please provide a valid github.com repository URL.');
  }
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    throw new Error('GitHub URL must point to a repository (github.com/owner/repo).');
  }
  return { owner: segments[0], repo: segments[1] };
}

export async function verifyGithubRepository(
  rawUrl: string,
  options?: GitHubVerificationOptions | string
): Promise<GitHubVerificationResult> {
  const opts: GitHubVerificationOptions =
    typeof options === 'string' ? { oauthToken: options } : options || {};

  const { owner, repo } = parseGithubRepoUrl(rawUrl);
  const token = opts.oauthToken || process.env.GITHUB_TOKEN || '';
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Fresher2Work-ProofVerifier/2.0',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const repoApiBase = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const repoRes = await fetch(repoApiBase, {
    headers,
    signal: AbortSignal.timeout(9000),
  });

  if (repoRes.status === 404) {
    throw new Error(`Repository "${owner}/${repo}" was not found or is private.`);
  }
  if (repoRes.status === 403 || repoRes.status === 429) {
    throw new Error('GitHub API rate limit temporarily reached. Try again shortly or connect GitHub OAuth.');
  }
  if (!repoRes.ok) {
    throw new Error(`GitHub API error (${repoRes.status}).`);
  }

  const repoData = await repoRes.json();

  const [commitsRes, langsRes, contribRes, readmeRes] = await Promise.all([
    fetch(`${repoApiBase}/commits?per_page=100`, {
      headers,
      signal: AbortSignal.timeout(9000),
    }).catch(() => null),
    fetch(`${repoApiBase}/languages`, {
      headers,
      signal: AbortSignal.timeout(7000),
    }).catch(() => null),
    fetch(`${repoApiBase}/contributors?per_page=30`, {
      headers,
      signal: AbortSignal.timeout(7000),
    }).catch(() => null),
    opts.challengeCode
      ? fetch(`${repoApiBase}/readme`, {
          headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
          signal: AbortSignal.timeout(6000),
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const commitsData: any[] = commitsRes && commitsRes.ok ? await commitsRes.json().catch(() => []) : [];
  const langsRaw: Record<string, number> = langsRes && langsRes.ok ? await langsRes.json().catch(() => ({})) : {};
  const contribData: any[] = contribRes && contribRes.ok ? await contribRes.json().catch(() => []) : [];
  const readmeText = readmeRes && readmeRes.ok ? await readmeRes.text().catch(() => '') : '';

  const totalBytes = Object.values(langsRaw).reduce((a, b) => a + Number(b || 0), 0);
  const languages = Object.entries(langsRaw)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      percent: totalBytes > 0 ? Math.max(1, Math.round((Number(bytes) / totalBytes) * 100)) : 0,
    }));

  const commitDaysSet = new Set<string>();
  const authorLoginsSet = new Set<string>();
  const commitEmailsSet = new Set<string>();
  let minTs = Infinity;
  let maxTs = 0;

  for (const c of Array.isArray(commitsData) ? commitsData : []) {
    const dateStr = c?.commit?.author?.date || c?.commit?.committer?.date;
    if (dateStr) {
      const ts = Date.parse(dateStr);
      if (!Number.isNaN(ts)) {
        if (ts < minTs) minTs = ts;
        if (ts > maxTs) maxTs = ts;
        commitDaysSet.add(dateStr.slice(0, 10));
      }
    }
    const login = c?.author?.login || c?.committer?.login || c?.commit?.author?.name;
    if (login && typeof login === 'string') {
      authorLoginsSet.add(login);
    }
    const cEmail = c?.commit?.author?.email;
    if (cEmail && typeof cEmail === 'string') {
      commitEmailsSet.add(cEmail.toLowerCase().trim());
    }
  }

  for (const ct of Array.isArray(contribData) ? contribData : []) {
    if (ct?.login) authorLoginsSet.add(String(ct.login));
  }

  const totalCommitsInspected = Array.isArray(commitsData) ? commitsData.length : 0;
  const uniqueCommitDays = commitDaysSet.size;
  const commitSpanDays =
    maxTs > minTs && Number.isFinite(minTs)
      ? Math.max(1, Math.round((maxTs - minTs) / (1000 * 60 * 60 * 24)))
      : uniqueCommitDays > 0
      ? 1
      : 0;
  const latestCommit = Array.isArray(commitsData) && commitsData.length > 0 ? commitsData[0] : null;
  const latestCommitSha = latestCommit?.sha ? String(latestCommit.sha).slice(0, 8) : null;
  const latestCommitDate = latestCommit?.commit?.author?.date || null;

  // Ownership anti-cheat check
  const ownerLogin = String(repoData.owner?.login || owner);
  const oauthLoginLower = (opts.oauthGithubLogin || '').toLowerCase().trim();
  const candidateEmailLower = (opts.candidateEmail || '').toLowerCase().trim();
  const challengeUpper = (opts.challengeCode || '').toUpperCase().trim();

  const lowerAuthorLogins = Array.from(authorLoginsSet).map((l) => l.toLowerCase());
  const oauthMatch = Boolean(
    oauthLoginLower &&
      (ownerLogin.toLowerCase() === oauthLoginLower || lowerAuthorLogins.includes(oauthLoginLower))
  );
  const emailMatch = Boolean(candidateEmailLower && commitEmailsSet.has(candidateEmailLower));
  const challengeMatch = Boolean(
    challengeUpper &&
      (String(repoData.description || '').toUpperCase().includes(challengeUpper) ||
        readmeText.toUpperCase().includes(challengeUpper))
  );

  const ownershipVerified = oauthMatch || emailMatch || challengeMatch;
  const ownershipMethod: GitHubVerificationResult['ownershipMethod'] = oauthMatch
    ? 'GITHUB_OAUTH'
    : challengeMatch
    ? 'CHALLENGE_TOKEN'
    : emailMatch
    ? 'COMMIT_EMAIL_MATCH'
    : 'UNVERIFIED_PUBLIC_REPO';

  let homepageLive = false;
  const homepageUrl = repoData.homepage ? String(repoData.homepage).trim() : null;
  if (homepageUrl && homepageUrl.startsWith('http')) {
    try {
      const safeHp = await assertSafePublicHttpUrl(homepageUrl);
      const hpRes = await fetch(safeHp.toString(), {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(4500),
      });
      await assertSafePublicHttpUrl(hpRes.url || safeHp.toString());
      homepageLive = hpRes.status < 400;
    } catch {
      homepageLive = false;
    }
  }

  // Objective Authenticity Scoring (0-100)
  const flags: string[] = [];
  let score = 15;

  if (ownershipMethod === 'GITHUB_OAUTH') {
    score += 20;
    flags.push('Ownership Verified (GitHub OAuth)');
  } else if (ownershipMethod === 'CHALLENGE_TOKEN') {
    score += 18;
    flags.push('Ownership Verified (Challenge Code Match)');
  } else if (ownershipMethod === 'COMMIT_EMAIL_MATCH') {
    score += 15;
    flags.push('Authorship Verified (Commit Email Match)');
  } else {
    flags.push('⚠️ Unverified Repo Ownership — Connect GitHub OAuth or add Challenge Code to README');
  }

  if (!repoData.fork) {
    score += 25;
    flags.push('Original Non-Fork Repo');
  } else {
    flags.push('⚠️ Forked Repository (Check Originality)');
  }

  if (totalCommitsInspected >= 15) {
    score += 18;
    flags.push(`${totalCommitsInspected}${totalCommitsInspected === 100 ? '+' : ''} Real Commits`);
  } else if (totalCommitsInspected >= 5) {
    score += 10;
    flags.push(`${totalCommitsInspected} Commits Verified`);
  } else if (totalCommitsInspected <= 2) {
    flags.push('⚠️ Single/Minimal Commit History');
  } else {
    score += 5;
  }

  if (uniqueCommitDays >= 4) {
    score += 12;
    flags.push(`Built Over ${uniqueCommitDays} Active Days`);
  } else if (uniqueCommitDays >= 2) {
    score += 6;
  }

  if (languages.length > 0) score += 5;
  if (homepageLive) {
    score += 5;
    flags.push('Live Deployment Reachable');
  }

  const authenticityScore = Math.min(100, score);
  const isGenuineWork = ownershipVerified && !Boolean(repoData.fork) && totalCommitsInspected >= 3;

  const stamp = buildVerificationStamp(repoData.full_name, {
    sha: latestCommitSha,
    commits: totalCommitsInspected,
    fork: Boolean(repoData.fork),
    ownershipMethod,
  });

  return {
    verified: true,
    ownershipVerified,
    ownershipMethod,
    isGenuineWork,
    provider: 'GITHUB_API',
    repoFullName: repoData.full_name,
    htmlUrl: repoData.html_url,
    ownerLogin,
    ownerAvatarUrl: repoData.owner?.avatar_url || '',
    description: repoData.description || '',
    isFork: Boolean(repoData.fork),
    stars: Number(repoData.stargazers_count || 0),
    forksCount: Number(repoData.forks_count || 0),
    defaultBranch: repoData.default_branch || 'main',
    homepageUrl,
    homepageLive,
    createdAt: repoData.created_at,
    pushedAt: repoData.pushed_at,
    languages,
    totalCommitsInspected,
    uniqueCommitDays,
    commitSpanDays,
    latestCommitSha,
    latestCommitDate,
    authorLogins: Array.from(authorLoginsSet).slice(0, 8),
    contributorsCount: Array.isArray(contribData) ? contribData.length : 0,
    authenticityScore,
    authenticityFlags: flags,
    ...stamp,
  };
}

export async function verifyGithubProfile(rawInput: string, oauthToken?: string) {
  const cleaned = rawInput
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split('/')[0];
  if (!cleaned) throw new Error('Please enter a valid GitHub username.');

  const token = oauthToken || process.env.GITHUB_TOKEN || '';
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Fresher2Work-ProofVerifier/2.0',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(cleaned)}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
    fetch(`https://api.github.com/users/${encodeURIComponent(cleaned)}/repos?sort=updated&per_page=10`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
  ]);

  if (!userRes.ok) {
    throw new Error(`GitHub user "@${cleaned}" not found.`);
  }
  const userData = await userRes.json();
  const reposData: any[] = reposRes.ok ? await reposRes.json().catch(() => []) : [];
  const originalRepos = (Array.isArray(reposData) ? reposData : []).filter((r) => !r.fork);
  const topLanguages = Array.from(
    new Set(originalRepos.map((r) => r.language).filter(Boolean))
  ).slice(0, 6);

  const stamp = buildVerificationStamp(userData.login, { publicRepos: userData.public_repos });
  return {
    verified: true,
    provider: 'GITHUB_API',
    username: userData.login,
    profileUrl: userData.html_url,
    avatarUrl: userData.avatar_url,
    name: userData.name || userData.login,
    publicRepos: Number(userData.public_repos || 0),
    originalReposCount: originalRepos.length,
    followers: Number(userData.followers || 0),
    topLanguages,
    topRepos: originalRepos.slice(0, 4).map((r) => ({
      name: r.name,
      fullName: r.full_name,
      htmlUrl: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
    })),
    ...stamp,
  };
}

// =============================================================================
// 2. LIVE WEBSITE, SEO GENUINENESS, OWNERSHIP & MARKETING TRACKER AUDITOR
// =============================================================================
export interface KeywordOnPageAudit {
  keyword: string;
  inTitle: boolean;
  inH1: boolean;
  inMetaDescription: boolean;
  inUrlSlug: boolean;
  occurrencesInBody: number;
  densityPercent: number;
  serpPosition: number | null;
  serpMatchedUrl: string | null;
}

export interface WebsiteSeoAuditOptions {
  challengeCode?: string;
  googleVerifiedDomains?: string[];
}

export interface WebsiteSeoAuditResult {
  verified: boolean;
  ownershipVerified: boolean;
  ownershipMethod: 'GOOGLE_SEARCH_CONSOLE' | 'DNS_TXT_RECORD' | 'HTML_META_TAG' | 'UNVERIFIED_PUBLIC_SITE';
  isGenuineSeoWork: boolean;
  provider: 'LIVE_HTTP_SEO_AUDIT';
  url: string;
  finalUrl: string;
  domain: string;
  httpStatus: number;
  isHttps: boolean;
  ttfbMs: number;
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  h1Count: number;
  h1Preview: string;
  wordCount: number;
  isIndexable: boolean;
  hasCanonical: boolean;
  hasViewport: boolean;
  hasOpenGraph: boolean;
  hasSchemaJsonLd: boolean;
  hasRobotsTxt: boolean;
  hasSitemapXml: boolean;
  ga4Ids: string[];
  gtmIds: string[];
  metaPixelIds: string[];
  googleAdsIds: string[];
  hasGoogleAds: boolean;
  hasMetaPixel: boolean;
  hasGoogleAnalytics: boolean;
  detectedStack: string[];
  pagespeedStatus: 'OK' | 'UNAVAILABLE';
  pagespeedScores: {
    performance: number | null;
    seo: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    lcp: string | null;
    cls: string | null;
  };
  keywordChecks: KeywordOnPageAudit[];
  serpApiConfigured: boolean;
  seoScore: number;
  highlights: string[];
  warnings: string[];
  verifiedAt: string;
  verificationHash: string;
}

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function checkDnsOwnershipChallenge(cleanDomain: string, challengeCode: string): Promise<boolean> {
  if (!challengeCode) return false;
  const upperCode = challengeCode.toUpperCase();
  const candidates = [`_fresher2work.${cleanDomain}`, cleanDomain];
  for (const host of candidates) {
    try {
      const txtRecords = await Promise.race([
        dns.resolveTxt(host),
        new Promise<string[][]>((_, rej) => setTimeout(() => rej(new Error('DNS timeout')), 3500)),
      ]);
      for (const chunks of txtRecords) {
        if (chunks.join('').toUpperCase().includes(upperCode)) {
          return true;
        }
      }
    } catch {
      // Check next record
    }
  }
  return false;
}

export async function auditWebsiteAndSeo(
  rawUrl: string,
  targetKeywords: string[] = [],
  country = 'in',
  options?: WebsiteSeoAuditOptions
): Promise<WebsiteSeoAuditResult> {
  const safeUrl = await assertSafePublicHttpUrl(rawUrl);
  const startMs = Date.now();

  const res = await fetch(safeUrl.toString(), {
    method: 'GET',
    redirect: 'follow',
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Fresher2WorkVerifier/2.0; +https://fresher2work.com)',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(10000),
  });

  const ttfbMs = Date.now() - startMs;
  const finalUrl = res.url || safeUrl.toString();
  // Re-validate final redirect destination to defeat HTTP 302 redirect SSRF bypasses
  const parsedFinal = await assertSafePublicHttpUrl(finalUrl);
  const origin = parsedFinal.origin;
  const html = (await res.text()).slice(0, 600_000);

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]).slice(0, 200) : '';

  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const metaDescription = metaDescMatch ? metaDescMatch[1].trim().slice(0, 350) : '';

  const h1Matches = Array.from(html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi));
  const h1Count = h1Matches.length;
  const h1Preview = h1Count > 0 ? stripTags(h1Matches[0][1]).slice(0, 120) : '';

  const metaRobotsNoindex = /<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
  const xRobotsHeader = (res.headers.get('x-robots-tag') || '').toLowerCase().includes('noindex');

  const hasCanonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.test(html);
  const hasViewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.test(html);
  const hasOpenGraph = /<meta[^>]+property=["']og:(title|description|image)["'][^>]*>/i.test(html);
  const hasSchemaJsonLd = /type=["']application\/ld\+json["']/i.test(html);

  const cleanDomain = parsedFinal.hostname.toLowerCase().replace(/^www\./, '');
  const challengeCode = (options?.challengeCode || '').trim();

  const [robotsBody, sitemapOk, dnsChallengeFound] = await Promise.all([
    fetch(`${origin}/robots.txt`, { method: 'GET', signal: AbortSignal.timeout(4000) })
      .then(async (r) => (r.status === 200 ? (await r.text()).slice(0, 20000) : null))
      .catch(() => null),
    fetch(`${origin}/sitemap.xml`, { method: 'GET', signal: AbortSignal.timeout(4000) })
      .then((r) => r.status === 200)
      .catch(() => false),
    challengeCode ? checkDnsOwnershipChallenge(cleanDomain, challengeCode) : Promise.resolve(false),
  ]);

  const robotsOk = robotsBody !== null;
  const robotsBlocksAll = Boolean(robotsBody && /User-agent:\s*\*[\s\S]*?Disallow:\s*\/\s*($|\n)/i.test(robotsBody));
  const isIndexable = !metaRobotsNoindex && !xRobotsHeader && !robotsBlocksAll;

  // Ownership checks
  const metaChallengeMatch =
    html.match(/<meta[^>]+name=["']fresher2work-verification["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']fresher2work-verification["'][^>]*>/i);
  const metaChallengeFound = Boolean(
    challengeCode &&
      ((metaChallengeMatch && metaChallengeMatch[1].trim().toUpperCase() === challengeCode.toUpperCase()) ||
        html.toUpperCase().includes(`FRESHER2WORK-VERIFY:${challengeCode.toUpperCase()}`))
  );

  const gscDomainMatch = Boolean(
    Array.isArray(options?.googleVerifiedDomains) &&
      options!.googleVerifiedDomains.some((d) => {
        const nd = String(d || '').toLowerCase().replace(/^www\./, '');
        return nd === cleanDomain || cleanDomain.endsWith(`.${nd}`);
      })
  );

  const ownershipVerified = gscDomainMatch || dnsChallengeFound || metaChallengeFound;
  const ownershipMethod: WebsiteSeoAuditResult['ownershipMethod'] = gscDomainMatch
    ? 'GOOGLE_SEARCH_CONSOLE'
    : dnsChallengeFound
    ? 'DNS_TXT_RECORD'
    : metaChallengeFound
    ? 'HTML_META_TAG'
    : 'UNVERIFIED_PUBLIC_SITE';

  // Tracker extraction
  const ga4Ids = Array.from(new Set(Array.from(html.matchAll(/\b(G-[A-Z0-9]{6,12})\b/g)).map((m) => m[1])));
  const gtmIds = Array.from(new Set(Array.from(html.matchAll(/\b(GTM-[A-Z0-9]{5,10})\b/g)).map((m) => m[1])));
  const googleAdsIds = Array.from(new Set(Array.from(html.matchAll(/\b(AW-[0-9]{7,12})\b/g)).map((m) => m[1])));

  const metaPixelMatches = Array.from(html.matchAll(/fbq\s*\(\s*['"]init['"]\s*,\s*['"]([0-9]{10,20})['"]/gi)).map(
    (m) => m[1]
  );
  const metaPixelImgMatches = Array.from(
    html.matchAll(/facebook\.com\/tr\?id=([0-9]{10,20})/gi)
  ).map((m) => m[1]);
  const metaPixelIds = Array.from(new Set([...metaPixelMatches, ...metaPixelImgMatches]));

  const hasMetaPixel =
    metaPixelIds.length > 0 || html.includes('connect.facebook.net') || html.includes('fbevents.js');
  const hasGoogleAnalytics =
    ga4Ids.length > 0 ||
    gtmIds.length > 0 ||
    html.includes('googletagmanager.com/gtag/js') ||
    html.includes('google-analytics.com/analytics.js');

  const stack: string[] = [];
  if (html.includes('/_next/static') || html.includes('__NEXT_DATA__')) stack.push('Next.js');
  if (html.includes('wp-content/') || html.includes('wp-includes/')) stack.push('WordPress');
  if (html.includes('elementor')) stack.push('Elementor');
  if (html.includes('cdn.shopify.com') || html.includes('Shopify.theme')) stack.push('Shopify');
  if (html.includes('framerusercontent.com')) stack.push('Framer');
  if (html.includes('website-files.com') || html.includes('webflow')) stack.push('Webflow');
  if (html.includes('tailwindcss') || html.includes('data-tailwind')) stack.push('Tailwind CSS');

  let pagespeedStatus: 'OK' | 'UNAVAILABLE' = 'UNAVAILABLE';
  const pagespeedScores: WebsiteSeoAuditResult['pagespeedScores'] = {
    performance: null,
    seo: null,
    accessibility: null,
    bestPractices: null,
    lcp: null,
    cls: null,
  };

  const cleanKeywords = targetKeywords.map((k) => k.trim()).filter((k) => k.length >= 2).slice(0, 5);
  const bodyPlain = stripTags(html).toLowerCase();
  const bodyWords = bodyPlain.split(/\s+/).filter(Boolean);
  const wordCount = bodyWords.length;
  const serpApiConfigured = Boolean(
    process.env.SERPER_API_KEY || (process.env.GOOGLE_CSE_API_KEY && process.env.GOOGLE_CSE_CX)
  );

  const warnings: string[] = [];
  if (!isIndexable) warnings.push('Page has noindex or robots Disallow blocking Google search indexing');
  if (wordCount < 50) warnings.push(`Thin/Parked Page Detected (${wordCount} readable words)`);
  if (!ownershipVerified) {
    warnings.push('Site Ownership Unverified — Connect Search Console OAuth or add verification Meta/DNS tag');
  }

  const runPageSpeedTask = async () => {
    try {
      const psiParams = new URLSearchParams({ url: finalUrl, strategy: 'mobile' });
      psiParams.append('category', 'performance');
      psiParams.append('category', 'seo');
      psiParams.append('category', 'accessibility');
      psiParams.append('category', 'best-practices');
      if (process.env.GOOGLE_PAGESPEED_API_KEY) {
        psiParams.set('key', process.env.GOOGLE_PAGESPEED_API_KEY);
      }

      const psiRes = await fetch(
        `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${psiParams.toString()}`,
        { signal: AbortSignal.timeout(25000) }
      );
      if (psiRes.ok) {
        const psi = await psiRes.json();
        const cats = psi.lighthouseResult?.categories;
        const audits = psi.lighthouseResult?.audits;
        if (cats) {
          pagespeedStatus = 'OK';
          pagespeedScores.performance = cats.performance?.score != null ? Math.round(cats.performance.score * 100) : null;
          pagespeedScores.seo = cats.seo?.score != null ? Math.round(cats.seo.score * 100) : null;
          pagespeedScores.accessibility =
            cats.accessibility?.score != null ? Math.round(cats.accessibility.score * 100) : null;
          pagespeedScores.bestPractices =
            cats['best-practices']?.score != null ? Math.round(cats['best-practices'].score * 100) : null;
          pagespeedScores.lcp = audits?.['largest-contentful-paint']?.displayValue || null;
          pagespeedScores.cls = audits?.['cumulative-layout-shift']?.displayValue || null;
        }
      }
    } catch {
      // Non-blocking
    }
  };

  const runKeywordsTask = () =>
    Promise.all(
      cleanKeywords.map(async (kw) => {
        const kwLower = kw.toLowerCase();
        const escaped = kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
        const occurrencesInBody = (bodyPlain.match(regex) || []).length;
        const kwWordLen = kwLower.split(/\s+/).filter(Boolean).length || 1;
        const densityPercent =
          wordCount > 0 ? Number((((occurrencesInBody * kwWordLen) / wordCount) * 100).toFixed(2)) : 0;

        if (densityPercent > 6 && occurrencesInBody >= 6) {
          warnings.push(`Potential keyword stuffing detected for "${kw}" (${densityPercent}% density)`);
        }

        let serpPosition: number | null = null;
        let serpMatchedUrl: string | null = null;

        if (process.env.SERPER_API_KEY) {
          const rank = await querySerperRank(kw, cleanDomain, country).catch(() => null);
          if (rank) {
            serpPosition = rank.position;
            serpMatchedUrl = rank.url;
          }
        } else if (process.env.GOOGLE_CSE_API_KEY && process.env.GOOGLE_CSE_CX) {
          const rank = await queryGoogleCseRank(kw, cleanDomain, country).catch(() => null);
          if (rank) {
            serpPosition = rank.position;
            serpMatchedUrl = rank.url;
          }
        }

        return {
          keyword: kw,
          inTitle: title.toLowerCase().includes(kwLower),
          inH1: h1Preview.toLowerCase().includes(kwLower),
          inMetaDescription: metaDescription.toLowerCase().includes(kwLower),
          inUrlSlug: finalUrl.toLowerCase().includes(kwLower.replace(/\s+/g, '-')),
          occurrencesInBody,
          densityPercent,
          serpPosition,
          serpMatchedUrl,
        };
      })
    );

  const [, keywordChecks] = await Promise.all([runPageSpeedTask(), runKeywordsTask()]);

  let seoScore = 0;
  if (res.status < 400) seoScore += 15;
  if (parsedFinal.protocol === 'https:') seoScore += 10;
  if (title.length >= 15 && title.length <= 75) seoScore += 15;
  else if (title.length > 0) seoScore += 8;
  if (metaDescription.length >= 50 && metaDescription.length <= 170) seoScore += 12;
  else if (metaDescription.length > 0) seoScore += 6;
  if (h1Count === 1) seoScore += 10;
  else if (h1Count > 1) seoScore += 5;
  if (hasCanonical) seoScore += 7;
  if (hasViewport) seoScore += 7;
  if (hasOpenGraph) seoScore += 6;
  if (hasSchemaJsonLd) seoScore += 6;
  if (robotsOk) seoScore += 6;
  if (sitemapOk) seoScore += 6;
  if (!isIndexable) seoScore = Math.max(10, seoScore - 20);

  if (pagespeedScores.seo !== null) {
    seoScore = Math.round(seoScore * 0.65 + pagespeedScores.seo * 0.35);
  }
  seoScore = Math.min(100, seoScore);

  const highlights: string[] = [];
  if (ownershipMethod === 'GOOGLE_SEARCH_CONSOLE') highlights.push('Verified via Search Console OAuth');
  else if (ownershipMethod === 'DNS_TXT_RECORD') highlights.push('Verified via DNS TXT Record');
  else if (ownershipMethod === 'HTML_META_TAG') highlights.push('Verified via Live HTML Meta Tag');
  if (parsedFinal.protocol === 'https:') highlights.push('HTTPS SSL Active');
  if (pagespeedScores.performance !== null) {
    highlights.push(`PageSpeed Perf ${pagespeedScores.performance}/100`);
  }
  if (hasGoogleAnalytics) {
    highlights.push(ga4Ids.length > 0 ? `GA4 Active (${ga4Ids[0]})` : `GTM Active (${gtmIds[0] || 'gtag'})`);
  }
  if (hasMetaPixel) {
    highlights.push(metaPixelIds.length > 0 ? `Meta Pixel Active (${metaPixelIds[0]})` : 'Meta Pixel Detected');
  }
  if (googleAdsIds.length > 0) {
    highlights.push(`Google Ads Tag Active (${googleAdsIds[0]})`);
  }
  if (hasSchemaJsonLd) highlights.push('Schema.org JSON-LD');
  if (sitemapOk) highlights.push('XML Sitemap Live');

  const isGenuineSeoWork = ownershipVerified && res.status < 400 && isIndexable && wordCount >= 50;
  const stamp = buildVerificationStamp(finalUrl, { seoScore, ga4Ids, metaPixelIds, ownershipMethod });

  return {
    verified: res.status < 400,
    ownershipVerified,
    ownershipMethod,
    isGenuineSeoWork,
    provider: 'LIVE_HTTP_SEO_AUDIT',
    url: safeUrl.toString(),
    finalUrl,
    domain: parsedFinal.hostname,
    httpStatus: res.status,
    isHttps: parsedFinal.protocol === 'https:',
    ttfbMs,
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    h1Count,
    h1Preview,
    wordCount,
    isIndexable,
    hasCanonical,
    hasViewport,
    hasOpenGraph,
    hasSchemaJsonLd,
    hasRobotsTxt: robotsOk,
    hasSitemapXml: sitemapOk,
    ga4Ids,
    gtmIds,
    metaPixelIds,
    googleAdsIds,
    hasGoogleAds: googleAdsIds.length > 0,
    hasMetaPixel,
    hasGoogleAnalytics,
    detectedStack: stack,
    pagespeedStatus,
    pagespeedScores,
    keywordChecks,
    serpApiConfigured,
    seoScore,
    highlights,
    warnings,
    ...stamp,
  };
}

/**
 * Validates a public Meta Ad Library URL when a student showcases an ad creative before OAuth spend verification.
 */
export function parseMetaAdLibraryUrl(rawUrl: string) {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`);
  } catch {
    throw new Error('Invalid Meta Ad Library URL.');
  }
  const host = parsed.hostname.toLowerCase();
  if (!host.endsWith('facebook.com') || !parsed.pathname.toLowerCase().includes('/ads/library')) {
    throw new Error('Provide an official facebook.com/ads/library link.');
  }
  const adArchiveId = parsed.searchParams.get('id');
  const pageId = parsed.searchParams.get('view_all_page_id');
  if (!adArchiveId && !pageId) {
    throw new Error('Ad Library link must include an ad "id" or "view_all_page_id" query parameter.');
  }
  const stamp = buildVerificationStamp(rawUrl, { adArchiveId, pageId });
  return {
    verified: true,
    ownershipVerified: false,
    isGenuineCampaign: false,
    provider: 'META_AD_LIBRARY_LINK',
    url: parsed.toString(),
    adArchiveId,
    pageId,
    note: 'Public Ad Library link validated. Connect Meta Ads OAuth to verify real spend, CTR, and ROAS.',
    ...stamp,
  };
}

async function querySerperRank(
  keyword: string,
  targetDomain: string,
  country: string
): Promise<{ position: number; url: string } | null> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return null;
  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: keyword, gl: country || 'in', num: 40 }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const organic: any[] = data.organic || [];
  for (let i = 0; i < organic.length; i++) {
    const link = String(organic[i]?.link || '').toLowerCase();
    if (link.includes(targetDomain)) {
      return { position: organic[i].position || i + 1, url: organic[i].link };
    }
  }
  return null;
}

async function queryGoogleCseRank(
  keyword: string,
  targetDomain: string,
  country: string
): Promise<{ position: number; url: string } | null> {
  const key = process.env.GOOGLE_CSE_API_KEY;
  const cx = process.env.GOOGLE_CSE_CX;
  if (!key || !cx) return null;

  for (const start of [1, 11, 21]) {
    const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(keyword)}&gl=${encodeURIComponent(country || 'in')}&start=${start}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) break;
    const data = await res.json();
    const items: any[] = data.items || [];
    for (let i = 0; i < items.length; i++) {
      const link = String(items[i]?.link || '').toLowerCase();
      if (link.includes(targetDomain)) {
        return { position: start + i, url: items[i].link };
      }
    }
    if (items.length < 10) break;
  }
  return null;
}
