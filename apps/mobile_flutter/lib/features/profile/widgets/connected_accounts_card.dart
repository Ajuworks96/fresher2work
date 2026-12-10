import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/domain_constants.dart';
import '../../../core/services/api_service.dart';
import '../../../core/services/storage_service.dart';

class ConnectedAccountsCard extends StatelessWidget {
  final String domainId;
  final Map<String, dynamic> providerStatus;
  final Map<String, dynamic> connectedAccounts;
  final List<ProofItem> storedProofs;
  final String challengeCode;
  final VoidCallback onRefreshRequested;

  const ConnectedAccountsCard({
    super.key,
    required this.domainId,
    required this.providerStatus,
    required this.connectedAccounts,
    required this.storedProofs,
    required this.challengeCode,
    required this.onRefreshRequested,
  });

  static Future<bool> launchProviderOAuth(
    BuildContext context,
    String provider,
  ) async {
    final token = await StorageService.getToken();
    if (token == null || token.isEmpty) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please sign in again to connect your account.')),
        );
      }
      return false;
    }
    final uri = Uri.parse(
      '${ApiService.baseUrl}/integrations/$provider/start?token=${Uri.encodeComponent(token)}',
    );
    try {
      if (await canLaunchUrl(uri)) {
        await launchUrl(uri, mode: LaunchMode.externalApplication);
        return true;
      }
    } catch (_) {}
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not open browser for authentication.')),
      );
    }
    return false;
  }

  Future<void> _disconnectProvider(BuildContext context, String provider, String label) async {
    try {
      await ApiService.disconnectIntegration(provider);
      onRefreshRequested();
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Disconnected $label account.')),
        );
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not disconnect $label: $e')),
        );
      }
    }
  }

  bool _hasGoogleAdsProof() {
    return storedProofs.any((p) {
      final ads = p.seoAudit?['googleAdsIds'];
      final hasTag = ads is List && ads.isNotEmpty;
      final isLabel = p.categoryBadge.toLowerCase().contains('google ads') ||
          p.title.toLowerCase().contains('google ads');
      return hasTag || isLabel;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDev = DomainConstants.isDeveloperDomain(domainId);
    final isMarketing = DomainConstants.isMarketingDomain(domainId);

    final ghData = connectedAccounts['github'] is Map
        ? Map<String, dynamic>.from(connectedAccounts['github'] as Map)
        : null;
    final ghConnected = ghData != null && ghData['connected'] == true;

    final gaData = connectedAccounts['google'] is Map
        ? Map<String, dynamic>.from(connectedAccounts['google'] as Map)
        : null;
    final gaConnected = gaData != null && gaData['connected'] == true;

    final metaData = connectedAccounts['meta'] is Map
        ? Map<String, dynamic>.from(connectedAccounts['meta'] as Map)
        : null;
    final metaConnected = metaData != null && metaData['connected'] == true;

    final seoProofCount = storedProofs
        .where((p) => p.seoAudit != null && !p.categoryBadge.toLowerCase().contains('meta'))
        .length;
    final metaProofCount = storedProofs
        .where(
          (p) =>
              p.metaAdsVerification != null ||
              (p.categoryBadge.toLowerCase().contains('meta') && p.seoAudit != null),
        )
        .length;
    final hasGoogleAds = _hasGoogleAdsProof();

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.borderSubtle),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: const Color(0xFFEFF6FF),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(
                  Icons.verified_user_rounded,
                  size: 18,
                  color: AppColors.bluePrimary,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isDev
                          ? 'Connect Developer Accounts'
                          : isMarketing
                              ? 'Connect Marketing, SEO & Ads'
                              : 'Connect Portfolio & Analytics',
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 14,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      isDev
                          ? 'Verify GitHub code originality & live project deployments'
                          : isMarketing
                              ? 'Link official Meta Ads, SEO Search Console & Google Ads proofs'
                              : 'Verify live website URLs & Google Analytics portfolio traffic',
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 11.5,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
              IconButton(
                onPressed: onRefreshRequested,
                tooltip: 'Refresh connection status',
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(),
                icon: const Icon(Icons.refresh_rounded, size: 19, color: AppColors.bluePrimary),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // DEVELOPER ONLY: GitHub Account & Repo Proof
          if (isDev) ...[
            _buildAccountActionRow(
              icon: Icons.code_rounded,
              accentColor: const Color(0xFF0F172A),
              title: 'GitHub Developer Account',
              subtitle: ghConnected
                  ? 'Connected as @${ghData['username'] ?? 'developer'} (${ghData['publicRepos'] ?? 0} repos)'
                  : 'Prove original commits, languages & non-forked projects',
              isConnected: ghConnected,
              primaryLabel: ghConnected ? 'Connected' : 'Connect GitHub',
              onPrimaryTap: () async {
                if (ghConnected) {
                  _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.github);
                } else {
                  await launchProviderOAuth(context, 'github');
                }
              },
              secondaryLabel: ghConnected ? 'Disconnect' : 'Audit Repo URL',
              onSecondaryTap: () {
                if (ghConnected) {
                  _disconnectProvider(context, 'github', 'GitHub');
                } else {
                  _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.github);
                }
              },
            ),
            const SizedBox(height: 10),
          ],

          // DIGITAL MARKETING ONLY: Meta Ads
          if (isMarketing) ...[
            _buildAccountActionRow(
              icon: Icons.campaign_rounded,
              accentColor: const Color(0xFF1877F2),
              title: 'Meta Ads (Facebook & Instagram)',
              subtitle: metaConnected
                  ? 'Connected · ${metaData['totalSpend'] ?? 0} spend · ${metaData['genuineCampaignsCount'] ?? 0} campaigns'
                  : metaProofCount > 0
                      ? '$metaProofCount Meta campaign proof(s) audited & saved'
                      : 'Connect Meta Ads Manager or verify active Meta Pixel on site URL',
              isConnected: metaConnected || metaProofCount > 0,
              primaryLabel: metaConnected
                  ? 'Connected'
                  : providerStatus['metaAds'] == true
                      ? 'Connect Meta Ads'
                      : 'Verify Meta Proof',
              onPrimaryTap: () async {
                if (metaConnected) {
                  _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.metaAds);
                } else if (providerStatus['metaAds'] == true) {
                  await launchProviderOAuth(context, 'meta');
                } else {
                  _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.metaAds);
                }
              },
              secondaryLabel: metaConnected ? 'Disconnect' : 'Pixel / Ad Library',
              onSecondaryTap: () {
                if (metaConnected) {
                  _disconnectProvider(context, 'meta', 'Meta Ads');
                } else {
                  _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.metaAds);
                }
              },
            ),
            const SizedBox(height: 10),
          ],

          // SEO & GOOGLE ANALYTICS (Shown cleanly to Marketing, Devs for site telemetry, and Creatives)
          _buildAccountActionRow(
            icon: Icons.query_stats_rounded,
            accentColor: const Color(0xFF0284C7),
            title: isMarketing
                ? 'SEO Details, Search Console & GA4'
                : 'Live Website, SEO & Analytics',
            subtitle: gaConnected
                ? 'Google Connected · ${((gaData['verifiedDomains'] as List?) ?? []).length} domain(s) verified'
                : seoProofCount > 0
                    ? '$seoProofCount website & SEO audit(s) verified on profile'
                    : isMarketing
                        ? 'Connect Google Search Console & GA4 or check live SERP ranking'
                        : 'Check live app speed, HTTPS health & site ownership',
            isConnected: gaConnected || seoProofCount > 0,
            primaryLabel: gaConnected ? 'Connected' : 'Connect Google',
            onPrimaryTap: () async {
              if (gaConnected) {
                _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.seo);
              } else {
                await launchProviderOAuth(context, 'google');
              }
            },
            secondaryLabel: gaConnected ? 'Audit SEO URL' : 'Check SEO & Rank',
            onSecondaryTap: () {
              _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.seo);
            },
          ),

          // DIGITAL MARKETING ONLY: Google Ads & Conversion Tracking
          if (isMarketing) ...[
            const SizedBox(height: 10),
            _buildAccountActionRow(
              icon: Icons.ads_click_rounded,
              accentColor: const Color(0xFF059669),
              title: 'Google Ads & Conversion Tags',
              subtitle: hasGoogleAds
                  ? 'Google Ads conversion tag / campaign proof verified'
                  : 'Verify Google Ads conversion tags (AW-), speed & campaign metrics',
              isConnected: hasGoogleAds,
              primaryLabel: hasGoogleAds ? 'Verified ✓' : 'Verify Google Ads',
              onPrimaryTap: () {
                _showVerifyWebsiteOrRepoSheet(context, mode: _SheetMode.googleAds);
              },
              secondaryLabel: gaConnected ? null : 'Link Google',
              onSecondaryTap: gaConnected
                  ? null
                  : () async {
                      await launchProviderOAuth(context, 'google');
                    },
            ),
          ],

          if (challengeCode.isNotEmpty) ...[
            const SizedBox(height: 12),
            GestureDetector(
              onTap: () {
                Clipboard.setData(ClipboardData(text: challengeCode));
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      'Ownership code $challengeCode copied! Paste into website meta/DNS or GitHub README.',
                    ),
                  ),
                );
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.key_rounded, size: 15, color: AppColors.bluePrimary),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Your Ownership Code: $challengeCode',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: GoogleFonts.jetBrainsMono(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      'Copy',
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: AppColors.bluePrimary,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildAccountActionRow({
    required IconData icon,
    required Color accentColor,
    required String title,
    required String subtitle,
    required bool isConnected,
    required String primaryLabel,
    required VoidCallback onPrimaryTap,
    String? secondaryLabel,
    VoidCallback? onSecondaryTap,
  }) {
    return Container(
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isConnected
              ? const Color(0xFF10B981).withValues(alpha: 0.45)
              : const Color(0xFFE2E8F0),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: accentColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, size: 18, color: accentColor),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            title,
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 13,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textDark,
                            ),
                          ),
                        ),
                        if (isConnected) ...[
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                            decoration: BoxDecoration(
                              color: const Color(0xFFECFDF5),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: const Color(0xFFA7F3D0)),
                            ),
                            child: Text(
                              'ACTIVE',
                              style: GoogleFonts.plusJakartaSans(
                                fontSize: 9.5,
                                fontWeight: FontWeight.w900,
                                color: const Color(0xFF047857),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      subtitle,
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 11.5,
                        color: AppColors.textMuted,
                        height: 1.35,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              ElevatedButton(
                onPressed: onPrimaryTap,
                style: ElevatedButton.styleFrom(
                  backgroundColor: isConnected ? const Color(0xFF059669) : AppColors.bluePrimary,
                  foregroundColor: Colors.white,
                  elevation: 0,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  minimumSize: Size.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                ),
                child: Text(
                  primaryLabel,
                  style: GoogleFonts.plusJakartaSans(fontSize: 11.5, fontWeight: FontWeight.w800),
                ),
              ),
              if (secondaryLabel != null && onSecondaryTap != null)
                OutlinedButton(
                  onPressed: onSecondaryTap,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.textDark,
                    side: const BorderSide(color: Color(0xFFCBD5E1)),
                    backgroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                  child: Text(
                    secondaryLabel,
                    style: GoogleFonts.plusJakartaSans(fontSize: 11.5, fontWeight: FontWeight.w700),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  void _showVerifyWebsiteOrRepoSheet(BuildContext context, {required _SheetMode mode}) {
    final urlCtrl = TextEditingController();
    final extraCtrl = TextEditingController();
    final metricCtrl = TextEditingController();
    bool running = false;
    bool saving = false;
    String? feedback;
    bool isErr = false;
    Map<String, dynamic>? auditPayload;
    String? receiptToken;

    final String sheetTitle = switch (mode) {
      _SheetMode.github => 'Verify GitHub Repository',
      _SheetMode.seo => 'Verify Website & SEO Details',
      _SheetMode.metaAds => 'Verify Meta Ads & Pixel',
      _SheetMode.googleAds => 'Verify Google Ads & Funnel',
    };

    final String sheetDesc = switch (mode) {
      _SheetMode.github =>
        'Paste a GitHub repository URL to verify commit authorship, code ownership, and languages directly.',
      _SheetMode.seo =>
        'Enter your live website URL and target SEO keywords to run a Google PageSpeed + live SERP rank audit.',
      _SheetMode.metaAds =>
        'Enter your campaign landing page URL (to detect Meta Pixel) or Facebook Ad Library link. Full Meta OAuth sync automatically unlocks once Meta App Review finishes.',
      _SheetMode.googleAds =>
        'Enter your Google Ads campaign landing page URL (to verify AW- conversion tags, GA4 & load speed) and optional Ad metrics.',
    };

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) {
          return Padding(
            padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
            child: Container(
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
              ),
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: const Color(0xFFCBD5E1),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      sheetTitle,
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 17,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      sheetDesc,
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 12,
                        color: AppColors.textMuted,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      mode == _SheetMode.github
                          ? 'GitHub Repository URL *'
                          : mode == _SheetMode.metaAds
                              ? 'Landing Page or Meta Ad Library URL *'
                              : 'Website / Campaign Landing Page URL *',
                      style: GoogleFonts.plusJakartaSans(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 6),
                    TextField(
                      controller: urlCtrl,
                      keyboardType: TextInputType.url,
                      style: GoogleFonts.plusJakartaSans(fontSize: 13),
                      decoration: InputDecoration(
                        hintText: mode == _SheetMode.github
                            ? 'https://github.com/username/project'
                            : 'https://yourclientdomain.com',
                        filled: true,
                        fillColor: const Color(0xFFF8FAFC),
                        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: AppColors.borderSubtle),
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: AppColors.borderSubtle),
                        ),
                      ),
                    ),
                    if (mode == _SheetMode.seo) ...[
                      const SizedBox(height: 12),
                      Text(
                        'Target SEO Keywords (comma separated, optional)',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 6),
                      TextField(
                        controller: extraCtrl,
                        style: GoogleFonts.plusJakartaSans(fontSize: 13),
                        decoration: InputDecoration(
                          hintText: 'e.g. digital marketing kochi, best boutique calicut',
                          filled: true,
                          fillColor: const Color(0xFFF8FAFC),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: const BorderSide(color: AppColors.borderSubtle),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: const BorderSide(color: AppColors.borderSubtle),
                          ),
                        ),
                      ),
                    ],
                    if (mode == _SheetMode.googleAds || mode == _SheetMode.metaAds) ...[
                      const SizedBox(height: 12),
                      Text(
                        mode == _SheetMode.googleAds
                            ? 'Google Ads ID or Campaign Result (optional)'
                            : 'Campaign Result Highlight (optional)',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 6),
                      TextField(
                        controller: metricCtrl,
                        style: GoogleFonts.plusJakartaSans(fontSize: 13),
                        decoration: InputDecoration(
                          hintText: mode == _SheetMode.googleAds
                              ? 'e.g. AW-123456789 · ROAS 4.2x / CPC ₹12'
                              : 'e.g. ROAS 4.8x · ₹32 CPL',
                          filled: true,
                          fillColor: const Color(0xFFF8FAFC),
                          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: const BorderSide(color: AppColors.borderSubtle),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12),
                            borderSide: const BorderSide(color: AppColors.borderSubtle),
                          ),
                        ),
                      ),
                    ],
                    if (feedback != null) ...[
                      const SizedBox(height: 12),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(11),
                        decoration: BoxDecoration(
                          color: isErr ? const Color(0xFFFEF2F2) : const Color(0xFFECFDF5),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: isErr ? const Color(0xFFFCA5A5) : const Color(0xFFA7F3D0),
                          ),
                        ),
                        child: Text(
                          feedback!,
                          style: GoogleFonts.plusJakartaSans(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: isErr ? const Color(0xFFB91C1C) : const Color(0xFF047857),
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: running
                            ? null
                            : () async {
                                final rawUrl = urlCtrl.text.trim();
                                if (rawUrl.isEmpty) {
                                  setModalState(() {
                                    feedback = 'Please enter a valid URL above first.';
                                    isErr = true;
                                  });
                                  return;
                                }
                                setModalState(() {
                                  running = true;
                                  feedback = null;
                                });
                                try {
                                  if (mode == _SheetMode.github) {
                                    final res = await ApiService.verifyGithubRepo(rawUrl);
                                    final v = Map<String, dynamic>.from(res['verification'] as Map);
                                    setModalState(() {
                                      auditPayload = v;
                                      receiptToken = res['auditReceipt']?.toString();
                                      isErr = v['ownershipVerified'] != true;
                                      feedback = v['ownershipVerified'] == true
                                          ? 'Verified GitHub Repo (${v['authenticityScore']}/100): ${v['repoFullName']}'
                                          : 'Repo checked (${v['authenticityScore']}/100). Connect GitHub or add $challengeCode in README to prove ownership.';
                                    });
                                  } else if (mode == _SheetMode.metaAds &&
                                      rawUrl.contains('facebook.com/ads/library')) {
                                    final res = await ApiService.verifyMetaAds(adLibraryUrl: rawUrl);
                                    final mv = Map<String, dynamic>.from(res['verification'] as Map);
                                    setModalState(() {
                                      auditPayload = mv;
                                      receiptToken = res['auditReceipt']?.toString();
                                      isErr = false;
                                      feedback = mv['isGenuineCampaign'] == true
                                          ? 'Meta Ads Verified! ${mv['totalSpend']} spend • ${mv['genuineCampaignsCount']} campaigns'
                                          : mv['note']?.toString() ?? 'Meta Ad Library reference verified.';
                                    });
                                  } else {
                                    final kws = extraCtrl.text
                                        .split(',')
                                        .map((e) => e.trim())
                                        .where((e) => e.isNotEmpty)
                                        .toList();
                                    final res = await ApiService.auditWebsiteSeo(rawUrl, keywords: kws);
                                    final a = Map<String, dynamic>.from(res['audit'] as Map);
                                    final px = (a['metaPixelIds'] is List)
                                        ? (a['metaPixelIds'] as List).map((e) => e.toString()).toList()
                                        : <String>[];
                                    final aw = (a['googleAdsIds'] is List)
                                        ? (a['googleAdsIds'] as List).map((e) => e.toString()).toList()
                                        : <String>[];
                                    setModalState(() {
                                      auditPayload = a;
                                      receiptToken = res['auditReceipt']?.toString();
                                      isErr = false;
                                      if (mode == _SheetMode.googleAds) {
                                        final awText = aw.isNotEmpty ? 'Google Ads Tag ${aw.first} ✓' : 'No AW- tag found in HTML';
                                        final gaText = a['hasGoogleAnalytics'] == true ? 'GA4 ✓' : 'No GA4';
                                        feedback = 'Landing Audit (${a['seoScore']}/100): $awText • $gaText • ${a['ttfbMs']}ms';
                                      } else if (mode == _SheetMode.metaAds) {
                                        final pxText = px.isNotEmpty ? 'Meta Pixel ${px.first} ✓' : 'No Meta Pixel detected';
                                        feedback = 'Landing Audit (${a['seoScore']}/100): $pxText • ${a['ttfbMs']}ms';
                                      } else {
                                        final gscText = a['ownershipVerified'] == true ? 'Owner Verified ✓' : 'Public SEO Audit';
                                        feedback = '$gscText (${a['seoScore']}/100) • ${a['ttfbMs']}ms • ${(a['highlights'] as List? ?? []).take(2).join(' · ')}';
                                      }
                                    });
                                  }
                                } catch (e) {
                                  setModalState(() {
                                    feedback = e.toString();
                                    isErr = true;
                                  });
                                } finally {
                                  setModalState(() => running = false);
                                }
                              },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.bluePrimary,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                        child: Text(
                          running ? 'Checking Live...' : 'Run Live Check',
                          style: GoogleFonts.plusJakartaSans(fontSize: 13, fontWeight: FontWeight.w800),
                        ),
                      ),
                    ),
                    if (auditPayload != null) ...[
                      const SizedBox(height: 10),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: saving
                              ? null
                              : () async {
                                  setModalState(() => saving = true);
                                  final messenger = ScaffoldMessenger.of(context);
                                  final nav = Navigator.of(ctx);
                                  try {
                                    final rawUrl = urlCtrl.text.trim();
                                    final domainName = Uri.tryParse(
                                              rawUrl.startsWith('http') ? rawUrl : 'https://$rawUrl',
                                            )?.host ??
                                        rawUrl;
                                    final isMetaProof = mode == _SheetMode.metaAds &&
                                        auditPayload?['provider'] == 'META_ADS_API';
                                    final catBadge = mode == _SheetMode.googleAds
                                        ? 'Google Ads'
                                        : mode == _SheetMode.metaAds
                                            ? 'Meta Ads'
                                            : mode == _SheetMode.github
                                                ? 'Software Dev'
                                                : 'SEO & Search';
                                    final payload = <String, dynamic>{
                                      'title': mode == _SheetMode.github
                                          ? 'Verified GitHub: ${auditPayload?['repoFullName'] ?? domainName}'
                                          : mode == _SheetMode.googleAds
                                              ? 'Google Ads Campaign · $domainName'
                                              : mode == _SheetMode.metaAds
                                                  ? 'Meta Ads Funnel · $domainName'
                                                  : 'SEO & Search Audit · $domainName',
                                      'description': feedback ?? 'Live verified project submission.',
                                      'domainId': domainId,
                                      'categoryBadge': catBadge,
                                      'techStack': [
                                        catBadge,
                                        DomainConstants.getDomainById(domainId).shortTitle,
                                      ],
                                      'projectLink': rawUrl,
                                      'personalPortfolioUrl': rawUrl,
                                      'clientProjectUrl': rawUrl,
                                      'liveDemoUrl': rawUrl,
                                      if (mode == _SheetMode.github)
                                        'githubRepoUrl': auditPayload?['htmlUrl'] ?? rawUrl,
                                      if (mode == _SheetMode.github && receiptToken != null)
                                        'githubReceipt': receiptToken,
                                      if (!isMetaProof && mode != _SheetMode.github && receiptToken != null)
                                        'seoReceipt': receiptToken,
                                      if (isMetaProof && receiptToken != null)
                                        'metaAdsReceipt': receiptToken,
                                      'metrics': [
                                        {
                                          'label': mode == _SheetMode.github ? 'Repo Score' : 'Audit Score',
                                          'value': mode == _SheetMode.github
                                              ? '${auditPayload?['authenticityScore'] ?? 0}/100'
                                              : '${auditPayload?['seoScore'] ?? 0}/100',
                                        },
                                        if (metricCtrl.text.trim().isNotEmpty)
                                          {'label': 'Highlight', 'value': metricCtrl.text.trim()},
                                      ],
                                    };
                                    await ApiService.addProject(payload);
                                    onRefreshRequested();
                                    nav.pop();
                                    messenger.showSnackBar(
                                      const SnackBar(
                                        backgroundColor: Color(0xFF10B981),
                                        content: Text('✓ Verified proof saved to your Profile & Passport!'),
                                      ),
                                    );
                                  } catch (e) {
                                    setModalState(() {
                                      feedback = 'Could not save proof: $e';
                                      isErr = true;
                                      saving = false;
                                    });
                                  }
                                },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF059669),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 13),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          ),
                          child: Text(
                            saving ? 'Saving to Profile...' : 'Save Verified Proof to Profile ✓',
                            style: GoogleFonts.plusJakartaSans(fontSize: 13, fontWeight: FontWeight.w800),
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

enum _SheetMode { github, seo, metaAds, googleAds }
