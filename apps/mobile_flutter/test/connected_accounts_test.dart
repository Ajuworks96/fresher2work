import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fresher2work_mobile/core/constants/domain_constants.dart';
import 'package:fresher2work_mobile/features/profile/profile_screen.dart';
import 'package:fresher2work_mobile/features/profile/widgets/connected_accounts_card.dart';
import 'package:fresher2work_mobile/features/projects/proof_of_work_screen.dart';

void main() {
  test('DomainConstants enforces developer vs marketing separation', () {
    expect(DomainConstants.isDeveloperDomain('software_dev'), isTrue);
    expect(DomainConstants.isDeveloperDomain('digital_marketing'), isFalse);
    expect(DomainConstants.isMarketingDomain('digital_marketing'), isTrue);
    expect(DomainConstants.isMarketingDomain('software_dev'), isFalse);
  });

  testWidgets(
    'ConnectedAccountsCard hides GitHub for digital_marketing and displays Meta Ads, SEO & Google Ads without overflow',
    (WidgetTester tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 800));
      addTearDown(() => tester.binding.setSurfaceSize(null));

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: ConnectedAccountsCard(
                domainId: 'digital_marketing',
                providerStatus: const {
                  'githubOAuth': true,
                  'googleAnalyticsAndSearchConsole': true,
                  'metaAds': false,
                },
                connectedAccounts: const {},
                storedProofs: const [],
                challengeCode: 'FTW-12345',
                onRefreshRequested: () {},
              ),
            ),
          ),
        ),
      );

      expect(find.text('Connect Marketing, SEO & Ads'), findsOneWidget);
      expect(find.text('Meta Ads (Facebook & Instagram)'), findsOneWidget);
      expect(find.text('SEO Details, Search Console & GA4'), findsOneWidget);
      expect(find.text('Google Ads & Conversion Tags'), findsOneWidget);
      expect(find.text('GitHub Developer Account'), findsNothing);
      expect(find.text('Connect GitHub'), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'ConnectedAccountsCard shows GitHub only for software_dev',
    (WidgetTester tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 800));
      addTearDown(() => tester.binding.setSurfaceSize(null));

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: ConnectedAccountsCard(
                domainId: 'software_dev',
                providerStatus: const {
                  'githubOAuth': true,
                  'googleAnalyticsAndSearchConsole': true,
                  'metaAds': false,
                },
                connectedAccounts: const {},
                storedProofs: const [],
                challengeCode: 'FTW-12345',
                onRefreshRequested: () {},
              ),
            ),
          ),
        ),
      );

      expect(find.text('Connect Developer Accounts'), findsOneWidget);
      expect(find.text('GitHub Developer Account'), findsOneWidget);
      expect(find.text('Meta Ads (Facebook & Instagram)'), findsNothing);
      expect(find.text('Google Ads & Conversion Tags'), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'ProfileScreen renders FRESHER2WORK TALENT PASSPORT and OFFICIAL badge on 360px screen with zero RenderFlex overflow',
    (WidgetTester tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 800));
      addTearDown(() => tester.binding.setSurfaceSize(null));

      await tester.pumpWidget(const MaterialApp(home: ProfileScreen()));
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.text('FRESHER2WORK TALENT PASSPORT'), findsOneWidget);
      expect(find.text('OFFICIAL'), findsOneWidget);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'ProofOfWorkScreen renders without RenderFlex overflow on 360px screen',
    (WidgetTester tester) async {
      await tester.binding.setSurfaceSize(const Size(360, 800));
      addTearDown(() => tester.binding.setSurfaceSize(null));

      await tester.pumpWidget(const MaterialApp(home: ProofOfWorkScreen()));
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(ProofOfWorkScreen), findsOneWidget);
      expect(tester.takeException(), isNull);
    },
  );
}
