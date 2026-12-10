import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/domain_constants.dart';
import '../../core/services/api_service.dart';
import '../../core/services/storage_service.dart';
import '../profile/widgets/connected_accounts_card.dart';
import 'widgets/file_upload_zone.dart';

class ProofOfWorkScreen extends StatefulWidget {
  const ProofOfWorkScreen({super.key});

  @override
  State<ProofOfWorkScreen> createState() => _ProofOfWorkScreenState();
}

class _ProofOfWorkScreenState extends State<ProofOfWorkScreen> {
  String _selectedCategory = 'digital_marketing';
  String _selectedSubFilter = 'All';
  String _candidateName = 'Candidate';
  List<ProofItem> _activeProofs = [];
  Map<String, dynamic> _providerStatus = {};
  Map<String, dynamic> _connectedAccounts = {};
  String _challengeCode = '';
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProofs();
  }

  Future<void> _loadProofs() async {
    String domain = await StorageService.getSelectedDomain();
    final user = await StorageService.getUser() ?? {};
    final localName = (user['fullName'] ?? user['name'] ?? 'Candidate').toString();

    List<ProofItem> resolvedProofs = await StorageService.getStoredProofs(domain);
    Map<String, dynamic> providers = {};
    Map<String, dynamic> connected = {};
    String challenge = _challengeCode;

    try {
      final profile = await ApiService.getStudentProfile();
      final st = profile['student'] ?? profile['profile'] ?? profile;
      final serverDomain = (st['domainId'] ?? '').toString().trim();
      if (serverDomain.isNotEmpty && serverDomain != domain) {
        domain = serverDomain;
        await StorageService.setSelectedDomain(domain);
        resolvedProofs = await StorageService.getStoredProofs(domain);
      }
      final projectsList = (st['projects'] as List?) ?? [];

      if (projectsList.isNotEmpty) {
        resolvedProofs = projectsList
            .whereType<Map>()
            .map((proj) => ProofItem.fromJson(Map<String, dynamic>.from(proj)))
            .toList();
        await StorageService.saveStoredProofs(
          domain,
          resolvedProofs.map((p) => p.toJson()).toList(),
        );
      }

      if (st['apiIntegrations'] is Map) {
        connected = Map<String, dynamic>.from(st['apiIntegrations'] as Map);
      }
    } catch (_) {}

    try {
      final intRes = await ApiService.getIntegrationsStatus();
      if (intRes['providers'] is Map) {
        providers = Map<String, dynamic>.from(intRes['providers'] as Map);
      }
      if (intRes['connected'] is Map) {
        connected = Map<String, dynamic>.from(intRes['connected'] as Map);
      }
    } catch (_) {}

    try {
      final chRes = await ApiService.getVerificationChallenge();
      if (chRes['challengeCode'] != null) {
        challenge = chRes['challengeCode'].toString();
      }
    } catch (_) {}

    if (mounted) {
      setState(() {
        _selectedCategory = domain;
        _candidateName = localName;
        _activeProofs = resolvedProofs;
        _providerStatus = providers;
        _connectedAccounts = connected;
        _challengeCode = challenge;
        _isLoading = false;
      });
    }
  }

  Future<void> _saveProofs() async {
    final jsonList = _activeProofs.map((p) => p.toJson()).toList();
    await StorageService.saveStoredProofs(_selectedCategory, jsonList);
  }

  Future<void> _launchOAuthConnector(String provider) async {
    await ConnectedAccountsCard.launchProviderOAuth(context, provider);
  }

  Future<void> _deleteProof(int index) async {
    final removed = _activeProofs[index];
    setState(() {
      _activeProofs.removeAt(index);
    });
    _saveProofs();

    if (removed.id.isNotEmpty) {
      ApiService.deleteProject(removed.id).catchError((_) => <String, dynamic>{});
    }

    ScaffoldMessenger.of(context).hideCurrentSnackBar();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: AppColors.textDark,
        duration: const Duration(seconds: 4),
        content: Text(
          'Removed "${removed.title}".',
          style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700),
        ),
        action: SnackBarAction(
          label: 'UNDO',
          textColor: AppColors.bluePrimary,
          onPressed: () {
            setState(() {
              _activeProofs.insert(index, removed);
            });
            _saveProofs();
          },
        ),
      ),
    );
  }

  void _showAddProofModal(FresherDomain currentDomain, {ProofItem? existingProof, int? editIndex}) {
    final validPills = currentDomain.subjectPills.where((p) => p != 'All').toList();
    String selectedSubcategory = existingProof?.categoryBadge ?? '';
    if (!validPills.contains(selectedSubcategory)) {
      selectedSubcategory = validPills.isNotEmpty ? validPills.first : 'Proof';
    }

    final titleCtrl = TextEditingController(text: existingProof?.title ?? '');
    final subtitleCtrl = TextEditingController(text: existingProof?.subtitle ?? '');
    final personalPortfolioCtrl = TextEditingController(text: existingProof?.personalPortfolioUrl ?? '');
    final clientProjectCtrl = TextEditingController(text: existingProof?.clientProjectUrl ?? '');
    final seoKeywordsCtrl = TextEditingController();
    final metric1LabelCtrl = TextEditingController(
        text: existingProof != null && existingProof.metrics.isNotEmpty ? existingProof.metrics[0]['label'] ?? '' : '');
    final metric1ValCtrl = TextEditingController(
        text: existingProof != null && existingProof.metrics.isNotEmpty ? existingProof.metrics[0]['val'] ?? '' : '');
    final metric2LabelCtrl = TextEditingController(
        text: existingProof != null && existingProof.metrics.length > 1 ? existingProof.metrics[1]['label'] ?? '' : '');
    final metric2ValCtrl = TextEditingController(
        text: existingProof != null && existingProof.metrics.length > 1 ? existingProof.metrics[1]['val'] ?? '' : '');

    List<UploadedFileModel> attachedFiles = existingProof != null
        ? existingProof.attachedFileDetails.isNotEmpty
            ? existingProof.attachedFileDetails
                .map((m) => UploadedFileModel(
                      name: (m['name'] ?? 'File').toString(),
                      size: (m['size'] ?? '').toString(),
                      extension: (m['extension'] ?? 'FILE').toString(),
                      url: m['url']?.toString(),
                      isUploaded: true,
                    ))
                .toList()
            : existingProof.attachedFiles
                .map((name) => UploadedFileModel(
                      name: name,
                      size: 'Uploaded',
                      extension: name.split('.').last.toUpperCase(),
                      isUploaded: true,
                    ))
                .toList()
        : [];

    Map<String, dynamic>? githubVerification = existingProof?.githubVerification;
    Map<String, dynamic>? seoAudit = existingProof?.seoAudit;
    Map<String, dynamic>? metaAdsVerification = existingProof?.metaAdsVerification;
    String? githubReceipt;
    String? seoReceipt;
    String? metaAdsReceipt;
    bool verifyingGithub = false;
    bool verifyingWebsite = false;
    bool verifyingMeta = false;
    String? verifyFeedback;
    bool verifyIsError = false;
    bool saving = false;

    final isEditing = editIndex != null;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => Container(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(context).size.height * 0.92,
          ),
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const SizedBox(height: 12),
              Container(
                width: 36,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              Flexible(
                child: SingleChildScrollView(
                  padding: EdgeInsets.only(
                    left: 20,
                    right: 20,
                    top: 12,
                    bottom: MediaQuery.of(context).viewInsets.bottom + 24,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              isEditing ? 'Edit & Verify Proof' : 'Add ${currentDomain.shortTitle} Proof',
                              style: GoogleFonts.plusJakartaSans(
                                fontSize: 19,
                                fontWeight: FontWeight.w900,
                                color: AppColors.textDark,
                              ),
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close_rounded),
                            onPressed: () => Navigator.of(ctx).pop(),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),

                      () {
                        final config = NicheProofHelper.getConfig(currentDomain.id, selectedSubcategory);
                        return Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // Niche Guidance Card
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: const Color(0xFFEFF6FF),
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(color: const Color(0xFFBFDBFE)),
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.verified_user_rounded, color: Color(0xFF2563EB), size: 18),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          config.nicheBadge,
                                          style: GoogleFonts.plusJakartaSans(
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w800,
                                            color: const Color(0xFF1E3A8A),
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          config.guideText,
                                          style: GoogleFonts.plusJakartaSans(
                                            fontSize: 11.5,
                                            color: const Color(0xFF1E40AF),
                                            height: 1.35,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 14),

                            // Category dropdown
                            Text('Proof Category *', style: _labelStyle),
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
                              decoration: BoxDecoration(
                                color: AppColors.scaffoldBg,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(color: AppColors.borderSubtle),
                              ),
                              child: DropdownButtonHideUnderline(
                                child: DropdownButton<String>(
                                  value: selectedSubcategory,
                                  isExpanded: true,
                                  items: validPills.map((p) {
                                    return DropdownMenuItem(value: p, child: Text(p));
                                  }).toList(),
                                  onChanged: (val) {
                                    if (val != null) {
                                      setModalState(() => selectedSubcategory = val);
                                    }
                                  },
                                ),
                              ),
                            ),
                            const SizedBox(height: 14),

                            Text('Project / Campaign Title *', style: _labelStyle),
                            const SizedBox(height: 6),
                            TextField(
                              controller: titleCtrl,
                              style: GoogleFonts.plusJakartaSans(fontSize: 14),
                              decoration: _inputDeco(config.titleHint),
                            ),
                            const SizedBox(height: 14),

                            Text('Work Summary & Objective *', style: _labelStyle),
                            const SizedBox(height: 6),
                            TextField(
                              controller: subtitleCtrl,
                              maxLines: 2,
                              style: GoogleFonts.plusJakartaSans(fontSize: 13.5),
                              decoration: _inputDeco(config.summaryHint),
                            ),
                            const SizedBox(height: 14),

                            Text(
                              DomainConstants.isDeveloperDomain(_selectedCategory)
                                  ? 'GitHub Repo / Developer Portfolio URL'
                                  : 'Portfolio / Case Study / Ad Manager Link',
                              style: _labelStyle,
                            ),
                            const SizedBox(height: 6),
                            TextField(
                              controller: personalPortfolioCtrl,
                              style: GoogleFonts.plusJakartaSans(fontSize: 13.5),
                              decoration: _inputDeco(config.portfolioHint, icon: Icons.code_rounded),
                            ),
                            const SizedBox(height: 14),

                            Text('Live Website / Client Project URL', style: _labelStyle),
                            const SizedBox(height: 6),
                            TextField(
                              controller: clientProjectCtrl,
                              style: GoogleFonts.plusJakartaSans(fontSize: 13.5),
                              decoration: _inputDeco(config.clientLinkHint, icon: Icons.language_rounded),
                            ),
                            const SizedBox(height: 14),

                            // Optional SEO Target Keywords for Live Website Verification
                            Text('Target SEO Keywords (comma separated, optional)', style: _labelStyle),
                            const SizedBox(height: 6),
                            TextField(
                              controller: seoKeywordsCtrl,
                              style: GoogleFonts.plusJakartaSans(fontSize: 13),
                              decoration: _inputDeco(
                                'e.g. digital marketing calicut, boutique kochi',
                                icon: Icons.search_rounded,
                              ),
                            ),
                            const SizedBox(height: 16),

                            // LIVE API PROOF VERIFIER PANEL
                            Container(
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: const Color(0xFF0F172A),
                                borderRadius: BorderRadius.circular(18),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      const Icon(Icons.verified_rounded, color: Color(0xFF4AD1C7), size: 18),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: Text(
                                          'Live API Proof Verification',
                                          style: GoogleFonts.plusJakartaSans(
                                            color: Colors.white,
                                            fontSize: 13,
                                            fontWeight: FontWeight.w800,
                                          ),
                                        ),
                                      ),
                                      if (githubVerification != null || seoAudit != null || metaAdsVerification != null)
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                          decoration: BoxDecoration(
                                            color: const Color(0xFF10B981).withValues(alpha: 0.2),
                                            borderRadius: BorderRadius.circular(10),
                                          ),
                                          child: Text(
                                            'AUDITED ✓',
                                            style: GoogleFonts.plusJakartaSans(
                                              color: const Color(0xFF34D399),
                                              fontSize: 10,
                                              fontWeight: FontWeight.w900,
                                            ),
                                          ),
                                        ),
                                    ],
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    DomainConstants.isDeveloperDomain(_selectedCategory)
                                        ? 'Verify GitHub commits + ownership, or audit live deployed website speed & SEO.'
                                        : 'Audit live Website SEO, GA4/Google Ads tags & SERP rank, or verify Meta Ads campaigns.',
                                    style: GoogleFonts.plusJakartaSans(
                                      color: const Color(0xFF94A3B8),
                                      fontSize: 11,
                                      height: 1.35,
                                    ),
                                  ),
                                  if (_challengeCode.isNotEmpty) ...[
                                    const SizedBox(height: 8),
                                    GestureDetector(
                                      onTap: () {
                                        Clipboard.setData(ClipboardData(text: _challengeCode));
                                        setModalState(() {
                                          verifyFeedback =
                                              'Copied ownership code $_challengeCode! Add it to your GitHub README/description or site meta/DNS TXT.';
                                          verifyIsError = false;
                                        });
                                      },
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                                        decoration: BoxDecoration(
                                          color: Colors.white.withValues(alpha: 0.06),
                                          borderRadius: BorderRadius.circular(10),
                                          border: Border.all(color: Colors.white.withValues(alpha: 0.14)),
                                        ),
                                        child: Row(
                                          children: [
                                            const Icon(Icons.key_rounded, size: 14, color: Color(0xFF4AD1C7)),
                                            const SizedBox(width: 6),
                                            Expanded(
                                              child: Text(
                                                'Ownership Code: $_challengeCode',
                                                style: GoogleFonts.jetBrainsMono(
                                                  color: Colors.white,
                                                  fontSize: 10.5,
                                                  fontWeight: FontWeight.w700,
                                                ),
                                              ),
                                            ),
                                            const Icon(Icons.copy_rounded, size: 13, color: Color(0xFF94A3B8)),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                  const SizedBox(height: 12),

                                  Row(
                                    children: [
                                      if (DomainConstants.isDeveloperDomain(_selectedCategory)) ...[
                                        Expanded(
                                          child: ElevatedButton.icon(
                                            onPressed: verifyingGithub
                                                ? null
                                                : () async {
                                                    final candidateUrl = personalPortfolioCtrl.text.trim().contains('github.com')
                                                        ? personalPortfolioCtrl.text.trim()
                                                        : clientProjectCtrl.text.trim().contains('github.com')
                                                            ? clientProjectCtrl.text.trim()
                                                            : personalPortfolioCtrl.text.trim();
                                                    if (candidateUrl.isEmpty) {
                                                      setModalState(() {
                                                        verifyFeedback = 'Enter a GitHub repository URL above first.';
                                                        verifyIsError = true;
                                                      });
                                                      return;
                                                    }
                                                    setModalState(() {
                                                      verifyingGithub = true;
                                                      verifyFeedback = null;
                                                    });
                                                    try {
                                                      final res = await ApiService.verifyGithubRepo(candidateUrl);
                                                      final v = Map<String, dynamic>.from(res['verification'] as Map);
                                                      setModalState(() {
                                                        githubVerification = v;
                                                        githubReceipt = res['auditReceipt']?.toString();
                                                        final isOwner = v['ownershipVerified'] == true;
                                                        verifyIsError = !isOwner;
                                                        verifyFeedback = isOwner
                                                            ? 'GitHub Owner Verified (${v['authenticityScore']}/100 • ${v['ownershipMethod']}): ${v['repoFullName']}'
                                                            : 'Public Audit (${v['authenticityScore']}/100): Ownership unverified — add $_challengeCode to README or connect GitHub OAuth.';
                                                        if (metric1LabelCtrl.text.isEmpty) {
                                                          metric1LabelCtrl.text = 'GitHub Auth';
                                                          metric1ValCtrl.text = '${v['authenticityScore']}/100';
                                                        }
                                                        if (metric2LabelCtrl.text.isEmpty) {
                                                          metric2LabelCtrl.text = 'Commits';
                                                          metric2ValCtrl.text = '${v['totalCommitsInspected']} (${v['uniqueCommitDays']}d)';
                                                        }
                                                      });
                                                    } catch (e) {
                                                      setModalState(() {
                                                        verifyFeedback = e.toString();
                                                        verifyIsError = true;
                                                      });
                                                    } finally {
                                                      setModalState(() => verifyingGithub = false);
                                                    }
                                                  },
                                            style: ElevatedButton.styleFrom(
                                              backgroundColor: const Color(0xFF1E293B),
                                              foregroundColor: Colors.white,
                                              padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
                                              shape: RoundedRectangleBorder(
                                                borderRadius: BorderRadius.circular(10),
                                                side: const BorderSide(color: Color(0xFF334155)),
                                              ),
                                            ),
                                            icon: verifyingGithub
                                                ? const SizedBox(
                                                    width: 14,
                                                    height: 14,
                                                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                                  )
                                                : const Icon(Icons.code_rounded, size: 15, color: Color(0xFF4AD1C7)),
                                            label: Text(
                                              'Verify GitHub',
                                              style: GoogleFonts.plusJakartaSans(fontSize: 11.5, fontWeight: FontWeight.w700),
                                            ),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                      ],
                                      Expanded(
                                        child: ElevatedButton.icon(
                                          onPressed: verifyingWebsite
                                              ? null
                                              : () async {
                                                  final siteUrl = clientProjectCtrl.text.trim().isNotEmpty
                                                      ? clientProjectCtrl.text.trim()
                                                      : personalPortfolioCtrl.text.trim();
                                                  if (siteUrl.isEmpty) {
                                                    setModalState(() {
                                                      verifyFeedback = 'Enter a live website URL above to audit.';
                                                      verifyIsError = true;
                                                    });
                                                    return;
                                                  }
                                                  setModalState(() {
                                                    verifyingWebsite = true;
                                                    verifyFeedback = null;
                                                  });
                                                  try {
                                                    final kws = seoKeywordsCtrl.text
                                                        .split(',')
                                                        .map((k) => k.trim())
                                                        .where((k) => k.isNotEmpty)
                                                        .toList();
                                                    final res = await ApiService.auditWebsiteSeo(siteUrl, keywords: kws);
                                                    final a = Map<String, dynamic>.from(res['audit'] as Map);
                                                    setModalState(() {
                                                      seoAudit = a;
                                                      seoReceipt = res['auditReceipt']?.toString();
                                                      final isOwner = a['ownershipVerified'] == true;
                                                      verifyIsError = false;
                                                      final gaText = a['hasGoogleAnalytics'] == true ? 'GA4 ✓' : 'No GA4';
                                                      final pxText = a['hasMetaPixel'] == true ? 'Meta Pixel ✓' : 'No Pixel';
                                                      final awList = a['googleAdsIds'] is List ? (a['googleAdsIds'] as List) : const [];
                                                      final awText = awList.isNotEmpty ? ' • Google Ads ✓' : '';
                                                      verifyFeedback = isOwner
                                                          ? 'Site Owner & SEO Verified (${a['seoScore']}/100): $gaText • $pxText$awText • ${a['ttfbMs']}ms'
                                                          : 'SEO Audit (${a['seoScore']}/100): $gaText • $pxText$awText • Connect Search Console or add $_challengeCode.';
                                                      if (metric1LabelCtrl.text.isEmpty) {
                                                        metric1LabelCtrl.text = 'SEO Score';
                                                        metric1ValCtrl.text = '${a['seoScore']}/100';
                                                      }
                                                      if (metric2LabelCtrl.text.isEmpty && (a['highlights'] is List) && (a['highlights'] as List).isNotEmpty) {
                                                        metric2LabelCtrl.text = 'Trackers';
                                                        metric2ValCtrl.text = '$gaText / $pxText';
                                                      }
                                                    });
                                                  } catch (e) {
                                                    setModalState(() {
                                                      verifyFeedback = e.toString();
                                                      verifyIsError = true;
                                                    });
                                                  } finally {
                                                    setModalState(() => verifyingWebsite = false);
                                                  }
                                                },
                                          style: ElevatedButton.styleFrom(
                                            backgroundColor: const Color(0xFF1E3A8A),
                                            foregroundColor: Colors.white,
                                            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
                                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                          ),
                                          icon: verifyingWebsite
                                              ? const SizedBox(
                                                  width: 14,
                                                  height: 14,
                                                  child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                                )
                                              : const Icon(Icons.radar_rounded, size: 15, color: Color(0xFF4AD1C7)),
                                          label: Text(
                                            DomainConstants.isMarketingDomain(_selectedCategory)
                                                ? 'Audit SEO / Google Ads'
                                                : 'Audit Site/SEO',
                                            style: GoogleFonts.plusJakartaSans(fontSize: 11.5, fontWeight: FontWeight.w700),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  if (DomainConstants.isMarketingDomain(_selectedCategory)) ...[
                                    const SizedBox(height: 8),
                                    SizedBox(
                                      width: double.infinity,
                                      child: ElevatedButton.icon(
                                        onPressed: verifyingMeta
                                            ? null
                                            : () async {
                                                final siteUrl = clientProjectCtrl.text.trim().isNotEmpty
                                                    ? clientProjectCtrl.text.trim()
                                                    : personalPortfolioCtrl.text.trim();
                                                final isAdLib = siteUrl.contains('facebook.com/ads/library');
                                                final pixelIds = (seoAudit?['metaPixelIds'] is List)
                                                    ? (seoAudit!['metaPixelIds'] as List).map((e) => e.toString()).toList()
                                                    : const <String>[];
                                                setModalState(() {
                                                  verifyingMeta = true;
                                                  verifyFeedback = null;
                                                });
                                                try {
                                                  final res = await ApiService.verifyMetaAds(
                                                    adLibraryUrl: isAdLib ? siteUrl : null,
                                                    expectedPixelIds: pixelIds,
                                                  );
                                                  final mv = Map<String, dynamic>.from(res['verification'] as Map);
                                                  setModalState(() {
                                                    metaAdsVerification = mv;
                                                    metaAdsReceipt = res['auditReceipt']?.toString();
                                                    final isGenuine = mv['isGenuineCampaign'] == true;
                                                    verifyIsError = false;
                                                    verifyFeedback = isGenuine
                                                        ? 'Meta Ads Verified! ${mv['totalSpend']} spend • ${mv['genuineCampaignsCount']} live campaigns'
                                                        : mv['note']?.toString() ?? 'Meta Ad Library reference attached.';
                                                    if (isGenuine && metric1LabelCtrl.text.isEmpty) {
                                                      metric1LabelCtrl.text = 'Ad Spend';
                                                      metric1ValCtrl.text = '${mv['totalSpend']}';
                                                    }
                                                  });
                                                } catch (e) {
                                                  setModalState(() {
                                                    verifyFeedback = e.toString();
                                                    verifyIsError = true;
                                                  });
                                                } finally {
                                                  setModalState(() => verifyingMeta = false);
                                                }
                                              },
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: const Color(0xFF31103B),
                                          foregroundColor: Colors.white,
                                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 10),
                                          shape: RoundedRectangleBorder(
                                            borderRadius: BorderRadius.circular(10),
                                            side: const BorderSide(color: Color(0xFF701A75)),
                                          ),
                                        ),
                                        icon: verifyingMeta
                                            ? const SizedBox(
                                                width: 14,
                                                height: 14,
                                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                              )
                                            : const Icon(Icons.campaign_rounded, size: 16, color: Color(0xFFF472B6)),
                                        label: Text(
                                          'Verify Meta Ads Campaigns / Ad Library',
                                          style: GoogleFonts.plusJakartaSans(fontSize: 11.5, fontWeight: FontWeight.w700),
                                        ),
                                      ),
                                    ),
                                  ],

                                  if (verifyFeedback != null) ...[
                                    const SizedBox(height: 10),
                                    Container(
                                      width: double.infinity,
                                      padding: const EdgeInsets.all(10),
                                      decoration: BoxDecoration(
                                        color: verifyIsError
                                            ? Colors.redAccent.withValues(alpha: 0.15)
                                            : const Color(0xFF10B981).withValues(alpha: 0.15),
                                        borderRadius: BorderRadius.circular(10),
                                      ),
                                      child: Text(
                                        verifyFeedback!,
                                        style: GoogleFonts.plusJakartaSans(
                                          color: verifyIsError ? const Color(0xFFFCA5A5) : const Color(0xFF6EE7B7),
                                          fontSize: 11,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                            const SizedBox(height: 16),

                            // Metrics Inputs
                            Text('Key Metrics Achieved (Real Results)', style: _labelStyle),
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: metric1ValCtrl,
                                    decoration: _inputDeco('Value (e.g. ${config.defaultMetric1Val})'),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: TextField(
                                    controller: metric1LabelCtrl,
                                    decoration: _inputDeco('Metric (e.g. ${config.defaultMetric1Label})'),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: metric2ValCtrl,
                                    decoration: _inputDeco('Value (e.g. ${config.defaultMetric2Val})'),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: TextField(
                                    controller: metric2LabelCtrl,
                                    decoration: _inputDeco('Metric (e.g. ${config.defaultMetric2Label})'),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),

                            // Real Cloud Upload Zone
                            FileUploadZone(
                              initialFiles: attachedFiles,
                              onFilesChanged: (files) => setModalState(() => attachedFiles = files),
                              title: config.fileUploadTitle,
                              hint: config.fileUploadHint,
                            ),
                            const SizedBox(height: 24),
                          ],
                        );
                      }(),

                      // Save & Publish Button
                      SizedBox(
                        width: double.infinity,
                        height: 50,
                        child: ElevatedButton(
                          onPressed: saving
                              ? null
                              : () async {
                                  final title = titleCtrl.text.trim();
                                  if (title.isEmpty) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('Please enter a project title')),
                                    );
                                    return;
                                  }

                                  setModalState(() => saving = true);

                                  final subtitle = subtitleCtrl.text.trim().isNotEmpty
                                      ? subtitleCtrl.text.trim()
                                      : 'Practical project submission with measurable deliverables.';

                                  final metricsList = <Map<String, String>>[
                                    if (metric1ValCtrl.text.trim().isNotEmpty)
                                      {'label': metric1LabelCtrl.text.trim(), 'val': metric1ValCtrl.text.trim()},
                                    if (metric2ValCtrl.text.trim().isNotEmpty)
                                      {'label': metric2LabelCtrl.text.trim(), 'val': metric2ValCtrl.text.trim()},
                                  ];

                                  final isVerified = (githubVerification?['ownershipVerified'] == true &&
                                          githubVerification?['isGenuineWork'] == true) ||
                                      (seoAudit?['ownershipVerified'] == true &&
                                          seoAudit?['isGenuineSeoWork'] == true) ||
                                      (metaAdsVerification?['ownershipVerified'] == true &&
                                          metaAdsVerification?['isGenuineCampaign'] == true);
                                  final verHash = (githubVerification?['verificationHash'] ??
                                          seoAudit?['verificationHash'] ??
                                          metaAdsVerification?['verificationHash'])
                                      ?.toString();
                                  final fileDetailsJson = attachedFiles.map((f) => f.toJson()).toList();
                                  final mediaUrls = attachedFiles
                                      .where((f) =>
                                          f.url != null &&
                                          ['PNG', 'JPG', 'JPEG', 'WEBP'].contains(f.extension.toUpperCase()))
                                      .map((f) => f.url!)
                                      .toList();

                                  final apiPayload = <String, dynamic>{
                                    'title': title,
                                    'description': subtitle,
                                    'categoryBadge': selectedSubcategory,
                                    'techStack': [selectedSubcategory, currentDomain.shortTitle],
                                    'projectLink': personalPortfolioCtrl.text.trim(),
                                    'personalPortfolioUrl': personalPortfolioCtrl.text.trim(),
                                    'clientProjectUrl': clientProjectCtrl.text.trim(),
                                    'liveDemoUrl': clientProjectCtrl.text.trim().isNotEmpty
                                        ? clientProjectCtrl.text.trim()
                                        : personalPortfolioCtrl.text.trim(),
                                    if (githubVerification != null)
                                      'githubRepoUrl': githubVerification!['htmlUrl'],
                                    'metrics': metricsList,
                                    'attachedFiles': fileDetailsJson,
                                    'mediaUrls': mediaUrls,
                                    'githubReceipt': ?githubReceipt,
                                    'seoReceipt': ?seoReceipt,
                                    'metaAdsReceipt': ?metaAdsReceipt,
                                  };

                                  String savedId = existingProof?.id ?? '';
                                  try {
                                    if (isEditing && savedId.isNotEmpty) {
                                      await ApiService.updateProject(savedId, apiPayload);
                                    } else {
                                      final res = await ApiService.addProject(apiPayload);
                                      savedId = (res['item']?['id'] ?? res['project']?['id'] ?? '').toString();
                                    }
                                  } catch (_) {}

                                  final newProof = ProofItem(
                                    id: savedId,
                                    categoryBadge: selectedSubcategory,
                                    title: title,
                                    subtitle: subtitle,
                                    metrics: metricsList,
                                    personalPortfolioUrl: personalPortfolioCtrl.text.trim(),
                                    clientProjectUrl: clientProjectCtrl.text.trim(),
                                    linkText: isVerified ? 'API Verified Proof' : 'Submitted Proof',
                                    tags: [selectedSubcategory, currentDomain.shortTitle],
                                    attachedFiles: attachedFiles.map((f) => f.name).toList(),
                                    attachedFileDetails: fileDetailsJson,
                                    candidateName: _candidateName,
                                    isApiVerified: isVerified,
                                    githubVerification: githubVerification,
                                    seoAudit: seoAudit,
                                    metaAdsVerification: metaAdsVerification,
                                    verificationHash: verHash,
                                  );

                                  if (mounted) {
                                    final messenger = ScaffoldMessenger.of(this.context);
                                    setState(() {
                                      if (isEditing) {
                                        _activeProofs[editIndex] = newProof;
                                      } else {
                                        _activeProofs.insert(0, newProof);
                                      }
                                    });
                                    await _saveProofs();
                                    if (ctx.mounted) Navigator.of(ctx).pop();

                                    messenger.showSnackBar(
                                      SnackBar(
                                        backgroundColor: AppColors.success,
                                        content: Text(
                                          isEditing
                                              ? '✓ Proof updated & synced!'
                                              : '✓ Published "$title" to HR Portal & Talent Passport!',
                                        ),
                                      ),
                                    );
                                  }
                                },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.bluePrimary,
                            foregroundColor: Colors.white,
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(25)),
                          ),
                          child: Text(
                            saving
                                ? 'Saving to Server...'
                                : isEditing
                                    ? 'Update & Sync Proof →'
                                    : 'Publish Proof to HR & Passport →',
                            style: GoogleFonts.plusJakartaSans(fontSize: 14, fontWeight: FontWeight.w800),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDeco(String hint, {IconData? icon}) {
    return InputDecoration(
      hintText: hint,
      hintStyle: GoogleFonts.plusJakartaSans(fontSize: 12.5, color: AppColors.textLight),
      prefixIcon: icon != null ? Icon(icon, color: AppColors.bluePrimary, size: 18) : null,
      filled: true,
      fillColor: AppColors.scaffoldBg,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.borderSubtle)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.borderSubtle)),
    );
  }

  TextStyle get _labelStyle => GoogleFonts.plusJakartaSans(
        fontSize: 12.5,
        fontWeight: FontWeight.w700,
        color: AppColors.textDark,
      );

  @override
  Widget build(BuildContext context) {
    final currentDomain = DomainConstants.getDomainById(_selectedCategory);
    final filteredList = _selectedSubFilter == 'All'
        ? _activeProofs
        : _activeProofs
            .where((p) => p.categoryBadge.toLowerCase().contains(_selectedSubFilter.toLowerCase()))
            .toList();

    return Scaffold(
      backgroundColor: AppColors.scaffoldBg,
      appBar: AppBar(
        backgroundColor: AppColors.scaffoldBg,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Proof of Work Hub',
              style: GoogleFonts.plusJakartaSans(
                fontSize: 20,
                fontWeight: FontWeight.w900,
                color: AppColors.textDark,
              ),
            ),
            Text(
              '${_activeProofs.length} Projects • ${_activeProofs.where((p) => p.isApiVerified).length} API Audited',
              style: GoogleFonts.plusJakartaSans(
                fontSize: 11.5,
                color: AppColors.textMuted,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_rounded, color: AppColors.bluePrimary, size: 28),
            onPressed: () => _showAddProofModal(currentDomain),
            tooltip: 'Add Proof',
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _loadProofs,
          color: AppColors.bluePrimary,
          child: _isLoading
              ? const Center(child: CircularProgressIndicator(color: AppColors.bluePrimary))
              : ListView(
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                  children: [
                    // API Integrations Strip
                    _buildConnectedPlatformsCard(),
                    const SizedBox(height: 14),

                    // Sub-category filter pills
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: currentDomain.subjectPills.map((pill) {
                          final isSelected = _selectedSubFilter == pill;
                          return Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: GestureDetector(
                              onTap: () => setState(() => _selectedSubFilter = pill),
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
                                decoration: BoxDecoration(
                                  color: isSelected ? AppColors.bluePrimary : Colors.white,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: isSelected ? AppColors.bluePrimary : AppColors.borderSubtle,
                                  ),
                                ),
                                child: Text(
                                  pill,
                                  style: GoogleFonts.plusJakartaSans(
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w800,
                                    color: isSelected ? Colors.white : AppColors.textDark,
                                  ),
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Add Proof Trigger Card
                    GestureDetector(
                      onTap: () => _showAddProofModal(currentDomain),
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.cardBlue.withValues(alpha: 0.5),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.bluePrimary.withValues(alpha: 0.3)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: const BoxDecoration(
                                color: AppColors.bluePrimary,
                                shape: BoxShape.circle,
                              ),
                              child: const Center(
                                child: Icon(Icons.add_rounded, color: Colors.white, size: 24),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Add & API-Verify ${currentDomain.shortTitle} Proof',
                                    style: GoogleFonts.plusJakartaSans(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w800,
                                      color: AppColors.bluePrimary,
                                    ),
                                  ),
                                  Text(
                                    'Verify GitHub commits, live SEO rank, GA4 / Meta Pixel tags & upload reports.',
                                    style: GoogleFonts.plusJakartaSans(
                                      fontSize: 11,
                                      color: AppColors.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),

                    if (filteredList.isEmpty)
                      Container(
                        padding: const EdgeInsets.all(32),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.borderSubtle),
                        ),
                        child: Column(
                          children: [
                            const Icon(Icons.folder_open_rounded, size: 40, color: AppColors.textLight),
                            const SizedBox(height: 8),
                            Text(
                              'No Proofs in "$_selectedSubFilter"',
                              style: GoogleFonts.plusJakartaSans(
                                fontSize: 14,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textDark,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Tap above to submit and verify your GitHub repo or live marketing project.',
                              style: GoogleFonts.plusJakartaSans(fontSize: 12, color: AppColors.textMuted),
                              textAlign: TextAlign.center,
                            ),
                          ],
                        ),
                      )
                    else
                      ...List.generate(filteredList.length, (index) {
                        final proof = filteredList[index];
                        return _buildProofCard(proof, index);
                      }),

                    const SizedBox(height: 90),
                  ],
                ),
        ),
      ),
    );
  }

  Widget _buildConnectedPlatformsCard() {
    final ghConnected = _connectedAccounts['github'] != null;
    final gaConnected = _connectedAccounts['google'] != null;
    final metaConnected = _connectedAccounts['meta'] != null;

    final isDev = DomainConstants.isDeveloperDomain(_selectedCategory);
    final isMarketing = DomainConstants.isMarketingDomain(_selectedCategory);

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.hub_rounded, color: Color(0xFF4AD1C7), size: 17),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  isDev
                      ? 'Connect Developer Accounts'
                      : isMarketing
                          ? 'Connect Marketing, SEO & Ads'
                          : 'Connect Live Verification Accounts',
                  style: GoogleFonts.plusJakartaSans(
                    color: Colors.white,
                    fontSize: 12.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              if (isDev)
                _oauthChip(
                  label: ghConnected ? 'GitHub ✓' : 'Connect GitHub',
                  connected: ghConnected,
                  available: _providerStatus['githubOAuth'] == true,
                  onTap: () => _launchOAuthConnector('github'),
                  onDisconnect: ghConnected
                      ? () async {
                          await ApiService.disconnectIntegration('github').catchError((_) => <String, dynamic>{});
                          _loadProofs();
                        }
                      : null,
                ),
              _oauthChip(
                label: gaConnected
                    ? 'Google SEO & GA4 ✓'
                    : isMarketing
                        ? 'Google SEO & Analytics'
                        : 'Google Analytics',
                connected: gaConnected,
                available: _providerStatus['googleAnalyticsAndSearchConsole'] == true,
                onTap: () => _launchOAuthConnector('google'),
                onDisconnect: gaConnected
                    ? () async {
                        await ApiService.disconnectIntegration('google').catchError((_) => <String, dynamic>{});
                        _loadProofs();
                      }
                    : null,
              ),
              if (isMarketing)
                _oauthChip(
                  label: metaConnected ? 'Meta Ads ✓' : 'Connect Meta Ads',
                  connected: metaConnected,
                  available: _providerStatus['metaAds'] == true,
                  onTap: () {
                    if (_providerStatus['metaAds'] == true || metaConnected) {
                      _launchOAuthConnector('meta');
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text(
                            'Meta App Review pending — tap "+ Upload Proof" or open Profile to verify Meta Pixel & Ad Library now!',
                          ),
                        ),
                      );
                    }
                  },
                  onDisconnect: metaConnected
                      ? () async {
                          await ApiService.disconnectIntegration('meta').catchError((_) => <String, dynamic>{});
                          _loadProofs();
                        }
                      : null,
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _oauthChip({
    required String label,
    required bool connected,
    required bool available,
    required VoidCallback onTap,
    VoidCallback? onDisconnect,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: connected
              ? const Color(0xFF10B981).withValues(alpha: 0.2)
              : Colors.white.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: connected ? const Color(0xFF34D399) : Colors.white.withValues(alpha: 0.16),
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: GoogleFonts.plusJakartaSans(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: connected ? const Color(0xFF6EE7B7) : Colors.white,
              ),
            ),
            if (connected && onDisconnect != null) ...[
              const SizedBox(width: 6),
              GestureDetector(
                onTap: onDisconnect,
                child: const Icon(Icons.close_rounded, size: 13, color: Color(0xFFFCA5A5)),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildProofCard(ProofItem proof, int index) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: proof.isApiVerified ? const Color(0xFF10B981).withValues(alpha: 0.45) : AppColors.borderSubtle,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Wrap(
                  spacing: 6,
                  runSpacing: 4,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.cardBlue,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        proof.categoryBadge,
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: AppColors.bluePrimary,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: proof.isApiVerified ? const Color(0xFFECFDF5) : const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        proof.isApiVerified ? '✓ API Verified' : 'Self-Submitted',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w800,
                          color: proof.isApiVerified ? const Color(0xFF047857) : AppColors.textMuted,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  GestureDetector(
                    onTap: () => _showAddProofModal(
                      DomainConstants.getDomainById(_selectedCategory),
                      existingProof: proof,
                      editIndex: index,
                    ),
                    child: Container(
                      padding: const EdgeInsets.all(6),
                      margin: const EdgeInsets.only(right: 6),
                      decoration: const BoxDecoration(
                        color: AppColors.cardBlue,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.edit_rounded, size: 15, color: AppColors.bluePrimary),
                    ),
                  ),
                  GestureDetector(
                    onTap: () => _deleteProof(index),
                    child: Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(
                        color: Colors.red.shade50,
                        shape: BoxShape.circle,
                      ),
                      child: Icon(Icons.close_rounded, size: 15, color: Colors.red.shade400),
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 10),

          Text(
            proof.title,
            style: GoogleFonts.plusJakartaSans(
              fontSize: 15,
              fontWeight: FontWeight.w900,
              color: AppColors.textDark,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            proof.subtitle,
            style: GoogleFonts.plusJakartaSans(
              fontSize: 12,
              color: AppColors.textMuted,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 12),

          if (proof.githubVerification != null) ...[
            Container(
              width: double.infinity,
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFECFDF5),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFA7F3D0)),
              ),
              child: Text(
                'GitHub Audited (${proof.githubVerification!['authenticityScore']}/100) • ${proof.githubVerification!['totalCommitsInspected']} commits • ${proof.githubVerification!['isFork'] == true ? 'Fork' : 'Original Repo'}',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: const Color(0xFF065F46),
                ),
              ),
            ),
          ],

          if (proof.seoAudit != null) ...[
            Container(
              width: double.infinity,
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFEFF6FF),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFBFDBFE)),
              ),
              child: Text(
                'SEO Audit (${proof.seoAudit!['seoScore']}/100) • ${proof.seoAudit!['hasGoogleAnalytics'] == true ? 'GA4 Active' : 'No GA4'} • ${proof.seoAudit!['hasMetaPixel'] == true ? 'Meta Pixel Active' : 'No Pixel'}',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: const Color(0xFF1E3A8A),
                ),
              ),
            ),
          ],

          if (proof.metrics.isNotEmpty)
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: proof.metrics.map((m) {
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: AppColors.scaffoldBg,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: AppColors.borderSubtle),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        m['val'] ?? '',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w900,
                          color: AppColors.bluePrimary,
                        ),
                      ),
                      Text(
                        m['label'] ?? '',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 9.5,
                          color: AppColors.textMuted,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          const SizedBox(height: 10),

          if (proof.attachedFiles.isNotEmpty)
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: proof.attachedFiles.map((file) {
                final isPdf = file.toLowerCase().endsWith('.pdf');
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: isPdf ? Colors.red.shade50 : Colors.green.shade50,
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(color: isPdf ? Colors.red.shade200 : Colors.green.shade200),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        isPdf ? Icons.picture_as_pdf_rounded : Icons.image_rounded,
                        size: 12,
                        color: isPdf ? Colors.red.shade700 : Colors.green.shade700,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        file,
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: isPdf ? Colors.red.shade800 : Colors.green.shade800,
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
        ],
      ),
    );
  }
}
