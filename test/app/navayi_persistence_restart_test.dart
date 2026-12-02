import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  test('language, onboarding and account marker survive preference reload', () async {
    SharedPreferences.setMockInitialValues({
      'navayi_selected_language': 'de',
      'navayi_onboarding_done': true,
      'navayi_logged_in_user': 'user@example.test',
    });
    final first = await SharedPreferences.getInstance();
    await first.reload();
    expect(first.getString('navayi_selected_language'), 'de');
    expect(first.getBool('navayi_onboarding_done'), isTrue);
    expect(first.getString('navayi_logged_in_user'), 'user@example.test');
  });
}
