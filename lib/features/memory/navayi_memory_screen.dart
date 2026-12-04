import 'package:flutter/material.dart';

import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';

class NavayiMemoryScreen extends StatefulWidget {
  const NavayiMemoryScreen({super.key});

  @override
  State<NavayiMemoryScreen> createState() => _NavayiMemoryScreenState();
}

class _NavayiMemoryScreenState extends State<NavayiMemoryScreen> {
  late Future<List<Map<String, dynamic>>> _entries;
  bool get _fa => Localizations.localeOf(context).languageCode == 'fa';
  String t(String fa, String en) => _fa ? fa : en;

  @override
  void initState() {
    super.initState();
    _entries = NavayiContentService.loadMemories();
  }

  void _reload() => setState(() => _entries = NavayiContentService.loadMemories());

  Future<void> _addMemory() async {
    final title = TextEditingController();
    final note = TextEditingController();
    final mood = TextEditingController();
    final saved = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(t('یادداشت تازه', 'New private memory')),
        content: SingleChildScrollView(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            TextField(controller: title, textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(labelText: t('عنوان', 'Title'))),
            const SizedBox(height: 10),
            TextField(controller: mood, textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(labelText: t('حال‌وهوا (اختیاری)', 'Mood (optional)'))),
            const SizedBox(height: 10),
            TextField(controller: note, minLines: 3, maxLines: 7,
              textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(labelText: t('یادداشت شخصی', 'Your note'))),
          ]),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialogContext, false),
            child: Text(t('انصراف', 'Cancel'))),
          FilledButton(onPressed: () => Navigator.pop(dialogContext, true),
            child: Text(t('ذخیره خصوصی', 'Save privately'))),
        ],
      ),
    );
    if (saved == true && title.text.trim().isNotEmpty && note.text.trim().isNotEmpty) {
      try {
        await NavayiContentService.saveMemory(
          title: title.text.trim(),
          note: note.text.trim(),
          mood: mood.text.trim().isEmpty ? null : mood.text.trim(),
        );
        _reload();
      } catch (error) {
        if (mounted) _showMessage(error.toString());
      }
    } else if (saved == true && mounted) {
      _showMessage(t('عنوان و متن یادداشت الزامی است.', 'A title and note are required.'));
    }
    title.dispose();
    note.dispose();
    mood.dispose();
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _deleteMemory(String id) async {
    try {
      await NavayiContentService.deleteMemory(id);
      _reload();
    } catch (error) {
      if (mounted) _showMessage(error.toString());
    }
  }

  @override
  Widget build(BuildContext context) => RefreshIndicator(
    onRefresh: () async => _reload(),
    child: ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(18, 12, 18, 30),
      children: [
        Container(
          padding: const EdgeInsets.all(21),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(25),
            gradient: const LinearGradient(
              begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [NavayiColors.cosmicPurple, Color(0xFF17334A), Color(0xFF10403F)],
            ),
            border: Border.all(color: NavayiColors.violet.withValues(alpha: .24)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Icon(Icons.auto_awesome_rounded, color: NavayiColors.warmGold, size: 29),
            const SizedBox(height: 13),
            Text(t('حافظه زنده', 'LIVING MEMORY'),
              style: const TextStyle(fontSize: 10, letterSpacing: 1.5,
                color: NavayiColors.warmGold, fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Text(t('لحظه‌هایی که برایت معنا دارند', 'Keep the moments that matter'),
              style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
            const SizedBox(height: 7),
            Text(t('یادداشت‌ها خصوصی‌اند و فقط با حساب خودت قابل دسترسی هستند.',
              'Your notes are private and accessible only through your account.'),
              style: const TextStyle(fontSize: 12, height: 1.5, color: NavayiColors.textSecondary)),
            const SizedBox(height: 16),
            SizedBox(width: double.infinity, child: FilledButton.icon(
              onPressed: _addMemory,
              icon: const Icon(Icons.add_rounded),
              label: Text(t('ثبت یادداشت جدید', 'Add a memory')),
            )),
          ]),
        ),
        const SizedBox(height: 22),
        Row(children: [
          Expanded(child: Text(t('یادداشت‌های تو', 'YOUR MEMORIES'),
            style: const TextStyle(fontSize: 10, letterSpacing: 1.4,
              color: NavayiColors.violet, fontWeight: FontWeight.w800))),
          IconButton(onPressed: _reload, tooltip: t('تازه‌سازی', 'Refresh'),
            icon: const Icon(Icons.refresh_rounded)),
        ]),
        FutureBuilder<List<Map<String, dynamic>>>(
          future: _entries,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Padding(padding: EdgeInsets.all(38),
                child: Center(child: CircularProgressIndicator()));
            }
            if (snapshot.hasError) {
              return _stateCard(Icons.cloud_off_rounded,
                t('بارگذاری حافظه انجام نشد', 'Could not load memories'),
                t('اتصال را بررسی کن و دوباره تلاش کن.', 'Check your connection and try again.'));
            }
            final rows = snapshot.data ?? [];
            if (rows.isEmpty) {
              return _stateCard(Icons.bookmark_border_rounded,
                t('هنوز خاطره‌ای ثبت نشده', 'Nothing saved yet'),
                t('اولین یادداشتت را ثبت کن تا اینجا نگهداری شود.',
                  'Add your first note and it will appear here.'));
            }
            return Column(children: rows.map((row) {
              final id = row['id'].toString();
              final title = row['title']?.toString() ?? t('یادداشت بدون عنوان', 'Untitled memory');
              final note = row['note']?.toString() ?? '';
              final mood = row['mood']?.toString();
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(15, 13, 8, 13),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Container(width: 38, height: 38,
                      decoration: BoxDecoration(
                        color: NavayiColors.cosmicPurple,
                        borderRadius: BorderRadius.circular(13)),
                      child: const Icon(Icons.spa_outlined, color: NavayiColors.violet, size: 20)),
                    const SizedBox(width: 12),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                      if (mood != null && mood.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(mood, style: const TextStyle(color: NavayiColors.warmGold, fontSize: 11)),
                      ],
                      const SizedBox(height: 7),
                      Text(note, maxLines: 5, overflow: TextOverflow.ellipsis,
                        style: const TextStyle(color: NavayiColors.textSecondary,
                          height: 1.45, fontSize: 12)),
                    ])),
                    PopupMenuButton<String>(
                      tooltip: t('گزینه‌ها', 'More options'),
                      onSelected: (value) async {
                        if (value == 'delete') await _deleteMemory(id);
                      },
                      itemBuilder: (_) => [PopupMenuItem(value: 'delete',
                        child: Text(t('حذف یادداشت', 'Delete memory')))],
                    ),
                  ]),
                ),
              );
            }).toList());
          },
        ),
      ],
    ),
  );

  Widget _stateCard(IconData icon, String title, String subtitle) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 27),
    decoration: BoxDecoration(color: NavayiColors.surface,
      borderRadius: BorderRadius.circular(21),
      border: Border.all(color: Colors.white.withValues(alpha: .07))),
    child: Column(children: [
      Icon(icon, size: 34, color: NavayiColors.violet),
      const SizedBox(height: 11),
      Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 5),
      Text(subtitle, textAlign: TextAlign.center,
        style: const TextStyle(fontSize: 11, height: 1.45, color: NavayiColors.textSecondary)),
    ]),
  );
}
