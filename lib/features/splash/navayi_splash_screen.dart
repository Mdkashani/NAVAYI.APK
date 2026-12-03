import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';

class NavayiSplashScreen extends StatefulWidget {
  const NavayiSplashScreen({super.key, required this.onReady, required this.audioController});
  final VoidCallback onReady;
  final NavayiIntroAudioController audioController;
  @override
  State<NavayiSplashScreen> createState() => _NavayiSplashScreenState();
}

class _NavayiSplashScreenState extends State<NavayiSplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  bool _completed = false;

  @override
  void initState() {
    super.initState();
    _startIntroMusic();
    _controller = AnimationController(vsync: this, duration: const Duration(milliseconds: 2600))
      ..addStatusListener((status) {
        if (status == AnimationStatus.completed && !_completed) {
          _completed = true;
          widget.onReady();
        }
      });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (MediaQuery.maybeOf(context)?.disableAnimations ?? false) {
        widget.onReady();
      } else {
        _controller.forward();
      }
    });
  }

  Future<void> _startIntroMusic() async {
    await widget.audioController.setEnabledByUser(true);
    await widget.audioController.startIfAllowed();
  }

  @override
  void dispose() { _controller.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: RadialGradient(
          center: Alignment(0, -.2), radius: 1.15,
          colors: [Color(0xFF252653), Color(0xFF080D1C)],
        )),
        child: Center(
          child: AnimatedBuilder(
            animation: _controller,
            builder: (context, _) {
              final t = reduceMotion ? 1.0 : Curves.easeInOutCubic.transform(_controller.value);
              return Column(mainAxisSize: MainAxisSize.min, children: [
                SizedBox(width: 180, height: 180,
                  child: CustomPaint(painter: _AuroraMarkPainter(progress: t))),
                const SizedBox(height: 12),
                const Text('NAVAYI', style: TextStyle(fontSize: 28, letterSpacing: 8,
                  fontWeight: FontWeight.w600, color: Color(0xFFF2F0FF))),
                const SizedBox(height: 10),
                const Text('YOUR INNER UNIVERSE', style: TextStyle(fontSize: 10,
                  letterSpacing: 3.2, color: Color(0xFFB7B6D8))),
              ]);
            },
          ),
        ),
      ),
    );
  }
}

class _AuroraMarkPainter extends CustomPainter {
  _AuroraMarkPainter({required this.progress});
  final double progress;
  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final radius = size.width * (.12 + .31 * progress);
    final glow = Paint()..shader = const RadialGradient(colors: [
      Color(0x8857E4D2), Color(0x443F72D8), Color(0x003F72D8),
    ]).createShader(Rect.fromCircle(center: c, radius: size.width * .49));
    canvas.drawCircle(c, size.width * .49, glow);
    final ring = Paint()..style = PaintingStyle.stroke..strokeWidth = 2.8
      ..shader = const SweepGradient(colors: [
        Color(0xFF6FE8D2), Color(0xFF9B8BFF), Color(0xFF5C9EDB), Color(0xFF6FE8D2),
      ]).createShader(Rect.fromCircle(center: c, radius: radius));
    canvas.drawCircle(c, radius, ring);
    final wave = Path();
    for (var i = 0; i <= 100; i++) {
      final x = size.width * .17 + size.width * .66 * i / 100;
      final y = c.dy + math.sin(i / 100 * math.pi * 3 + progress * math.pi * 2) * size.height * .075;
      if (i == 0) { wave.moveTo(x, y); } else { wave.lineTo(x, y); }
    }
    final wavePaint = Paint()..style = PaintingStyle.stroke..strokeWidth = 3.2
      ..strokeCap = StrokeCap.round..color = const Color(0xFF9BEBDD).withValues(alpha: .25 + .75 * progress);
    canvas.drawPath(wave, wavePaint);
    final dot = Paint()..color = const Color(0xFFE6FFF9);
    canvas.drawCircle(Offset(c.dx + math.cos(progress * math.pi * 2) * radius, c.dy), 3.5, dot);
  }
  @override
  bool shouldRepaint(covariant _AuroraMarkPainter oldDelegate) => oldDelegate.progress != progress;
}
