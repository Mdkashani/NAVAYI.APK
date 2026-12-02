import 'dart:async';
import 'package:flutter/foundation.dart';

abstract class NavayiAudioPlayerPort {
  Future<void> play();
  Future<void> pause();
  Future<void> stop();
  Future<void> setVolume(double volume);
  Future<void> setAsset(String assetPath);
}

class NavayiIntroAudioController extends ChangeNotifier {
  NavayiIntroAudioController(this.player, {this.assetPath = 'assets/audio/1000006329 (1).mp3'});
  final NavayiAudioPlayerPort player;
  final String assetPath;
  bool _enabled = false;
  bool _playing = false;
  double _targetVolume = .65;
  double _currentVolume = 0;
  bool get enabledByUser => _enabled;
  bool get isPlaying => _playing;
  double get targetVolume => _targetVolume;
  double get currentVolume => _currentVolume;

  Future<void> setEnabledByUser(bool value) async {
    _enabled = value;
    if (!value) {
      await pauseWithFadeOut();
    }
    notifyListeners();
  }

  Future<void> startIfAllowed({Duration fadeDuration = const Duration(milliseconds: 700)}) async {
    if (!_enabled) return;
    await player.setAsset(assetPath);
    _playing = true;
    await player.setVolume(0);
    await player.play();
    await _fadeTo(_targetVolume, fadeDuration);
    notifyListeners();
  }

  Future<void> pauseWithFadeOut({Duration fadeDuration = const Duration(milliseconds: 450)}) async {
    if (!_playing) return;
    await _fadeTo(0, fadeDuration);
    await player.pause();
    _playing = false;
    notifyListeners();
  }

  Future<void> stopWithFadeOut({Duration fadeDuration = const Duration(milliseconds: 450)}) async {
    if (_playing) await _fadeTo(0, fadeDuration);
    await player.stop();
    _playing = false;
    _currentVolume = 0;
    notifyListeners();
  }

  Future<void> togglePlayPause() async {
    if (_playing) {
      await pauseWithFadeOut();
    } else {
      await startIfAllowed();
    }
  }

  Future<void> setTargetVolume(double value) async {
    _targetVolume = value.clamp(0.0, 1.0).toDouble();
    if (_playing) {
      _currentVolume = _targetVolume;
      await player.setVolume(_currentVolume);
    }
    notifyListeners();
  }

  Future<void> _fadeTo(double target, Duration duration) async {
    final start = _currentVolume;
    const steps = 10;
    final delay = Duration(milliseconds: (duration.inMilliseconds / steps).round());
    for (var i = 1; i <= steps; i++) {
      _currentVolume = (start + (target - start) * i / steps).clamp(0.0, 1.0).toDouble();
      await player.setVolume(_currentVolume);
      if (i < steps && delay > Duration.zero) await Future<void>.delayed(delay);
    }
  }
}
