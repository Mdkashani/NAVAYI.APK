import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';

import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';

class NavayiLibraryScreen extends StatefulWidget {
  const NavayiLibraryScreen({super.key});

  @override
  State<NavayiLibraryScreen> createState() => _NavayiLibraryScreenState();
}

class _NavayiLibraryScreenState extends State<NavayiLibraryScreen> {
  late Future<List<Map<String, dynamic>>> _items;
  final AudioPlayer _player = AudioPlayer();

  bool get _isPersian =>
      Localizations.localeOf(context).languageCode == 'fa';

  @override
  void initState() {
    super.initState();
    _items = NavayiContentService.loadLibrary();
  }

  @override
  void dispose() {
    _player.dispose();
    super.dispose();
  }

  void _reload() {
    setState(() {
      _items = NavayiContentService.loadLibrary();
    });
  }

  Future<void> _play(Map<String, dynamic> content) async {
    final path = content['audio_path'] as String?;
    if (path == null || path.isEmpty) return;
    try {
      final url = await NavayiContentService.signedAudioUrl(path);
      await _player.play(UrlSource(url));
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(error.toString())),
        );
      }
    }
  }

  Future<void> _remove(String itemId) async {
    try {
      await NavayiContentService.removeFromLibrary(itemId);
      _reload();
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(error.toString())),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<Map<String, dynamic>>>(
      future: _items,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Center(
            child: Text(
              _isPersian
                  ? 'خطای بارگذاری کتابخانه: ${snapshot.error}'
                  : 'Library error: ${snapshot.error}',
              textAlign: TextAlign.center,
            ),
          );
        }

        final rows = snapshot.data ?? [];
        if (rows.isEmpty) {
          return Center(
            child: Text(
              _isPersian
                  ? 'کتابخانه خالی است؛ تجربه بساز تا اینجا ذخیره شود.'
                  : 'Your library is empty. Generate an experience to save it here.',
              textAlign: TextAlign.center,
            ),
          );
        }

        return RefreshIndicator(
          onRefresh: () async => _reload(),
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: rows.length,
            itemBuilder: (context, index) {
              final row = rows[index];
              final rawContent = row['content'];
              final content = rawContent is Map
                  ? Map<String, dynamic>.from(rawContent)
                  : null;
              final title = content?['title']?.toString() ??
                  (_isPersian ? 'محتوای ذخیره‌شده' : 'Saved content');
              final body = content?['content_text']?.toString() ?? '';
              final audioPath = content?['audio_path']?.toString();

              return Card(
                color: NavayiColors.surface,
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  contentPadding: const EdgeInsets.all(14),
                  title: Text(
                    title,
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                  subtitle: body.isEmpty
                      ? null
                      : Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Text(
                            body,
                            maxLines: 4,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                  trailing: PopupMenuButton<String>(
                    onSelected: (value) async {
                      if (value == 'play' && content != null) {
                        await _play(content);
                      } else if (value == 'remove') {
                        await _remove(row['id'].toString());
                      }
                    },
                    itemBuilder: (context) => [
                      if (audioPath != null && audioPath.isNotEmpty)
                        PopupMenuItem(
                          value: 'play',
                          child: Text(_isPersian ? 'پخش' : 'Play'),
                        ),
                      PopupMenuItem(
                        value: 'remove',
                        child: Text(
                          _isPersian ? 'حذف از کتابخانه' : 'Remove from library',
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }
}
