import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/features/create/create_studio_screen.dart';
import 'package:navayi/features/explore/navayi_explore_screen.dart';
import 'package:navayi/core/i18n/navayi_locale.dart';
import 'package:navayi/l10n/generated/app_localizations.dart';

Widget _createScreen(Locale locale) => MaterialApp(
  locale: locale,
  supportedLocales: NavayiLocale.supportedLocales,
  localizationsDelegates: const [
    AppLocalizations.delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
  ],
  home: const Scaffold(body: CreateStudioScreen()),
);

void main() {
  testWidgets('Create Studio exposes emotional check-in and narrator tone', (tester) async {
    tester.view.physicalSize = const Size(430, 1800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_createScreen(const Locale('en')));
    await tester.pumpAndSettle();

    expect(find.text('HOW ARE YOU FEELING?'), findsOneWidget);
    expect(find.text('Anxious'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('NARRATOR TONE'), 300,
      scrollable: find.byType(Scrollable).first);
    expect(find.text('NARRATOR TONE'), findsOneWidget);
    expect(find.text('Motherly'), findsOneWidget);
  });

  testWidgets('Create Studio shows session duration in minutes', (tester) async {
    tester.view.physicalSize = const Size(430, 2200);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_createScreen(const Locale('en')));
    await tester.pumpAndSettle();

    await tester.scrollUntilVisible(find.text('SESSION DURATION'), 400,
      scrollable: find.byType(Scrollable).first);
    expect(find.text('SESSION DURATION'), findsOneWidget);
    expect(find.text('15 minutes'), findsOneWidget);
  });

  testWidgets('Create Studio remains usable on a narrow RTL viewport', (tester) async {
    tester.view.physicalSize = const Size(320, 900);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_createScreen(const Locale('fa')));
    await tester.pumpAndSettle();
    expect(find.text('نوع تجربه'), findsOneWidget);
    expect(find.byType(Directionality), findsWidgets);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Create Studio translates choice labels for Spanish locale', (tester) async {
    tester.view.physicalSize = const Size(430, 1800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_createScreen(const Locale('es', 'MX')));
    await tester.pumpAndSettle();
    expect(find.text('¿CÓMO TE SIENTES?'), findsOneWidget);
    expect(find.text('Ansioso'), findsOneWidget);
    expect(find.text('ELIGE UN AMBIENTE'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Explore cards fit a narrow LTR viewport', (tester) async {
    tester.view.physicalSize = const Size(320, 900);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(MaterialApp(
      locale: const Locale('en'),
      supportedLocales: NavayiLocale.supportedLocales,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: Scaffold(body: NavayiExploreScreen(onUseTemplate: (_) {})),
    ));
    await tester.pumpAndSettle();
    expect(find.text('Deep sleep'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
