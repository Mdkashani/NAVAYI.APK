import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  const activeLocales = <String>[
    'en',
    'fa',
    'ar',
    'de',
    'fr',
    'es_419',
    'es_MX',
    'tr',
    'it',
    'ko',
    'hi',
    'zh_CN',
  ];

  Map<String, dynamic> loadLocale(String locale) {
    final file = File('lib/l10n/app_$locale.arb');
    expect(file.existsSync(), isTrue, reason: 'Missing locale file: $locale');
    return jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
  }

  test('all active locales have the same complete message key set', () {
    final reference = loadLocale('en');
    final referenceKeys = reference.keys.toSet();

    for (final locale in activeLocales) {
      final messages = loadLocale(locale);
      expect(messages['@@locale'], locale, reason: 'Wrong locale marker: $locale');
      expect(
        messages.keys.toSet(),
        referenceKeys,
        reason: 'Message keys differ from English in locale: $locale',
      );
    }
  });

  test('active locales do not contain obvious foreign-script contamination', () {
    final forbiddenScripts = <String, RegExp>{
      'en': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'fa': RegExp(r'[\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'ar': RegExp(r'[\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'de': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'fr': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'es_419': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'es_MX': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'tr': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'it': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'ko': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u4E00-\u9FFF]'),
      'hi': RegExp(r'[\u0600-\u06FF\u3040-\u30FF\uAC00-\uD7AF\u4E00-\u9FFF]'),
      'zh_CN': RegExp(r'[\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\uAC00-\uD7AF]'),
    };

    for (final locale in activeLocales) {
      final messages = loadLocale(locale);
      final text = messages.entries
          .where((entry) => entry.key != '@@locale' && entry.value is String)
          .map((entry) => entry.value as String)
          .join(' ');
      expect(
        forbiddenScripts[locale]!.hasMatch(text),
        isFalse,
        reason: 'Unexpected foreign-script text found in locale: $locale',
      );
    }
  });
}
