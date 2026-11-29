import 'package:flutter/material.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';
import '../payments/crypto_payments_screen.dart';
import '../assistant/ai_assistant_screen.dart';
import '../admin/admin_dashboard_screen.dart';
import '../create/create_studio_screen.dart';
import '../player/immersive_player_screen.dart';
import '../../core/library/navayi_library_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({
    super.key,
    required this.uiLocale,
    required this.narratorLocale,
    required this.conversationLocale,
    required this.onUiLocaleChanged,
    required this.onNarratorLocaleChanged,
    required this.onConversationLocaleChanged,
  });
  final Locale uiLocale;
  final Locale narratorLocale;
  final Locale conversationLocale;
  final ValueChanged<Locale> onUiLocaleChanged;
  final ValueChanged<Locale> onNarratorLocaleChanged;
  final ValueChanged<Locale> onConversationLocaleChanged;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int selectedTab = 0;

  bool get _isFa => Localizations.localeOf(context).languageCode == 'fa';

  PopupMenuButton<Locale> _localeMenu({
    required String tooltip,
    required Locale selected,
    required ValueChanged<Locale> onSelected,
  }) => PopupMenuButton<Locale>(
    tooltip: tooltip,
    icon: const Icon(Icons.language_rounded),
    onSelected: onSelected,
    itemBuilder: (_) => NavayiLocale.supportedLocales.map((locale) =>
      PopupMenuItem(
        value: locale,
        child: Row(children: [
          if (locale == selected) const Icon(Icons.check_rounded, size: 16),
          if (locale == selected) const SizedBox(width: 8),
          Text(NavayiLocale.label(locale)),
        ]),
      ),
    ).toList(),
  );

  void _goTo(int index) => setState(() => selectedTab = index);

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final labels = [_isFa ? 'خانه' : 'Home', l10n.explore, l10n.create, l10n.library, l10n.profile];
    final icons = [
      Icons.home_outlined, Icons.explore_outlined, Icons.add_rounded,
      Icons.library_music_outlined, Icons.person_outline_rounded,
    ];
    final selectedIcons = [
      Icons.home_rounded, Icons.explore_rounded, Icons.add_rounded,
      Icons.library_music_rounded, Icons.person_rounded,
    ];

    return Scaffold(
      appBar: AppBar(
        title: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(selectedTab == 0 ? l10n.appTitle : labels[selectedTab],
            style: const TextStyle(letterSpacing: 1.4, fontWeight: FontWeight.w700)),
          Text(l10n.tagline, style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
        ]),
        actions: [
          PopupMenuButton<String>(
            tooltip: _isFa ? 'ابزارها' : 'Tools',
            icon: const Icon(Icons.more_vert_rounded),
            onSelected: (value) {
              final page = value == 'assistant' ? const AiAssistantScreen() : const AdminDashboardScreen();
              Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page));
            },
            itemBuilder: (_) => [
              PopupMenuItem(value: 'assistant', child: Text(_isFa ? 'دستیار هوشمند' : 'AI assistant')),
              if (NavayiBackend.isAdmin)
                PopupMenuItem(value: 'admin', child: Text(_isFa ? 'پنل مدیریت' : 'Admin dashboard')),
            ],
          ),
          IconButton(
            tooltip: _isFa ? 'پرداخت با رمزارز' : 'Crypto payments',
            onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const CryptoPaymentsScreen())),
            icon: const Icon(Icons.account_balance_wallet_outlined),
          ),
          _localeMenu(tooltip: l10n.language, selected: widget.uiLocale, onSelected: widget.onUiLocaleChanged),
          PopupMenuButton<Locale>(
            tooltip: l10n.narratorLanguage,
            icon: const Icon(Icons.record_voice_over_rounded),
            onSelected: widget.onNarratorLocaleChanged,
            itemBuilder: (_) => NavayiLocale.supportedLocales.map((locale) => PopupMenuItem(value: locale, child: Text(NavayiLocale.label(locale)))).toList(),
          ),
          PopupMenuButton<Locale>(
            tooltip: l10n.conversationLanguage,
            icon: const Icon(Icons.forum_outlined),
            onSelected: widget.onConversationLocaleChanged,
            itemBuilder: (_) => NavayiLocale.supportedLocales.map((locale) => PopupMenuItem(value: locale, child: Text(NavayiLocale.label(locale)))).toList(),
          ),
          IconButton(
            tooltip: _isFa ? 'خروج از حساب' : 'Sign out',
            onPressed: () => NavayiBackend.signOut(),
            icon: const Icon(Icons.logout_rounded),
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: SafeArea(
        top: false,
        child: IndexedStack(
          index: selectedTab,
          children: [
            _HomeContent(
              onStart: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const ImmersivePlayerScreen())),
              onExplore: () => _goTo(1),
              onCreate: () => _goTo(2),
              onProfile: () => _goTo(4),
            ),
            _ExploreTab(onCreate: () => _goTo(2)),
            const CreateStudioScreen(),
            const _LibraryTab(),
            _ProfileTab(
              uiLocale: widget.uiLocale,
              narratorLocale: widget.narratorLocale,
              conversationLocale: widget.conversationLocale,
              onUiLocaleChanged: widget.onUiLocaleChanged,
              onNarratorLocaleChanged: widget.onNarratorLocaleChanged,
              onConversationLocaleChanged: widget.onConversationLocaleChanged,
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        top: false,
        child: Container(
          height: 70,
          padding: const EdgeInsets.fromLTRB(8, 7, 8, 5),
          decoration: BoxDecoration(
            color: const Color(0xFF0D1225).withValues(alpha: .98),
            border: Border(top: BorderSide(color: Colors.white.withValues(alpha: .07))),
          ),
          child: Row(
            children: List.generate(5, (index) {
              final selected = selectedTab == index;
              return Expanded(
                child: Semantics(
                  button: true,
                  selected: selected,
                  label: labels[index],
                  child: InkWell(
                    borderRadius: BorderRadius.circular(15),
                    onTap: () => _goTo(index),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      curve: Curves.easeOut,
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      decoration: BoxDecoration(
                        color: selected ? const Color(0xFF29264D) : Colors.transparent,
                        borderRadius: BorderRadius.circular(15),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(selected ? selectedIcons[index] : icons[index],
                            size: 21,
                            color: selected ? NavayiColors.violet : NavayiColors.textSecondary),
                          const SizedBox(height: 3),
                          Text(labels[index], maxLines: 1, overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 9.5,
                              height: 1.1,
                              fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                              color: selected ? Colors.white : NavayiColors.textSecondary,
                            )),
                        ],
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
}

class _HomeContent extends StatelessWidget {
  const _HomeContent({required this.onStart, required this.onExplore, required this.onCreate, required this.onProfile});
  final VoidCallback onStart, onExplore, onCreate, onProfile;

  bool _fa(BuildContext context) => Localizations.localeOf(context).languageCode == 'fa';
  String _t(BuildContext context, String fa, String en) => _fa(context) ? fa : en;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 10, 18, 30),
      children: [
        Container(
          height: 318,
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(30),
            gradient: const LinearGradient(
              begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [Color(0xFF30265F), Color(0xFF182B48), Color(0xFF0B353A)],
            ),
            border: Border.all(color: Colors.white.withValues(alpha: .12)),
            boxShadow: [BoxShadow(color: const Color(0xFF5145A8).withValues(alpha: .18), blurRadius: 30, offset: const Offset(0, 14))],
          ),
          child: Stack(children: [
            Positioned(right: -42, top: -55, child: Container(
              width: 220, height: 220,
              decoration: BoxDecoration(shape: BoxShape.circle, color: const Color(0xFF9C83FF).withValues(alpha: .12),
                boxShadow: [BoxShadow(color: const Color(0xFF8D72F2).withValues(alpha: .24), blurRadius: 75, spreadRadius: 28)]),
            )),
            Positioned(left: -38, bottom: -80, child: Container(
              width: 210, height: 210,
              decoration: BoxDecoration(shape: BoxShape.circle, color: const Color(0xFF28C9B8).withValues(alpha: .12),
                boxShadow: [BoxShadow(color: const Color(0xFF28C9B8).withValues(alpha: .22), blurRadius: 65, spreadRadius: 24)]),
            )),
            Padding(
              padding: const EdgeInsets.all(22),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Container(width: 7, height: 7, decoration: const BoxDecoration(color: Color(0xFF6FE3D4), shape: BoxShape.circle)),
                  const SizedBox(width: 8),
                  Text(_t(context, 'جهان زنده نوایی', 'THE LIVING NAVAYI UNIVERSE'),
                    style: const TextStyle(fontSize: 9, letterSpacing: 1.7, color: Color(0xFFB7B0FF), fontWeight: FontWeight.w700)),
                ]),
                const Spacer(),
                Text(_t(context, 'آرامش را\\nبه جریان تبدیل کن', 'Let calm\\nfind its rhythm'),
                  style: const TextStyle(fontSize: 30, height: 1.2, fontWeight: FontWeight.w700, letterSpacing: -.4)),
                const SizedBox(height: 12),
                SizedBox(width: 270, child: Text(l10n.homeDescription,
                  style: const TextStyle(color: Color(0xFFD0D1E6), height: 1.55, fontSize: 12))),
                const SizedBox(height: 20),
                Row(children: [
                  FilledButton.icon(
                    onPressed: onStart,
                    icon: const Icon(Icons.play_arrow_rounded, size: 20),
                    label: Text(l10n.startSession),
                    style: FilledButton.styleFrom(backgroundColor: const Color(0xFF8A78EF), foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 17, vertical: 13)),
                  ),
                  const SizedBox(width: 10),
                  IconButton.filledTonal(
                    onPressed: onCreate,
                    tooltip: _t(context, 'ساخت تجربه جدید', 'Create a new experience'),
                    icon: const Icon(Icons.auto_awesome_rounded),
                    style: IconButton.styleFrom(backgroundColor: Colors.white.withValues(alpha: .10), foregroundColor: Colors.white),
                  ),
                ]),
                const Spacer(),
                Row(children: [
                  const Icon(Icons.graphic_eq_rounded, color: Color(0xFF73D9D0), size: 16),
                  const SizedBox(width: 7),
                  Text(_t(context, 'صدا، نور و طبیعت در هماهنگی', 'Sound, light and nature in sync'),
                    style: const TextStyle(fontSize: 10, color: Color(0xFFB9C9D6))),
                ]),
              ]),
            ),
          ]),
        ),
        const SizedBox(height: 27),
        Row(children: [
          Expanded(child: Text(l10n.exploreExperiences, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700))),
          TextButton(onPressed: onExplore, child: Text(_t(context, 'مشاهده همه', 'View all'))),
        ]),
        const SizedBox(height: 10),
        SizedBox(height: 164, child: ListView(
          scrollDirection: Axis.horizontal,
          children: [
            _WorldCard(title: _t(context, 'خواب عمیق', 'Deep sleep'), subtitle: _t(context, 'آرام‌سازی پیش از خواب', 'Ease into rest'),
              icon: Icons.nightlight_round, colors: const [Color(0xFF303064), Color(0xFF151C3A)], onTap: onExplore),
            _WorldCard(title: _t(context, 'جنگل زنده', 'Living forest'), subtitle: _t(context, 'باران و صدای برگ‌ها', 'Rain and rustling leaves'),
              icon: Icons.forest_rounded, colors: const [Color(0xFF174D49), Color(0xFF102B36)], onTap: onExplore),
            _WorldCard(title: _t(context, 'داستان صوتی', 'Audio stories'), subtitle: _t(context, 'روایت‌های غوطه‌ور', 'Immersive narration'),
              icon: Icons.auto_stories_rounded, colors: const [Color(0xFF55385C), Color(0xFF252143)], onTap: onExplore),
          ],
        )),
        const SizedBox(height: 26),
        Text(_t(context, 'فضای خودت را خلق کن', 'CREATE YOUR OWN WORLD'),
          style: const TextStyle(fontSize: 11, letterSpacing: 1.4, color: NavayiColors.violet, fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        _FeatureTile(icon: Icons.graphic_eq_rounded, title: l10n.voiceStudio, subtitle: l10n.voiceStudioSubtitle, onTap: onCreate),
        _FeatureTile(icon: Icons.wb_twilight_rounded, title: l10n.livingLight, subtitle: l10n.livingLightSubtitle, onTap: onCreate),
        _FeatureTile(icon: Icons.auto_awesome_rounded, title: l10n.livingMemory, subtitle: l10n.livingMemorySubtitle, onTap: onProfile),
      ],
    );
  }
}

class _WorldCard extends StatelessWidget {
  const _WorldCard({required this.title, required this.subtitle, required this.icon, required this.colors, required this.onTap});
  final String title, subtitle;
  final IconData icon;
  final List<Color> colors;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsetsDirectional.only(end: 11),
    child: InkWell(
      borderRadius: BorderRadius.circular(22),
      onTap: onTap,
      child: Container(
        width: 145,
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(22),
          gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors),
          border: Border.all(color: Colors.white.withValues(alpha: .12)),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, size: 27, color: Colors.white.withValues(alpha: .92)),
          const Spacer(),
          Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
          const SizedBox(height: 5),
          Text(subtitle, style: const TextStyle(color: Colors.white70, fontSize: 10), maxLines: 2),
        ]),
      ),
    ),
  );
}


class _FeatureTile extends StatelessWidget {
  const _FeatureTile({required this.icon, required this.title, required this.subtitle, required this.onTap});
  final IconData icon;
  final String title, subtitle;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.only(bottom: 10),
    child: ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 7),
      leading: Container(
        width: 45, height: 45,
        decoration: BoxDecoration(
          color: NavayiColors.indigo.withValues(alpha: .16),
          borderRadius: BorderRadius.circular(15),
        ),
        child: Icon(icon, color: NavayiColors.violet),
      ),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w600)),
      subtitle: Padding(
        padding: const EdgeInsets.only(top: 4),
        child: Text(subtitle, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
      ),
      trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 15),
      onTap: onTap,
    ),
  );
}

class _SimpleTab extends StatefulWidget {
  const _SimpleTab({required this.title, required this.subtitle, required this.icon, required this.details});
  final String title, subtitle;
  final IconData icon;
  final List<String> details;
  @override
  State<_SimpleTab> createState() => _SimpleTabState();
}

class _SimpleTabState extends State<_SimpleTab> {
  int selected = -1;
  bool get fa => Localizations.localeOf(context).languageCode == 'fa';
  String t(String f, String e) => fa ? f : e;

  void _openDetail(String item, int index) {
    setState(() => selected = index);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: NavayiColors.surface,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(26))),
      builder: (context) => Padding(
        padding: const EdgeInsets.fromLTRB(22, 16, 22, 30),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Center(child: Container(width: 38, height: 4, decoration: BoxDecoration(color: Colors.white24, borderRadius: BorderRadius.circular(4)))),
          const SizedBox(height: 22),
          Text(item, style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          Text(
            t('این بخش در نسخه فعلی برای مرور و آماده‌سازی تجربه طراحی شده است. محتوای متصل‌نشده با برچسب آزمایشی مشخص می‌شود.',
              'This area is prepared for browsing and organizing experiences. Unconnected content is identified as a demo.'),
            style: const TextStyle(color: NavayiColors.textSecondary, height: 1.6),
          ),
          const SizedBox(height: 18),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: NavayiColors.elevated, borderRadius: BorderRadius.circular(16)),
            child: Row(children: [
              const Icon(Icons.info_outline_rounded, color: NavayiColors.violet),
              const SizedBox(width: 10),
              Expanded(child: Text(t('محتوای نمونه؛ هنوز به کتابخانه صوتی متصل نیست.', 'Sample content; not yet connected to the audio library.'),
                style: const TextStyle(fontSize: 12, color: NavayiColors.textSecondary))),
            ]),
          ),
          const SizedBox(height: 18),
          SizedBox(width: double.infinity, child: FilledButton(
            onPressed: () => Navigator.pop(context),
            child: Text(t('متوجه شدم', 'Got it')),
          )),
        ]),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.fromLTRB(18, 12, 18, 30),
    children: [
      Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(26),
          gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
            colors: [Color(0xFF30265F), Color(0xFF172D43), Color(0xFF103337)]),
          border: Border.all(color: Colors.white.withValues(alpha: .10)),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(widget.icon, size: 31, color: NavayiColors.violet),
          const SizedBox(height: 18),
          Text(widget.title, style: const TextStyle(fontSize: 25, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text(widget.subtitle, style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5)),
        ]),
      ),
      const SizedBox(height: 23),
      Text(t('مجموعه‌ها', 'COLLECTIONS'), style: const TextStyle(fontSize: 10, letterSpacing: 1.5, color: NavayiColors.violet, fontWeight: FontWeight.w700)),
      const SizedBox(height: 10),
      ...List.generate(widget.details.length, (i) {
        final item = widget.details[i];
        final icons = [Icons.nightlight_round, Icons.auto_stories_rounded, Icons.graphic_eq_rounded, Icons.bookmark_outline_rounded];
        return Card(
          margin: const EdgeInsets.only(bottom: 9),
          child: ListTile(
            onTap: () => _openDetail(item, i),
            leading: Container(
              width: 42, height: 42,
              decoration: BoxDecoration(color: NavayiColors.indigo.withValues(alpha: .14), borderRadius: BorderRadius.circular(14)),
              child: Icon(icons[i % icons.length], color: NavayiColors.violet),
            ),
            title: Text(item, style: const TextStyle(fontWeight: FontWeight.w600)),
            subtitle: Text(t('برای مشاهده جزئیات لمس کن', 'Tap to view details'), style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
            trailing: const Icon(Icons.chevron_right_rounded),
          ),
        );
      }),
      const SizedBox(height: 16),
      Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(16)),
        child: Row(children: [
          const Icon(Icons.auto_awesome_rounded, color: NavayiColors.violet),
          const SizedBox(width: 10),
          Expanded(child: Text(t('فضای نوایی با تجربه‌های صوتی تو کامل‌تر می‌شود.', 'Your NAVAYI universe grows with every sound experience.'),
            style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12, height: 1.4))),
        ]),
      ),
    ],
  );
}


class _ProfileTab extends StatelessWidget {
  const _ProfileTab({
    required this.uiLocale,
    required this.narratorLocale,
    required this.conversationLocale,
    required this.onUiLocaleChanged,
    required this.onNarratorLocaleChanged,
    required this.onConversationLocaleChanged,
  });
  final Locale uiLocale, narratorLocale, conversationLocale;
  final ValueChanged<Locale> onUiLocaleChanged, onNarratorLocaleChanged, onConversationLocaleChanged;

  bool _fa(BuildContext context) => Localizations.localeOf(context).languageCode == 'fa';
  String _t(BuildContext context, String fa, String en) => _fa(context) ? fa : en;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
      children: [
        Container(
          padding: const EdgeInsets.all(21),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(25),
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [NavayiColors.cosmicPurple, Color(0xFF152D43), Color(0xFF123B3B)],
            ),
            border: Border.all(color: Colors.white.withValues(alpha: .10)),
          ),
          child: Row(children: [
            Container(
              width: 58, height: 58,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withValues(alpha: .10),
                border: Border.all(color: Colors.white24),
              ),
              child: const Icon(Icons.person_rounded, color: Colors.white, size: 29),
            ),
            const SizedBox(width: 14),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(_t(context, 'فضای شخصی تو', 'YOUR PERSONAL SPACE'),
                style: const TextStyle(fontSize: 9, letterSpacing: 1.4, color: NavayiColors.warmGold, fontWeight: FontWeight.w700)),
              const SizedBox(height: 5),
              Text(l10n.profile, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
              const SizedBox(height: 3),
              Text(_t(context, 'تنظیم تجربه نوایی', 'Shape your NAVAYI experience'),
                style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
            ])),
          ]),
        ),
        const SizedBox(height: 25),
        Text(_t(context, 'زبان‌های مستقل تجربه', 'INDEPENDENT LANGUAGE SETTINGS'),
          style: const TextStyle(fontSize: 10, letterSpacing: 1.4, color: NavayiColors.violet, fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        _languageSetting(
          context,
          icon: Icons.translate_rounded,
          title: l10n.language,
          subtitle: _t(context, 'زبان منوها و رابط برنامه', 'Menus and app interface'),
          value: uiLocale,
          onChanged: onUiLocaleChanged,
        ),
        const SizedBox(height: 9),
        _languageSetting(
          context,
          icon: Icons.record_voice_over_rounded,
          title: l10n.narratorLanguage,
          subtitle: _t(context, 'زبان محتوای صوتی و راوی', 'Narration and audio content'),
          value: narratorLocale,
          onChanged: onNarratorLocaleChanged,
        ),
        const SizedBox(height: 9),
        _languageSetting(
          context,
          icon: Icons.forum_outlined,
          title: l10n.conversationLanguage,
          subtitle: _t(context, 'زبان مکالمه دستیار هوشمند', 'AI assistant conversation'),
          value: conversationLocale,
          onChanged: onConversationLocaleChanged,
        ),
        const SizedBox(height: 18),
        Container(
          padding: const EdgeInsets.all(15),
          decoration: BoxDecoration(
            color: NavayiColors.surface,
            borderRadius: BorderRadius.circular(17),
            border: Border.all(color: Colors.white.withValues(alpha: .07)),
          ),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Icon(Icons.cloud_done_outlined, color: NavayiColors.livingTeal),
            const SizedBox(width: 10),
            Expanded(child: Text(
              _t(context, 'هر زبان جداگانه انتخاب می‌شود و در صورت دسترسی به حساب، ترجیحات در فضای ابری ذخیره می‌شوند.',
                'Each language is configured independently. Preferences sync to your account when cloud access is available.'),
              style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 11, height: 1.5),
            )),
          ]),
        ),
        const SizedBox(height: 22),
        Text(_t(context, 'حریم خصوصی و کنترل', 'PRIVACY & CONTROL'),
          style: const TextStyle(fontSize: 10, letterSpacing: 1.4, color: NavayiColors.violet, fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        Card(child: ListTile(
          leading: const Icon(Icons.lock_outline_rounded, color: NavayiColors.violet),
          title: Text(_t(context, 'حریم خصوصی حساب', 'Account privacy')),
          subtitle: Text(_t(context, 'اطلاعات حساب و تنظیمات زبان', 'Account information and language preferences'),
            style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
          trailing: const Icon(Icons.chevron_right_rounded),
          onTap: () => showAboutDialog(
            context: context,
            applicationName: 'NAVAYI',
            applicationVersion: '0.2.0',
            children: [Text(_t(context, 'این نسخه آزمایشی است. قابلیت‌های ابری به پیکربندی سرور وابسته‌اند.', 'This is a preview build. Cloud features depend on server configuration.'))],
          ),
        )),
      ],
    );
  }

  Widget _languageSetting(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String subtitle,
    required Locale value,
    required ValueChanged<Locale> onChanged,
  }) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
    decoration: BoxDecoration(
      color: NavayiColors.surface,
      borderRadius: BorderRadius.circular(17),
      border: Border.all(color: Colors.white.withValues(alpha: .07)),
    ),
    child: Row(children: [
      Container(
        width: 38, height: 38,
        decoration: BoxDecoration(color: NavayiColors.indigo.withValues(alpha: .16), borderRadius: BorderRadius.circular(13)),
        child: Icon(icon, color: NavayiColors.violet, size: 20),
      ),
      const SizedBox(width: 10),
      Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
        const SizedBox(height: 3),
        Text(subtitle, style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
      ])),
      const SizedBox(width: 4),
      DropdownButtonHideUnderline(
        child: DropdownButton<Locale>(
          value: value,
          isDense: true,
          icon: const Icon(Icons.expand_more_rounded, size: 18),
          items: NavayiLocale.supportedLocales.map((locale) => DropdownMenuItem<Locale>(
            value: locale,
            child: Text(NavayiLocale.label(locale), style: const TextStyle(fontSize: 10)),
          )).toList(),
          onChanged: (locale) { if (locale != null) onChanged(locale); },
        ),
      ),
    ]),
  );
}


class _ExploreTab extends StatelessWidget {
  const _ExploreTab({required this.onCreate});
  final VoidCallback onCreate;

  bool _fa(BuildContext context) => Localizations.localeOf(context).languageCode == 'fa';
  String _t(BuildContext context, String fa, String en) => _fa(context) ? fa : en;

  @override
  Widget build(BuildContext context) {
    final contentIds = ['deep_sleep', 'living_nature', 'audio_stories', 'meditation', 'focus', 'ambient_music'];
    final categories = [
      (fa: 'خواب عمیق', en: 'Deep sleep', subFa: 'آرام‌سازی و رهایی از تنش', subEn: 'Unwind and drift into rest', icon: Icons.nightlight_round, colors: [const Color(0xFF34346D), const Color(0xFF151C3A)]),
      (fa: 'طبیعت زنده', en: 'Living nature', subFa: 'باران، جنگل، دریا و باد', subEn: 'Rain, forest, ocean and wind', icon: Icons.forest_rounded, colors: [const Color(0xFF17534D), const Color(0xFF102C39)]),
      (fa: 'داستان صوتی', en: 'Audio stories', subFa: 'روایت‌های آرام و سینمایی', subEn: 'Calm and cinematic narration', icon: Icons.auto_stories_rounded, colors: [const Color(0xFF59405F), const Color(0xFF272044)]),
      (fa: 'مدیتیشن', en: 'Meditation', subFa: 'تنفس و تمرکز آگاهانه', subEn: 'Breathing and mindful focus', icon: Icons.self_improvement_rounded, colors: [const Color(0xFF4C3C69), const Color(0xFF1C2748)]),
      (fa: 'تمرکز', en: 'Focus', subFa: 'فضای صوتی برای کار عمیق', subEn: 'Soundscapes for deep work', icon: Icons.center_focus_strong_rounded, colors: [const Color(0xFF234D65), const Color(0xFF172B46)]),
      (fa: 'موسیقی محیطی', en: 'Ambient music', subFa: 'لایه‌های صوتی مینیمال', subEn: 'Minimal layered sound', icon: Icons.waves_rounded, colors: [const Color(0xFF3A4D71), const Color(0xFF242345)]),
    ];
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 12, 18, 28),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(24),
            gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [NavayiColors.cosmicPurple, Color(0xFF172E48), Color(0xFF103B3B)]),
            border: Border.all(color: Colors.white.withValues(alpha: .10)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(_t(context, 'جهان‌های نوایی', 'WORLDS OF NAVAYI'),
              style: const TextStyle(fontSize: 9, letterSpacing: 1.6, color: NavayiColors.warmGold, fontWeight: FontWeight.w800)),
            const SizedBox(height: 10),
            Text(_t(context, 'حال‌وهوای بعدی‌ات را پیدا کن', 'Find your next atmosphere'),
              style: const TextStyle(fontSize: 23, fontWeight: FontWeight.w700, height: 1.25)),
            const SizedBox(height: 7),
            Text(_t(context, 'از خواب آرام تا طبیعت زنده؛ هر جهان برای یک حس و لحظه طراحی شده است.',
              'From deep sleep to living nature, each world is designed for a different moment.'),
              style: const TextStyle(fontSize: 11, height: 1.55, color: NavayiColors.textSecondary)),
          ]),
        ),
        const SizedBox(height: 23),
        Text(_t(context, 'دسته‌بندی‌ها', 'COLLECTIONS'),
          style: const TextStyle(fontSize: 10, letterSpacing: 1.5, color: NavayiColors.violet, fontWeight: FontWeight.w800)),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: categories.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2, crossAxisSpacing: 11, mainAxisSpacing: 11, childAspectRatio: 1.12,
          ),
          itemBuilder: (context, index) {
            final item = categories[index];
            return InkWell(
              borderRadius: BorderRadius.circular(21),
              onTap: () => showModalBottomSheet<void>(
                context: context,
                backgroundColor: NavayiColors.surface,
                shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
                builder: (sheetContext) => Padding(
                  padding: const EdgeInsets.fromLTRB(22, 22, 22, 30),
                  child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Icon(item.icon, size: 31, color: NavayiColors.violet),
                    const SizedBox(height: 13),
                    Text(_t(context, item.fa, item.en), style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 7),
                    Text(_t(context, item.subFa, item.subEn), style: const TextStyle(color: NavayiColors.textSecondary)),
                    const SizedBox(height: 13),
                    Text(_t(context, 'این مجموعه در حال آماده‌سازی است. می‌توانی از استودیو یک تجربه مشابه بسازی.',
                      'This collection is being prepared. You can create a similar experience in the studio.'),
                      style: const TextStyle(fontSize: 12, height: 1.5)),
                    const SizedBox(height: 17),
                    SizedBox(width: double.infinity, child: OutlinedButton.icon(
                      onPressed: () async {
                        try {
                          await NavayiLibraryService.save(contentId: contentIds[index], contentType: 'collection');
                          if (!sheetContext.mounted) return;
                          Navigator.pop(sheetContext);
                          ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                            content: Text(_t(context, 'به کتابخانه اضافه شد.', 'Added to your library.')),
                          ));
                        } catch (_) {
                          if (sheetContext.mounted) {
                            ScaffoldMessenger.of(sheetContext).showSnackBar(SnackBar(
                              content: Text(_t(context, 'ذخیره‌سازی انجام نشد؛ ورود به حساب را بررسی کن.', 'Could not save. Check your account sign-in.')),
                            ));
                          }
                        }
                      },
                      icon: const Icon(Icons.bookmark_add_outlined),
                      label: Text(_t(context, 'ذخیره در کتابخانه', 'Save to library')),
                    )),
                    const SizedBox(height: 8),
                    SizedBox(width: double.infinity, child: FilledButton.icon(
                      onPressed: () { Navigator.pop(sheetContext); onCreate(); },
                      icon: const Icon(Icons.auto_awesome_rounded),
                      label: Text(_t(context, 'ساخت تجربه مشابه', 'Create a similar experience')),
                    )),
                  ]),
                ),
              ),
              child: Container(
                padding: const EdgeInsets.all(15),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(21),
                  gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: item.colors),
                  border: Border.all(color: Colors.white.withValues(alpha: .10)),
                ),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Icon(item.icon, color: Colors.white, size: 25),
                  const Spacer(),
                  Text(_t(context, item.fa, item.en), style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Colors.white)),
                  const SizedBox(height: 5),
                  Text(_t(context, item.subFa, item.subEn), maxLines: 2, overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 9, height: 1.35, color: Colors.white70)),
                ]),
              ),
            );
          },
        ),
        const SizedBox(height: 14),
        Center(child: Text(_t(context, 'مجموعه‌های فعلی نمونه طراحی هستند و هنوز کاتالوگ پخش آنلاین متصل نشده است.',
          'These are design collections; the streaming catalogue is not connected yet.'),
          textAlign: TextAlign.center, style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary))),
      ],
    );
  }
}


class _LibraryTab extends StatefulWidget {
  const _LibraryTab();
  @override
  State<_LibraryTab> createState() => _LibraryTabState();
}

class _LibraryTabState extends State<_LibraryTab> {
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _items = [];
  bool get _fa => Localizations.localeOf(context).languageCode == 'fa';
  String _t(String fa, String en) => _fa ? fa : en;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final items = await NavayiLibraryService.loadItems();
      if (mounted) setState(() => _items = items);
    } catch (_) {
      if (mounted) setState(() => _error = _t('دریافت کتابخانه ممکن نشد.', 'Could not load your library.'));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _label(String id) {
    const fa = {
      'deep_sleep': 'خواب عمیق',
      'living_nature': 'طبیعت زنده',
      'audio_stories': 'داستان صوتی',
      'meditation': 'مدیتیشن',
      'focus': 'تمرکز',
      'ambient_music': 'موسیقی محیطی',
    };
    const en = {
      'deep_sleep': 'Deep sleep',
      'living_nature': 'Living nature',
      'audio_stories': 'Audio stories',
      'meditation': 'Meditation',
      'focus': 'Focus',
      'ambient_music': 'Ambient music',
    };
    return (_fa ? fa[id] : en[id]) ?? id.replaceAll('_', ' ');
  }

  Future<void> _remove(String id) async {
    try {
      await NavayiLibraryService.remove(id);
      if (mounted) setState(() => _items.removeWhere((item) => item['id'] == id));
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_t('حذف مورد ناموفق بود.', 'Could not remove this item.'))),
      );
    }
  }

  @override
  Widget build(BuildContext context) => RefreshIndicator(
    onRefresh: _load,
    child: ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 30),
      children: [
        Container(
          padding: const EdgeInsets.all(21),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(25),
            gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [NavayiColors.cosmicPurple, Color(0xFF172E48), Color(0xFF103B3B)]),
            border: Border.all(color: Colors.white.withValues(alpha: .10)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Icon(Icons.library_music_rounded, color: NavayiColors.warmGold, size: 29),
            const SizedBox(height: 14),
            Text(_t('کتابخانه شخصی تو', 'YOUR PERSONAL LIBRARY'),
              style: const TextStyle(fontSize: 9, letterSpacing: 1.5, color: NavayiColors.warmGold, fontWeight: FontWeight.w800)),
            const SizedBox(height: 7),
            Text(_t('جهان‌هایی که انتخاب کرده‌ای', 'Worlds you have collected'),
              style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Text(_t('مجموعه‌های ذخیره‌شده با حساب تو همگام می‌شوند.', 'Saved collections sync with your account.'),
              style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
          ]),
        ),
        const SizedBox(height: 20),
        Row(children: [
          Expanded(child: Text(_t('ذخیره‌شده‌ها', 'SAVED ITEMS'), style: const TextStyle(fontSize: 10, letterSpacing: 1.5, color: NavayiColors.violet, fontWeight: FontWeight.w800))),
          IconButton(onPressed: _load, icon: const Icon(Icons.refresh_rounded), tooltip: _t('به‌روزرسانی', 'Refresh')),
        ]),
        if (_loading) const Padding(padding: EdgeInsets.all(35), child: Center(child: CircularProgressIndicator()))
        else if (_error != null) Padding(padding: const EdgeInsets.all(18), child: Text(_error!, style: const TextStyle(color: Colors.redAccent)))
        else if (_items.isEmpty)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 28),
            decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(20)),
            child: Column(children: [
              const Icon(Icons.bookmark_border_rounded, size: 36, color: NavayiColors.violet),
              const SizedBox(height: 12),
              Text(_t('کتابخانه هنوز خالی است', 'Your library is empty'),
                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
              const SizedBox(height: 6),
              Text(_t('از بخش کاوش، مجموعه‌های مورد علاقه‌ات را ذخیره کن.', 'Save your favorite collections from Explore.'),
                textAlign: TextAlign.center, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 11, height: 1.5)),
            ]),
          )
        else
          ..._items.map((item) {
            final id = item['id'].toString();
            final contentId = item['content_id'].toString();
            return Card(
              margin: const EdgeInsets.only(bottom: 9),
              child: ListTile(
                leading: const Icon(Icons.bookmark_rounded, color: NavayiColors.violet),
                title: Text(_label(contentId), style: const TextStyle(fontWeight: FontWeight.w700)),
                subtitle: Text(_t('مجموعه ذخیره‌شده', 'Saved collection'), style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
                trailing: IconButton(
                  tooltip: _t('حذف از کتابخانه', 'Remove from library'),
                  onPressed: () => _remove(id),
                  icon: const Icon(Icons.delete_outline_rounded),
                ),
              ),
            );
          }),
      ],
    ),
  );
}
