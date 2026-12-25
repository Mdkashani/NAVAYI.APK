import 'dart:async';
import 'package:flutter/material.dart';
import 'package:just_audio/just_audio.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class ImmersivePlayerScreen extends StatefulWidget {
  const ImmersivePlayerScreen({super.key});

  @override
  State<ImmersivePlayerScreen> createState() => _ImmersivePlayerScreenState();
}

class _ImmersivePlayerScreenState extends State<ImmersivePlayerScreen> with SingleTickerProviderStateMixin {
  final AudioPlayer _player = AudioPlayer();
  late final AnimationController _lightController;
  Timer? _sleepTimer;
  bool _loading = true;
  bool _lightEnabled = true;
  String? _error;
  int? _sleepMinutes;
  double _volume = .72;
  String? _sessionId;
  String? _selectedContentId;
  String _selectedContentType = 'ambient';
  DateTime? _sessionStartedAt;
  StreamSubscription<PlayerState>? _stateSubscription;


  @override
  void initState() {
    super.initState();
    _lightController = AnimationController(vsync: this, duration: const Duration(milliseconds: 2200));
    _prepareAudio();
    _stateSubscription = _player.playerStateStream.listen((state) {
      if (state.playing && _lightEnabled) { _lightController.repeat(reverse: true); }
      else { _lightController.stop(); _lightController.value = 0; }
      if (state.processingState == ProcessingState.completed) {
        _finishSession(completed: true);
      } else if (!state.playing && _sessionId != null) {
        _finishSession(completed: false);
      }
    });
  }

  Future<void> _prepareAudio() async {
    try {
      final items = await NavayiContentService.loadLibrary();
      Map<String, dynamic>? selectedContent;
      for (final item in items) {
        final candidate = item['content'];
        if (candidate is! Map) continue;
        final content = Map<String, dynamic>.from(candidate);
        final path = content['audio_path'];
        if (path is String && path.trim().isNotEmpty) {
          selectedContent = content;
          break;
        }
      }

      if (selectedContent == null) {
        if (mounted) {
          setState(() => _error = AppLocalizations.of(context)!.playerNoSavedAudio);
        }
        return;
      }

      final path = selectedContent['audio_path'] as String;
      _selectedContentId = selectedContent['id']?.toString();
      _selectedContentType = selectedContent['content_type']?.toString() ?? 'ambient';
      final audioUrl = await NavayiContentService.signedAudioUrl(path);
      await _player.setLoopMode(
        _selectedContentType == 'ambient' ? LoopMode.one : LoopMode.off,
      );
      await _player.setVolume(_volume);
      await _player.setUrl(audioUrl);
    } catch (error) {
      debugPrint('NAVAYI player preparation failed: $error');
      if (mounted) {
        setState(() => _error = AppLocalizations.of(context)!.playerPlaybackFailed);
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _togglePlayback() async {
    if (_loading || _error != null) return;
    try {
      if (_player.playing) {
        await _player.pause();
        await _finishSession(completed: false);
      } else {
        await _beginSession();
        await _player.play();
      }
    } catch (_) {
      if (mounted) setState(() => _error = AppLocalizations.of(context)!.playerPlaybackFailed);
    }
  }

  Future<void> _beginSession() async {
    if (_sessionId != null) return;
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (db == null || user == null || _selectedContentId == null) return;
    try {
      final locale = Localizations.localeOf(context).toLanguageTag();
      final row = await db.from('audio_sessions').insert({
        'user_id': user.id,
        'content_id': _selectedContentId,
        'content_type': _selectedContentType == 'story' ? 'voice' : _selectedContentType,
        'narrator_locale': locale,
        'duration_seconds': 0,
        'completed': false,
      }).select('id').single();
      _sessionId = row['id'].toString();
      _sessionStartedAt = DateTime.now();
    } catch (_) {
      // Playback remains available if history cannot be synchronized.
    }
  }

  Future<void> _finishSession({required bool completed}) async {
    final id = _sessionId;
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (id == null || db == null || user == null) return;
    _sessionId = null;
    final elapsed = _sessionStartedAt == null
        ? _player.position.inSeconds
        : DateTime.now().difference(_sessionStartedAt!).inSeconds;
    _sessionStartedAt = null;
    try {
      await db.from('audio_sessions').update({
        'ended_at': DateTime.now().toUtc().toIso8601String(),
        'duration_seconds': elapsed.clamp(0, 86400),
        'completed': completed,
      }).eq('id', id).eq('user_id', user.id);
    } catch (_) {
      // Keep the player responsive when the history service is offline.
    }
  }

  void _setSleepTimer(int? minutes) {
    _sleepTimer?.cancel();
    setState(() => _sleepMinutes = minutes);
    if (minutes != null) {
      _sleepTimer = Timer(Duration(minutes: minutes), () async {
        await _player.pause();
        if (mounted) {
          setState(() => _sleepMinutes = null);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(AppLocalizations.of(context)!.playerTimerPaused)),
          );
        }
      });
    }
  }

  String _clock(Duration value) {
    final hours = value.inHours > 0 ? '${value.inHours}:' : '';
    final minutes = value.inMinutes.remainder(60).toString().padLeft(2, '0');
    final seconds = value.inSeconds.remainder(60).toString().padLeft(2, '0');
    return '$hours$minutes:$seconds';
  }

  String _minutesLabel() => AppLocalizations.of(context)!.minutes;

  @override
  void dispose() {
    _sleepTimer?.cancel();
    _stateSubscription?.cancel();
    _lightController.dispose();
    unawaited(_finishSession(completed: false));
    _player.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
    appBar: AppBar(
      title: Text(l10n.playerTitle),
      actions: [
        IconButton(
          tooltip: l10n.playerSleepTimer,
          onPressed: _showSleepTimer,
          icon: const Icon(Icons.bedtime_outlined),
        ),
      ],
    ),
    body: SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(22, 16, 22, 30),
        children: [
          AnimatedBuilder(
            animation: _lightController,
            builder: (context, child) => Transform.scale(
              scale: 1 + (_lightEnabled ? .018 * _lightController.value : 0),
              child: child,
            ),
            child: AnimatedContainer(
            duration: const Duration(milliseconds: 500),
            height: 330,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(30),
              gradient: RadialGradient(
                center: const Alignment(-.35, -.45),
                radius: 1.15,
                colors: _lightEnabled
                    ? [
                        NavayiColors.auroraViolet.withValues(alpha: .75),
                        NavayiColors.cosmicPurple,
                        NavayiColors.midnight,
                      ]
                    : [NavayiColors.surface, NavayiColors.midnight],
              ),
              border: Border.all(color: Colors.white.withValues(alpha: .10)),
              boxShadow: _lightEnabled
                  ? [BoxShadow(color: NavayiColors.auroraViolet.withValues(alpha: .18), blurRadius: 38, spreadRadius: 2)]
                  : [],
            ),
            child: Stack(children: [
              Positioned(right: -20, top: 10, child: _orb(150, NavayiColors.livingTeal.withValues(alpha: .16))),
              Positioned(left: -28, bottom: -34, child: _orb(180, NavayiColors.warmGold.withValues(alpha: .10))),
              Center(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Container(
                    width: 118,
                    height: 118,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: Colors.white.withValues(alpha: .07),
                      border: Border.all(color: Colors.white.withValues(alpha: .22)),
                      boxShadow: [BoxShadow(color: NavayiColors.auroraViolet.withValues(alpha: .24), blurRadius: 35, spreadRadius: 4)],
                    ),
                    child: const Icon(Icons.graphic_eq_rounded, size: 54, color: Colors.white),
                  ),
                  const SizedBox(height: 22),
                  Text(AppLocalizations.of(context)!.playerSoundscape, style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 7),
                  Text(AppLocalizations.of(context)!.playerPersonalSpace, style: const TextStyle(color: Colors.white70, fontSize: 12)),
                ]),
              ),
            ]),
            ),
          ),
          const SizedBox(height: 25),
          if (_error != null)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(16)),
              child: Row(children: [
                const Icon(Icons.info_outline_rounded, color: NavayiColors.warmGold),
                const SizedBox(width: 10),
                Expanded(child: Text(_error!, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12, height: 1.5))),
              ]),
            ),
          StreamBuilder<Duration?>(
            stream: _player.durationStream,
            builder: (context, durationSnapshot) {
              final total = durationSnapshot.data ?? Duration.zero;
              return StreamBuilder<Duration>(
                stream: _player.positionStream,
                builder: (context, positionSnapshot) {
                  final position = positionSnapshot.data ?? Duration.zero;
                  final max = total.inMilliseconds > 0 ? total.inMilliseconds.toDouble() : 1.0;
                  final value = position.inMilliseconds.clamp(0, max.toInt()).toDouble();
                  return Column(children: [
                    Slider(
                      value: value,
                      semanticFormatterCallback: (v) => _clock(Duration(milliseconds: v.round())),
                      max: max,
                      onChanged: total == Duration.zero ? null : (v) => _player.seek(Duration(milliseconds: v.round())),
                      activeColor: NavayiColors.violet,
                      inactiveColor: Colors.white12,
                    ),
                    Row(children: [
                      Text(_clock(position), style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
                      const Spacer(),
                      Text(_clock(total), style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
                    ]),
                  ]);
                },
              );
            },
          ),
          const SizedBox(height: 10),
          Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            IconButton(
              tooltip: l10n.playerRestart,
              onPressed: () => _player.seek(Duration.zero),
              icon: const Icon(Icons.replay_rounded),
              iconSize: 27,
            ),
            const SizedBox(width: 18),
            StreamBuilder<PlayerState>(
              stream: _player.playerStateStream,
              builder: (context, snapshot) {
                final playing = snapshot.data?.playing ?? false;
                return SizedBox(
                  width: 68,
                  height: 68,
                  child: Tooltip(
                    message: playing ? l10n.pause : l10n.play,
                    child: FilledButton(
                    onPressed: _loading || _error != null ? null : _togglePlayback,
                    style: FilledButton.styleFrom(
                      shape: const CircleBorder(),
                      backgroundColor: NavayiColors.auroraViolet,
                      foregroundColor: Colors.white,
                    ),
                    child: _loading
                        ? const SizedBox(width: 23, height: 23, child: CircularProgressIndicator(strokeWidth: 2))
                        : Icon(playing ? Icons.pause_rounded : Icons.play_arrow_rounded, size: 34),
                    ),
                  ),
                );
              },
            ),
            const SizedBox(width: 18),
            IconButton(
              tooltip: l10n.playerSleepTimer,
              onPressed: _showSleepTimer,
              icon: const Icon(Icons.bedtime_outlined),
              iconSize: 25,
            ),
          ]),
          const SizedBox(height: 27),
          _sectionTitle(l10n.playerControls),
          const SizedBox(height: 10),
          _controlPanel(
            icon: Icons.volume_up_rounded,
            title: l10n.playerVolume,
            trailing: '${(_volume * 100).round()}%',
            child: Slider(
              value: _volume,
              semanticFormatterCallback: (v) => '${(v * 100).round()}%',
              onChanged: (v) {
                setState(() => _volume = v);
                _player.setVolume(v);
              },
              activeColor: NavayiColors.livingTeal,
            ),
          ),
          const SizedBox(height: 9),
          SwitchListTile.adaptive(
            contentPadding: const EdgeInsets.symmetric(horizontal: 14),
            tileColor: NavayiColors.surface,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(17)),
            value: _lightEnabled,
            activeColor: NavayiColors.livingTeal,
            onChanged: (v) {
              setState(() => _lightEnabled = v);
              if (!v) { _lightController.stop(); _lightController.value = 0; }
              else if (_player.playing) { _lightController.repeat(reverse: true); }
            },
            secondary: const Icon(Icons.wb_twilight_rounded, color: NavayiColors.violet),
            title: Text(l10n.livingLight),
            subtitle: Text(l10n.playerLightSubtitle, style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
          ),
          if (_sleepMinutes != null)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Text(
                '${l10n.playerTimerActive}: $_sleepMinutes ${l10n.minutes}',
                textAlign: TextAlign.center,
                style: const TextStyle(color: NavayiColors.livingTeal, fontSize: 12),
              ),
            ),
        ],
      ),
    ),
  );
  }

  Widget _orb(double size, Color color) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(shape: BoxShape.circle, color: color, boxShadow: [BoxShadow(color: color, blurRadius: 45, spreadRadius: 10)]),
  );

  Widget _sectionTitle(String value) => Text(value, style: const TextStyle(fontSize: 10, letterSpacing: 1.5, fontWeight: FontWeight.w800, color: NavayiColors.violet));

  Widget _controlPanel({required IconData icon, required String title, required String trailing, required Widget child}) => Container(
    padding: const EdgeInsets.fromLTRB(14, 10, 14, 4),
    decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(17)),
    child: Column(children: [
      Row(children: [
        Icon(icon, color: NavayiColors.violet, size: 19),
        const SizedBox(width: 9),
        Text(title, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
        const Spacer(),
        Text(trailing, style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
      ]),
      child,
    ]),
  );

  Future<void> _showSleepTimer() async {
    final options = <int?>[15, 30, 45, 60, null];
    final selected = await showModalBottomSheet<int?>(
      context: context,
      backgroundColor: NavayiColors.surface,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 26),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(AppLocalizations.of(context)!.playerSleepTimer, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
            const SizedBox(height: 14),
            ...options.map((v) => ListTile(
              leading: Icon(v == null ? Icons.timer_off_outlined : Icons.timer_outlined, color: NavayiColors.violet),
              title: Text(v == null ? AppLocalizations.of(context)!.playerNoTimer : '$v ${_minutesLabel()}'),
              onTap: () => Navigator.pop(context, v ?? -1),
            )),
          ]),
        ),
      ),
    );
    if (selected != null) _setSleepTimer(selected < 0 ? null : selected);
  }
}
