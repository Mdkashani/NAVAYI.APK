import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:navayi/l10n/generated/app_localizations.dart';
import '../core/backend/navayi_backend.dart';
import '../core/i18n/navayi_locale.dart';
import '../core/theme/navayi_theme.dart';
import '../features/auth/auth_screen.dart';
import '../features/home/home_screen.dart';
import '../features/auth/password_reset_screen.dart';
import '../features/splash/navayi_splash_screen.dart';

class NavayiApp extends StatefulWidget {
  const NavayiApp({super.key});
  @override
  State<NavayiApp> createState() => _NavayiAppState();
}

class _NavayiAppState extends State<NavayiApp> {
  Locale _uiLocale = const Locale('fa');
  Locale _narratorLocale = const Locale('fa');
  Locale _conversationLocale = const Locale('fa');
  bool _splashComplete = false;

  @override
  void initState() {
    super.initState();
    _restorePreferences();
  }

  Locale _localeFromTag(Object? raw, Locale fallback) {
    if (raw is! String) return fallback;
    for (final locale in NavayiLocale.supportedLocales) {
      if (locale.toLanguageTag().toLowerCase() == raw.toLowerCase()) {
        return locale;
      }
    }
    return fallback;
  }

  Future<void> _restorePreferences() async {
    try {
      final prefs = await NavayiBackend.loadLanguagePreferences();
      if (!mounted || prefs == null) return;
      setState(() {
        _uiLocale = _localeFromTag(prefs['ui_locale'], _uiLocale);
        _narratorLocale =
            _localeFromTag(prefs['narrator_locale'], _narratorLocale);
        _conversationLocale =
            _localeFromTag(prefs['conversation_locale'], _conversationLocale);
      });
    } catch (_) {
      // Keep defaults when offline or when no saved preferences exist.
    }
  }

  Future<void> _savePreferences() async {
    try {
      await NavayiBackend.saveLanguagePreferences(
        uiLocale: _uiLocale.toLanguageTag(),
        narratorLocale: _narratorLocale.toLanguageTag(),
        conversationLocale: _conversationLocale.toLanguageTag(),
      );
    } catch (_) {
      // A temporary network failure must not interrupt the listening experience.
    }
  }

  void _setUiLocale(Locale value) {
    setState(() => _uiLocale = value);
    _savePreferences();
  }

  void _setNarratorLocale(Locale value) {
    setState(() => _narratorLocale = value);
    _savePreferences();
  }

  void _setConversationLocale(Locale value) {
    setState(() => _conversationLocale = value);
    _savePreferences();
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'NAVAYI',
    debugShowCheckedModeBanner: false,
    theme: NavayiTheme.dark(),
    locale: _uiLocale,
    supportedLocales: NavayiLocale.supportedLocales,
    localizationsDelegates: const [
      AppLocalizations.delegate,
      GlobalMaterialLocalizations.delegate,
      GlobalWidgetsLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    builder: (context, child) => Directionality(
      textDirection: NavayiLocale.isRtl(_uiLocale)
          ? TextDirection.rtl
          : TextDirection.ltr,
      child: child ?? const SizedBox.shrink(),
    ),
    home: StreamBuilder(
      stream: NavayiBackend.authChanges,
      builder: (context, snapshot) {
        final user = snapshot.data?.session?.user ?? NavayiBackend.currentUser;
        if (snapshot.data?.event == AuthChangeEvent.passwordRecovery) {
          return const PasswordResetScreen();
        }
        if (user == null) return const AuthScreen();
        if (!_splashComplete) {
          return NavayiSplashScreen(onReady: () {
            if (mounted) setState(() => _splashComplete = true);
          });
        }
        return HomeScreen(
          uiLocale: _uiLocale,
          narratorLocale: _narratorLocale,
          conversationLocale: _conversationLocale,
          onUiLocaleChanged: _setUiLocale,
          onNarratorLocaleChanged: _setNarratorLocale,
          onConversationLocaleChanged: _setConversationLocale,
        );
      },
    ),
  );
}
