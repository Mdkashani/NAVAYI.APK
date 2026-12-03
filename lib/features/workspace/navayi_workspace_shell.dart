import 'package:flutter/material.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';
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
  String _mood = 'ذهنم شلوغ است';
  String _goal = 'آرام‌سازی';
  String _sound = 'باران پاییزی روی شیشه';
  String _narrator = 'زن میانسال';
  String _voiceLanguageTag = 'en';
  String _voiceTone = 'Calm';
  bool _autoTone = true;
  final TextEditingController _sessionText = TextEditingController();

  bool get _isFa => Localizations.localeOf(context).languageCode == 'fa';
  String _moodEnglish(String value) => const {'ذهنم شلوغ است':'Overwhelmed','مضطربم':'Anxious','غمگینم':'Low','خسته‌ام':'Tired','نیاز به تمرکز دارم':'Need focus','آرامم':'Calm'}[value] ?? value;
  String _goalEnglish(String value) => const {'آرام‌سازی':'Unwind','خواب':'Sleep','تمرکز':'Focus','تأمل':'Reflect','تخلیه ذهنی':'Release'}[value] ?? value;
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
    _sessionText.dispose();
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
          _page(l10n.livingLight, l10n.livingLightSubtitle, [
            _studioIntro(),
            const SizedBox(height: 20),
            Text(_isFa ? 'امروز چه حالی داری؟' : 'How are you feeling today?', style: Theme.of(context).textTheme.titleLarge),
            Wrap(spacing: 8, children: ['ذهنم شلوغ است','مضطربم','غمگینم','خسته‌ام','نیاز به تمرکز دارم','آرامم'].map((v) => ChoiceChip(label: Text(_isFa ? v : _moodEnglish(v)), selected: _mood == v, onSelected: (_) => setState(() => _mood = v))).toList()),
            const SizedBox(height: 18),
            Text(_isFa ? 'هدف این جلسه' : 'Session intention', style: Theme.of(context).textTheme.titleLarge),
            Wrap(spacing: 8, children: ['آرام‌سازی','خواب','تمرکز','تأمل','تخلیه ذهنی'].map((v) => ChoiceChip(label: Text(_isFa ? v : _goalEnglish(v)), selected: _goal == v, onSelected: (_) => setState(() => _goal = v))).toList()),
            const SizedBox(height: 18),
            Text(_isFa ? 'منظره صوتی' : 'Soundscape', style: Theme.of(context).textTheme.titleLarge),
            Text(_isFa ? 'گزینه‌ها انتخاب‌پذیرند؛ فایل‌های محیطی هنوز متصل نشده‌اند.' : 'Selectable options; audio assets are not connected yet.', style: const TextStyle(color: NavayiColors.textSecondary)),
            const SizedBox(height: 10),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: [
                for (final sound in const [
                  'کاسه تبتی',
                  'پرندگان',
                  'باران بهاری',
                  'باران پاییزی روی شیشه',
                  'رودخانه کم‌عمق',
                  'جنگل',
                  'موج دریا',
                  'باد میان درختان',
                  'جیرجیرک شب',
                ])
                  _soundscapeCard(sound),
              ],
            ),
            const SizedBox(height: 18),
            Text(_isFa ? 'انتخاب راوی' : 'Choose your narrator', style: Theme.of(context).textTheme.titleLarge),
            Wrap(spacing: 8, children: ['زن میانسال','مرد میانسال','دختر جوان','پسر جوان'].map((v) => ChoiceChip(label: Text(v), selected: _narrator == v, onSelected: (_) => setState(() => _narrator = v))).toList()),
            SwitchListTile(contentPadding: EdgeInsets.zero, value: _autoTone, onChanged: (v) => setState(() => _autoTone = v), title: Text(_isFa ? 'تنظیم خودکار لحن راوی' : 'Auto-match narrator tone'), subtitle: Text(_isFa ? 'بر اساس حال و هدف جلسه' : 'Based on mood and session intention')),
            const SizedBox(height: 12),
            Text(_isFa ? 'متن دلخواه برای روایت' : 'Text for narration', style: Theme.of(context).textTheme.titleLarge),
            TextField(controller: _sessionText, minLines: 4, maxLines: 7, decoration: InputDecoration(hintText: _isFa ? 'امروز چه چیزی ذهنت را درگیر کرده؟ دوست داری چه بشنوی؟' : 'What is on your mind today?')),
            const SizedBox(height: 16),
            Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(_isFa ? 'تجربه شخصی تو' : 'Your personal experience', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Text(_isFa ? 'تولید متن هوشمند، نمونه صدای راوی و پخش لایه‌های محیطی هنوز به سرویس‌های مربوط متصل نیستند.' : 'AI writing, narrator previews and ambient playback are not connected yet.'),
              const SizedBox(height: 12),
              FilledButton.icon(onPressed: null, icon: const Icon(Icons.play_circle_outline), label: Text(_isFa ? 'تولید و اجرا · در انتظار اتصال سرویس' : 'Generate & play · service pending')),
            ]))),
          ]),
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

  Widget _soundscapeCard(String sound) => SizedBox(
        width: 145,
        child: Card(
          color: _sound == sound ? NavayiColors.cosmicPurple : NavayiColors.surface,
          child: InkWell(
            borderRadius: BorderRadius.circular(20),
            onTap: () => setState(() => _sound = sound),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.graphic_eq, color: NavayiColors.violet),
                  const SizedBox(height: 10),
                  Text(sound),
                  Text(
                    _isFa ? 'فایل صوتی در انتظار اتصال' : 'Audio pending',
                    style: const TextStyle(
                      fontSize: 10,
                      color: NavayiColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );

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
