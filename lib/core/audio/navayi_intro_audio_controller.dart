import 'dart:async';
import 'package:flutter/foundation.dart';

abstract class NavayiAudioPlayerPort {
  Future<void> play();
  Future<void> pause();
  Future<void> stop();
  Future<void> setVolume(double volume);
  Future<void> setAsset(String assetPath);
}

/// Serializes all commands sent to the music player. A Stop invalidates any
/// queued start and is executed immediately after the current platform call.
class NavayiIntroAudioController extends ChangeNotifier {
  NavayiIntroAudioController(
    this.player, {
    this.assetPath = 'assets/audio/1000006329 (1).mp3',
    Stream<void>? completionEvents,
  }) {
    _completionSubscription = completionEvents?.listen((_) {
      unawaited(_handleNaturalCompletion());
    });
  }

  final NavayiAudioPlayerPort player;
  final String assetPath;

  bool _enabled = false;
  bool _playing = false;
  bool _disposed = false;
  bool _shutdownStarted = false;
  bool _sourceLoaded = false;
  bool _introSequenceActive = false;
  bool _lifecyclePaused = false;
  int _introPlaysStarted = 0;
  StreamSubscription<void>? _completionSubscription;
  double _targetVolume = .65;
  double _currentVolume = 0;
  int _generation = 0;
  Future<void> _operationTail = Future<void>.value();

  bool get enabledByUser => _enabled;
  bool get isPlaying => _playing;
  double get targetVolume => _targetVolume;
  double get currentVolume => _currentVolume;

  bool _isCurrent(int generation) =>
      !_disposed && !_shutdownStarted && _enabled && generation == _generation;

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  Future<void> _enqueue(Future<void> Function() operation) {
    final next = _operationTail.then((_) => operation());
    _operationTail = next.catchError((Object error, StackTrace stackTrace) {
      debugPrint('NAVAYI audio command failed: $error');
    });
    return next;
  }

  Future<void> setEnabledByUser(bool value) async {
    if (_disposed || _enabled == value) return;
    _enabled = value;
    if (value) {
      _notify();
    } else {
      await pause();
    }
  }

  Future<void> startIntroSequence() async {
    if (_disposed || _shutdownStarted || _introSequenceActive) return;
    _introSequenceActive = true;
    _introPlaysStarted = 0;
    await setEnabledByUser(true);
    await startIfAllowed();
  }

  Future<void> _handleNaturalCompletion() async {
    if (_disposed || _shutdownStarted || !_introSequenceActive) return;
    _playing = false;
    _currentVolume = 0;
    _notify();
    if (_introPlaysStarted < 2 && _enabled) {
      await _enqueue(() async {
        await player.stop();
        _sourceLoaded = false;
      });
      await startIfAllowed();
    } else {
      _introSequenceActive = false;
      await _enqueue(() async {
        await player.stop();
        _sourceLoaded = false;
        await player.setVolume(0);
      });
    }
  }

  Future<void> pauseForLifecycle() async {
    if (_disposed || _shutdownStarted) return;
    _lifecyclePaused = _introSequenceActive && _playing;
    await pause();
  }

  Future<void> resumeAfterLifecycle() async {
    if (!_lifecyclePaused || !_introSequenceActive || !_enabled ||
        _disposed || _shutdownStarted) return;
    await startIfAllowed();
  }

  Future<void> startIfAllowed() async {
    if (!_enabled || _disposed || _shutdownStarted || _playing) return;
    final generation = ++_generation;
    await _enqueue(() async {
      if (!_isCurrent(generation)) return;
      if (!_sourceLoaded) {
        await player.setAsset(assetPath);
        _sourceLoaded = true;
      }
      if (!_isCurrent(generation)) return;
      await player.setVolume(_targetVolume);
      if (_introSequenceActive && !_lifecyclePaused) _introPlaysStarted++;
      await player.play();
      _lifecyclePaused = false;
      if (!_isCurrent(generation)) {
        await player.stop();
        _sourceLoaded = false;
        return;
      }
      _playing = true;
      _currentVolume = _targetVolume;
      _notify();
    });
  }

  Future<void> pause() async {
    if (_disposed || _shutdownStarted) return;
    ++_generation;
    _playing = false;
    _currentVolume = 0;
    _notify();
    await _enqueue(() async {
      await player.pause();
      await player.setVolume(0);
    });
  }

  /// Stops playback and resets the current media position without a fade.
  Future<void> stopMusicImmediately() async {
    if (_disposed || _shutdownStarted) return;
    ++_generation;
    _introSequenceActive = false;
    _lifecyclePaused = false;
    _playing = false;
    _currentVolume = 0;
    _notify();
    await _enqueue(() async {
      await player.stop();
      _sourceLoaded = false;
      await player.setVolume(0);
    });
  }

  Future<void> togglePlayPause() =>
      _playing ? pause() : startIfAllowed();

  Future<void> setTargetVolume(double value) async {
    if (_disposed || _shutdownStarted) return;
    _targetVolume = value.clamp(0.0, 1.0).toDouble();
    final generation = _generation;
    if (_playing) {
      _currentVolume = _targetVolume;
      await _enqueue(() async {
        if (!_disposed && !_shutdownStarted && _playing &&
            generation == _generation) {
          await player.setVolume(_targetVolume);
        }
      });
    }
    _notify();
  }

  /// Called by the owning widget before disposing the underlying adapter.
  Future<void> shutdown() async {
    if (_shutdownStarted) return;
    _shutdownStarted = true;
    ++_generation;
    _playing = false;
    _currentVolume = 0;
    await _completionSubscription?.cancel();
    await _enqueue(() async {
      await player.stop();
      _sourceLoaded = false;
      await player.setVolume(0);
    });
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}
