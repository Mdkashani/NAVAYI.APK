import 'dart:async';
import 'package:just_audio/just_audio.dart';

/// Owns the splash welcome player. The intro never loops.
class NavayiAudioService {
  NavayiAudioService() : _player = AudioPlayer();
  final AudioPlayer _player;
  AudioPlayer get player => _player;

  Future<void> playAsset(String path) async {
    await _player.setLoopMode(LoopMode.off);
    await _player.setVolume(1);
    await _player.setAsset(path);
    unawaited(_player.play());
  }

  Future<void> playWelcomeOnce() => playAsset('assets/audio/1000006329 (1).mp3');

  Future<void> fadeOutAndStop({Duration duration = const Duration(milliseconds: 600)}) async {
    if (!_player.playing) {
      await _player.stop();
      return;
    }
    const steps = 12;
    final delay = Duration(milliseconds: duration.inMilliseconds ~/ steps);
    for (var i = steps - 1; i >= 0; i--) {
      if (!_player.playing) break;
      await _player.setVolume(i / steps);
      await Future<void>.delayed(delay);
    }
    await _player.stop();
    await _player.setVolume(1);
  }

  Future<void> pause() => _player.pause();
  Future<void> resume() => _player.processingState == ProcessingState.completed ? Future<void>.value() : _player.play();
  Future<void> stop() => _player.stop();
  Future<void> dispose() => _player.dispose();
}
