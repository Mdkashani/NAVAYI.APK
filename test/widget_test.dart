import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/widgets.dart';
import 'package:navayi/core/theme/navayi_theme.dart';

void main() {
  test('NAVAYI creates a dark theme for Persian and Latin locales', () {
    expect(
      NavayiTheme.dark(locale: const Locale('fa')).brightness,
      Brightness.dark,
    );
    expect(
      NavayiTheme.dark(locale: const Locale('en')).brightness,
      Brightness.dark,
    );
  });
}
