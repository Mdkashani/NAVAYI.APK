import 'package:flutter/material.dart';
import '../../core/theme/navayi_theme.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int selectedTab = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('NAVAYI', style: TextStyle(letterSpacing: 3, fontWeight: FontWeight.w700)),
            Text('Your space, your rhythm', style: TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
          ],
        ),
        actions: [
          IconButton(onPressed: () {}, icon: const Icon(Icons.notifications_none_rounded)),
          const SizedBox(width: 8),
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
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF34346D), Color(0xFF171B39), Color(0xFF11172D)],
                ),
                border: Border.all(color: Colors.white.withValues(alpha: .08)),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('MAKE SPACE TO UNWIND', style: TextStyle(fontSize: 10, letterSpacing: 2, color: NavayiColors.violet)),
                  SizedBox(height: 12),
                  Text('Find your\nquiet moment.', style: TextStyle(fontSize: 29, height: 1.12, fontWeight: FontWeight.w600)),
                  SizedBox(height: 12),
                  Text('A personal sound and voice experience, shaped around you.', style: TextStyle(color: NavayiColors.textSecondary, height: 1.45)),
                  SizedBox(height: 20),
                  _PrimaryAction(),
                ],
              ),
            ),
            const SizedBox(height: 28),
            const Text('Explore experiences', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w600)),
            const SizedBox(height: 14),
            const _FeatureTile(icon: Icons.nightlight_round, title: 'Sleep & Relax', subtitle: 'Stories, breathing and ambient sound'),
            const _FeatureTile(icon: Icons.graphic_eq_rounded, title: 'AI Voice Studio', subtitle: 'Create a voice experience'),
            const _FeatureTile(icon: Icons.auto_awesome, title: 'Living Memory', subtitle: 'A consent-first personal memory experience'),
            const _FeatureTile(icon: Icons.wb_twilight_rounded, title: 'Living Light', subtitle: 'Ambient visual atmosphere'),
          ],
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: selectedTab,
        onDestinationSelected: (value) => setState(() => selectedTab = value),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.explore_outlined), label: 'Explore'),
          NavigationDestination(icon: Icon(Icons.add_circle_outline), label: 'Create'),
          NavigationDestination(icon: Icon(Icons.library_music_outlined), label: 'Library'),
          NavigationDestination(icon: Icon(Icons.person_outline), label: 'You'),
        ],
      ),
    );
  }
}

class _PrimaryAction extends StatelessWidget {
  const _PrimaryAction();

  @override
  Widget build(BuildContext context) => FilledButton.icon(
    onPressed: () {},
    icon: const Icon(Icons.play_arrow_rounded),
    label: const Text('Start a session'),
    style: FilledButton.styleFrom(
      backgroundColor: NavayiColors.indigo,
      foregroundColor: Colors.white,
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
    ),
  );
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
      trailing: const Icon(Icons.chevron_right_rounded),
      onTap: () {},
    ),
  );
}
