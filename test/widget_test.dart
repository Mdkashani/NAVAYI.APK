import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/features/create/create_studio_screen.dart';

void main() {
  testWidgets('Create Studio exposes emotional check-in and narrator tone', (tester) async {
    await tester.pumpWidget(MaterialApp(
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      home: const Scaffold(body: CreateStudioScreen()),
    ));
    await tester.pumpAndSettle();

    expect(find.text('امشب چه احساسی داری؟'), findsOneWidget);
    expect(find.text('لحن راوی'), findsOneWidget);
    expect(find.text('مادرانه'), findsOneWidget);
    expect(find.text('مضطربم'), findsOneWidget);
  });

  testWidgets('Create Studio shows session duration in minutes', (tester) async {
    await tester.pumpWidget(MaterialApp(
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      home: const Scaffold(body: CreateStudioScreen()),
    ));
    await tester.pumpAndSettle();

    expect(find.text('مدت جلسه آرام‌سازی'), findsOneWidget);
    expect(find.text('15 دقیقه'), findsOneWidget);
  });
}
