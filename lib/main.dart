import 'package:flutter/material.dart';
import 'app/navayi_app.dart';
import 'core/backend/navayi_backend.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // Backend failure must not prevent the local onboarding experience from opening.
  try {
    await NavayiBackend.initialize();
  } catch (error) {
    debugPrint('NAVAYI backend unavailable: $error');
  }
  runApp(const NavayiApp());
}
