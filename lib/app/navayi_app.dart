import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:navayi/l10n/generated/app_localizations.dart';
import '../core/backend/navayi_backend.dart';
import '../core/i18n/navayi_locale.dart';
import '../core/theme/navayi_theme.dart';
import '../features/home/home_screen.dart';
import '../features/splash/navayi_splash_screen.dart';

class NavayiApp extends StatefulWidget {
  const NavayiApp({super.key});

  @override
  State<NavayiApp> createState() => _NavayiAppState();
}

class _NavayiAppState extends State<NavayiApp> {
  Locale _locale = const Locale('fa');

  Future<void> setLocale(Locale locale) async {
    setState(() => _locale = locale);
    await NavayiBackend.saveLanguagePreferences(
      uiLocale: locale.toLanguageTag(),
      narratorLocale: locale.toLanguageTag(),
      conversationLocale: locale.toLanguageTag(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NAVAYI',
      debugShowCheckedModeBanner: false,
      theme: NavayiTheme.dark(),
      locale: _locale,
      supportedLocales: NavayiLocale.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      builder: (context, child) => Directionality(
        textDirection: NavayiLocale.isRtl(_locale) ? TextDirection.rtl : TextDirection.ltr,
        child: child ?? const SizedBox.shrink(),
      ),
      home: NavayiSplashScreen(onReady: () {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => HomeScreen(
            locale: _locale,
            onLocaleChanged: setLocale,
          )),
        );
      }),
    );
  }
}
