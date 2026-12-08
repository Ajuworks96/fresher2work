import crypto from 'crypto';
import { createSignedToken, verifySignedToken } from './auth_utils';

const BASE_PUBLIC_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://fresher2work.com';

export function getIntegrationsConfigStatus() {
  return {
    githubPublicForensics: true,
    websiteSeoAndPixelAudit: true,
    ownershipChallengeSystem: true,
    githubOAuth: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    googleAnalyticsAndSearchConsole: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    metaAds: Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
    liveGoogleSerpRank: Boolean(
      process.env.SERPER_API_KEY || (process.env.GOOGLE_CSE_API_KEY && process.env.GOOGLE_CSE_CX)
    ),
  };
}

export function buildOAuthState(studentId: string, email: string, provider: string): string {
  return createSignedToken(
    {
      id: studentId,
      email: `${provider}:${email}`,
      role: 'STUDENT',
    },
    1
  );
}

export function parseOAuthState(
  state: string,
  expectedProvider: string
): { studentId: string; email: string } | null {
  const decoded = verifySignedToken(state);
  if (!decoded) return null;
  const prefix = `${expectedProvider}:`;
  if (!decoded.email.startsWith(prefix)) return null;
  return {
    studentId: decoded.id,
    email: decoded.email.slice(prefix.length),
  };
}

// =============================================================================
// 1. GITHUB OAUTH FLOW
// =============================================================================
export function getGithubOAuthRedirectUrl(state: string): string | null {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return null;
  const redirectUri = `${BASE_PUBLIC_URL}/api/v1/integrations/github/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'read:user user:email public_repo',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export async function exchangeGithubOAuthCode(code: string): Promise<{
  telemetry: Record<string, any>;
  accessToken: string;
}> {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('GitHub OAuth is not configured on the server.');
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
    signal: AbortSignal.timeout(10000),
  });

  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error_description || 'GitHub OAuth exchange failed.');
  }

  const ghHeaders = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Fresher2Work-ProofVerifier/2.0',
  };

  const [userRes, reposRes] = await Promise.all([
    fetch('https://api.github.com/user', { headers: ghHeaders, signal: AbortSignal.timeout(8000) }),
    fetch('https://api.github.com/user/repos?sort=updated&per_page=15&type=owner', {
      headers: ghHeaders,
      signal: AbortSignal.timeout(8000),
    }),
  ]);

  if (!userRes.ok) {
    throw new Error('Failed to fetch authenticated GitHub user profile.');
  }

  const user = await userRes.json();
  const repos: any[] = reposRes.ok ? await reposRes.json().catch(() => []) : [];
  const originalRepos = (Array.isArray(repos) ? repos : []).filter((r) => !r.fork);

  return {
    accessToken,
    telemetry: {
      connected: true,
      provider: 'GITHUB_OAUTH',
      username: user.login,
      profileUrl: user.html_url,
      avatarUrl: user.avatar_url,
      publicRepos: Number(user.public_repos || 0),
      originalReposCount: originalRepos.length,
      topLanguages: Array.from(new Set(originalRepos.map((r) => r.language).filter(Boolean))).slice(0, 6),
      verifiedAt: new Date().toISOString(),
    },
  };
}

// =============================================================================
// 2. GOOGLE ANALYTICS 4 + GOOGLE SEARCH CONSOLE OAUTH FLOW
// =============================================================================
function extractHostnameFromGscSite(siteUrl: string): string {
  const clean = (siteUrl || '').trim().toLowerCase();
  if (clean.startsWith('sc-domain:')) {
    return clean.replace('sc-domain:', '').replace(/^www\./, '').replace(/\/+$/, '');
  }
  try {
    return new URL(clean).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return clean.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
}

export function getGoogleOAuthRedirectUrl(state: string): string | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return null;
  const redirectUri = `${BASE_PUBLIC_URL}/api/v1/integrations/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/webmasters.readonly',
      'https://www.googleapis.com/auth/analytics.readonly',
    ].join(' '),
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function fetchGoogleTelemetryWithToken(accessToken: string) {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const [gscSitesRes, gaSummariesRes] = await Promise.all([
    fetch('https://www.googleapis.com/webmasters/v3/sites', { headers, signal: AbortSignal.timeout(9000) }).catch(() => null),
    fetch('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', {
      headers,
      signal: AbortSignal.timeout(9000),
    }).catch(() => null),
  ]);

  const gscSitesJson = gscSitesRes && gscSitesRes.ok ? await gscSitesRes.json().catch(() => ({})) : {};
  const sites: any[] = gscSitesJson.siteEntry || [];

  const searchConsoleData: any[] = [];
  const verifiedDomainsSet = new Set<string>();
  const endDate = new Date().toISOString().slice(0, 10);
  const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  for (const site of sites.slice(0, 5)) {
    const siteUrl = site.siteUrl;
    if (!siteUrl) continue;
    const perm = String(site.permissionLevel || '').toLowerCase();
    if (perm && !perm.includes('unverified')) {
      verifiedDomainsSet.add(extractHostnameFromGscSite(siteUrl));
    }
    try {
      const qRes = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            startDate,
            endDate,
            dimensions: ['query'],
            rowLimit: 12,
          }),
          signal: AbortSignal.timeout(9000),
        }
      );
      if (qRes.ok) {
        const qData = await qRes.json();
        const rows: any[] = qData.rows || [];
        const totalClicks = rows.reduce((acc, r) => acc + Number(r.clicks || 0), 0);
        const totalImpressions = rows.reduce((acc, r) => acc + Number(r.impressions || 0), 0);
        searchConsoleData.push({
          siteUrl,
          domain: extractHostnameFromGscSite(siteUrl),
          permissionLevel: site.permissionLevel,
          periodDays: 90,
          totalClicks: Math.round(totalClicks),
          totalImpressions: Math.round(totalImpressions),
          topKeywords: rows.slice(0, 10).map((r) => ({
            keyword: r.keys?.[0] || '',
            clicks: Math.round(r.clicks || 0),
            impressions: Math.round(r.impressions || 0),
            ctrPercent: Number(((r.ctr || 0) * 100).toFixed(2)),
            avgPosition: Number((r.position || 0).toFixed(1)),
          })),
        });
      }
    } catch {
      // Ignore single property failure
    }
  }

  const gaJson = gaSummariesRes && gaSummariesRes.ok ? await gaSummariesRes.json().catch(() => ({})) : {};
  const summaries: any[] = gaJson.accountSummaries || [];
  const ga4Properties: any[] = [];

  for (const acc of summaries.slice(0, 3)) {
    for (const prop of (acc.propertySummaries || []).slice(0, 3)) {
      const propertyPath = prop.property;
      if (!propertyPath) continue;
      try {
        const repRes = await fetch(
          `https://analyticsdata.googleapis.com/v1beta/${propertyPath}:runReport`,
          {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
              metrics: [
                { name: 'activeUsers' },
                { name: 'sessions' },
                { name: 'screenPageViews' },
              ],
            }),
            signal: AbortSignal.timeout(8000),
          }
        );
        if (repRes.ok) {
          const rep = await repRes.json();
          const vals = rep.rows?.[0]?.metricValues || [];
          ga4Properties.push({
            property: propertyPath,
            displayName: prop.displayName || propertyPath,
            activeUsers30d: Number(vals[0]?.value || 0),
            sessions30d: Number(vals[1]?.value || 0),
            pageViews30d: Number(vals[2]?.value || 0),
          });
        }
      } catch {
        // Ignore single property failure
      }
    }
  }

  return {
    connected: true,
    provider: 'GOOGLE_OAUTH',
    verifiedDomains: Array.from(verifiedDomainsSet),
    searchConsole: searchConsoleData,
    analytics4: ga4Properties,
    verifiedAt: new Date().toISOString(),
  };
}

export async function exchangeGoogleOAuthAndFetchTelemetry(code: string): Promise<{
  telemetry: Record<string, any>;
  accessToken: string;
}> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth is not configured on the server.');
  }
  const redirectUri = `${BASE_PUBLIC_URL}/api/v1/integrations/google/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
    signal: AbortSignal.timeout(10000),
  });
  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error_description || 'Google OAuth token exchange failed.');
  }

  const telemetry = await fetchGoogleTelemetryWithToken(accessToken);
  return { telemetry, accessToken };
}

// =============================================================================
// 3. META ADS MARKETING API OAUTH FLOW & GENUINE CAMPAIGN AUDIT
// =============================================================================
function buildMetaAppSecretProof(accessToken: string): string | null {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret) return null;
  return crypto.createHmac('sha256', appSecret).update(accessToken).digest('hex');
}

function appendMetaAuth(url: string, accessToken: string): string {
  const proof = buildMetaAppSecretProof(accessToken);
  const sep = url.includes('?') ? '&' : '?';
  return proof
    ? `${url}${sep}access_token=${encodeURIComponent(accessToken)}&appsecret_proof=${proof}`
    : `${url}${sep}access_token=${encodeURIComponent(accessToken)}`;
}

export function getMetaOAuthRedirectUrl(state: string): string | null {
  const appId = process.env.META_APP_ID;
  if (!appId) return null;
  const redirectUri = `${BASE_PUBLIC_URL}/api/v1/integrations/meta/callback`;
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    scope: 'ads_read,read_insights',
    response_type: 'code',
    state,
  });
  return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
}

function sumMetaActionType(actions: any[], types: string[]): number {
  if (!Array.isArray(actions)) return 0;
  let total = 0;
  for (const act of actions) {
    if (types.includes(String(act?.action_type || '').toLowerCase())) {
      total += Number(act?.value || 0);
    }
  }
  return Math.round(total);
}

function sumMetaActionValue(actionValues: any[], types: string[]): number {
  if (!Array.isArray(actionValues)) return 0;
  let total = 0;
  for (const act of actionValues) {
    if (types.includes(String(act?.action_type || '').toLowerCase())) {
      total += Number(act?.value || 0);
    }
  }
  return Number(total.toFixed(2));
}

export async function verifyMetaAdsWithToken(
  accessToken: string,
  options?: { accountIdFilter?: string; expectedPixelIds?: string[] }
) {
  const adAccRes = await fetch(
    appendMetaAuth(
      'https://graph.facebook.com/v21.0/me/adaccounts?fields=id,name,currency,account_status,amount_spent&limit=10',
      accessToken
    ),
    { signal: AbortSignal.timeout(10000) }
  );

  if (!adAccRes.ok) {
    const errJson = await adAccRes.json().catch(() => ({}));
    throw new Error(errJson?.error?.message || 'Meta Graph API rejected token. Please reconnect Meta Ads.');
  }

  const adAccJson = await adAccRes.json();
  let accounts: any[] = adAccJson.data || [];
  if (options?.accountIdFilter) {
    const normFilter = options.accountIdFilter.replace(/^act_/, '').trim();
    const matched = accounts.filter(
      (a) => String(a.id || '').replace(/^act_/, '') === normFilter || a.id === options.accountIdFilter
    );
    if (matched.length > 0) accounts = matched;
  }

  const adInsights: any[] = [];
  const verifiedCampaigns: any[] = [];
  const allPixelIdsSet = new Set<string>();

  for (const acc of accounts.slice(0, 4)) {
    try {
      const [accInsRes, campInsRes, pixelsRes] = await Promise.all([
        fetch(
          appendMetaAuth(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(
              acc.id
            )}/insights?date_preset=last_90d&fields=spend,impressions,reach,clicks,ctr,cpc,actions,action_values`,
            accessToken
          ),
          { signal: AbortSignal.timeout(9000) }
        ).catch(() => null),
        fetch(
          appendMetaAuth(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(
              acc.id
            )}/insights?level=campaign&date_preset=last_90d&limit=15&fields=campaign_id,campaign_name,objective,spend,impressions,reach,clicks,ctr,cpc,actions,action_values`,
            accessToken
          ),
          { signal: AbortSignal.timeout(9000) }
        ).catch(() => null),
        fetch(
          appendMetaAuth(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(acc.id)}/adspixels?fields=id,name,last_fired_time&limit=10`,
            accessToken
          ),
          { signal: AbortSignal.timeout(8000) }
        ).catch(() => null),
      ]);

      const pixelsJson = pixelsRes && pixelsRes.ok ? await pixelsRes.json().catch(() => ({})) : {};
      const accountPixels: { id: string; name: string }[] = (pixelsJson.data || []).map((px: any) => {
        if (px?.id) allPixelIdsSet.add(String(px.id));
        return { id: String(px.id || ''), name: String(px.name || 'Meta Pixel') };
      });

      const insJson = accInsRes && accInsRes.ok ? await accInsRes.json().catch(() => ({})) : {};
      const row = insJson.data?.[0];
      if (row) {
        const spend = Number(row.spend || 0);
        const purchaseValue = sumMetaActionValue(row.action_values, [
          'purchase',
          'offsite_conversion.fb_pixel_purchase',
          'omni_purchase',
        ]);
        const roas = spend > 0 && purchaseValue > 0 ? Number((purchaseValue / spend).toFixed(2)) : null;

        adInsights.push({
          accountId: acc.id,
          accountName: acc.name,
          currency: acc.currency || 'INR',
          accountStatus: acc.account_status,
          spend,
          impressions: Number(row.impressions || 0),
          reach: Number(row.reach || 0),
          clicks: Number(row.clicks || 0),
          ctr: Number(Number(row.ctr || 0).toFixed(2)),
          cpc: Number(Number(row.cpc || 0).toFixed(2)),
          leads: sumMetaActionType(row.actions, ['lead', 'onsite_conversion.lead_grouped', 'offsite_conversion.fb_pixel_lead']),
          purchases: sumMetaActionType(row.actions, ['purchase', 'offsite_conversion.fb_pixel_purchase', 'omni_purchase']),
          roas,
          pixels: accountPixels,
        });
      }

      const campJson = campInsRes && campInsRes.ok ? await campInsRes.json().catch(() => ({})) : {};
      for (const c of campJson.data || []) {
        const cSpend = Number(c.spend || 0);
        const cImpr = Number(c.impressions || 0);
        const cClicks = Number(c.clicks || 0);
        const cPurchVal = sumMetaActionValue(c.action_values, [
          'purchase',
          'offsite_conversion.fb_pixel_purchase',
          'omni_purchase',
        ]);
        verifiedCampaigns.push({
          accountId: acc.id,
          currency: acc.currency || 'INR',
          campaignId: c.campaign_id,
          campaignName: c.campaign_name,
          objective: c.objective,
          spend: cSpend,
          impressions: cImpr,
          reach: Number(c.reach || 0),
          clicks: cClicks,
          ctr: Number(Number(c.ctr || 0).toFixed(2)),
          cpc: Number(Number(c.cpc || 0).toFixed(2)),
          leads: sumMetaActionType(c.actions, ['lead', 'onsite_conversion.lead_grouped', 'offsite_conversion.fb_pixel_lead']),
          purchases: sumMetaActionType(c.actions, ['purchase', 'offsite_conversion.fb_pixel_purchase', 'omni_purchase']),
          roas: cSpend > 0 && cPurchVal > 0 ? Number((cPurchVal / cSpend).toFixed(2)) : null,
          isGenuineDelivery: cSpend > 0 && cImpr >= 100 && cClicks > 0,
        });
      }
    } catch {
      // Skip failing ad account
    }
  }

  const totalSpend = adInsights.reduce((sum, a) => sum + Number(a.spend || 0), 0);
  const totalImpressions = adInsights.reduce((sum, a) => sum + Number(a.impressions || 0), 0);
  const totalClicks = adInsights.reduce((sum, a) => sum + Number(a.clicks || 0), 0);
  const genuineCampaignsCount = verifiedCampaigns.filter((c) => c.isGenuineDelivery).length;

  const expectedPixels = (options?.expectedPixelIds || []).map((id) => String(id).trim()).filter(Boolean);
  const pixelWebsiteMatch = expectedPixels.some((pid) => allPixelIdsSet.has(pid));

  const flags: string[] = [];
  if (accounts.length === 0) flags.push('No Active Ad Accounts Found on Connected Meta User');
  if (totalSpend > 0) flags.push(`Live Verified Spend > 0 (${totalSpend.toFixed(0)})`);
  else flags.push('Zero Campaign Spend Detected (No Live Delivery Proof)');
  if (genuineCampaignsCount > 0) flags.push(`${genuineCampaignsCount} Delivered Campaign(s) Verified via Graph API`);
  if (pixelWebsiteMatch) flags.push('Website Meta Pixel Matches Ad Account Pixel');

  const isGenuineCampaign = totalSpend > 0 && totalImpressions >= 100 && totalClicks > 0 && genuineCampaignsCount > 0;
  const verifiedAt = new Date().toISOString();
  const digest = crypto
    .createHash('sha256')
    .update(JSON.stringify({ totalSpend, totalImpressions, genuineCampaignsCount, verifiedAt }))
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

  return {
    connected: true,
    verified: isGenuineCampaign,
    ownershipVerified: accounts.length > 0,
    isGenuineCampaign,
    provider: 'META_ADS_API',
    adAccountsCount: accounts.length,
    pixelIds: Array.from(allPixelIdsSet),
    pixelWebsiteMatch,
    totalSpend: Number(totalSpend.toFixed(2)),
    totalImpressions,
    totalClicks,
    genuineCampaignsCount,
    adInsights,
    campaigns: verifiedCampaigns.slice(0, 12),
    flags,
    verifiedAt,
    verificationHash: `FTW-${digest}`,
  };
}

export async function exchangeMetaOAuthAndFetchTelemetry(code: string): Promise<{
  telemetry: Record<string, any>;
  accessToken: string;
}> {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  if (!appId || !appSecret) {
    throw new Error('Meta Marketing API OAuth is not configured on the server.');
  }
  const redirectUri = `${BASE_PUBLIC_URL}/api/v1/integrations/meta/callback`;

  const tokenParams = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });

  const tokenRes = await fetch(`https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`, {
    signal: AbortSignal.timeout(10000),
  });
  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error?.message || 'Meta OAuth exchange failed.');
  }

  const telemetry = await verifyMetaAdsWithToken(accessToken);
  return { telemetry, accessToken };
}
