import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:fresher2work_mobile/main.dart';

void main() {
  testWidgets('Fresher2WorkApp smoke test loads successfully', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({});

    // Build our app and trigger an initial frame.
    await tester.pumpWidget(const Fresher2WorkApp());
    expect(find.byType(Fresher2WorkApp), findsOneWidget);

    // Advance past the 3s splash timer cleanly without hanging on ambient animations.
    await tester.pump(const Duration(seconds: 4));
    await tester.pump(const Duration(milliseconds: 200));

    expect(find.byType(Fresher2WorkApp), findsOneWidget);
  });
}
