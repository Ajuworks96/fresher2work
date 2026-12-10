import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'storage_service.dart';

class ApiService {
  static String? _customBaseUrl;

  static void setBaseUrl(String url) {
    _customBaseUrl = url;
  }

  static String get baseUrl {
    if (_customBaseUrl != null && _customBaseUrl!.isNotEmpty) {
      return _customBaseUrl!;
    }
    const envUrl = String.fromEnvironment('API_URL');
    if (envUrl.isNotEmpty) return envUrl;

    if (kIsWeb) return 'http://localhost:4000/api/v1';
    // Production Cloud API URL (enables live connectivity on physical devices)
    return 'https://fresher2work.com/api/v1';
  }

  static Future<Map<String, String>> _headers({bool withAuth = true}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (withAuth) {
      final token = await StorageService.getToken();
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  // ===========================================================================
  // AUTHENTICATION
  // ===========================================================================

  static Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({'email': email, 'password': password}),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> register({
    required String fullName,
    required String email,
    required String password,
    String? phone,
    String? domainId,
    bool dpdpConsentAccepted = true,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({
        'fullName': fullName,
        'email': email,
        'password': password,
        if (phone != null && phone.isNotEmpty) 'phone': phone,
        if (domainId != null && domainId.isNotEmpty) 'domainId': domainId,
        'dpdpConsentAccepted': dpdpConsentAccepted,
        'ageConfirmed': dpdpConsentAccepted,
        'role': 'STUDENT',
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> sendOtp(String phone) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/send-otp'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({'phone': phone}),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> verifyOtp({
    required String phone,
    required String otp,
    String? fullName,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/verify-otp'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({
        'phone': phone,
        'otp': otp,
        'fullName': ?fullName,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> getCurrentUser() async {
    final response = await http.get(
      Uri.parse('$baseUrl/auth/me'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> forgotPassword(String email) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/forgot-password'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({'email': email.trim()}),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> resetPassword({
    required String email,
    required String otp,
    required String newPassword,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/reset-password'),
      headers: await _headers(withAuth: false),
      body: jsonEncode({
        'email': email.trim(),
        'otp': otp.trim(),
        'newPassword': newPassword,
      }),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // STUDENT PROFILE & SKILLS PERSISTENCE
  // ===========================================================================

  static Future<Map<String, dynamic>> getStudentProfile() async {
    final response = await http.get(
      Uri.parse('$baseUrl/students/me'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> updateStudentProfile(Map<String, dynamic> updates) async {
    final response = await http.put(
      Uri.parse('$baseUrl/students/me'),
      headers: await _headers(),
      body: jsonEncode(updates),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> updateSkills(List<Map<String, dynamic>> skills) async {
    final response = await http.put(
      Uri.parse('$baseUrl/students/me/skills'),
      headers: await _headers(),
      body: jsonEncode({'skills': skills}),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> addEducation(Map<String, dynamic> edu) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students/me/education'),
      headers: await _headers(),
      body: jsonEncode(edu),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> deleteEducation(String eduId) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/students/me/education/$eduId'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> updatePreferences(Map<String, dynamic> prefs) async {
    final response = await http.put(
      Uri.parse('$baseUrl/students/me/preferences'),
      headers: await _headers(),
      body: jsonEncode(prefs),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // PROJECTS & WORK SAMPLES (PROOFS)
  // ===========================================================================

  static Future<Map<String, dynamic>> addProject(Map<String, dynamic> project) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students/me/projects'),
      headers: await _headers(),
      body: jsonEncode(project),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> deleteProject(String projectId) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/students/me/projects/$projectId'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> addWorkSample(Map<String, dynamic> sample) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students/me/work-samples'),
      headers: await _headers(),
      body: jsonEncode(sample),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> deleteWorkSample(String sampleId) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/students/me/work-samples/$sampleId'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // ACCOUNT DELETION (Apple Guideline 5.1.1(v) & Google Play Data Safety)
  // ===========================================================================

  static Future<Map<String, dynamic>> deleteAccount() async {
    try {
      final response = await http.delete(
        Uri.parse('$baseUrl/students/me'),
        headers: await _headers(),
      );
      return _parseResponse(response);
    } catch (_) {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/delete-account'),
        headers: await _headers(),
      );
      return _parseResponse(response);
    }
  }

  // ===========================================================================
  // CV & FILE STORAGE
  // ===========================================================================

  // ===========================================================================
  // REAL FILE UPLOAD (CV, Proof Images, Reports -> Live Server Storage)
  // ===========================================================================

  static Future<Map<String, dynamic>> uploadFile({
    required String filePath,
    required String fileName,
    List<int>? bytes,
  }) async {
    final uri = Uri.parse('$baseUrl/storage/upload');
    final request = http.MultipartRequest('POST', uri);
    final token = await StorageService.getToken();
    if (token != null && token.isNotEmpty) {
      request.headers['Authorization'] = 'Bearer $token';
    }
    if (bytes != null && bytes.isNotEmpty) {
      request.files.add(http.MultipartFile.fromBytes('file', bytes, filename: fileName));
    } else if (filePath.isNotEmpty) {
      request.files.add(await http.MultipartFile.fromPath('file', filePath, filename: fileName));
    } else {
      throw ApiException('Could not read file data from device.', 400);
    }

    final streamed = await request.send();
    final response = await http.Response.fromStream(streamed);
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> getSignedUploadUrl({
    required String fileName,
    required String fileType,
    required int fileSize,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/storage/upload-url'),
      headers: await _headers(),
      body: jsonEncode({
        'fileName': fileName,
        'fileType': fileType,
        'fileSize': fileSize,
      }),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // LIVE PROOF VERIFICATION ENGINE (GITHUB, SEO, PIXELS, GA4, META)
  // ===========================================================================

  static Future<Map<String, dynamic>> verifyGithubRepo(
    String repoUrl, {
    bool saveToProfile = true,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/verify/github'),
      headers: await _headers(),
      body: jsonEncode({
        'repoUrl': repoUrl.trim(),
        'saveToProfile': saveToProfile,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> verifyGithubProfile(
    String username, {
    bool saveToProfile = true,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/verify/github'),
      headers: await _headers(),
      body: jsonEncode({
        'username': username.trim(),
        'saveToProfile': saveToProfile,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> auditWebsiteSeo(
    String url, {
    List<String>? keywords,
    bool saveToProfile = true,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/verify/website'),
      headers: await _headers(),
      body: jsonEncode({
        'url': url.trim(),
        if (keywords != null && keywords.isNotEmpty) 'keywords': keywords,
        'saveToProfile': saveToProfile,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> getIntegrationsStatus() async {
    final response = await http.get(
      Uri.parse('$baseUrl/integrations/status'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> getStudentInsights() async {
    final response = await http.get(
      Uri.parse('$baseUrl/students/me/insights'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> getVerificationChallenge() async {
    final response = await http.get(
      Uri.parse('$baseUrl/verify/challenge'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> verifyMetaAds({
    String? adLibraryUrl,
    List<String>? expectedPixelIds,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/verify/meta-ads'),
      headers: await _headers(),
      body: jsonEncode({
        if (adLibraryUrl != null && adLibraryUrl.isNotEmpty) 'adLibraryUrl': adLibraryUrl.trim(),
        if (expectedPixelIds != null && expectedPixelIds.isNotEmpty) 'expectedPixelIds': expectedPixelIds,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> disconnectIntegration(String provider) async {
    final response = await http.post(
      Uri.parse('$baseUrl/integrations/$provider/disconnect'),
      headers: await _headers(),
      body: jsonEncode({}),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> updatePrivacyConsent({
    bool? publicPassportEnabled,
    bool? allowRecruiterContactReveal,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students/me/consent'),
      headers: await _headers(),
      body: jsonEncode({
        'publicPassportEnabled': ?publicPassportEnabled,
        'allowRecruiterContactReveal': ?allowRecruiterContactReveal,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> exportMyData() async {
    final response = await http.get(
      Uri.parse('$baseUrl/students/me/export-data'),
      headers: await _headers(),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // LIVE HIRING OPENINGS & PROOF CHALLENGES
  // ===========================================================================

  static Future<Map<String, dynamic>> getJobs({String? domain}) async {
    final uri = Uri.parse('$baseUrl/jobs').replace(
      queryParameters: domain != null && domain.isNotEmpty ? {'domain': domain} : null,
    );
    final response = await http.get(uri, headers: await _headers(withAuth: false));
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> applyToJob(String jobId, {String? note}) async {
    final response = await http.post(
      Uri.parse('$baseUrl/jobs/$jobId/apply'),
      headers: await _headers(),
      body: jsonEncode({
        if (note != null && note.isNotEmpty) 'note': note,
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> updateProject(
    String projectId,
    Map<String, dynamic> updates,
  ) async {
    final response = await http.put(
      Uri.parse('$baseUrl/students/me/projects/$projectId'),
      headers: await _headers(),
      body: jsonEncode(updates),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> confirmCvUpload({
    required String fileUrl,
    required String fileKey,
    required String fileName,
    required int fileSize,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/students/me/cv'),
      headers: await _headers(),
      body: jsonEncode({
        'fileUrl': fileUrl,
        'fileKey': fileKey,
        'fileName': fileName,
        'fileSize': fileSize,
      }),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // PAYMENTS & ₹499 ACTIVATION
  // ===========================================================================

  static Future<Map<String, dynamic>> createPaymentOrder() async {
    final response = await http.post(
      Uri.parse('$baseUrl/payments/create-order'),
      headers: await _headers(),
      body: jsonEncode({
        'amount': 49900,
        'currency': 'INR',
      }),
    );
    return _parseResponse(response);
  }

  static Future<Map<String, dynamic>> verifyPayment({
    required String orderId,
    required String paymentId,
    String? signature,
    String? candidateName,
    String? email,
    String? studentId,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/payments/verify-payment'),
      headers: await _headers(),
      body: jsonEncode({
        if (orderId.isNotEmpty) 'orderId': orderId,
        'paymentId': paymentId,
        if (signature != null && signature.isNotEmpty) 'signature': signature,
        if (candidateName != null && candidateName.isNotEmpty) 'candidateName': candidateName,
        if (email != null && email.isNotEmpty) 'email': email,
        if (studentId != null && studentId.isNotEmpty) 'studentId': studentId,
      }),
    );
    return _parseResponse(response);
  }

  // ===========================================================================
  // TALENT DISCOVERY
  // ===========================================================================

  static Future<Map<String, dynamic>> searchTalents({
    String? q,
    String? role,
    int page = 1,
    int limit = 12,
  }) async {
    final queryParams = <String, String>{
      'page': page.toString(),
      'limit': limit.toString(),
      if (q != null && q.isNotEmpty) 'q': q,
      if (role != null && role.isNotEmpty) 'roles': role,
    };

    final uri = Uri.parse('$baseUrl/discovery/talents').replace(queryParameters: queryParams);
    final response = await http.get(uri, headers: await _headers());
    return _parseResponse(response);
  }

  // ===========================================================================
  // PRIVATE RESPONSE PARSER (No Fake Fallbacks)
  // ===========================================================================

  static Map<String, dynamic> _parseResponse(http.Response response) {
    Map<String, dynamic> body;
    try {
      body = jsonDecode(response.body) as Map<String, dynamic>;
    } catch (_) {
      body = {'error': 'Invalid server response: ${response.statusCode}'};
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body;
    } else {
      final errorMessage = body['error'] ?? body['message'] ?? 'API Error (${response.statusCode})';
      throw ApiException(errorMessage, response.statusCode);
    }
  }
}

class ApiException implements Exception {
  final String message;
  final int statusCode;
  ApiException(this.message, this.statusCode);

  @override
  String toString() => message;
}
