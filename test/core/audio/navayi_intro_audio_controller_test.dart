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
  Future<void> setVolume(double value) async {
    volume = value;
  }

  @override
  Future<void> setAsset(String path) async {
    setAssetCalls++;
    asset = path;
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
    expect(fake.asset, 'assets/audio/1000006329 (1).mp3');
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

  test('starts automatically with the original asset and fixed intro volume', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.startIntroSequence();

    expect(fake.asset, 'assets/audio/1000006329 (1).mp3');
    expect(fake.playCalls, 1);
    expect(fake.playing, isTrue);
    expect(fake.volume, .65);
    expect(controller.currentVolume, .65);

    await controller.stopMusicImmediately();
    controller.dispose();
  });

  test('lifecycle pause and resume keeps the loaded track position', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.startIntroSequence();
    await controller.pauseForLifecycle();
    expect(fake.playing, isFalse);
    await controller.resumeAfterLifecycle();

    expect(fake.setAssetCalls, 1);
    expect(fake.playCalls, 2);
    expect(fake.playing, isTrue);
    await controller.stopMusicImmediately();
    await controller.shutdown();
    controller.dispose();
  });

  test('Stop invalidates an in-flight Play and is serialized after it', () async {
    final fake = FakeNavayiAudioPlayerPort()..playGate = Completer<void>();
    final controller = NavayiIntroAudioController(fake);

    final start = controller.startIntroSequence();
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


  test('completion arriving while lifecycle-paused is deferred until resume', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final completions = StreamController<void>();
    final controller = NavayiIntroAudioController(
      fake,
      completionEvents: completions.stream,
    );

    await controller.startIntroSequence();
    await controller.pauseForLifecycle();
    completions.add(null);
    await Future<void>.delayed(const Duration(milliseconds: 20));

    // A stale completion must not start audio while the app is backgrounded.
    expect(fake.playCalls, 1);
    expect(fake.playing, isFalse);

    await controller.resumeAfterLifecycle();
    expect(fake.playCalls, 2);
    expect(fake.playing, isTrue);

    completions.add(null);
    await Future<void>.delayed(const Duration(milliseconds: 20));
    expect(fake.playCalls, 2);
    expect(fake.playing, isFalse);

    await controller.shutdown();
    controller.dispose();
    await completions.close();
  });

  test('two consecutive Stops remain safe', () async {
    final fake = FakeNavayiAudioPlayerPort();
    final controller = NavayiIntroAudioController(fake);
    await controller.startIntroSequence();

    await Future.wait([
      controller.stopMusicImmediately(),
      controller.stopMusicImmediately(),
    ]);

    expect(fake.playing, isFalse);
    expect(fake.stopCalls, greaterThanOrEqualTo(2));
    controller.dispose();
  });
}
