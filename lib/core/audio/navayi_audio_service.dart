import 'package:just_audio/just_audio.dart';

/// Owns one player instance. Never loops the welcome track.
class NavayiAudioService {
  NavayiAudioService() : _player = AudioPlayer();
  final AudioPlayer _player;
  AudioPlayer get player => _player;

  Future<void> playAsset(String path) async {
    await _player.setLoopMode(LoopMode.off);
    await _player.setAsset(path);
    await _player.play();
  }

  Future<void> playWelcomeOnce() => playAsset('assets/audio/navayi_intro.mp3');
  Future<void> pause() => _player.pause();
  Future<void> resume() => _player.play();
  Future<void> stop() => _player.stop();
  Future<void> dispose() => _player.dispose();
}