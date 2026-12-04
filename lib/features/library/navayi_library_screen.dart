import 'dart:async';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class NavayiLibraryScreen extends StatefulWidget {
  const NavayiLibraryScreen({super.key});
  @override
  State<NavayiLibraryScreen> createState() => _NavayiLibraryScreenState();
}

class _NavayiLibraryScreenState extends State<NavayiLibraryScreen> {
  late Future<List<Map<String, dynamic>>> _items;
  final AudioPlayer _player = AudioPlayer();
  StreamSubscription<PlayerState>? _stateSubscription;
  bool _playing = false;
  String? _playingId;

  @override
  void initState() {
    super.initState();
    _items = NavayiContentService.loadLibrary();
    _stateSubscription = _player.onPlayerStateChanged.listen((state) {
      if (mounted) setState(() => _playing = state == PlayerState.playing);
    });
  }

  @override
  void dispose() {
    _stateSubscription?.cancel();
    _player.dispose();
    super.dispose();
  }

  void _reload() => setState(() => _items = NavayiContentService.loadLibrary());

  Future<void> _play(Map<String, dynamic> content, String id) async {
    final path = content['audio_path'] as String?;
    if (path == null || path.isEmpty) return;
    try {
      final url = await NavayiContentService.signedAudioUrl(path);
      if (_playingId == id && _playing) {
        await _player.pause();
      } else if (_playingId == id && _player.state == PlayerState.paused) {
        await _player.resume();
      } else {
        await _player.stop();
        await _player.play(UrlSource(url));
        if (mounted) setState(() => _playingId = id);
      }
    } catch (error) {
      if (mounted) _message(error.toString());
    }
  }

  Future<void> _remove(String id) async {
    try {
      await NavayiContentService.removeFromLibrary(id);
      if (_playingId == id) {
        await _player.stop();
        _playingId = null;
      }
      _reload();
    } catch (error) {
      if (mounted) _message(error.toString());
    }
  }

  void _message(String value) => ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(value)));

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return RefreshIndicator(
      onRefresh: () async => _reload(),
      child: FutureBuilder<List<Map<String, dynamic>>>(
        future: _items,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return ListView(physics: const AlwaysScrollableScrollPhysics(), children: const [
              SizedBox(height: 180), Center(child: CircularProgressIndicator()),
            ]);
          }
          if (snapshot.hasError) {
            return ListView(physics: const AlwaysScrollableScrollPhysics(), padding: const EdgeInsets.all(24), children: [
              const SizedBox(height: 55),
              const Icon(Icons.cloud_off_rounded, size: 44, color: NavayiColors.violet),
              const SizedBox(height: 14),
              Text(l10n.libraryLoadError, textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Text(snapshot.error.toString(), textAlign: TextAlign.center,
                style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 11)),
              const SizedBox(height: 14),
              Center(child: OutlinedButton.icon(onPressed: _reload,
                icon: const Icon(Icons.refresh), label: Text(l10n.retry))),
            ]);
          }
          final rows = snapshot.data ?? [];
          if (rows.isEmpty) {
            return ListView(physics: const AlwaysScrollableScrollPhysics(), padding: const EdgeInsets.all(24), children: [
              const SizedBox(height: 70),
              const Icon(Icons.library_music_outlined, size: 50, color: NavayiColors.violet),
              const SizedBox(height: 14),
              Text(l10n.libraryEmpty, textAlign: TextAlign.center,
                style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5)),
            ]);
          }
          return ListView.builder(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 28),
            itemCount: rows.length,
            itemBuilder: (context, index) {
              final row = rows[index];
              final raw = row['content'];
              final content = raw is Map ? Map<String, dynamic>.from(raw) : null;
              final id = row['id'].toString();
              final title = content?['title']?.toString() ?? l10n.librarySavedContent;
              final body = content?['content_text']?.toString() ?? '';
              final audio = content?['audio_path']?.toString();
              final isCurrent = _playingId == id && _playing;
              return Card(
                margin: const EdgeInsets.only(bottom: 11),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(14, 13, 8, 13),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Container(width: 42, height: 42,
                      decoration: BoxDecoration(color: NavayiColors.cosmicPurple,
                        borderRadius: BorderRadius.circular(14)),
                      child: const Icon(Icons.graphic_eq_rounded, color: NavayiColors.violet)),
                    const SizedBox(width: 12),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
                      if (body.isNotEmpty) ...[
                        const SizedBox(height: 7),
                        Text(body, maxLines: 4, overflow: TextOverflow.ellipsis,
                          style: const TextStyle(height: 1.45, fontSize: 12,
                            color: NavayiColors.textSecondary)),
                      ],
                      const SizedBox(height: 10),
                      Wrap(spacing: 8, children: [
                        if (audio != null && audio.isNotEmpty)
                          FilledButton.tonalIcon(
                            onPressed: content == null ? null : () => _play(content, id),
                            icon: Icon(isCurrent ? Icons.pause_rounded : Icons.play_arrow_rounded, size: 17),
                            label: Text(l10n.libraryPlay),
                          ),
                        OutlinedButton.icon(
                          onPressed: () => _remove(id),
                          icon: const Icon(Icons.delete_outline_rounded, size: 17),
                          label: Text(l10n.libraryRemove),
                        ),
                      ]),
                    ])),
                  ]),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
