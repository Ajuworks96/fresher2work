import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/domain_constants.dart';
import '../../core/services/api_service.dart';
import '../../core/services/storage_service.dart';

class RecruiterMatchesScreen extends StatefulWidget {
  const RecruiterMatchesScreen({super.key});

  @override
  State<RecruiterMatchesScreen> createState() => _RecruiterMatchesScreenState();
}

class _RecruiterMatchesScreenState extends State<RecruiterMatchesScreen> {
  String _currentDomainId = 'digital_marketing';
  List<Map<String, dynamic>> _jobs = [];
  bool _loading = true;
  final Set<String> _appliedIds = {};
  bool _showAllDomains = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    final domain = await StorageService.getSelectedDomain();
    List<Map<String, dynamic>> fetched = [];
    try {
      final res = await ApiService.getJobs(domain: _showAllDomains ? null : domain);
      final raw = res['jobs'];
      if (raw is List) {
        fetched = raw.whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
      }
    } catch (_) {}

    if (mounted) {
      setState(() {
        _currentDomainId = domain;
        _jobs = fetched;
        _loading = false;
      });
    }
  }

  Future<void> _handlePitchToJob(Map<String, dynamic> job) async {
    final jobId = (job['id'] ?? '').toString();
    final companyName = (job['companyName'] ?? 'Hiring Partner').toString();
    if (jobId.isEmpty) return;

    try {
      final res = await ApiService.applyToJob(jobId);
      if (mounted) {
        setState(() => _appliedIds.add(jobId));
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: AppColors.success,
            content: Text(
              (res['message'] ?? 'Verified Passport & Proofs pitched to $companyName!').toString(),
              style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700),
            ),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: Colors.redAccent,
            content: Text(e.toString()),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final domain = DomainConstants.getDomainById(_currentDomainId);

    return Scaffold(
      backgroundColor: AppColors.scaffoldBg,
      appBar: AppBar(
        backgroundColor: AppColors.scaffoldBg,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Jobs & Proof Challenges',
              style: GoogleFonts.plusJakartaSans(
                fontSize: 19,
                fontWeight: FontWeight.w900,
                color: AppColors.textDark,
              ),
            ),
            Text(
              'Live openings & real hiring tasks for ${domain.shortTitle}',
              style: GoogleFonts.plusJakartaSans(
                fontSize: 11,
                color: AppColors.textMuted,
              ),
            ),
          ],
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: AppColors.cardBlue,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              children: [
                const Icon(Icons.bolt_rounded, size: 14, color: AppColors.bluePrimary),
                const SizedBox(width: 4),
                Text(
                  '${_jobs.length} Live',
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: AppColors.bluePrimary,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _loadData,
          color: AppColors.bluePrimary,
          child: ListView(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
            children: [
              // Recruiter Discovery Banner
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [AppColors.blueGradientStart, AppColors.blueGradientEnd],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.bluePrimary.withValues(alpha: 0.2),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.1),
                            blurRadius: 8,
                          ),
                        ],
                      ),
                      child: const Center(
                        child: Icon(Icons.rocket_launch_rounded, size: 24, color: AppColors.bluePrimary),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Proof Direct-Hire Fast Track',
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Recruiters evaluate your verified GitHub, SEO & campaign proofs first — pitch in 1 tap.',
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 11.5,
                              color: Colors.white.withValues(alpha: 0.9),
                              height: 1.3,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // Filter Chips (All Domains vs My Domain)
              Row(
                children: [
                  ChoiceChip(
                    label: const Text('All Roles'),
                    selected: _showAllDomains,
                    onSelected: (val) {
                      setState(() => _showAllDomains = true);
                      _loadData();
                    },
                    selectedColor: AppColors.cardBlue,
                    labelStyle: GoogleFonts.plusJakartaSans(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: _showAllDomains ? AppColors.bluePrimary : AppColors.textMuted,
                    ),
                  ),
                  const SizedBox(width: 8),
                  ChoiceChip(
                    label: Text(domain.shortTitle),
                    selected: !_showAllDomains,
                    onSelected: (val) {
                      setState(() => _showAllDomains = false);
                      _loadData();
                    },
                    selectedColor: AppColors.cardBlue,
                    labelStyle: GoogleFonts.plusJakartaSans(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: !_showAllDomains ? AppColors.bluePrimary : AppColors.textMuted,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),

              if (_loading)
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: 40),
                  child: Center(child: CircularProgressIndicator(color: AppColors.bluePrimary)),
                )
              else if (_jobs.isEmpty)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 32),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.borderSubtle),
                  ),
                  child: Column(
                    children: [
                      Container(
                        width: 52,
                        height: 52,
                        decoration: BoxDecoration(
                          color: AppColors.primaryGreen.withValues(alpha: 0.1),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.business_center_outlined,
                          color: AppColors.primaryGreen,
                          size: 26,
                        ),
                      ),
                      const SizedBox(height: 14),
                      Text(
                        'No Direct Openings Posted Yet',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'As corporate hiring partners post verified openings and challenges on Fresher2Work, they will appear here automatically. Keep your API-verified proofs ready!',
                        textAlign: TextAlign.center,
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 12.5,
                          color: AppColors.textLight,
                          height: 1.45,
                        ),
                      ),
                    ],
                  ),
                )
              else
                ..._jobs.map((job) => Padding(
                      padding: const EdgeInsets.only(bottom: 14),
                      child: _buildLiveJobCard(job),
                    )),

              const SizedBox(height: 40),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildLiveJobCard(Map<String, dynamic> job) {
    final jobId = (job['id'] ?? '').toString();
    final companyName = (job['companyName'] ?? 'Verified Partner').toString();
    final roleTitle = (job['roleTitle'] ?? 'Fresher Specialist').toString();
    final location = (job['location'] ?? 'Remote / Hybrid').toString();
    final salary = (job['salaryRange'] ?? 'Competitive').toString();
    final proofReq = (job['proofRequirement'] ?? 'Verified Proof of Work').toString();
    final challenge = (job['challengePrompt'] ?? '').toString();
    final tags = (job['tags'] as List? ?? []).map((e) => e.toString()).toList();
    final applicantsCount = (job['applicantsCount'] as num?)?.toInt() ?? 0;
    final hasApplied = _appliedIds.contains(jobId);

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.borderSubtle),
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
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: AppColors.cardBlue,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Center(
                        child: Text(
                          companyName.isNotEmpty ? companyName[0].toUpperCase() : 'C',
                          style: GoogleFonts.plusJakartaSans(
                            fontSize: 16,
                            fontWeight: FontWeight.w900,
                            color: AppColors.bluePrimary,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            companyName,
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 12,
                              color: AppColors.textMuted,
                              fontWeight: FontWeight.w700,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          Text(
                            roleTitle,
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textDark,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.cardBlue,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  salary,
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: AppColors.bluePrimary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Icon(Icons.location_on_outlined, size: 14, color: AppColors.textLight),
                  const SizedBox(width: 4),
                  Text(
                    location,
                    style: GoogleFonts.plusJakartaSans(fontSize: 11.5, color: AppColors.textLight),
                  ),
                ],
              ),
              Text(
                '$applicantsCount pitched',
                style: GoogleFonts.plusJakartaSans(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.textMuted),
              ),
            ],
          ),
          const SizedBox(height: 10),

          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.successBg,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.successBorder),
            ),
            child: Row(
              children: [
                const Icon(Icons.verified_rounded, size: 13, color: AppColors.success),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    'Proof Required: $proofReq',
                    style: GoogleFonts.plusJakartaSans(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: AppColors.success,
                    ),
                  ),
                ),
              ],
            ),
          ),

          if (challenge.isNotEmpty) ...[
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppColors.scaffoldBg,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.borderSubtle),
              ),
              child: Text(
                'Challenge: $challenge',
                style: GoogleFonts.plusJakartaSans(fontSize: 11.5, color: AppColors.textDark, height: 1.35),
              ),
            ),
          ],

          if (tags.isNotEmpty) ...[
            const SizedBox(height: 10),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: tags.map((t) {
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.cardBlue.withValues(alpha: 0.5),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    t,
                    style: GoogleFonts.plusJakartaSans(fontSize: 10.5, fontWeight: FontWeight.w700, color: AppColors.bluePrimary),
                  ),
                );
              }).toList(),
            ),
          ],
          const SizedBox(height: 14),

          SizedBox(
            width: double.infinity,
            height: 42,
            child: ElevatedButton(
              onPressed: hasApplied ? null : () => _handlePitchToJob(job),
              style: ElevatedButton.styleFrom(
                backgroundColor: hasApplied ? const Color(0xFF10B981) : AppColors.bluePrimary,
                foregroundColor: Colors.white,
                disabledBackgroundColor: const Color(0xFF10B981),
                disabledForegroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              ),
              child: Text(
                hasApplied ? '✓ Verified Passport & Proofs Pitched' : '1-Tap Pitch with Verified Proof →',
                style: GoogleFonts.plusJakartaSans(fontSize: 12.5, fontWeight: FontWeight.w800),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
