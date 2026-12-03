import 'dart:math' as math;
import 'package:flutter/material.dart';

/// NAVAYI's master symbol: a resonant core held by three orbital paths.
/// Kept vector-based so the same identity stays crisp from app icon to web.
class NavayiBrandMark extends StatelessWidget {
  const NavayiBrandMark({super.key, this.size = 48, this.progress = 1});
  final double size;
  final double progress;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: size,
    height: size,
    child: CustomPaint(painter: _NavayiMarkPainter(progress: progress.clamp(0.0, 1.0).toDouble())),
  );
}

class NavayiBrandLockup extends StatelessWidget {
  const NavayiBrandLockup({super.key, this.compact = false, this.subtitle});
  final bool compact;
  final String? subtitle;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      NavayiBrandMark(size: compact ? 34 : 46),
      SizedBox(width: compact ? 8 : 11),
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('NAVAYI', style: TextStyle(
            color: const Color(0xFFF4F2FF),
            fontSize: compact ? 15 : 20,
            height: 1,
            letterSpacing: compact ? 2.8 : 4.2,
            fontWeight: FontWeight.w700,
          )),
          if (!compact || subtitle != null) ...[
            const SizedBox(height: 4),
            Text(subtitle ?? 'YOUR INNER UNIVERSE', style: TextStyle(
              color: const Color(0xFF9FA9CB),
              fontSize: compact ? 7 : 8,
              letterSpacing: compact ? 1.15 : 1.8,
              fontWeight: FontWeight.w500,
            )),
          ],
        ],
      ),
    ],
  );
}

class _NavayiMarkPainter extends CustomPainter {
  const _NavayiMarkPainter({required this.progress});
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final unit = size.shortestSide;
    final p = progress;
    final bounds = Rect.fromCircle(center: c, radius: unit * .43);

    final halo = Paint()
      ..shader = RadialGradient(
        colors: [
          const Color(0x665DE8D6).withValues(alpha: .25 + .35 * p),
          const Color(0x333C73C9),
          const Color(0x003C73C9),
        ],
      ).createShader(Rect.fromCircle(center: c, radius: unit * .49));
    canvas.drawCircle(c, unit * .49, halo);

    final orbitPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = unit * .018
      ..strokeCap = StrokeCap.round
      ..shader = const SweepGradient(
        colors: [
          Color(0x006FE8D2), Color(0xFF6FE8D2),
          Color(0xFF9C8CFF), Color(0xFF7AA9E8),
          Color(0x006FE8D2),
        ],
      ).createShader(bounds);
    canvas.drawArc(bounds, -.55, math.pi * 1.72, false, orbitPaint);
    canvas.drawArc(bounds.deflate(unit * .075), math.pi * .18, math.pi * 1.48, false,
      Paint()..style = PaintingStyle.stroke..strokeWidth = unit * .009
        ..color = const Color(0x887C8CEB));
    canvas.drawArc(bounds.deflate(unit * .15), math.pi * 1.12, math.pi * .9, false,
      Paint()..style = PaintingStyle.stroke..strokeWidth = unit * .008
        ..color = const Color(0x6683D8D0));

    final coreRadius = unit * (.145 + .018 * p);
    final core = Paint()
      ..shader = const RadialGradient(colors: [
        Color(0xFFF0FFF9), Color(0xFF83E9D7), Color(0xFF6574CF),
      ]).createShader(Rect.fromCircle(center: c, radius: coreRadius));
    canvas.drawCircle(c, coreRadius, core);

    final wave = Path();
    const samples = 64;
    for (var i = 0; i <= samples; i++) {
      final x = c.dx - unit * .19 + unit * .38 * i / samples;
      final envelope = .35 + .65 * math.sin(math.pi * i / samples);
      final y = c.dy + math.sin(i / samples * math.pi * 4) * unit * .045 * envelope;
      if (i == 0) { wave.moveTo(x, y); } else { wave.lineTo(x, y); }
    }
    canvas.drawPath(wave, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = unit * .025
      ..strokeCap = StrokeCap.round
      ..color = const Color(0xFF10243A));

    final nodes = [
      Offset(c.dx + math.cos(-.62 + p * .25) * unit * .43, c.dy + math.sin(-.62 + p * .25) * unit * .43),
      Offset(c.dx + math.cos(2.45 + p * .25) * unit * .43, c.dy + math.sin(2.45 + p * .25) * unit * .43),
      Offset(c.dx + math.cos(4.5 + p * .25) * unit * .43, c.dy + math.sin(4.5 + p * .25) * unit * .43),
    ];
    for (var i = 0; i < nodes.length; i++) {
      canvas.drawCircle(nodes[i], unit * .028, Paint()
        ..color = i == 0 ? const Color(0xFFFFD8A1) : const Color(0xFFB4FFF0));
      canvas.drawCircle(nodes[i], unit * .055, Paint()
        ..color = const Color(0x4478E9D8));
    }
  }

  @override
  bool shouldRepaint(covariant _NavayiMarkPainter oldDelegate) =>
      oldDelegate.progress != progress;
}
