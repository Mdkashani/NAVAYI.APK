import 'dart:async';
import 'package:flutter_test/flutter_test.dart';
import 'package:navayi/core/audio/navayi_intro_audio_controller.dart';

class FakeNavayiAudioPlayerPort implements NavayiAudioPlayerPort {
  bool playing = false;
  double volume = 0;
  String? asset;
  int playCalls = 0, pauseCalls = 0, stopCalls = 0, setAssetCalls = 0;
  Completer<void>? playGate;

  @override
  Future<void> play() async {
    playCalls++;
    await playGate?.future;
    playing = true;
  }

  @override
  Future<void> pause() async {
    playing = false;
    pauseCalls++;
  }

  @override
  Future<void> stop() async {
    playing = false;
    stopCalls++;
  }

  @override
  Future<void> setVolume(double v) async {
    volume = v;
  }

  @override
  Future<void> setAsset(String p) async {
    setAssetCalls++;
    asset = p;
  }
}

void main() {
  test('intro sequence plays exactly twice then stops on natural completion', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final completions = StreamController<void>();
    final controller = NavayiIntroAudioController(
      fake,
      completionEvents: completions.stream,
    );
    await controller.startIntroSequence();
    expect(fake.playCalls, 1);
    completions.add(null);
    await Future<void>.delayed(const Duration(milliseconds: 20));
    expect(fake.playCalls, 2);
    completions.add(null);
    await Future<void>.delayed(const Duration(milliseconds: 20));
    expect(fake.playCalls, 2);
    expect(fake.playing, isFalse);
    expect(fake.stopCalls, greaterThanOrEqualTo(2));
    await controller.shutdown();
    controller.dispose();
    await completions.close();
  });

  test('does not play unless user enables music', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.startIfAllowed();
    expect(fake.playCalls, 0);
    controller.dispose();
  });

  test('plays the original asset without a fade and clamps volume', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.setEnabledByUser(true);
    await controller.setTargetVolume(2);
    await controller.startIfAllowed();

    expect(fake.asset, 'assets/audio/1000006329 (1).mp3');
    expect(fake.playing, isTrue);
    expect(fake.volume, 1);
    expect(controller.currentVolume, 1);

    await controller.pause();
    expect(fake.playing, isFalse);
    expect(fake.pauseCalls, 1);
    expect(fake.volume, 0);

    await controller.stopMusicImmediately();
    expect(fake.stopCalls, 1);
    controller.dispose();
  });

  test('Pause and resume keeps the loaded track position', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.setEnabledByUser(true);
    await controller.startIfAllowed();
    await controller.pause();
    await controller.startIfAllowed();

    expect(fake.setAssetCalls, 1);
    expect(fake.playCalls, 2);
    expect(fake.playing, isTrue);
    await controller.shutdown();
    controller.dispose();
  });

  test('Stop invalidates an in-flight Play and is serialized after it', () async {
    final fake = FakeNavayiAudioPlayerPort()..playGate = Completer<void>();
    final controller = NavayiIntroAudioController(fake);
    await controller.setEnabledByUser(true);

    final start = controller.startIfAllowed();
    await Future<void>.delayed(Duration.zero);
    final stop = controller.stopMusicImmediately();
    fake.playGate!.complete();
    await Future.wait([start, stop]);

    expect(controller.isPlaying, isFalse);
    expect(fake.playing, isFalse);
    expect(fake.stopCalls, greaterThanOrEqualTo(1));
    controller.dispose();
  });

  test('lifecycle resume continues the same intro play instead of counting a second play', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final completions = StreamController<void>();
    final controller = NavayiIntroAudioController(
      fake,
      completionEvents: completions.stream,
    );
    await controller.startIntroSequence();
    expect(fake.playCalls, 1);

    await controller.pauseForLifecycle();
    expect(fake.playing, isFalse);
    await controller.resumeAfterLifecycle();
    expect(fake.playing, isTrue);
    expect(fake.playCalls, 2);

    completions.add(null);
    await Future<void>.delayed(const Duration(milliseconds: 20));
    expect(fake.playCalls, 3);

    await controller.stopMusicImmediately();
    await controller.resumeAfterLifecycle();
    expect(fake.playing, isFalse);

    await controller.shutdown();
    controller.dispose();
    await completions.close();
  });

  test('two consecutive Stops remain safe', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.setEnabledByUser(true);

    await Future.wait([
      controller.stopMusicImmediately(),
      controller.stopMusicImmediately(),
    ]);

    expect(fake.playing, isFalse);
    expect(fake.stopCalls, 2);
    controller.dispose();
  });

  test('disabling music pauses playback immediately', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.setEnabledByUser(true);
    await controller.startIfAllowed();

    await controller.setEnabledByUser(false);

    expect(fake.playing, isFalse);
    expect(fake.pauseCalls, 1);
    expect(controller.enabledByUser, isFalse);
    controller.dispose();
  });
}
