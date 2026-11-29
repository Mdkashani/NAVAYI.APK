import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:navayi/core/i18n/navayi_locale.dart';

void main() {
  test('all thirteen approved locales are registered', () {
    expect(NavayiLocale.supportedLocales, hasLength(13));
    expect(NavayiLocale.supportedLocales.map((e) => e.toLanguageTag()),
      containsAll(['en','fa','ar','de','fr','es-419','pt-BR','tr','it','ko','hi','zh-CN','zh-TW']));
  });

  test('Persian and Arabic use RTL while other locales use LTR', () {
    expect(NavayiLocale.isRtl(const Locale('fa')), isTrue);
    expect(NavayiLocale.isRtl(const Locale('ar')), isTrue);
    expect(NavayiLocale.isRtl(const Locale('en')), isFalse);
  });
}
