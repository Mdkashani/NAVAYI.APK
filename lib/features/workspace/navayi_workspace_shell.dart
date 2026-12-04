import 'dart:async';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import '../../core/content/navayi_content_service.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';
import '../create/create_studio_screen.dart';
import '../library/navayi_library_screen.dart';
import '../memory/navayi_memory_screen.dart';
import '../explore/navayi_explore_screen.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/theme/navayi_theme.dart';
import '../../core/brand/navayi_brand_mark.dart';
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
  bool _voiceLocaleInitialized = false;
  String _voiceTone = 'Calm';
  String _templatePrompt = '';
  int _templateRevision = 0;
  AudioPlayer? _previewPlayer;
  StreamSubscription<PlayerState>? _previewStateSubscription;
  bool _previewPlaying = false;
  bool _previewLoading = false;
  String? _previewError;

  String _localizedNarrator(String value, String language) {
    const labels = <String, List<String>>{
      'زن میانسال': ['Middle-aged woman','زن میانسال','امرأة في منتصف العمر','Frau mittleren Alters','Femme d’âge moyen','Mujer de mediana edad','Mulher de meia-idade','Orta yaşlı kadın','Donna di mezza età','중년 여성','मध्यम आयु की महिला','中年女性'],
      'مرد میانسال': ['Middle-aged man','مرد میانسال','رجل في منتصف العمر','Mann mittleren Alters','Homme d’âge moyen','Hombre de mediana edad','Homem de meia-idade','Orta yaşlı erkek','Uomo di mezza età','중년 남성','मध्यम आयु का पुरुष','中年男性'],
      'دختر جوان': ['Young woman','دختر جوان','امرأة شابة','Junge Frau','Jeune femme','Mujer joven','Mulher jovem','Genç kadın','Giovane donna','젊은 여성','युवा महिला','若い女性'],
      'پسر جوان': ['Young man','پسر جوان','رجل شاب','Junger Mann','Jeune homme','Hombre joven','Homem jovem','Genç erkek','Giovane uomo','젊은 남성','युवा पुरुष','若い男性'],
    };
    const order = ['en','fa','ar','de','fr','es','pt','tr','it','ko','hi','zh'];
    final index = order.indexOf(language);
    return labels[value]?[index < 0 ? 0 : index] ?? value;
  }

  String _localizedTone(String tone, String language) {
    const labels = <String, List<String>>{
      'Calm':['Calm','آرام','هادئ','Ruhig','Calme','Sereno','Calmo','Sakin','Calmo','차분함','शांत','落ち着いた'],
      'Warm':['Warm','صمیمی','دافئ','Warm','Chaleureux','Cálido','Acolhedor','Sıcak','Caldo','따뜻함','स्नेहपूर्ण','温かい'],
      'Reflective':['Reflective','تأملی','تأملي','Nachdenklich','Réflexif','Reflexivo','Reflexivo','Düşünceli','Riflessivo','성찰적','चिंतनशील','内省的'],
      'Clear':['Clear','شفاف','واضح','Klar','Clair','Claro','Claro','Net','Chiaro','명료함','स्पष्ट','明瞭'],
    };
    const order = ['en','fa','ar','de','fr','es','pt','tr','it','ko','hi','zh'];
    final index = order.indexOf(language);
    return labels[tone]?[index < 0 ? 0 : index] ?? tone;
  }

  Widget _studioIntro() => Container(
    padding: const EdgeInsets.all(20),
    decoration: BoxDecoration(borderRadius: BorderRadius.circular(24), gradient: const LinearGradient(colors: [Color(0xFF34245E), Color(0xFF12404A), Color(0xFF11152D)]), border: Border.all(color: NavayiColors.violet.withValues(alpha: .3))),
    child: Row(children: [const Icon(Icons.auto_awesome, color: NavayiColors.warmGold, size: 32), const SizedBox(width: 14), Expanded(child: Text(AppLocalizations.of(context)!.workspaceIntro, style: Theme.of(context).textTheme.titleLarge))]),
  );

  
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_voiceLocaleInitialized) {
      _voiceLanguageTag = Localizations.localeOf(context).toLanguageTag();
      _voiceLocaleInitialized = true;
    }
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) widget.audioController.stopMusicImmediately();
    });
  }


  @override
  void dispose() {
    _previewStateSubscription?.cancel();
    final player = _previewPlayer;
    if (player != null) unawaited(player.dispose());
    super.dispose();
  }

  Future<void> _playVoicePreview() async {
    if (_previewLoading) return;
    setState(() { _previewLoading = true; _previewError = null; });
    try {
      final narratorId = switch (_narrator) {
        'زن میانسال' => 'female_middle',
        'مرد میانسال' => 'male_middle',
        'دختر جوان' => 'young_female',
        _ => 'young_male',
      };
      final language = _voiceLanguageTag.toLowerCase();
      final samples = <String, String>{
        'fa': 'سلام. این یک نمونه کوتاه از صدای راوی نوائی است. چند لحظه مکث کن و به آرامش این لحظه توجه کن.',
        'en': 'Welcome to NAVAYI. Take a slow breath, settle into this moment, and let the day become quieter.',
        'ar': 'مرحباً بك في نواي. خذ نفساً هادئاً، واستقر في هذه اللحظة، ودع ضجيج اليوم يهدأ.',
        'de': 'Willkommen bei NAVAYI. Atme langsam ein, komm in diesem Moment an und lass den Tag ruhiger werden.',
        'fr': 'Bienvenue sur NAVAYI. Respirez lentement, accueillez cet instant et laissez la journée s’apaiser.',
        'es': 'Te damos la bienvenida a NAVAYI. Respira despacio, quédate en este momento y deja que el día se calme.',
        'tr': 'NAVAYI’ye hoş geldin. Yavaşça nefes al, bu ana odaklan ve günün sakinleşmesine izin ver.',
        'it': 'Benvenuto in NAVAYI. Respira lentamente, resta in questo momento e lascia che la giornata si calmi.',
        'ko': '나바이에 오신 것을 환영합니다. 천천히 숨을 쉬고 지금 이 순간에 머물며 하루의 긴장을 내려놓으세요.',
        'hi': 'NAVAYI में आपका स्वागत है। धीरे से साँस लें, इस पल में ठहरें और दिन की भागदौड़ को शांत होने दें।',
        'zh': '欢迎来到 NAVAYI。慢慢深呼吸，安住于此刻，让一天的喧嚣渐渐平静下来。',
      };
      final languageCode = language.split(RegExp('[-_]')).first;
      final sample = samples[language] ?? samples[languageCode] ?? samples['en']!;
      final bytes = await NavayiContentService.previewNarration(
        text: sample,
        locale: _voiceLanguageTag,
        narrator: narratorId,
        tone: _voiceTone,
      );
      final player = _previewPlayer ??= AudioPlayer();
      _previewStateSubscription ??= player.onPlayerStateChanged.listen((state) {
        if (mounted) setState(() => _previewPlaying = state == PlayerState.playing);
      });
      await player.stop();
      await player.play(BytesSource(bytes));
    } catch (error) {
      if (mounted) setState(() => _previewError = error.toString());
    } finally {
      if (mounted) setState(() => _previewLoading = false);
    }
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
        title: Row(mainAxisSize: MainAxisSize.min, children: [
          const NavayiBrandMark(size: 30),
          const SizedBox(width: 9),
          Flexible(child: Text(labels[_tab], maxLines: 1, overflow: TextOverflow.ellipsis)),
        ]),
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
          _homePage(l10n),
          NavayiExploreScreen(onUseTemplate: (prompt) => setState(() { _templatePrompt = prompt; _templateRevision++; _tab = 2; })),
          CreateStudioScreen(key: ValueKey(_templateRevision), initialPrompt: _templatePrompt),
          const NavayiLibraryScreen(),
          const NavayiMemoryScreen(),
          _page(l10n.voiceStudio, l10n.voiceStudioSubtitle, [
            _studioIntro(),
            const SizedBox(height: 18),
            Text(l10n.voiceNarratorIdentity,
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: ['زن میانسال','مرد میانسال','دختر جوان','پسر جوان']
                  .map((v) => ChoiceChip(
                        label: Text(_localizedNarrator(v, Localizations.localeOf(context).languageCode)),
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
            Text(l10n.voiceNarrationStyle,
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              children: ['Calm','Warm','Reflective','Clear'].map((tone) =>
                ChoiceChip(
                  label: Text(_localizedTone(tone, Localizations.localeOf(context).languageCode)),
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
                    Text(l10n.voicePreviewTitle,
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    Text(l10n.voicePreviewDesc),
                    const SizedBox(height: 12),
                    FilledButton.icon(
                      onPressed: _previewLoading ? null : _previewPlaying
                        ? () async { await _previewPlayer?.pause(); }
                        : _previewPlayer?.state == PlayerState.paused
                          ? () async { await _previewPlayer?.resume(); }
                          : _playVoicePreview,
                      icon: _previewLoading
                          ? const SizedBox(width: 17, height: 17, child: CircularProgressIndicator(strokeWidth: 2))
                          : Icon(_previewPlaying ? Icons.pause_rounded : Icons.play_arrow_rounded),
                      label: Text(_previewLoading
                          ? l10n.voicePreviewLoading
                          : _previewPlaying ? l10n.pause : l10n.voicePreviewButton),
                    ),
                    if (_previewError != null) ...[
                      const SizedBox(height: 8),
                      Text('${l10n.voicePreviewFailed} $_previewError', style: const TextStyle(color: Colors.orangeAccent, fontSize: 11)),
                    ],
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
    return NavigationBar(
      height: 72,
      selectedIndex: _tab,
      onDestinationSelected: (index) => setState(() => _tab = index),
      backgroundColor: NavayiColors.midnight.withValues(alpha: .98),
      indicatorColor: NavayiColors.cosmicPurple,
      labelBehavior: NavigationDestinationLabelBehavior.onlyShowSelected,
      destinations: List.generate(labels.length, (index) => NavigationDestination(
        icon: Icon(icons[index], color: NavayiColors.textSecondary),
        selectedIcon: Icon(icons[index], color: NavayiColors.warmGold),
        label: labels[index],
        tooltip: labels[index],
      )),
    );
  }

  Widget _homePage(AppLocalizations l10n) => ListView(
    padding: const EdgeInsets.fromLTRB(18, 12, 18, 30),
    children: [
      Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(28),
          gradient: const LinearGradient(
            begin: Alignment.topLeft, end: Alignment.bottomRight,
            colors: [Color(0xFF34245E), Color(0xFF172E4B), Color(0xFF10403F)],
          ),
          border: Border.all(color: NavayiColors.violet.withValues(alpha: .24)),
          boxShadow: [BoxShadow(color: NavayiColors.indigo.withValues(alpha: .16),
            blurRadius: 28, offset: const Offset(0, 12))],
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            const Icon(Icons.circle, size: 8, color: NavayiColors.livingTeal),
            const SizedBox(width: 8),
            Text(l10n.workspaceUniverse,
              style: const TextStyle(fontSize: 9, letterSpacing: 1.5,
                color: NavayiColors.warmGold, fontWeight: FontWeight.w800)),
          ]),
          const SizedBox(height: 20),
          Text(l10n.homeTitle, style: Theme.of(context).textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.w700, height: 1.25)),
          const SizedBox(height: 9),
          Text(l10n.homeDescription, style: const TextStyle(
            color: NavayiColors.textSecondary, height: 1.55, fontSize: 12)),
          const SizedBox(height: 20),
          Wrap(spacing: 10, runSpacing: 9, children: [
            FilledButton.icon(
              onPressed: () => setState(() => _tab = 2),
              icon: const Icon(Icons.play_arrow_rounded),
              label: Text(l10n.startSession),
            ),
            OutlinedButton.icon(
              onPressed: () => setState(() => _tab = 1),
              icon: const Icon(Icons.explore_outlined),
              label: Text(l10n.exploreExperiences),
            ),
          ]),
        ]),
      ),
      const SizedBox(height: 22),
      Text(l10n.workspacePersonal,
        style: const TextStyle(fontSize: 10, letterSpacing: 1.4,
          color: NavayiColors.violet, fontWeight: FontWeight.w800)),
      const SizedBox(height: 10),
      Card(child: ListTile(
        leading: const CircleAvatar(backgroundColor: NavayiColors.cosmicPurple,
          child: Icon(Icons.person_outline_rounded, color: NavayiColors.violet)),
        title: Text(widget.userLabel, maxLines: 1, overflow: TextOverflow.ellipsis,
          style: const TextStyle(fontWeight: FontWeight.w700)),
        subtitle: Text('${l10n.language}: ${widget.activeLanguage}',
          style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 11)),
        trailing: const Icon(Icons.chevron_right_rounded),
        onTap: widget.onChangeLanguage,
      )),
      const SizedBox(height: 22),
      Text(l10n.exploreExperiences, style: Theme.of(context).textTheme.titleMedium?.copyWith(
        fontWeight: FontWeight.w700)),
      const SizedBox(height: 10),
      _homeFeature(
        icon: Icons.wb_twilight_rounded,
        title: l10n.livingLight,
        subtitle: l10n.livingLightSubtitle,
        accent: NavayiColors.livingTeal,
        onTap: () => setState(() => _tab = 2),
      ),
      _homeFeature(
        icon: Icons.record_voice_over_rounded,
        title: l10n.voiceStudio,
        subtitle: l10n.voiceStudioSubtitle,
        accent: NavayiColors.violet,
        onTap: () => setState(() => _tab = 5),
      ),
      _homeFeature(
        icon: Icons.auto_awesome_rounded,
        title: l10n.livingMemory,
        subtitle: l10n.livingMemorySubtitle,
        accent: NavayiColors.warmGold,
        onTap: () => setState(() => _tab = 4),
      ),
      _homeFeature(
        icon: Icons.library_music_outlined,
        title: l10n.library,
        subtitle: l10n.librarySubtitle,
        accent: NavayiColors.livingTeal,
        onTap: () => setState(() => _tab = 3),
      ),
    ],
  );

  Widget _homeFeature({
    required IconData icon,
    required String title,
    required String subtitle,
    required Color accent,
    required VoidCallback onTap,
  }) => Card(
    margin: const EdgeInsets.only(bottom: 9),
    child: ListTile(
      onTap: onTap,
      contentPadding: const EdgeInsets.symmetric(horizontal: 15, vertical: 5),
      leading: Container(width: 42, height: 42,
        decoration: BoxDecoration(color: accent.withValues(alpha: .12),
          borderRadius: BorderRadius.circular(14)),
        child: Icon(icon, color: accent)),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
      subtitle: Text(subtitle, maxLines: 2, overflow: TextOverflow.ellipsis,
        style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
      trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 14),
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
