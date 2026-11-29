import 'package:flutter/widgets.dart';

class NavayiLocale {
  static const supportedLocales = <Locale>[
    Locale('en'), Locale('fa'), Locale('ar'), Locale('de'), Locale('fr'),
    Locale.fromSubtags(languageCode: 'es', countryCode: '419'),
    Locale('es', 'MX'),
    Locale('pt', 'BR'), Locale('tr'), Locale('it'), Locale('ko'),
    Locale('hi'), Locale('zh', 'CN'), Locale('zh', 'TW'),
  ];
  static const rtlLanguages = {'fa', 'ar'};
  static bool isRtl(Locale locale) => rtlLanguages.contains(locale.languageCode);

  static String label(Locale locale) => switch (locale.toLanguageTag()) {
    'en' => 'English', 'fa' => 'فارسی', 'ar' => 'العربية',
    'de' => 'Deutsch', 'fr' => 'Français',
    'es-419' => 'Español (Latinoamérica)',
    'es-MX' => 'Español (México)',
    'pt-BR' => 'Português (Brasil)', 'tr' => 'Türkçe',
    'it' => 'Italiano', 'ko' => '한국어', 'hi' => 'हिन्दी',
    'zh-CN' => '简体中文', 'zh-TW' => '繁體中文',
    _ => locale.toLanguageTag(),
  };
}