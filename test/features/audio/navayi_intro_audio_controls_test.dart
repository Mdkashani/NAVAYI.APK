import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/core/audio/navayi_intro_audio_controller.dart';
import 'package:navayi/features/audio/navayi_intro_audio_controls.dart';
class _FakePort implements NavayiAudioPlayerPort {
  bool playing = false;
  @override Future<void> play() async { playing = true; }
  @override Future<void> pause() async { playing = false; }
  @override Future<void> stop() async { playing = false; }
  @override Future<void> setVolume(double volume) async {}
  @override Future<void> setAsset(String assetPath) async {}
}
void main() {
  testWidgets('audio remains opt-in and controls react to enable switch', (tester) async {
    final controller = NavayiIntroAudioController(_FakePort());
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: NavayiIntroAudioControls(controller: controller))));
    expect(tester.widget<IconButton>(find.byType(IconButton).first).onPressed, isNull);
    await tester.tap(find.byType(SwitchListTile));
    await tester.pump();
    expect(controller.enabledByUser, isTrue);
    await tester.tap(find.byType(IconButton).first);
    await tester.pumpAndSettle();
    expect(controller.isPlaying, isTrue);
    await controller.dispose();
  });
}
