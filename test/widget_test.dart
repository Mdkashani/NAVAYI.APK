import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/features/create/create_studio_screen.dart';

Widget _screen() => MaterialApp(
  locale: const Locale('en'),
  supportedLocales: const [Locale('en')],
  home: const Scaffold(body: CreateStudioScreen()),
);

void main() {
  testWidgets('Create Studio exposes emotional check-in and narrator tone', (tester) async {
    await tester.view.setPhysicalSize(const Size(430, 1800));
    await tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_screen());
    await tester.pumpAndSettle();

    expect(find.text('HOW ARE YOU FEELING TONIGHT?'), findsOneWidget);
    expect(find.text('Anxious'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('NARRATOR TONE'), 300, scrollable: find.byType(Scrollable).first);
    expect(find.text('NARRATOR TONE'), findsOneWidget);
    expect(find.text('Motherly'), findsOneWidget);
  });

  testWidgets('Create Studio shows session duration in minutes', (tester) async {
    await tester.view.setPhysicalSize(const Size(430, 2200));
    await tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_screen());
    await tester.pumpAndSettle();

    await tester.scrollUntilVisible(find.text('SESSION DURATION'), 400, scrollable: find.byType(Scrollable).first);
    expect(find.text('SESSION DURATION'), findsOneWidget);
    expect(find.text('15 min'), findsOneWidget);
  });
}
