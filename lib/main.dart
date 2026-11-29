import 'package:flutter/material.dart';
import 'app/navayi_app.dart';
import 'core/backend/navayi_backend.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await NavayiBackend.initialize();
  runApp(const NavayiApp());
}
