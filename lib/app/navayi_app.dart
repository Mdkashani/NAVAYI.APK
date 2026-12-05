import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../core/backend/navayi_backend.dart';
import '../core/audio/audioplayers_navayi_adapter.dart';
import '../core/audio/navayi_intro_audio_controller.dart';
import '../core/i18n/navayi_locale.dart';
import '../core/theme/navayi_theme.dart';
import '../features/auth/auth_screen.dart';
import '../features/onboarding/language_selection_screen.dart';
import '../features/onboarding/navayi_onboarding_screen.dart';
import '../features/splash/navayi_splash_screen.dart';
import '../features/workspace/navayi_workspace_shell.dart';
import '../l10n/generated/app_localizations.dart';

class NavayiApp extends StatefulWidget {
  const NavayiApp({super.key});
  @override
  State<NavayiApp> createState() => _NavayiAppState();
}
class _NavayiAppState extends State<NavayiApp> with WidgetsBindingObserver {
  late final AudioplayersNavayiAdapter _audioAdapter;
  late final NavayiIntroAudioController _audio;
  Locale? _locale;
  bool _splashComplete = false;
  bool _loadingPrefs = true;
  String? _savedUser;
  String? _rememberingUser;
  late final Future<SharedPreferences> _preferencesFuture;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _preferencesFuture = SharedPreferences.getInstance();
    _audioAdapter = AudioplayersNavayiAdapter();
    _audio = NavayiIntroAudioController(_audioAdapter, completionEvents: _audioAdapter.onPlaybackComplete);
    unawaited(_audio.startIntroSequence());
    _loadPrefs();
  }
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.inactive || state == AppLifecycleState.paused || state == AppLifecycleState.detached) {
      unawaited(_audio.pauseForLifecycle());
    } else if (state == AppLifecycleState.resumed) {
      unawaited(_audio.resumeAfterLifecycle());
    }
  }
  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    unawaited(_audio.shutdown().whenComplete(_audioAdapter.dispose));
    _audio.dispose();
    super.dispose();
  }
  Future<void> _loadPrefs() async {
    final prefs = await _preferencesFuture;
    String? remoteTag;
    try {
      final remotePreferences = await NavayiBackend.loadLanguagePreferences();
      final candidate = remotePreferences?['ui_locale']?.toString();
      if (candidate != null && candidate.isNotEmpty) remoteTag = candidate;
    } catch (error) {
      debugPrint('NAVAYI remote language restore failed: $error');
    }
    final savedTag = remoteTag ?? prefs.getString('navayi_selected_language');
    final normalizedTag = switch (savedTag) {
      'es' => 'es-MX',
      'zh' => 'zh-CN',
      _ => savedTag,
    };
    final selectedLocale = NavayiLocale.supportedLocales.firstWhere(
      (locale) => locale.toLanguageTag() == normalizedTag,
      orElse: () => const Locale('en'),
    );
    if (!mounted) return;
    setState(() {
      _locale = selectedLocale;
      _loadingPrefs = false;
    });
    if (savedTag != null && savedTag != selectedLocale.toLanguageTag()) {
      await prefs.setString(
        'navayi_selected_language',
        selectedLocale.toLanguageTag(),
      );
    }
  }
  Future<void> _selectLocale(Locale locale) async {
    final prefs = await _preferencesFuture;
    await prefs.setString(
      'navayi_selected_language',
      locale.toLanguageTag(),
    );
    try {
      await NavayiBackend.saveLanguagePreferences(
        uiLocale: locale.toLanguageTag(),
        narratorLocale: locale.toLanguageTag(),
        conversationLocale: locale.toLanguageTag(),
      );
    } catch (error) {
      debugPrint('NAVAYI preference sync failed: $error');
    }
    if (mounted) setState(() => _locale = locale);
  }
  Future<void> _rememberUser(User? user) async {
    if (user == null) return;
    final value = user.email?.isNotEmpty == true ? user.email! : user.id;
    if (_savedUser == value || _rememberingUser == value) return;

    _rememberingUser = value;
    var locallyPersisted = false;
    try {
      final prefs = await _preferencesFuture;
      await prefs.setString('navayi_logged_in_user', value);
      locallyPersisted = true;

      try {
        final db = NavayiBackend.client;
        if (db != null) {
          await db.from('profiles').upsert({
            'id': user.id,
            'display_name': user.email?.split('@').first ?? 'NAVAYI user',
          });
        }
        final remotePreferences = await NavayiBackend.loadLanguagePreferences();
        if (remotePreferences == null) {
          final tag = _locale?.toLanguageTag() ?? 'en';
          await NavayiBackend.saveLanguagePreferences(
            uiLocale: tag,
            narratorLocale: tag,
            conversationLocale: tag,
          );
        } else {
          final remoteTag = remotePreferences['ui_locale']?.toString();
          if (remoteTag != null && remoteTag.isNotEmpty) {
            await prefs.setString('navayi_selected_language', remoteTag);
          }
        }
      } catch (error) {
        // The local session marker is already persisted. A temporary backend
        // failure must not block app navigation or permanently lock sync.
        debugPrint('NAVAYI profile sync failed: $error');
      }
    } catch (error) {
      debugPrint('NAVAYI local profile persistence failed: $error');
    } finally {
      _rememberingUser = null;
      if (locallyPersisted && mounted && _savedUser != value) {
        setState(() => _savedUser = value);
      }
    }
  }
  @override
  Widget build(BuildContext context) {
    if (_loadingPrefs || _locale == null) {
      return MaterialApp(home: Scaffold(backgroundColor: NavayiColors.midnight,
        body: Center(child: CircularProgressIndicator())));
    }
    final locale = _locale!;
    return MaterialApp(
      title: 'NAVAYI', debugShowCheckedModeBanner: false,
      theme: NavayiTheme.dark(locale: locale), locale: locale,
      supportedLocales: NavayiLocale.supportedLocales,
      localizationsDelegates: const [AppLocalizations.delegate, GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate, GlobalCupertinoLocalizations.delegate],
      builder: (context, child) {
        final media = MediaQuery.of(context);
        return MediaQuery(data: media.copyWith(textScaler: media.textScaler.clamp(minScaleFactor: .85, maxScaleFactor: 1.35)),
          child: Directionality(textDirection: NavayiLocale.isRtl(locale) ? TextDirection.rtl : TextDirection.ltr,
            child: child ?? const SizedBox.shrink()));
      },
      home: StreamBuilder<AuthState>(
        stream: NavayiBackend.authChanges,
        builder: (context, snapshot) {
          final user = snapshot.data?.session?.user ?? NavayiBackend.currentUser;
          if (user != null) unawaitedRemember(user);
          if (!_splashComplete) return NavayiSplashScreen(onReady: () { if (mounted) setState(() => _splashComplete = true); });
          if (snapshot.data?.event == AuthChangeEvent.passwordRecovery) return AuthScreen(locale: locale, onLocaleChanged: _selectLocale);
          return FutureBuilder<SharedPreferences>(
            future: _preferencesFuture,
            builder: (context, prefSnap) {
              if (!prefSnap.hasData) return const Scaffold(body: Center(child: CircularProgressIndicator()));
              final prefs = prefSnap.data!;
              if (prefs.getString('navayi_selected_language') == null) {
                return LanguageSelectionScreen(current: locale, onSelected: _selectLocale);
              }
              if (!(prefs.getBool('navayi_onboarding_done') ?? false)) {
                return NavayiOnboardingScreen(onContinue: () => setState(() {}));
              }
              if (user == null) return AuthScreen(locale: locale, onLocaleChanged: _selectLocale);
              return NavayiWorkspaceShell(audioController: _audio, userLabel: user.email ?? user.id, activeLanguage: NavayiLocale.label(locale),
                onChangeLanguage: () => Navigator.of(context).push(MaterialPageRoute<void>(
                  builder: (_) => LanguageSelectionScreen(
                    current: locale,
                    onSelected: (selected) async {
                      await _selectLocale(selected);
                      if (context.mounted) Navigator.of(context).pop();
                    },
                  ),
                )),
                onSignOut: NavayiBackend.signOut);
            },
          );
        },
      ),
    );
  }
  void unawaitedRemember(User user) { _rememberUser(user); }
}
