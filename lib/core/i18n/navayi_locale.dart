import 'package:flutter/widgets.dart';

class NavayiLocale {
  static const supportedLocales = <Locale>[
    Locale('en'), Locale('de'), Locale('fr'), Locale('tr'), Locale('fa'),
    Locale('ar'), Locale('ko'), Locale('zh'), Locale('hi'), Locale('es'),
  ];
  static const rtlLanguages = {'fa', 'ar'};
  static bool isRtl(Locale locale) => rtlLanguages.contains(locale.languageCode);
  static String label(Locale locale) => switch (locale.languageCode) {
    'en' => 'English', 'de' => 'Deutsch', 'fr' => 'Français',
    'tr' => 'Türkçe', 'fa' => 'فارسی', 'ar' => 'العربية',
    'ko' => '한국어', 'zh' => '中文', 'hi' => 'हिन्दी',
    'es' => 'Español (México)', _ => locale.languageCode,
  };
  static String nativeName(Locale locale) => label(locale);
  static String languageCode(Locale locale) => locale.languageCode;
}
