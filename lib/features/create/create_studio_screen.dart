import 'dart:async';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class CreateStudioScreen extends StatefulWidget {
  const CreateStudioScreen({super.key, this.initialPrompt = ''});
  final String initialPrompt;
  @override
  State<CreateStudioScreen> createState() => _CreateStudioScreenState();
}

class _CreateStudioScreenState extends State<CreateStudioScreen> with SingleTickerProviderStateMixin {
  final TextEditingController _promptController = TextEditingController();
  bool videoMode = true;
  int voice = 0, mood = 0, emotion = 0, tone = 0;
  final Set<int> sounds = {0, 2};
  final Map<int, double> soundVolumes = {0: .62, 2: .38};
  double duration = 15;
  bool livingLightEnabled = true;
  late final AnimationController _lightPulse;
  AudioPlayer? _player;
  StreamSubscription<PlayerState>? _playerStateSubscription;
  Timer? _ambientTimer;
  bool _audioPlaying = false;
  bool _generating = false;
  Map<String, dynamic>? _generated;
  String? _audioPath;
  String? _generationError;
  bool get fa => Localizations.localeOf(context).languageCode == 'fa';
  String t(String f, String e) => fa ? f : e;

  final voices = const [
    (fa: 'زن میانسال', en: 'Middle-aged woman', id: 'female_middle', styleFa: 'گرم و آرام', styleEn: 'Warm & calm', icon: Icons.spa),
    (fa: 'مرد میانسال', en: 'Middle-aged man', id: 'male_middle', styleFa: 'عمیق و متین', styleEn: 'Deep & steady', icon: Icons.graphic_eq),
    (fa: 'دختر جوان', en: 'Young woman', id: 'young_female', styleFa: 'روشن و صمیمی', styleEn: 'Bright & warm', icon: Icons.auto_awesome),
    (fa: 'پسر جوان', en: 'Young man', id: 'young_male', styleFa: 'شفاف و آرام', styleEn: 'Clear & calm', icon: Icons.record_voice_over),
  ];
  final emotions = const [
    (fa: 'آرامم', en: 'Calm', icon: Icons.spa),
    (fa: 'مضطربم', en: 'Anxious', icon: Icons.air),
    (fa: 'غمگینم', en: 'Sad', icon: Icons.cloud),
    (fa: 'خسته‌ام', en: 'Exhausted', icon: Icons.bedtime),
    (fa: 'ذهنم شلوغ است', en: 'Overthinking', icon: Icons.psychology_alt),
    (fa: 'تنها هستم', en: 'Lonely', icon: Icons.nightlight),
    (fa: 'عصبانی‌ام', en: 'Frustrated', icon: Icons.waves),
    (fa: 'نگرانم', en: 'Worried', icon: Icons.favorite_border),
  ];
  final tones = const [
    (fa: 'مادرانه', en: 'Motherly', icon: Icons.volunteer_activism),
    (fa: 'دوستانه', en: 'Friendly', icon: Icons.people_alt),
    (fa: 'دلسوزانه', en: 'Compassionate', icon: Icons.favorite),
    (fa: 'آرام و بی‌طرف', en: 'Calm & neutral', icon: Icons.self_improvement),
    (fa: 'امیدبخش', en: 'Encouraging', icon: Icons.wb_sunny),
  ];
  final moods = const [
    (fa: 'جنگل مه‌آلود', en: 'Misty forest', subFa: 'مه صبحگاهی و برگ‌ها', subEn: 'Morning mist & leaves', icon: Icons.forest, colors: [Color(0xFF173D3A), Color(0xFF315B59)]),
    (fa: 'ساحل آرام', en: 'Quiet coast', subFa: 'موج نرم و نسیم دریا', subEn: 'Soft waves & sea breeze', icon: Icons.waves, colors: [Color(0xFF17445C), Color(0xFF39758A)]),
    (fa: 'باران جنگل', en: 'Forest rain', subFa: 'باران روی درختان', subEn: 'Rain through the trees', icon: Icons.water_drop, colors: [Color(0xFF263C58), Color(0xFF526B82)]),
    (fa: 'سپیده‌دم کوهستان', en: 'Mountain dawn', subFa: 'هوای خنک و نور طلایی', subEn: 'Cool air & golden light', icon: Icons.landscape, colors: [Color(0xFF59445B), Color(0xFF98745F)]),
  ];
  final soundOptions = const [
    (fa: 'باران', en: 'Rain', icon: Icons.grain),
    (fa: 'جریان آب', en: 'Stream', icon: Icons.water),
    (fa: 'پرندگان', en: 'Birds', icon: Icons.flutter_dash),
    (fa: 'نسیم', en: 'Wind', icon: Icons.air),
    (fa: 'موج دریا', en: 'Ocean', icon: Icons.waves),
  ];

  @override
  void initState() {
    super.initState();
    _promptController.text = widget.initialPrompt;
    _lightPulse = AnimationController(vsync: this, duration: const Duration(milliseconds: 1900));
  }

  @override
  void dispose() {
    _lightPulse.dispose();
    _promptController.dispose();
    _ambientTimer?.cancel();
    _playerStateSubscription?.cancel();
    final player = _player;
    if (player != null) unawaited(player.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return ListView(
    padding: const EdgeInsets.fromLTRB(18, 12, 18, 28),
    children: [
      Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(26),
          gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [NavayiColors.cosmicPurple, Color(0xFF172B45), Color(0xFF103B3B)]),
          border: Border.all(color: Colors.white.withValues(alpha: .09)),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('NAVAYI CREATIVE STUDIO', style: TextStyle(fontSize: 10, letterSpacing: 1.8, color: NavayiColors.violet, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          Text(t('جهان صوتی خودت را بساز', 'Create your own sound world'), style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, height: 1.3)),
          const SizedBox(height: 7),
          Text(t('راوی، حال‌وهوا و صداهای طبیعت را انتخاب کن.', 'Choose a narrator, a mood and nature sounds.'), style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5)),
        ]),
      ),
      const SizedBox(height: 24),
      _heading(t('نوع تجربه', 'EXPERIENCE TYPE')),
      const SizedBox(height: 10),
      Row(children: [
        Expanded(child: _ModeCard(selected: videoMode, icon: Icons.video_camera_back, title: t('کلیپ و روایت', 'Video & narration'), subtitle: t('تصویر همراه صدا', 'Visual storytelling'), onTap: () => setState(() => videoMode = true))),
        const SizedBox(width: 10),
        Expanded(child: _ModeCard(selected: !videoMode, icon: Icons.music_note, title: t('موسیقی و طبیعت', 'Music & nature'), subtitle: t('فضای صوتی آرام', 'Ambient soundscape'), onTap: () => setState(() => videoMode = false))),
      ]),
      if (videoMode) ...[
        const SizedBox(height: 24),
        _heading(t('انتخاب راوی', 'CHOOSE A NARRATOR')),
        const SizedBox(height: 5),
        Text(t('صدایی را انتخاب کن که با فضای داستان هماهنگ باشد.', 'Choose a voice that fits your story.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
        const SizedBox(height: 12),
        SizedBox(height: 126, child: ListView.separated(
          scrollDirection: Axis.horizontal, itemCount: voices.length,
          separatorBuilder: (_, __) => const SizedBox(width: 10),
          itemBuilder: (context, i) {
            final v = voices[i]; final selected = voice == i;
            return InkWell(
              borderRadius: BorderRadius.circular(20),
              onTap: () => setState(() => voice = i),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180), width: 116, padding: const EdgeInsets.all(9),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(20), color: selected ? NavayiColors.cosmicPurple : NavayiColors.surface,
                  border: Border.all(color: selected ? NavayiColors.violet : Colors.white.withValues(alpha: .08), width: selected ? 1.5 : 1),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      Icon(v.icon, color: selected ? NavayiColors.violet : NavayiColors.textSecondary, size: 20),
                      const Spacer(),
                      if (selected) const Icon(Icons.check_circle, color: NavayiColors.violet, size: 16),
                    ]),
                    Text(
                      t(v.fa, v.en),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 11),
                    ),
                    Text(
                      t(v.styleFa, v.styleEn),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary),
                    ),
                  ],
                ),
              ),
            );
          },
        )),
      ],
      const SizedBox(height: 24),
      _heading(t('امشب چه احساسی داری؟', 'HOW ARE YOU FEELING TONIGHT?')),
      const SizedBox(height: 5),
      Text(t('این انتخاب به تنظیم محتوای آرام‌سازی کمک می‌کند؛ تشخیص پزشکی نیست.', 'This helps shape a calming session; it is not a medical assessment.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      const SizedBox(height: 12),
      Wrap(spacing: 8, runSpacing: 8, children: List.generate(emotions.length, (i) {
        final item = emotions[i];
        return ChoiceChip(selected: emotion == i, avatar: Icon(item.icon, size: 16),
          label: Text(t(item.fa, item.en)), onSelected: (_) => setState(() => emotion = i),
          selectedColor: NavayiColors.cosmicPurple,
          side: BorderSide(color: emotion == i ? NavayiColors.violet : Colors.white12));
      })),
      const SizedBox(height: 24),
      _heading(t('لحن راوی', 'NARRATOR TONE')),
      const SizedBox(height: 10),
      Wrap(spacing: 8, runSpacing: 8, children: List.generate(tones.length, (i) {
        final item = tones[i];
        return ChoiceChip(selected: tone == i, avatar: Icon(item.icon, size: 16),
          label: Text(t(item.fa, item.en)), onSelected: (_) => setState(() => tone = i),
          selectedColor: NavayiColors.cosmicPurple,
          side: BorderSide(color: tone == i ? NavayiColors.violet : Colors.white12));
      })),
      const SizedBox(height: 24),
      _heading(t('انتخاب حال‌وهوا', 'CHOOSE A MOOD')),
      const SizedBox(height: 5),
      Text(t('فضای بصری و صوتی تجربه‌ات را مشخص کن.', 'Set the visual and audio atmosphere.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      const SizedBox(height: 12),
      GridView.builder(
        shrinkWrap: true, physics: const NeverScrollableScrollPhysics(), itemCount: moods.length,
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: MediaQuery.sizeOf(context).width >= 700 ? 3 : MediaQuery.sizeOf(context).width < 380 ? 1 : 2, mainAxisSpacing: 10, crossAxisSpacing: 10, childAspectRatio: 1.22),
        itemBuilder: (context, i) {
          final m = moods[i]; final selected = mood == i;
          return InkWell(
            borderRadius: BorderRadius.circular(20), onTap: () => setState(() => mood = i),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 180), padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: m.colors),
                border: Border.all(color: selected ? Colors.white : Colors.white.withValues(alpha: .12), width: selected ? 2 : 1),
                boxShadow: selected ? [BoxShadow(color: m.colors.first.withValues(alpha: .35), blurRadius: 18)] : [],
              ),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [Icon(m.icon, color: Colors.white, size: 24), const Spacer(), if (selected) const Icon(Icons.check_circle, color: Colors.white, size: 19)]),
                const Spacer(),
                Text(t(m.fa, m.en), style: const TextStyle(fontWeight: FontWeight.w700, color: Colors.white, fontSize: 13)),
                const SizedBox(height: 4),
                Text(t(m.subFa, m.subEn), maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white70, fontSize: 10, height: 1.3)),
              ]),
            ),
          );
        },
      ),
      const SizedBox(height: 24),
      _heading(t('صداهای پس‌زمینه طبیعت', 'NATURE BACKGROUND SOUNDS')),
      const SizedBox(height: 5),
      Text(t('چند صدای مکمل را هم‌زمان انتخاب کن.', 'Layer multiple ambient sounds.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      const SizedBox(height: 12),
      Wrap(spacing: 8, runSpacing: 8, children: List.generate(soundOptions.length, (i) {
        final s = soundOptions[i]; final selected = sounds.contains(i);
        return FilterChip(
          selected: selected, showCheckmark: false,
          avatar: Icon(s.icon, size: 17, color: selected ? NavayiColors.violet : NavayiColors.textSecondary),
          label: Text(t(s.fa, s.en)),
          onSelected: (value) => setState(() { if (value) { sounds.add(i); } else { sounds.remove(i); } }),
          backgroundColor: NavayiColors.surface, selectedColor: NavayiColors.cosmicPurple,
          side: BorderSide(color: selected ? NavayiColors.violet : Colors.white.withValues(alpha: .09)),
          labelStyle: TextStyle(fontSize: 11, color: selected ? Colors.white : NavayiColors.textSecondary),
        );
      })),
      if (sounds.isNotEmpty) ...[
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(13),
          decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(17)),
          child: Column(children: [
            Row(children: [
              const Icon(Icons.tune_rounded, color: NavayiColors.violet, size: 18),
              const SizedBox(width: 8),
              Text(l10n.mixerLabel, style: const TextStyle(fontSize: 10, letterSpacing: 1.1, fontWeight: FontWeight.w800, color: NavayiColors.violet)),
            ]),
            const SizedBox(height: 8),
            ...sounds.map((i) {
              final sound = soundOptions[i];
              final volume = soundVolumes[i] ?? .5;
              return Row(children: [
                SizedBox(width: 66, child: Text(t(sound.fa, sound.en), style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary))),
                Expanded(child: Slider(
                  value: volume,
                  semanticFormatterCallback: (v) => '${(v * 100).round()}%',
                  onChanged: (v) => setState(() => soundVolumes[i] = v),
                  activeColor: NavayiColors.livingTeal,
                )),
                SizedBox(width: 34, child: Text('${(volume * 100).round()}%', textAlign: TextAlign.end, style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary))),
              ]);
            }),
            Text('${l10n.mixerDisclaimer}\n${l10n.ambientLoopDisclaimer}',
              style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
          ]),
        ),
      ],
      const SizedBox(height: 24),
      _heading(t('نور زنده', 'LIVING LIGHT')),
      const SizedBox(height: 8),
      Container(
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
          color: NavayiColors.surface,
          borderRadius: BorderRadius.circular(19),
          border: Border.all(color: Colors.white.withValues(alpha: .08)),
        ),
        child: Column(children: [
          Row(children: [
            Container(
              width: 39, height: 39,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: const LinearGradient(colors: [NavayiColors.auroraViolet, NavayiColors.livingTeal]),
                boxShadow: [BoxShadow(color: NavayiColors.livingTeal.withValues(alpha: .22), blurRadius: 15)],
              ),
              child: const Icon(Icons.wb_twilight_rounded, color: Colors.white, size: 21),
            ),
            const SizedBox(width: 11),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(t('هماهنگی نور با تجربه', 'Light follows the experience'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
              const SizedBox(height: 3),
              Text(t('هماهنگی خودکار نور با حال‌وهوا و جلسه', 'Light adapts automatically to mood and session'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 10)),
            ])),
            Switch.adaptive(
              value: livingLightEnabled,
              activeColor: NavayiColors.livingTeal,
              onChanged: (v) {
                setState(() => livingLightEnabled = v);
                if (!v) { _lightPulse.stop(); _lightPulse.value = 0; }
                else if (_audioPlaying) { _lightPulse.repeat(reverse: true); }
              },
            ),
          ]),
          if (livingLightEnabled) ...[
            const SizedBox(height: 12),
            AnimatedBuilder(
              animation: _lightPulse,
              builder: (context, child) => Container(
              height: 74,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: moods[mood].colors.map((color) => color.withValues(alpha: .58 + (_audioPlaying ? .36 * _lightPulse.value : 0))).toList(),
                ),
                border: Border.all(color: Colors.white.withValues(alpha: .13)),
                boxShadow: [
                  BoxShadow(color: moods[mood].colors.first.withValues(alpha: .18 + (_audioPlaying ? .28 * _lightPulse.value : 0)), blurRadius: 14 + 18 * _lightPulse.value, spreadRadius: _audioPlaying ? 1 + 3 * _lightPulse.value : 1),
                ],
              ),
              child: Stack(children: [
                PositionedDirectional(
                  end: 24, top: 10,
                  child: Container(
                    width: 52, height: 52,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: const RadialGradient(colors: [Color(0xBFFFFFFF), Color(0x00FFFFFF)]),
                      boxShadow: [BoxShadow(color: Colors.white.withValues(alpha: .20), blurRadius: 20, spreadRadius: 8)],
                    ),
                  ),
                ),
                Center(child: Text(
                  t('نور هماهنگ با حال‌وهوا', 'Light follows your atmosphere'),
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.white),
                )),
              ]),
              ),
            ),
            const SizedBox(height: 8),
            Text('${l10n.livingLightPlayback}\n${l10n.livingLightPitchNotice}', style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary, height: 1.45)),
          ] else
            Text(t('نور محیطی خاموش است.', 'Ambient light is off.'),
              style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
        ]),
      ),
      const SizedBox(height: 24),
      _heading(t('متن و راهنمای ساخت', 'STORY & PROMPT')),
      const SizedBox(height: 8),
      TextField(
        controller: _promptController,
        minLines: 4,
        maxLines: 7,
        maxLength: 1000,
        textDirection: fa ? TextDirection.rtl : TextDirection.ltr,
        textAlign: fa ? TextAlign.right : TextAlign.left,
        decoration: InputDecoration(
          hintText: videoMode
              ? t('فضای داستان، شخصیت‌ها، لحن روایت و اتفاق اصلی را توصیف کن...', 'Describe the story world, characters, narration tone and key event...')
              : t('فضای صوتی دلخواهت را توصیف کن؛ آرام، عمیق، بارانی یا فضایی...', 'Describe your soundscape: calm, deep, rainy or cosmic...'),
          alignLabelWithHint: true,
          filled: true,
          fillColor: NavayiColors.surface,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: Colors.white.withValues(alpha: .08))),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: Colors.white.withValues(alpha: .08))),
        ),
      ),
      const SizedBox(height: 24),
      _heading(t('مدت جلسه آرام‌سازی', 'SESSION DURATION')),
      Row(children: [
        Expanded(child: Slider(value: duration, min: 5, max: 30, divisions: 5, activeColor: NavayiColors.violet, onChanged: (v) => setState(() => duration = v))),
        SizedBox(width: 58, child: Text('${duration.round()} ${t('دقیقه', 'min')}', textAlign: TextAlign.end, style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary))),
      ]),
      const SizedBox(height: 16),
      SizedBox(height: 54, child: FilledButton.icon(
        onPressed: _generating ? null : _generateExperience,
        icon: _generating ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.auto_awesome),
        label: Text(_generating ? t('در حال ساخت روی سرور امن…', 'Generating securely…') : t('تولید تجربه واقعی', 'Generate experience'), style: const TextStyle(fontWeight: FontWeight.w700)),
        style: FilledButton.styleFrom(backgroundColor: NavayiColors.indigo, foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(17))),
      )),
      const SizedBox(height: 10),
      if (_generationError != null) Padding(
        padding: const EdgeInsets.only(top: 8),
        child: Text(_generationError!, style: const TextStyle(color: Colors.orangeAccent, fontSize: 11)),
      ),
      if (_generated != null) ...[
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(18), border: Border.all(color: NavayiColors.violet.withValues(alpha: .25))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(_generated!['title']?.toString() ?? t('تجربه تولیدشده', 'Generated experience'), style: const TextStyle(fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            Text(_generated!['content_text']?.toString() ?? '', maxLines: 12, overflow: TextOverflow.ellipsis, style: const TextStyle(height: 1.55, color: NavayiColors.textSecondary)),
            const SizedBox(height: 10),
            if (_audioPath != null) FilledButton.tonalIcon(
              onPressed: _playGenerated,
              icon: const Icon(Icons.play_arrow_rounded),
              label: Text(t('پخش صدای تولیدشده', 'Play generated audio')),
            ) else Text(t('متن در کتابخانه ذخیره شد؛ سرویس صوتی ممکن است به کلید یا شناسه صدای معتبر نیاز داشته باشد.', 'Text is saved in your Library. Audio may require configured provider credentials and voice IDs.'), style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
          ]),
        ),
      ],
    ],
  );
  }

  Future<void> _generateExperience() async {
    setState(() { _generating = true; _generationError = null; _generated = null; _audioPath = null; });
    try {
      final locale = Localizations.localeOf(context).toLanguageTag();
      final selectedMood = moods[mood];
      final selectedSounds = sounds.map((i) => '${soundOptions[i].en} at ${((soundVolumes[i] ?? .5) * 100).round()} percent').toList();
      final generated = await NavayiContentService.generateExperience(
        title: t('تجربه ${selectedMood.fa}', '${selectedMood.en} experience'),
        contentType: videoMode ? 'story' : 'ambient',
        locale: locale,
        prompt: _promptController.text.trim(),
        mood: '${t(selectedMood.fa, selectedMood.en)}; feeling: ${t(emotions[emotion].fa, emotions[emotion].en)}',
        goal: videoMode ? 'storytelling' : 'relaxation',
        narrator: voices[voice].id,
        tone: tones[tone].en,
        soundscape: selectedSounds,
        durationMinutes: duration.round(),
      );
      if (!mounted) return;
      setState(() => _generated = generated);
      try {
        final contentId = generated['id'].toString();
        final path = videoMode
          ? await NavayiContentService.generateNarration(
              contentId: contentId,
              text: generated['content_text'].toString(),
              locale: locale,
              narrator: voices[voice].id,
              tone: tones[tone].en,
            )
          : await NavayiContentService.generateAmbient(
              contentId: contentId,
              prompt: 'Seamless, natural ambient loop for a ${selectedMood.en.toLowerCase()} atmosphere. Sound layers: ${selectedSounds.join(', ')}. No speech, no music, no abrupt transitions.',
              durationSeconds: 30,
            );
        if (!mounted) return;
        setState(() => _audioPath = path);
        await _playGenerated();
      } catch (audioError) {
        if (mounted) setState(() => _generationError = audioError.toString());
      }
    } catch (error) {
      if (mounted) setState(() => _generationError = error.toString());
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  Future<void> _playGenerated() async {
    final path = _audioPath;
    if (path == null) return;
    try {
      final url = await NavayiContentService.signedAudioUrl(path);
      final player = _player ??= AudioPlayer();
      _playerStateSubscription ??= player.onPlayerStateChanged.listen((state) {
        if (!mounted) return;
        final playing = state == PlayerState.playing;
        setState(() => _audioPlaying = playing);
        if (playing && livingLightEnabled) { _lightPulse.repeat(reverse: true); }
        else { _lightPulse.stop(); _lightPulse.value = 0; }
      });
      _ambientTimer?.cancel();
      await player.stop();
      await player.setReleaseMode(videoMode ? ReleaseMode.stop : ReleaseMode.loop);
      await player.play(UrlSource(url));
      if (!videoMode) {
        if (livingLightEnabled && !_lightPulse.isAnimating) _lightPulse.repeat(reverse: true);
        _ambientTimer = Timer(Duration(minutes: duration.round()), () {
          unawaited(player.stop());
          if (mounted) setState(() => _audioPlaying = false);
        });
      }
      if (videoMode && livingLightEnabled && !_lightPulse.isAnimating) _lightPulse.repeat(reverse: true);
    } catch (error) {
      if (mounted) setState(() => _generationError = error.toString());
    }
  }

  Widget _heading(String title) => Text(title, style: const TextStyle(fontSize: 11, letterSpacing: 1.2, fontWeight: FontWeight.w800, color: NavayiColors.violet));
}

class _ModeCard extends StatelessWidget {
  const _ModeCard({required this.selected, required this.icon, required this.title, required this.subtitle, required this.onTap});
  final bool selected; final IconData icon; final String title, subtitle; final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => InkWell(
    borderRadius: BorderRadius.circular(18), onTap: onTap,
    child: AnimatedContainer(
      duration: const Duration(milliseconds: 180), padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18), color: selected ? const Color(0xFF29264D) : NavayiColors.surface,
        border: Border.all(color: selected ? NavayiColors.violet : Colors.white.withValues(alpha: .08), width: selected ? 1.5 : 1),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(icon, color: selected ? NavayiColors.violet : NavayiColors.textSecondary, size: 22),
        const SizedBox(height: 10),
        Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
        const SizedBox(height: 4),
        Text(subtitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
      ]),
    ),
  );
}
