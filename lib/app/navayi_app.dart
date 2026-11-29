import 'package:flutter/material.dart';
import '../core/theme/navayi_theme.dart';
import '../features/home/home_screen.dart';
import '../features/splash/navayi_splash_screen.dart';

class NavayiApp extends StatelessWidget {
  const NavayiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NAVAYI',
      debugShowCheckedModeBanner: false,
      theme: NavayiTheme.dark(),
      home: const NavayiSplashScreen(),
      routes: {'/home': (_) => const HomeScreen()},
    );
  }
}
