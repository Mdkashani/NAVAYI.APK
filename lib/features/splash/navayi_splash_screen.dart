import 'package:flutter/material.dart';
import '../../core/theme/navayi_theme.dart';
import '../../core/audio/navayi_audio_service.dart';

class NavayiSplashScreen extends StatefulWidget {
  const NavayiSplashScreen({super.key, required this.onReady});
  final VoidCallback onReady;

  @override
  State<NavayiSplashScreen> createState() => _NavayiSplashScreenState();
}

class _NavayiSplashScreenState extends State<NavayiSplashScreen> with WidgetsBindingObserver {
  final NavayiAudioService _audio = NavayiAudioService();
  bool _started = false;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _startOnce();
  }

  Future<void> _startOnce() async {
    if (_started) return;
    _started = true;
    try {
      await _audio.playWelcomeOnce();
    } catch (_) {
      // App must continue if the optional welcome asset is not yet present.
    }
    if (!mounted) return;
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (!mounted || _ready) return;
    _ready = true;
    widget.onReady();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused || state == AppLifecycleState.detached) {
      _audio.pause();
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _audio.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Container(
      decoration: const BoxDecoration(
        gradient: RadialGradient(
          center: Alignment(0, -.25), radius: 1.1,
          colors: [Color(0xFF252653), NavayiColors.midnight],
        ),
      ),
      child: Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 104, height: 104,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: const LinearGradient(colors: [NavayiColors.indigo, NavayiColors.violet]),
              boxShadow: [BoxShadow(color: NavayiColors.indigo.withValues(alpha: .35), blurRadius: 48, spreadRadius: 8)],
            ),
            child: const Icon(Icons.graphic_eq_rounded, size: 48, color: Colors.white),
          ),
          const SizedBox(height: 24),
          const Text('NAVAYI', style: TextStyle(fontSize: 27, letterSpacing: 7, fontWeight: FontWeight.w600, color: NavayiColors.textPrimary)),
          const SizedBox(height: 36),
          const SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2, color: NavayiColors.violet)),
        ]),
      ),
    ),
  );
}
