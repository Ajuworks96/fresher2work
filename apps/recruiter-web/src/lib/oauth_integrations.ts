import { createSignedToken, verifySignedToken } from './auth_utils';

const BASE_PUBLIC_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://fresher2work.com';

export function getIntegrationsConfigStatus() {
  return {
    githubPublicForensics: true, // Always live via GitHub REST API
    websiteSeoAndPixelAudit: true, // Always live via HTML/HTTP + PageSpeed API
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
    scope: 'read:user public_repo',
    state,
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

export async function exchangeGithubOAuthCode(code: string) {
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
  });

  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error_description || 'GitHub OAuth exchange failed.');
  }

  const [userRes, reposRes] = await Promise.all([
    fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Fresher2Work-ProofVerifier/1.0',
      },
    }),
    fetch('https://api.github.com/user/repos?sort=updated&per_page=10&type=owner', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Fresher2Work-ProofVerifier/1.0',
      },
    }),
  ]);

  const user = await userRes.json();
  const repos: any[] = reposRes.ok ? await reposRes.json().catch(() => []) : [];
  const originalRepos = (Array.isArray(repos) ? repos : []).filter((r) => !r.fork);

  return {
    provider: 'GITHUB_OAUTH',
    username: user.login,
    profileUrl: user.html_url,
    avatarUrl: user.avatar_url,
    publicRepos: Number(user.public_repos || 0),
    originalReposCount: originalRepos.length,
    topLanguages: Array.from(new Set(originalRepos.map((r) => r.language).filter(Boolean))).slice(0, 6),
    verifiedAt: new Date().toISOString(),
  };
}

// =============================================================================
// 2. GOOGLE ANALYTICS 4 + GOOGLE SEARCH CONSOLE OAUTH FLOW
// =============================================================================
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

export async function exchangeGoogleOAuthAndFetchTelemetry(code: string) {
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
  });
  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error_description || 'Google OAuth token exchange failed.');
  }

  const headers = { Authorization: `Bearer ${accessToken}` };

  // Fetch Search Console Sites + GA4 Account Summaries concurrently
  const [gscSitesRes, gaSummariesRes] = await Promise.all([
    fetch('https://www.googleapis.com/webmasters/v3/sites', { headers }).catch(() => null),
    fetch('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', { headers }).catch(() => null),
  ]);

  const gscSitesJson = gscSitesRes && gscSitesRes.ok ? await gscSitesRes.json().catch(() => ({})) : {};
  const sites: any[] = gscSitesJson.siteEntry || [];

  const searchConsoleData: any[] = [];
  const endDate = new Date().toISOString().slice(0, 10);
  const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  for (const site of sites.slice(0, 3)) {
    const siteUrl = site.siteUrl;
    if (!siteUrl) continue;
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
            rowLimit: 10,
          }),
        }
      );
      if (qRes.ok) {
        const qData = await qRes.json();
        const rows: any[] = qData.rows || [];
        const totalClicks = rows.reduce((acc, r) => acc + Number(r.clicks || 0), 0);
        const totalImpressions = rows.reduce((acc, r) => acc + Number(r.impressions || 0), 0);
        searchConsoleData.push({
          siteUrl,
          permissionLevel: site.permissionLevel,
          periodDays: 90,
          totalClicks,
          totalImpressions,
          topKeywords: rows.slice(0, 8).map((r) => ({
            keyword: r.keys?.[0] || '',
            clicks: Math.round(r.clicks || 0),
            impressions: Math.round(r.impressions || 0),
            ctrPercent: Number(((r.ctr || 0) * 100).toFixed(2)),
            avgPosition: Number((r.position || 0).toFixed(1)),
          })),
        });
      }
    } catch {
      // Skip failing property
    }
  }

  // Fetch GA4 30-day metrics for first property if present
  const gaJson = gaSummariesRes && gaSummariesRes.ok ? await gaSummariesRes.json().catch(() => ({})) : {};
  const summaries: any[] = gaJson.accountSummaries || [];
  const ga4Properties: any[] = [];

  for (const acc of summaries.slice(0, 2)) {
    for (const prop of (acc.propertySummaries || []).slice(0, 2)) {
      const propertyPath = prop.property; // e.g., "properties/123456"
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
    provider: 'GOOGLE_OAUTH',
    searchConsole: searchConsoleData,
    analytics4: ga4Properties,
    verifiedAt: new Date().toISOString(),
  };
}

// =============================================================================
// 3. META ADS MARKETING API OAUTH FLOW
// =============================================================================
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

export async function exchangeMetaOAuthAndFetchTelemetry(code: string) {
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

  const tokenRes = await fetch(`https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`);
  const tokenJson = await tokenRes.json();
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error(tokenJson.error?.message || 'Meta OAuth exchange failed.');
  }

  const adAccRes = await fetch(
    `https://graph.facebook.com/v21.0/me/adaccounts?fields=id,name,currency,account_status,amount_spent&limit=5&access_token=${encodeURIComponent(accessToken)}`
  );
  const adAccJson = adAccRes.ok ? await adAccRes.json().catch(() => ({})) : {};
  const accounts: any[] = adAccJson.data || [];

  const adInsights: any[] = [];
  for (const acc of accounts.slice(0, 3)) {
    try {
      const insRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(acc.id)}/insights?date_preset=last_90d&fields=spend,impressions,reach,clicks,ctr,cpc,actions,action_values&access_token=${encodeURIComponent(accessToken)}`
      );
      if (insRes.ok) {
        const insJson = await insRes.json();
        const row = insJson.data?.[0];
        if (row) {
          adInsights.push({
            accountId: acc.id,
            accountName: acc.name,
            currency: acc.currency || 'INR',
            spend: Number(row.spend || 0),
            impressions: Number(row.impressions || 0),
            reach: Number(row.reach || 0),
            clicks: Number(row.clicks || 0),
            ctr: Number(row.ctr || 0),
            cpc: Number(row.cpc || 0),
            actions: row.actions || [],
          });
        }
      }
    } catch {
      // Skip account error
    }
  }

  return {
    provider: 'META_ADS_API',
    adAccountsCount: accounts.length,
    adInsights,
    verifiedAt: new Date().toISOString(),
  };
}
