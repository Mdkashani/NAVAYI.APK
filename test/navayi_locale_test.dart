import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:navayi/core/i18n/navayi_locale.dart';

void main() {
  test('all fourteen approved locales are registered', () {
    expect(NavayiLocale.supportedLocales, hasLength(14));
    expect(NavayiLocale.supportedLocales.map((e) => e.toLanguageTag()),
      containsAll(['en','fa','ar','de','fr','es-419','es-MX','pt-BR','tr','it','ko','hi','zh-CN','zh-TW']));
  });

  test('Mexican Spanish has its own display label', () {
    expect(NavayiLocale.label(const Locale('es', 'MX')), 'Español (México)');
  });

  test('Persian and Arabic use RTL while other locales use LTR', () {
    expect(NavayiLocale.isRtl(const Locale('fa')), isTrue);
    expect(NavayiLocale.isRtl(const Locale('ar')), isTrue);
    expect(NavayiLocale.isRtl(const Locale('es', 'MX')), isFalse);
    expect(NavayiLocale.isRtl(const Locale('en')), isFalse);
  });
}
