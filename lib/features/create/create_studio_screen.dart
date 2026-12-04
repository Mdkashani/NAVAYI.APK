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
  static const Map<String, List<String>> _choiceTranslations = {"Middle-aged woman":["Middle-aged woman","زن میانسال","امرأة في منتصف العمر","Frau mittleren Alters","Femme d’âge moyen","Mujer de mediana edad","Mulher de meia-idade","Orta yaşlı kadın","Donna di mezza età","중년 여성","मध्यम आयु की महिला","中年女性"],"Middle-aged man":["Middle-aged man","مرد میانسال","رجل في منتصف العمر","Mann mittleren Alters","Homme d’âge moyen","Hombre de mediana edad","Homem de meia-idade","Orta yaşlı erkek","Uomo di mezza età","중년 남성","मध्यम आयु का पुरुष","中年男性"],"Young woman":["Young woman","دختر جوان","امرأة شابة","Junge Frau","Jeune femme","Mujer joven","Mulher jovem","Genç kadın","Giovane donna","젊은 여성","युवा महिला","若い女性"],"Young man":["Young man","پسر جوان","رجل شاب","Junger Mann","Jeune homme","Hombre joven","Homem jovem","Genç erkek","Giovane uomo","젊은 남성","युवा पुरुष","若い男性"],"Warm & calm":["Warm & calm","گرم و آرام","دافئ وهادئ","Warm und ruhig","Chaleureux et calme","Cálida y tranquila","Acolhedora e calma","Sıcak ve sakin","Calda e tranquilla","따뜻하고 차분함","गर्म और शांत","温かく穏やか"],"Deep & steady":["Deep & steady","عمیق و متین","عميق ومتزن","Tief und beständig","Profond et posé","Profunda y serena","Profunda e estável","Derin ve dengeli","Profonda e stabile","깊고 안정적","गहरी और स्थिर","深く落ち着いた"],"Bright & warm":["Bright & warm","روشن و صمیمی","مشرق وودود","Hell und herzlich","Clair et chaleureux","Clara y cálida","Clara e acolhedora","Canlı ve sıcak","Chiara e calorosa","밝고 따뜻함","उज्ज्वल और आत्मीय","明るく温かい"],"Clear & calm":["Clear & calm","شفاف و آرام","واضح وهادئ","Klar und ruhig","Clair et calme","Clara y tranquila","Clara e calma","Net ve sakin","Chiara e calma","맑고 차분함","स्पष्ट और शांत","明瞭で穏やか"],"Calm":["Calm","آرامم","هادئ","Ruhig","Calme","En calma","Calmo","Sakinim","Calmo","차분함","शांत","落ち着いている"],"Anxious":["Anxious","مضطربم","قلق","Ängstlich","Anxieux","Ansioso","Ansioso","Kaygılıyım","Ansioso","불안함","चिंतित","不安"],"Sad":["Sad","غمگینم","حزين","Traurig","Triste","Triste","Triste","Üzgünüm","Triste","슬픔","उदास","悲しい"],"Exhausted":["Exhausted","خسته‌ام","مرهق","Erschöpft","Épuisé","Agotado","Exausto","Yorgunum","Esausto","지침","थका हुआ","疲れている"],"Overthinking":["Overthinking","ذهنم شلوغ است","أفكر كثيراً","Grübeleien","Pensées envahissantes","Pensamientos excesivos","Pensamentos excessivos","Aşırı düşünüyorum","Pensieri continui","생각이 많음","बहुत सोच रहा हूँ","考えすぎている"],"Lonely":["Lonely","تنها هستم","أشعر بالوحدة","Einsam","Seul","Solo","Solitário","Yalnızım","Solo","외로움","अकेलापन","孤独"],"Frustrated":["Frustrated","عصبانی‌ام","محبط","Frustriert","Frustré","Frustrado","Frustrado","Bunalmış","Frustrato","답답함","हताश","いらだち"],"Worried":["Worried","نگرانم","قلق","Besorgt","Inquiet","Preocupado","Preocupado","Endişeliyim","Preoccupato","걱정됨","चिंतित","心配"],"Motherly":["Motherly","مادرانه","أمومي","Mütterlich","Maternel","Maternal","Maternal","Anne şefkatiyle","Materno","어머니 같은","मातृत्वपूर्ण","母性的"],"Friendly":["Friendly","دوستانه","ودود","Freundlich","Amical","Amistoso","Amigável","Dostça","Amichevole","친근한","मित्रवत","親しみやすい"],"Compassionate":["Compassionate","دلسوزانه","متعاطف","Mitfühlend","Compatissant","Compasivo","Compassivo","Şefkatli","Compassionevole","다정한","करुणामय","思いやりのある"],"Calm & neutral":["Calm & neutral","آرام و بی‌طرف","هادئ ومحايد","Ruhig und neutral","Calme et neutre","Sereno y neutral","Calmo e neutro","Sakin ve tarafsız","Calmo e neutrale","차분하고 중립적","शांत और तटस्थ","穏やかで中立的"],"Encouraging":["Encouraging","امیدبخش","مشجع","Ermutigend","Encourageant","Motivador","Encorajador","Cesaret verici","Incoraggiante","격려하는","प्रोत्साहित करने वाला","励ます"],"Misty forest":["Misty forest","جنگل مه‌آلود","غابة ضبابية","Nebelwald","Forêt brumeuse","Bosque brumoso","Floresta enevoada","Sisli orman","Foresta nebbiosa","안개 낀 숲","धुंधला जंगल","霧の森"],"Quiet coast":["Quiet coast","ساحل آرام","ساحل هادئ","Ruhige Küste","Côte paisible","Costa tranquila","Costa tranquila","Sakin kıyı","Costa tranquilla","고요한 해안","शांत तट","静かな海岸"],"Forest rain":["Forest rain","باران جنگل","مطر الغابة","Waldregen","Pluie en forêt","Lluvia en el bosque","Chuva na floresta","Orman yağmuru","Pioggia nella foresta","숲속의 비","जंगल की बारिश","森の雨"],"Mountain dawn":["Mountain dawn","سپیده‌دم کوهستان","فجر الجبال","Bergdämmerung","Aube en montagne","Amanecer en la montaña","Amanhecer na montanha","Dağ şafağı","Alba in montagna","산의 새벽","पहाड़ों की भोर","山の夜明け"],"Morning mist & leaves":["Morning mist & leaves","مه صبحگاهی و برگ‌ها","ضباب الصباح والأوراق","Morgennebel und Blätter","Brume matinale et feuilles","Niebla matinal y hojas","Névoa matinal e folhas","Sabah sisi ve yapraklar","Nebbia mattutina e foglie","아침 안개와 나뭇잎","सुबह की धुंध और पत्ते","朝霧と葉"],"Soft waves & sea breeze":["Soft waves & sea breeze","موج نرم و نسیم دریا","أمواج ناعمة ونسيم البحر","Sanfte Wellen und Meeresbrise","Vagues douces et brise marine","Olas suaves y brisa marina","Ondas suaves e brisa do mar","Hafif dalgalar ve deniz meltemi","Onde leggere e brezza marina","잔잔한 파도와 바닷바람","हल्की लहरें और समुद्री हवा","穏やかな波と潮風"],"Rain through the trees":["Rain through the trees","باران روی درختان","مطر بين الأشجار","Regen zwischen den Bäumen","Pluie à travers les arbres","Lluvia entre los árboles","Chuva entre as árvores","Ağaçların arasından yağmur","Pioggia tra gli alberi","나무 사이로 내리는 비","पेड़ों के बीच बारिश","木々の間を通る雨"],"Cool air & golden light":["Cool air & golden light","هوای خنک و نور طلایی","هواء بارد وضوء ذهبي","Kühle Luft und goldenes Licht","Air frais et lumière dorée","Aire fresco y luz dorada","Ar fresco e luz dourada","Serin hava ve altın ışık","Aria fresca e luce dorata","시원한 공기와 황금빛","ठंडी हवा और सुनहरी रोशनी","涼しい空気と黄金の光"],"Rain":["Rain","باران","مطر","Regen","Pluie","Lluvia","Chuva","Yağmur","Pioggia","비","बारिश","雨"],"Stream":["Stream","جریان آب","جدول ماء","Bach","Ruisseau","Arroyo","Riacho","Dere","Ruscello","시냇물","झरना","小川"],"Birds":["Birds","پرندگان","طيور","Vögel","Oiseaux","Aves","Pássaros","Kuşlar","Uccelli","새","पक्षी","鳥"],"Wind":["Wind","نسیم","رياح","Wind","Vent","Viento","Vento","Rüzgâr","Vento","바람","हवा","風"],"Ocean":["Ocean","موج دریا","محيط","Ozean","Océan","Océano","Oceano","Okyanus","Oceano","바다","महासागर","海"]};
  static const List<String> _localeOrder = ['en','fa','ar','de','fr','es','pt','tr','it','ko','hi','zh'];
  String t(String f, String e) {
    final code = Localizations.localeOf(context).languageCode;
    final index = _localeOrder.indexOf(code);
    final translated = _choiceTranslations[e];
    if (translated != null) return translated[index < 0 ? 0 : index];
    return fa ? f : e;
  }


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

  String _experienceTitle(String faMood, String enMood) {
    final locale = Localizations.localeOf(context).languageCode;
    final moodName = t(faMood, enMood);
    return switch (locale) {
      'fa' => 'تجربه $moodName',
      'ar' => 'تجربة $moodName',
      'de' => 'Erlebnis: $moodName',
      'fr' => 'Expérience : $moodName',
      'es' => 'Experiencia: $moodName',
      'pt' => 'Experiência: $moodName',
      'tr' => '$moodName deneyimi',
      'it' => 'Esperienza: $moodName',
      'ko' => '$moodName 경험',
      'hi' => '$moodName अनुभव',
      'zh' => '$moodName体验',
      _ => '$moodName experience',
    };
  }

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
          Text(l10n.createStudioTitle, style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, height: 1.3)),
          const SizedBox(height: 7),
          Text(l10n.createStudioSubtitle, style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5)),
        ]),
      ),
      const SizedBox(height: 24),
      _heading(l10n.experienceType),
      const SizedBox(height: 10),
      Row(children: [
        Expanded(child: _ModeCard(selected: videoMode, icon: Icons.video_camera_back, title: l10n.videoNarration, subtitle: l10n.visualStorytelling, onTap: () => setState(() => videoMode = true))),
        const SizedBox(width: 10),
        Expanded(child: _ModeCard(selected: !videoMode, icon: Icons.music_note, title: l10n.musicNature, subtitle: l10n.ambientSoundscapeSubtitle, onTap: () => setState(() => videoMode = false))),
      ]),
      if (videoMode) ...[
        const SizedBox(height: 24),
        _heading(l10n.chooseNarrator),
        const SizedBox(height: 5),
        Text(l10n.chooseNarratorHint, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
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
      _heading(l10n.emotionQuestion),
      const SizedBox(height: 5),
      Text(l10n.emotionDisclaimer, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      const SizedBox(height: 12),
      Wrap(spacing: 8, runSpacing: 8, children: List.generate(emotions.length, (i) {
        final item = emotions[i];
        return ChoiceChip(selected: emotion == i, avatar: Icon(item.icon, size: 16),
          label: Text(t(item.fa, item.en)), onSelected: (_) => setState(() => emotion = i),
          selectedColor: NavayiColors.cosmicPurple,
          side: BorderSide(color: emotion == i ? NavayiColors.violet : Colors.white12));
      })),
      const SizedBox(height: 24),
      _heading(l10n.narratorTone),
      const SizedBox(height: 10),
      Wrap(spacing: 8, runSpacing: 8, children: List.generate(tones.length, (i) {
        final item = tones[i];
        return ChoiceChip(selected: tone == i, avatar: Icon(item.icon, size: 16),
          label: Text(t(item.fa, item.en)), onSelected: (_) => setState(() => tone = i),
          selectedColor: NavayiColors.cosmicPurple,
          side: BorderSide(color: tone == i ? NavayiColors.violet : Colors.white12));
      })),
      const SizedBox(height: 24),
      _heading(l10n.chooseMood),
      const SizedBox(height: 5),
      Text(l10n.chooseMoodHint, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      const SizedBox(height: 12),
      GridView.builder(
        shrinkWrap: true, physics: const NeverScrollableScrollPhysics(), itemCount: moods.length,
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: MediaQuery.sizeOf(context).width >= 700 ? 3 : MediaQuery.sizeOf(context).width < 380 ? 1 : 2, mainAxisSpacing: 10, crossAxisSpacing: 10, childAspectRatio: 1.22),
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
      _heading(l10n.natureSounds),
      const SizedBox(height: 5),
      Text(l10n.natureSoundsHint, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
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
      _heading(l10n.livingLightTitle),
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
              Text(l10n.livingLightTitle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
              const SizedBox(height: 3),
              Text(l10n.livingLightSubtitle, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 10)),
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
                  l10n.lightFollowsMood,
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.white),
                )),
              ]),
              ),
            ),
            const SizedBox(height: 8),
            Text('${l10n.livingLightPlayback}\n${l10n.livingLightPitchNotice}', style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary, height: 1.45)),
          ] else
            Text(l10n.ambientLightOff,
              style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
        ]),
      ),
      const SizedBox(height: 24),
      _heading(l10n.promptTitle),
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
              ? l10n.storyPromptHint
              : l10n.ambientPromptHint,
          alignLabelWithHint: true,
          filled: true,
          fillColor: NavayiColors.surface,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: Colors.white.withValues(alpha: .08))),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide(color: Colors.white.withValues(alpha: .08))),
        ),
      ),
      const SizedBox(height: 24),
      _heading(l10n.sessionDuration),
      Row(children: [
        Expanded(child: Slider(value: duration, min: 5, max: 30, divisions: 5, activeColor: NavayiColors.violet, onChanged: (v) => setState(() => duration = v))),
        SizedBox(width: 58, child: Text('${duration.round()} ${l10n.minutes}', textAlign: TextAlign.end, style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary))),
      ]),
      const SizedBox(height: 16),
      SizedBox(height: 54, child: FilledButton.icon(
        onPressed: _generating ? null : _generateExperience,
        icon: _generating ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.auto_awesome),
        label: Text(_generating ? l10n.generatingSecurely : l10n.generateExperience, style: const TextStyle(fontWeight: FontWeight.w700)),
        style: FilledButton.styleFrom(backgroundColor: NavayiColors.indigo, foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(17))),
      )),
      const SizedBox(height: 10),
      if (_generationError != null) Padding(
        padding: const EdgeInsets.only(top: 8),
        child: Text('${l10n.generationFailed}: $_generationError', style: const TextStyle(color: Colors.orangeAccent, fontSize: 11)),
      ),
      if (_generated != null) ...[
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(18), border: Border.all(color: NavayiColors.violet.withValues(alpha: .25))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(_generated!['title']?.toString() ?? l10n.generatedExperience, style: const TextStyle(fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            Text(_generated!['content_text']?.toString() ?? '', maxLines: 12, overflow: TextOverflow.ellipsis, style: const TextStyle(height: 1.55, color: NavayiColors.textSecondary)),
            const SizedBox(height: 10),
            if (_audioPath != null) FilledButton.tonalIcon(
              onPressed: _toggleGeneratedPlayback,
              icon: Icon(_audioPlaying ? Icons.pause_rounded : Icons.play_arrow_rounded),
              label: Text(_audioPlaying ? l10n.pause : l10n.playGeneratedAudio),
            ) else Text(l10n.audioProviderNote, style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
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
        title: _experienceTitle(selectedMood.fa, selectedMood.en),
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

  Future<void> _toggleGeneratedPlayback() async {
    if (_audioPlaying) {
      await _player?.pause();
      return;
    }
    if (_player?.state == PlayerState.paused) {
      await _player?.resume();
      return;
    }
    await _playGenerated();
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
