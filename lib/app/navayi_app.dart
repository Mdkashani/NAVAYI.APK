import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:navayi/l10n/generated/app_localizations.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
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
  bool _preferencesLoading = false;
  String? _preferencesUserId;

  Locale _localeFromTag(Object? raw, Locale fallback) {
    if (raw is! String) return fallback;
    for (final locale in NavayiLocale.supportedLocales) {
      if (locale.toLanguageTag().toLowerCase() == raw.toLowerCase()) {
        return locale;
      }
    }
    return fallback;
  }

  Future<void> _restorePreferencesFor(String userId) async {
    if (_preferencesLoading || _preferencesUserId == userId) return;
    _preferencesLoading = true;
    try {
      final prefs = await NavayiBackend.loadLanguagePreferences();
      if (!mounted || NavayiBackend.currentUser?.id != userId) return;
      setState(() {
        if (prefs != null) {
          _uiLocale = _localeFromTag(prefs['ui_locale'], _uiLocale);
          _narratorLocale =
              _localeFromTag(prefs['narrator_locale'], _narratorLocale);
          _conversationLocale =
              _localeFromTag(prefs['conversation_locale'], _conversationLocale);
        }
        _preferencesUserId = userId;
      });
    } catch (_) {
      // Keep defaults when offline or when no saved preferences exist.
      if (mounted && NavayiBackend.currentUser?.id == userId) {
        setState(() => _preferencesUserId = userId);
      }
    } finally {
      if (mounted) {
        setState(() => _preferencesLoading = false);
      } else {
        _preferencesLoading = false;
      }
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
    theme: NavayiTheme.dark(locale: _uiLocale),
    locale: _uiLocale,
    supportedLocales: NavayiLocale.supportedLocales,
    localizationsDelegates: const [
      AppLocalizations.delegate,
      GlobalMaterialLocalizations.delegate,
      GlobalWidgetsLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    builder: (context, child) {
      final media = MediaQuery.of(context);
      final accessibleScaler = media.textScaler.clamp(
        minScaleFactor: 0.85,
        maxScaleFactor: 1.35,
      );
      return MediaQuery(
        data: media.copyWith(textScaler: accessibleScaler),
        child: Directionality(
          textDirection: NavayiLocale.isRtl(_uiLocale)
              ? TextDirection.rtl
              : TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        ),
      );
    },
    home: StreamBuilder(
      stream: NavayiBackend.authChanges,
      builder: (context, snapshot) {
        final user = snapshot.data?.session?.user ?? NavayiBackend.currentUser;
        if (snapshot.data?.event == AuthChangeEvent.passwordRecovery) {
          return const PasswordResetScreen();
        }
        if (!_splashComplete) {
          return NavayiSplashScreen(onReady: () {
            if (mounted) setState(() => _splashComplete = true);
          });
        }
        if (user == null) return AuthScreen(locale: _uiLocale, onLocaleChanged: _setUiLocale);
        if (_preferencesUserId != user.id) {
          if (!_preferencesLoading) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              if (mounted) _restorePreferencesFor(user.id);
            });
          }
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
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
