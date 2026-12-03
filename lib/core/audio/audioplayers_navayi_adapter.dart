import 'package:audioplayers/audioplayers.dart';
import 'navayi_intro_audio_controller.dart';

/// Single-purpose adapter for NAVAYI's original music track.
/// ReleaseMode.stop guarantees that the track never loops.
class AudioplayersNavayiAdapter implements NavayiAudioPlayerPort {
  AudioplayersNavayiAdapter({AudioPlayer? player})
      : _player = player ?? AudioPlayer();

  final AudioPlayer _player;
  AudioPlayer get player => _player;
  Stream<void> get onPlaybackComplete => _player.onPlayerComplete.map((_) {});

  @override
  Future<void> setAsset(String assetPath) async {
    final normalized =
        assetPath.startsWith('assets/') ? assetPath.substring(7) : assetPath;
    await _player.setSource(AssetSource(normalized));
    await _player.setReleaseMode(ReleaseMode.stop);
  }

  @override
  Future<void> play() => _player.resume();

  @override
  Future<void> pause() => _player.pause();

  @override
  Future<void> stop() => _player.stop();

  @override
  Future<void> setVolume(double volume) =>
      _player.setVolume(volume.clamp(0.0, 1.0).toDouble());

  Future<void> dispose() => _player.dispose();
}
