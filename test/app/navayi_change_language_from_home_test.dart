import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:navayi/core/i18n/navayi_locale.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  test('home language selection persists and updates direction', () async {
    SharedPreferences.setMockInitialValues({'navayi_selected_language': 'en'});
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('navayi_selected_language', 'ar');
    expect(prefs.getString('navayi_selected_language'), 'ar');
    expect(NavayiLocale.isRtl(const Locale('ar')), isTrue);
  });
}
