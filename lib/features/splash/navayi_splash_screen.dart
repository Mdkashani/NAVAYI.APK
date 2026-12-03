import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../core/brand/navayi_brand_mark.dart';

class NavayiSplashScreen extends StatefulWidget {
  const NavayiSplashScreen({super.key, required this.onReady});
  final VoidCallback onReady;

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
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 3400),
    )..addStatusListener((status) {
      if (status == AnimationStatus.completed && !_completed) {
        _completed = true;
        widget.onReady();
      }
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || _completed) return;
      if (MediaQuery.maybeOf(context)?.disableAnimations ?? false) {
        _completed = true;
        widget.onReady();
      } else {
        _controller.forward();
      }
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF070B19),
      body: AnimatedBuilder(
        animation: _controller,
        builder: (context, _) {
          final t = Curves.easeInOutCubic.transform(_controller.value);
          final markIn = Curves.easeOutBack.transform((t / .58).clamp(0.0, 1.0).toDouble());
          final wordIn = Curves.easeOutCubic.transform(((t - .38) / .32).clamp(0.0, 1.0).toDouble());
          final lineIn = Curves.easeInOut.transform(((t - .72) / .22).clamp(0.0, 1.0).toDouble());
          return Stack(
            fit: StackFit.expand,
            children: [
              CustomPaint(painter: _CosmicBackdropPainter(progress: t)),
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: RadialGradient(
                      center: const Alignment(0, -.12),
                      radius: 1.05,
                      colors: [
                        const Color(0xFF29305D).withValues(alpha: .78),
                        const Color(0xFF10172D).withValues(alpha: .92),
                        const Color(0xFF070B19),
                      ],
                      stops: const [0, .48, 1],
                    ),
                  ),
                ),
              ),
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Transform.scale(
                      scale: .58 + .42 * markIn,
                      child: Opacity(
                        opacity: (t / .16).clamp(0.0, 1.0).toDouble(),
                        child: SizedBox(
                          width: 204,
                          height: 204,
                          child: CustomPaint(
                            painter: _OpeningPortalPainter(progress: t),
                            child: Center(
                              child: NavayiBrandMark(size: 112, progress: t),
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Opacity(
                      opacity: wordIn,
                      child: Transform.translate(
                        offset: Offset(0, 12 * (1 - wordIn)),
                        child: const Text(
                          'NAVAYI',
                          style: TextStyle(
                            color: Color(0xFFF4F3FF),
                            fontSize: 29,
                            height: 1.2,
                            letterSpacing: 8.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 9),
                    Opacity(
                      opacity: wordIn * .88,
                      child: const Text(
                        'YOUR INNER UNIVERSE',
                        style: TextStyle(
                          color: Color(0xFFB7C4E0),
                          fontSize: 9,
                          letterSpacing: 3.2,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                    const SizedBox(height: 38),
                    SizedBox(
                      width: 92,
                      height: 2,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: lineIn,
                          backgroundColor: Colors.white.withValues(alpha: .08),
                          valueColor: const AlwaysStoppedAnimation(Color(0xFF79E7D5)),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              Positioned(
                bottom: 34,
                left: 0,
                right: 0,
                child: Opacity(
                  opacity: (t * 1.6).clamp(0.0, .7).toDouble(),
                  child: const Text(
                    'A QUIETER WAY IN',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: Color(0xFF7583A9),
                      fontSize: 8,
                      letterSpacing: 2.4,
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _CosmicBackdropPainter extends CustomPainter {
  const _CosmicBackdropPainter({required this.progress});
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final points = <Offset>[
      const Offset(.12, .17), const Offset(.81, .12), const Offset(.23, .73),
      const Offset(.9, .68), const Offset(.69, .31), const Offset(.08, .48),
      const Offset(.52, .87), const Offset(.38, .1), const Offset(.94, .39),
      const Offset(.16, .89), const Offset(.77, .91), const Offset(.49, .24),
    ];
    for (var i = 0; i < points.length; i++) {
      final p = points[i];
      final pulse = .35 + .35 * math.sin(progress * math.pi * 2 + i * 1.7);
      final paint = Paint()..color = const Color(0xFFB8D7F5).withValues(alpha: pulse);
      canvas.drawCircle(Offset(p.dx * size.width, p.dy * size.height),
        i % 4 == 0 ? 1.7 : 1.0, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _CosmicBackdropPainter oldDelegate) =>
      oldDelegate.progress != progress;
}

class _OpeningPortalPainter extends CustomPainter {
  const _OpeningPortalPainter({required this.progress});
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final radius = size.width * (.27 + .08 * Curves.easeOutCubic.transform(progress));
    final glow = Paint()
      ..shader = RadialGradient(colors: [
        const Color(0x7759E8D4).withValues(alpha: .2 + .25 * progress),
        const Color(0x003D6DBA),
      ]).createShader(Rect.fromCircle(center: c, radius: size.width * .49));
    canvas.drawCircle(c, size.width * .49, glow);

    final ringRect = Rect.fromCircle(center: c, radius: radius);
    final ring = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2
      ..shader = const SweepGradient(colors: [
        Color(0x006FE8D2), Color(0xFF6FE8D2), Color(0xFF9D8DFF),
        Color(0xFFB5D9F0), Color(0x006FE8D2),
      ]).createShader(ringRect);
    canvas.drawArc(ringRect, -math.pi / 2 + progress * .7,
      math.pi * 1.78 * progress, false, ring);

    final orbitRect = Rect.fromCircle(center: c, radius: radius * 1.2);
    canvas.drawArc(orbitRect, math.pi * .15 - progress * .9,
      math.pi * 1.05 * progress, false,
      Paint()..style = PaintingStyle.stroke..strokeWidth = .7
        ..color = const Color(0x667F9BE5));
  }

  @override
  bool shouldRepaint(covariant _OpeningPortalPainter oldDelegate) =>
      oldDelegate.progress != progress;
}
