import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class NavayiColors {
  static const midnight = Color(0xFF090B20);
  static const cosmicPurple = Color(0xFF241448);
  static const auroraViolet = Color(0xFF6545B9);
  static const livingTeal = Color(0xFF20C6C1);
  static const warmGold = Color(0xFFE5B982);
  static const surface = Color(0xFF11152D);
  static const elevated = Color(0xFF1B1B3B);
  static const indigo = Color(0xFF6545B9);
  static const violet = Color(0xFFB18AF8);
  static const textPrimary = Color(0xFFF4F2FF);
  static const textSecondary = Color(0xFFAAAFC8);
}

class NavayiTheme {
  static ThemeData dark({Locale locale = const Locale('fa')}) {
    final scheme = ColorScheme.fromSeed(
      seedColor: NavayiColors.indigo,
      brightness: Brightness.dark,
      surface: NavayiColors.surface,
    );
    final base = ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: scheme,
      scaffoldBackgroundColor: NavayiColors.midnight,
    );
    final code = locale.languageCode;
    final textTheme = code == 'fa'
        ? GoogleFonts.vazirmatnTextTheme(base.textTheme)
        : code == 'ar'
            ? GoogleFonts.notoSansArabicTextTheme(base.textTheme)
            : (code == 'zh' || code == 'hi' || code == 'ko')
                ? GoogleFonts.notoSansTextTheme(base.textTheme)
                : GoogleFonts.manropeTextTheme(base.textTheme);
    return base.copyWith(
      textTheme: textTheme.apply(fontSizeFactor: 1.0, bodyColor: NavayiColors.textPrimary, displayColor: NavayiColors.textPrimary),
      primaryTextTheme: textTheme,
      visualDensity: VisualDensity.adaptivePlatformDensity,
      cardTheme: CardThemeData(
        color: NavayiColors.surface.withValues(alpha: .88),
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: BorderSide(color: Colors.white.withValues(alpha: .07)),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white.withValues(alpha: .035),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 17),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(15),
          borderSide: BorderSide(color: Colors.white.withValues(alpha: .12)),
        ),
      ),
    );
  }
}
