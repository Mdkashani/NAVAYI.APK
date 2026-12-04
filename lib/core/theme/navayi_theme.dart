import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class NavayiSpacing {
  static const page = 18.0;
  static const section = 24.0;
  static const card = 16.0;
  static const compact = 8.0;
}

class NavayiRadii {
  static const card = 24.0;
  static const panel = 18.0;
  static const control = 15.0;
  static const pill = 999.0;
}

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
          borderRadius: BorderRadius.circular(NavayiRadii.card),
          side: BorderSide(color: Colors.white.withValues(alpha: .07)),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size(0, 48),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
          backgroundColor: NavayiColors.indigo, foregroundColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.control)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(0, 46), foregroundColor: NavayiColors.textPrimary,
          side: BorderSide(color: NavayiColors.violet.withValues(alpha: .42)),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.control)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(foregroundColor: NavayiColors.violet,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.control))),
      ),
      chipTheme: base.chipTheme.copyWith(
        backgroundColor: NavayiColors.surface, selectedColor: NavayiColors.cosmicPurple,
        side: BorderSide(color: Colors.white.withValues(alpha: .10)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.pill)),
        labelStyle: const TextStyle(color: NavayiColors.textPrimary, fontSize: 12),
        secondaryLabelStyle: const TextStyle(color: NavayiColors.textPrimary, fontSize: 12),
      ),
      navigationBarTheme: NavigationBarThemeData(
        height: 72, backgroundColor: NavayiColors.midnight, indicatorColor: NavayiColors.cosmicPurple,
        labelTextStyle: WidgetStateProperty.resolveWith((states) => TextStyle(
          fontSize: 10, fontWeight: states.contains(WidgetState.selected) ? FontWeight.w700 : FontWeight.w500,
          color: states.contains(WidgetState.selected) ? NavayiColors.warmGold : NavayiColors.textSecondary)),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: NavayiColors.surface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.card)),
        titleTextStyle: const TextStyle(color: NavayiColors.textPrimary, fontSize: 19, fontWeight: FontWeight.w700),
        contentTextStyle: const TextStyle(color: NavayiColors.textSecondary, height: 1.45),
      ),
      bottomSheetTheme: const BottomSheetThemeData(backgroundColor: NavayiColors.surface, modalBackgroundColor: NavayiColors.surface, showDragHandle: true),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating, backgroundColor: NavayiColors.elevated,
        contentTextStyle: const TextStyle(color: NavayiColors.textPrimary, fontSize: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(NavayiRadii.control)),
      ),
      sliderTheme: base.sliderTheme.copyWith(
        activeTrackColor: NavayiColors.livingTeal, inactiveTrackColor: Colors.white12,
        thumbColor: NavayiColors.violet, overlayColor: NavayiColors.violet.withValues(alpha: .12),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white.withValues(alpha: .035),
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 17),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(NavayiRadii.control),
          borderSide: BorderSide(color: Colors.white.withValues(alpha: .12)),
        ),
      ),
    );
  }
}
