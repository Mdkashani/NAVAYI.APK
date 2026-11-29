import 'package:flutter/material.dart';

class NavayiColors {
  static const midnight = Color(0xFF080B1B);
  static const surface = Color(0xFF11172D);
  static const elevated = Color(0xFF1A2140);
  static const indigo = Color(0xFF7775F8);
  static const violet = Color(0xFFB18AF8);
  static const textPrimary = Color(0xFFF4F2FF);
  static const textSecondary = Color(0xFFAAAFC8);
}

class NavayiTheme {
  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: NavayiColors.indigo,
      brightness: Brightness.dark,
      surface: NavayiColors.surface,
    );
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: scheme,
      scaffoldBackgroundColor: NavayiColors.midnight,
      fontFamily: 'Roboto',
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
    );
  }
}
