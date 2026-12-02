import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:navayi/core/i18n/navayi_locale.dart';
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  test('language and onboarding preferences persist for the startup flow', () async {
    SharedPreferences.setMockInitialValues({});
    var prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('navayi_selected_language'), isNull);
    await prefs.setString('navayi_selected_language', 'fa');
    await prefs.setBool('navayi_onboarding_done', true);
    expect(NavayiLocale.isRtl(const Locale('fa')), isTrue);
    prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('navayi_selected_language'), 'fa');
    expect(prefs.getBool('navayi_onboarding_done'), isTrue);
  });
}
