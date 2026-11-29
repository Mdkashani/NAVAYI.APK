import 'package:flutter/material.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';
import '../payments/crypto_payments_screen.dart';
import '../assistant/ai_assistant_screen.dart';
import '../admin/admin_dashboard_screen.dart';
import '../create/create_studio_screen.dart';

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
    final labels = [l10n.appTitle, l10n.explore, l10n.create, l10n.library, l10n.profile];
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
              onStart: () => _goTo(2),
              onExplore: () => _goTo(1),
              onCreate: () => _goTo(2),
              onProfile: () => _goTo(4),
            ),
            _SimpleTab(
              title: l10n.explore,
              subtitle: _isFa ? 'تجربه‌های صوتی و جهان‌های آرامش را کشف کن.' : 'Discover sound experiences and immersive worlds.',
              icon: Icons.explore_rounded,
              details: [_isFa ? 'خواب و آرامش' : 'Sleep & Relax', _isFa ? 'داستان‌های صوتی' : 'Audio stories', _isFa ? 'طبیعت و محیط' : 'Nature & ambience'],
            ),
            const CreateStudioScreen(),
            _SimpleTab(
              title: l10n.library,
              subtitle: _isFa ? 'مجموعه تجربه‌ها و ساخته‌های تو در یک مکان.' : 'Your saved experiences and creations in one place.',
              icon: Icons.library_music_rounded,
              details: [_isFa ? 'ذخیره‌شده‌ها' : 'Saved', _isFa ? 'تاریخچه پخش' : 'Listening history', _isFa ? 'ساخته‌های من' : 'My creations'],
            ),
            _SimpleTab(
              title: l10n.profile,
              subtitle: _isFa ? 'تنظیمات حساب و ترجیحات تجربه نوایی.' : 'Your account and NAVAYI experience preferences.',
              icon: Icons.person_rounded,
              details: [_isFa ? 'زبان برنامه' : 'App language', _isFa ? 'زبان راوی' : 'Narrator language', _isFa ? 'تنظیمات صدا' : 'Audio preferences'],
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

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
      children: [
        Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(28),
            gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [Color(0xFF34346D), Color(0xFF171B39), Color(0xFF11172D)]),
            border: Border.all(color: Colors.white.withValues(alpha: .08)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Text('NAVAYI EXPERIENCE', style: TextStyle(fontSize: 10, letterSpacing: 2, color: NavayiColors.violet)),
            const SizedBox(height: 12),
            Text(l10n.homeTitle, style: const TextStyle(fontSize: 29, height: 1.12, fontWeight: FontWeight.w600)),
            const SizedBox(height: 12),
            Text(l10n.homeDescription, style: const TextStyle(color: NavayiColors.textSecondary, height: 1.45)),
            const SizedBox(height: 20),
            FilledButton.icon(
              onPressed: onStart,
              icon: const Icon(Icons.auto_awesome_rounded),
              label: Text(l10n.startSession),
              style: FilledButton.styleFrom(backgroundColor: NavayiColors.indigo, foregroundColor: Colors.white),
            ),
          ]),
        ),
        const SizedBox(height: 28),
        Text(l10n.exploreExperiences, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w600)),
        const SizedBox(height: 14),
        _FeatureTile(icon: Icons.nightlight_round, title: l10n.sleepRelax, subtitle: l10n.sleepRelaxSubtitle, onTap: onExplore),
        _FeatureTile(icon: Icons.graphic_eq_rounded, title: l10n.voiceStudio, subtitle: l10n.voiceStudioSubtitle, onTap: onCreate),
        _FeatureTile(icon: Icons.auto_awesome, title: l10n.livingMemory, subtitle: l10n.livingMemorySubtitle, onTap: onProfile),
        _FeatureTile(icon: Icons.wb_twilight_rounded, title: l10n.livingLight, subtitle: l10n.livingLightSubtitle, onTap: onCreate),
      ],
    );
  }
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
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      leading: Container(
        width: 46, height: 46,
        decoration: BoxDecoration(color: NavayiColors.indigo.withValues(alpha: .16), borderRadius: BorderRadius.circular(15)),
        child: Icon(icon, color: NavayiColors.violet),
      ),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w600)),
      subtitle: Padding(padding: const EdgeInsets.only(top: 4), child: Text(subtitle, style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12))),
      trailing: const Icon(Icons.chevron_right_rounded),
      onTap: onTap,
    ),
  );
}

class _SimpleTab extends StatelessWidget {
  const _SimpleTab({required this.title, required this.subtitle, required this.icon, required this.details});
  final String title, subtitle;
  final IconData icon;
  final List<String> details;
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
    children: [
      Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(26),
          gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF29264D), Color(0xFF152B3D)]),
          border: Border.all(color: Colors.white.withValues(alpha: .08)),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, size: 30, color: NavayiColors.violet),
          const SizedBox(height: 16),
          Text(title, style: const TextStyle(fontSize: 25, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text(subtitle, style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5)),
        ]),
      ),
      const SizedBox(height: 20),
      ...details.map((item) => Card(
        child: ListTile(
          leading: const Icon(Icons.circle_outlined, color: NavayiColors.violet),
          title: Text(item),
          trailing: const Icon(Icons.chevron_right_rounded),
        ),
      )),
    ],
  );
}
