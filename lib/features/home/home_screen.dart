import 'package:flutter/material.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';
import '../payments/crypto_payments_screen.dart';
import '../assistant/ai_assistant_screen.dart';
import '../admin/admin_dashboard_screen.dart';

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

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
      appBar: AppBar(
        title: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(l10n.appTitle, style: const TextStyle(letterSpacing: 3, fontWeight: FontWeight.w700)),
          Text(l10n.tagline, style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
        ]),
        actions: [
          PopupMenuButton<String>(
            tooltip: Localizations.localeOf(context).languageCode == 'fa'
                ? 'ابزارها'
                : 'Tools',
            icon: const Icon(Icons.more_vert_rounded),
            onSelected: (value) {
              final page = value == 'assistant'
                  ? const AiAssistantScreen()
                  : const AdminDashboardScreen();
              Navigator.of(context).push(
                MaterialPageRoute<void>(builder: (_) => page),
              );
            },
            itemBuilder: (_) => [
              PopupMenuItem(
                value: 'assistant',
                child: Text(Localizations.localeOf(context).languageCode == 'fa'
                    ? 'دستیار هوشمند'
                    : 'AI assistant'),
              ),
              if (NavayiBackend.isAdmin)
                PopupMenuItem(
                  value: 'admin',
                  child: Text(Localizations.localeOf(context).languageCode == 'fa'
                      ? 'پنل مدیریت'
                      : 'Admin dashboard'),
                ),
            ],
          ),
          IconButton(
            tooltip: Localizations.localeOf(context).languageCode == 'fa'
                ? 'پرداخت با رمزارز'
                : 'Crypto payments',
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute<void>(
                builder: (_) => const CryptoPaymentsScreen(),
              ),
            ),
            icon: const Icon(Icons.account_balance_wallet_outlined),
          ),
          _localeMenu(tooltip: l10n.language, selected: widget.uiLocale, onSelected: widget.onUiLocaleChanged),
          PopupMenuButton<Locale>(
            tooltip: l10n.narratorLanguage,
            icon: const Icon(Icons.record_voice_over_rounded),
            onSelected: widget.onNarratorLocaleChanged,
            itemBuilder: (_) => NavayiLocale.supportedLocales.map((locale) =>
              PopupMenuItem(value: locale, child: Text(NavayiLocale.label(locale))),
            ).toList(),
          ),
          PopupMenuButton<Locale>(
            tooltip: l10n.conversationLanguage,
            icon: const Icon(Icons.forum_outlined),
            onSelected: widget.onConversationLocaleChanged,
            itemBuilder: (_) => NavayiLocale.supportedLocales.map((locale) =>
              PopupMenuItem(value: locale, child: Text(NavayiLocale.label(locale))),
            ).toList(),
          ),
          IconButton(
            tooltip: Localizations.localeOf(context).languageCode == 'fa'
                ? 'خروج از حساب'
                : 'Sign out',
            onPressed: () => NavayiBackend.signOut(),
            icon: const Icon(Icons.logout_rounded),
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
          children: [
            Container(
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(28),
                gradient: const LinearGradient(
                  begin: Alignment.topLeft, end: Alignment.bottomRight,
                  colors: [Color(0xFF34346D), Color(0xFF171B39), Color(0xFF11172D)],
                ),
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
                  onPressed: () {},
                  icon: const Icon(Icons.play_arrow_rounded),
                  label: Text(l10n.startSession),
                  style: FilledButton.styleFrom(backgroundColor: NavayiColors.indigo, foregroundColor: Colors.white),
                ),
              ]),
            ),
            const SizedBox(height: 28),
            Text(l10n.exploreExperiences, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w600)),
            const SizedBox(height: 14),
            _FeatureTile(icon: Icons.nightlight_round, title: l10n.sleepRelax, subtitle: l10n.sleepRelaxSubtitle),
            _FeatureTile(icon: Icons.graphic_eq_rounded, title: l10n.voiceStudio, subtitle: l10n.voiceStudioSubtitle),
            _FeatureTile(icon: Icons.auto_awesome, title: l10n.livingMemory, subtitle: l10n.livingMemorySubtitle),
            _FeatureTile(icon: Icons.wb_twilight_rounded, title: l10n.livingLight, subtitle: l10n.livingLightSubtitle),
          ],
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: selectedTab,
        onDestinationSelected: (value) => setState(() => selectedTab = value),
        destinations: [
          NavigationDestination(icon: const Icon(Icons.home_outlined), selectedIcon: const Icon(Icons.home_rounded), label: l10n.appTitle),
          NavigationDestination(icon: const Icon(Icons.explore_outlined), label: l10n.explore),
          NavigationDestination(icon: const Icon(Icons.add_circle_outline), label: l10n.create),
          NavigationDestination(icon: const Icon(Icons.library_music_outlined), label: l10n.library),
          NavigationDestination(icon: const Icon(Icons.person_outline), label: l10n.profile),
        ],
      ),
    );
  }
}

class _FeatureTile extends StatelessWidget {
  const _FeatureTile({required this.icon, required this.title, required this.subtitle});
  final IconData icon;
  final String title;
  final String subtitle;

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
      onTap: () {},
    ),
  );
}
