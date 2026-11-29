import 'package:flutter/material.dart';
import '../../core/theme/navayi_theme.dart';

class NavayiSplashScreen extends StatefulWidget {
  const NavayiSplashScreen({super.key});

  @override
  State<NavayiSplashScreen> createState() => _NavayiSplashScreenState();
}

class _NavayiSplashScreenState extends State<NavayiSplashScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      await Future<void>.delayed(const Duration(milliseconds: 1100));
      if (!mounted) return;
      Navigator.of(context).pushReplacementNamed('/home');
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment(0, -.25),
            radius: 1.1,
            colors: [Color(0xFF252653), NavayiColors.midnight],
          ),
        ),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 104,
                height: 104,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [NavayiColors.indigo, NavayiColors.violet],
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: NavayiColors.indigo.withValues(alpha: .35),
                      blurRadius: 48,
                      spreadRadius: 8,
                    ),
                  ],
                ),
                child: const Icon(Icons.graphic_eq_rounded, size: 48, color: Colors.white),
              ),
              const SizedBox(height: 24),
              const Text(
                'NAVAYI',
                style: TextStyle(
                  fontSize: 27,
                  letterSpacing: 7,
                  fontWeight: FontWeight.w600,
                  color: NavayiColors.textPrimary,
                ),
              ),
              const SizedBox(height: 10),
              const Text(
                'A quieter space for your mind',
                style: TextStyle(color: NavayiColors.textSecondary, fontSize: 12),
              ),
              const SizedBox(height: 36),
              const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(strokeWidth: 2, color: NavayiColors.violet),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
