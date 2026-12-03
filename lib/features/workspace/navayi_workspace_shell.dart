import 'package:flutter/material.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';
import '../create/create_studio_screen.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class NavayiWorkspaceShell extends StatefulWidget {
  const NavayiWorkspaceShell({
    super.key,
    required this.audioController,
    required this.onChangeLanguage,
    required this.activeLanguage,
    required this.onSignOut,
    required this.userLabel,
  });

  final NavayiIntroAudioController audioController;
  final String userLabel;
  final VoidCallback onChangeLanguage;
  final String activeLanguage;
  final VoidCallback onSignOut;

  @override
  State<NavayiWorkspaceShell> createState() => _NavayiWorkspaceShellState();
}

class _NavayiWorkspaceShellState extends State<NavayiWorkspaceShell> {
  int _tab = 0;
  String _narrator = 'زن میانسال';
  String _voiceLanguageTag = 'en';
  String _voiceTone = 'Calm';
  bool _autoTone = true;

  bool get _isFa => Localizations.localeOf(context).languageCode == 'fa';
  Widget _studioIntro() => Container(
    padding: const EdgeInsets.all(20),
    decoration: BoxDecoration(borderRadius: BorderRadius.circular(24), gradient: const LinearGradient(colors: [Color(0xFF34245E), Color(0xFF12404A), Color(0xFF11152D)]), border: Border.all(color: NavayiColors.violet.withValues(alpha: .3))),
    child: Row(children: [const Icon(Icons.auto_awesome, color: NavayiColors.warmGold, size: 32), const SizedBox(width: 14), Expanded(child: Text(_isFa ? 'فضای درونی‌ات را برای همین لحظه بساز' : 'Shape your inner space for this moment', style: Theme.of(context).textTheme.titleLarge))]),
  );

  
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) widget.audioController.stopMusicImmediately();
    });
  }


  @override
  void dispose() {
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final labels = [l10n.homeNav, l10n.explore, l10n.livingLight, l10n.library, l10n.livingMemory, l10n.voiceStudio];
    const icons = [
      Icons.home_outlined,
      Icons.explore_outlined,
      Icons.graphic_eq,
      Icons.library_music_outlined,
      Icons.auto_awesome_outlined,
      Icons.record_voice_over_outlined,
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text('NAVAYI · ${labels[_tab]}'),
        actions: [
          IconButton(
            tooltip: '${l10n.language} · ${widget.activeLanguage}',
            onPressed: widget.onChangeLanguage,
            icon: const Icon(Icons.language),
          ),
          IconButton(
            tooltip: l10n.signOut,
            onPressed: widget.onSignOut,
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: IndexedStack(
        index: _tab,
        children: [
          _page(l10n.homeTitle, l10n.homeDescription, [
            Text(
              '${l10n.profile}: ${widget.userLabel}',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 6),
            Text(
              '${l10n.language}: ${widget.activeLanguage}',
              style: const TextStyle(color: NavayiColors.textSecondary),
            ),
            const SizedBox(height: 22),
            Card(
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: () => setState(() => _tab = 2),
                child: Container(
                  padding: const EdgeInsets.all(20),
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF34245E), Color(0xFF12404A), Color(0xFF11152D)],
                    ),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Icon(Icons.auto_awesome, color: NavayiColors.warmGold, size: 30),
                    const SizedBox(height: 12),
                    Text(_isFa ? 'تجربه صوتی مخصوص امروزت' : 'A sound experience for today',
                      style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 6),
                    Text(_isFa ? 'حال، هدف، منظره صوتی و راوی را انتخاب کن.' : 'Choose your mood, soundscape and narrator.',
                      style: const TextStyle(color: NavayiColors.textSecondary)),
                    const SizedBox(height: 16),
                    FilledButton.tonal(
                      onPressed: () => setState(() => _tab = 2),
                      child: Text(_isFa ? 'ورود به استودیوی نور زنده' : 'Open Living Light studio'),
                    ),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 18),
          ]),
          _page(l10n.explore, l10n.exploreExperiences, [
            Text(
              l10n.backendNotConfigured,
            ),
          ]),
          const CreateStudioScreen(),
          _page(l10n.library, l10n.profile, [
            Text(l10n.noSavedAudio),
          ]),
          _page(l10n.livingMemory, l10n.livingMemorySubtitle, [
            _studioIntro(),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(_isFa ? 'حافظه شخصی نوایی' : 'Your NAVAYI memory',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    Text(_isFa
                        ? 'جلسه‌ها، حال‌و‌هواها و ترجیحات انتخابی تو در این بخش نگهداری می‌شوند. ذخیره‌سازی و بازیابی ابری هنوز متصل نیست.'
                        : 'Your sessions, moods and chosen preferences belong here. Cloud storage and retrieval are not connected yet.'),
                    const SizedBox(height: 12),
                    Text(l10n.backendNotConfigured,
                        style: const TextStyle(color: NavayiColors.textSecondary)),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 18),
            Text(_isFa ? 'موضوعات قابل ثبت' : 'Mood themes',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [l10n.peaceful, l10n.reflective, l10n.tender, l10n.grateful]
                  .map((m) => Chip(label: Text(m)))
                  .toList(),
            ),
          ]),
          _page(l10n.voiceStudio, l10n.voiceStudioSubtitle, [
            _studioIntro(),
            const SizedBox(height: 18),
            Text(_isFa ? 'شخصیت راوی' : 'Narrator identity',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: ['زن میانسال','مرد میانسال','دختر جوان','پسر جوان']
                  .map((v) => ChoiceChip(
                        label: Text(_isFa ? v : const {
                          'زن میانسال':'Middle-aged woman',
                          'مرد میانسال':'Middle-aged man',
                          'دختر جوان':'Young woman',
                          'پسر جوان':'Young man',
                        }[v]!),
                        selected: _narrator == v,
                        onSelected: (_) => setState(() => _narrator = v),
                      ))
                  .toList(),
            ),
            const SizedBox(height: 20),
            Text(l10n.narratorLanguage,
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: NavayiLocale.supportedLocales.map((locale) =>
                ChoiceChip(
                  label: Text(NavayiLocale.label(locale)),
                  selected: _voiceLanguageTag == locale.toLanguageTag(),
                  onSelected: (_) => setState(() => _voiceLanguageTag = locale.toLanguageTag()),
                )).toList(),
            ),
            const SizedBox(height: 20),
            Text(_isFa ? 'لحن روایت' : 'Narration style',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              children: ['Calm','Warm','Reflective','Clear'].map((tone) =>
                ChoiceChip(
                  label: Text(_isFa ? const {
                    'Calm':'آرام',
                    'Warm':'صمیمی',
                    'Reflective':'تأملی',
                    'Clear':'شفاف',
                  }[tone]! : tone),
                  selected: _voiceTone == tone,
                  onSelected: (_) => setState(() => _voiceTone = tone),
                )).toList(),
            ),
            const SizedBox(height: 18),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(_isFa ? 'پیش‌شنوی صدای راوی' : 'Narrator voice preview',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    Text(_isFa
                        ? 'نمونه صدای واقعی و موتور تغییر لحن هنوز متصل نشده‌اند؛ این انتخاب‌ها فعلاً تنظیمات رابط هستند.'
                        : 'Real voice samples and tone synthesis are not connected yet. These are interface selections only.'),
                    const SizedBox(height: 12),
                    FilledButton.icon(
                      onPressed: null,
                      icon: const Icon(Icons.play_arrow_rounded),
                      label: Text(_isFa ? 'نمونه صدا · در انتظار اتصال' : 'Play sample · service pending'),
                    ),
                  ],
                ),
              ),
            ),
          ]),
        ],
      ),
      bottomNavigationBar: _buildBottomNavigation(labels, icons),
    );
  }


  Widget _buildBottomNavigation(List<String> labels, List<IconData> icons) {
    return SafeArea(
      top: false,
      child: Container(
        height: 72,
        decoration: BoxDecoration(
          color: NavayiColors.midnight.withValues(alpha: .96),
          border: Border(
            top: BorderSide(color: NavayiColors.violet.withValues(alpha: .18)),
          ),
        ),
        child: SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
          child: Row(
            children: List.generate(labels.length, (index) {
              final selected = _tab == index;
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 3),
                child: SizedBox(
                  width: 76,
                  child: Material(
                    color: selected
                        ? NavayiColors.cosmicPurple.withValues(alpha: .72)
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(16),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: () => setState(() => _tab = index),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 3),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              icons[index],
                              size: 21,
                              color: selected ? NavayiColors.warmGold : NavayiColors.textSecondary,
                            ),
                            const SizedBox(height: 3),
                            Text(
                              labels[index],
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 9,
                                fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                                color: selected ? Colors.white : NavayiColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }

  Widget _page(String title, String subtitle, List<Widget> children) =>
      ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text(title, style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text(
            subtitle,
            style: const TextStyle(color: NavayiColors.textSecondary),
          ),
          const SizedBox(height: 24),
          ...children,
        ],
      );


}
