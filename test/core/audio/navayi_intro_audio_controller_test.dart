import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/core/audio/navayi_intro_audio_controller.dart';
class FakeNavayiAudioPlayerPort implements NavayiAudioPlayerPort {
  bool playing = false;
  double volume = 0;
  String? asset;
  int playCalls = 0, pauseCalls = 0, stopCalls = 0;
  @override Future<void> play() async { playing = true; playCalls++; }
  @override Future<void> pause() async { playing = false; pauseCalls++; }
  @override Future<void> stop() async { playing = false; stopCalls++; }
  @override Future<void> setVolume(double v) async { volume = v; }
  @override Future<void> setAsset(String p) async { asset = p; }
}
void main() {
  test('does not play unless user enables audio', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final c = NavayiIntroAudioController(fake);
    await c.startIfAllowed(fadeDuration: Duration.zero);
    expect(fake.playCalls, 0);
    c.dispose();
  });
  test('fades in and fades out with bounded volume', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final c = NavayiIntroAudioController(fake);
    await c.setEnabledByUser(true);
    await c.setTargetVolume(2);
    await c.startIfAllowed(fadeDuration: Duration.zero);
    expect(fake.playing, isTrue);
    expect(fake.volume, 1);
    await c.pauseWithFadeOut(fadeDuration: Duration.zero);
    expect(fake.volume, 0);
    expect(fake.pauseCalls, 1);
    await c.stopWithFadeOut(fadeDuration: Duration.zero);
    expect(fake.stopCalls, 1);
    c.dispose();
  });
  test('turning preference off pauses playback', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final c = NavayiIntroAudioController(fake);
    await c.setEnabledByUser(true);
    await c.startIfAllowed(fadeDuration: Duration.zero);
    await c.setEnabledByUser(false);
    expect(fake.playing, isFalse);
    c.dispose();
  });
}
