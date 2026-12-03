import 'package:flutter/widgets.dart';

class NavayiLocale {
  static const supportedLocales = <Locale>[
    Locale('en'),
    Locale('fa'),
    Locale('ar'),
    Locale('de'),
    Locale('fr'),
    Locale('es', '419'),
    Locale('es', 'MX'),
    Locale('tr'),
    Locale('it'),
    Locale('ko'),
    Locale('hi'),
    Locale('zh', 'CN'),
  ];

  static const rtlLanguages = {'fa', 'ar'};

  static bool isRtl(Locale locale) => rtlLanguages.contains(locale.languageCode);

  static String label(Locale locale) {
    if (locale.languageCode == 'es' && locale.countryCode == '419') {
      return 'Español (Latinoamérica)';
    }
    if (locale.languageCode == 'es' && locale.countryCode == 'MX') {
      return 'Español (México)';
    }
    if (locale.languageCode == 'zh' && locale.countryCode == 'CN') {
      return '中文（简体）';
    }
    return switch (locale.languageCode) {
      'en' => 'English',
      'de' => 'Deutsch',
      'fr' => 'Français',
      'tr' => 'Türkçe',
      'fa' => 'فارسی',
      'ar' => 'العربية',
      'ko' => '한국어',
      'hi' => 'हिन्दी',
      'it' => 'Italiano',
      _ => locale.languageCode,
    };
  }

  static String nativeName(Locale locale) => label(locale);

  static String languageCode(Locale locale) => locale.languageCode;

  static String localeTag(Locale locale) => locale.toLanguageTag();
}
