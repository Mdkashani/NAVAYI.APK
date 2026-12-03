import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/audio/audioplayers_navayi_adapter.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';
import '../../core/theme/navayi_theme.dart';
import '../audio/navayi_intro_audio_controls.dart';

class NavayiWorkspaceShell extends StatefulWidget {
  const NavayiWorkspaceShell({
    super.key,
    required this.onChangeLanguage,
    required this.activeLanguage,
    required this.onSignOut,
    required this.userLabel,
  });

  final String userLabel;
  final VoidCallback onChangeLanguage;
  final String activeLanguage;
  final VoidCallback onSignOut;

  @override
  State<NavayiWorkspaceShell> createState() => _NavayiWorkspaceShellState();
}

class _NavayiWorkspaceShellState extends State<NavayiWorkspaceShell> {
  int _tab = 0;
  late final AudioplayersNavayiAdapter _adapter;
  late final NavayiIntroAudioController _audio;
  bool _assetAvailable = false;
  double _wind = 0, _ocean = 0, _forest = 0;
  int _sleepMinutes = 15;
  Timer? _sleepTimer;

  @override
  void initState() {
    super.initState();
    _adapter = AudioplayersNavayiAdapter();
    _audio = NavayiIntroAudioController(_adapter);
    _checkAsset();
  }

  Future<void> _checkAsset() async {
    try {
      await rootBundle.load('assets/audio/1000006329 (1).mp3');
      if (mounted) setState(() => _assetAvailable = true);
    } catch (_) {
      if (mounted) setState(() => _assetAvailable = false);
    }
  }

  @override
  void dispose() {
    _sleepTimer?.cancel();
    unawaited(
      _audio
          .shutdown()
          .catchError((Object error, StackTrace stackTrace) {
            debugPrint('NAVAYI audio shutdown failed: $error');
          })
          .whenComplete(_adapter.dispose),
    );
    _audio.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    const labels = ['Home', 'Explore', 'Living Light', 'Library', 'Voice'];
    const icons = [
      Icons.home_outlined,
      Icons.explore_outlined,
      Icons.graphic_eq,
      Icons.library_music_outlined,
      Icons.record_voice_over_outlined,
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text('NAVAYI · ${labels[_tab]}'),
        actions: [
          IconButton(
            tooltip: 'Change language · ${widget.activeLanguage}',
            onPressed: widget.onChangeLanguage,
            icon: const Icon(Icons.language),
          ),
          IconButton(
            tooltip: 'Sign out',
            onPressed: widget.onSignOut,
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      body: IndexedStack(
        index: _tab,
        children: [
          _page('Your inner universe', 'Build a quieter moment around how you feel.', [
            Text(
              'Welcome, ${widget.userLabel}',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 6),
            Text(
              'Active language: ${widget.activeLanguage}',
              style: const TextStyle(color: NavayiColors.textSecondary),
            ),
            const SizedBox(height: 14),
            const Text(
              'Your sessions and personal audio experiences appear here as they become available.',
            ),
            const SizedBox(height: 18),
            NavayiIntroAudioControls(controller: _audio),
          ]),
          _page('Explore', 'Discover available experiences.', [
            const Text(
              'No remote catalogue is connected in this build. No sample content is presented as live content.',
            ),
          ]),
          _page('Living Light', 'An immersive listening space.', [
            if (!_assetAvailable) const _MissingAssetNotice(),
            NavayiIntroAudioControls(controller: _audio),
            const Divider(),
            _mixer('Wind', _wind, (v) => setState(() => _wind = v)),
            _mixer('Ocean', _ocean, (v) => setState(() => _ocean = v)),
            _mixer('Forest', _forest, (v) => setState(() => _forest = v)),
            const SizedBox(height: 12),
            DropdownButtonFormField<int>(
              value: _sleepMinutes,
              decoration: const InputDecoration(labelText: 'Sleep timer'),
              items: [15, 20, 30, 45]
                  .map((m) => DropdownMenuItem(value: m, child: Text('$m minutes')))
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _sleepMinutes = v);
              },
            ),
            FilledButton.tonal(
              onPressed: () {
                _sleepTimer?.cancel();
                _sleepTimer = Timer(
                  Duration(minutes: _sleepMinutes),
                  _audio.stopMusicImmediately,
                );
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Sleep timer set for $_sleepMinutes minutes.'),
                  ),
                );
              },
              child: const Text('Start sleep timer'),
            ),
            const Text(
              'Ambient mixer controls are UI-only until verified Wind/Ocean/Forest audio assets are added.',
              style: TextStyle(color: NavayiColors.textSecondary),
            ),
          ]),
          _page('Library', 'Your saved content.', [
            const Text('No saved audio is available yet.'),
          ]),
          _page('Living Memory', 'Voice experiences require a connected, consent-verified provider.', [
            Wrap(
              spacing: 8,
              children: ['Peaceful', 'Reflective', 'Tender', 'Grateful']
                  .map(
                    (m) => ChoiceChip(
                      label: Text(m),
                      selected: false,
                      onSelected: (_) {},
                    ),
                  )
                  .toList(),
            ),
            const SizedBox(height: 16),
            const Text(
              'Live voice conversation is not connected in this build. No simulated call will be started.',
            ),
          ]),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: List.generate(
          5,
          (i) => NavigationDestination(icon: Icon(icons[i]), label: labels[i]),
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

  Widget _mixer(String name, double value, ValueChanged<double> onChanged) =>
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('$name · ${(value * 100).round()}%'),
          Slider(value: value, onChanged: onChanged),
        ],
      );
}

class _MissingAssetNotice extends StatelessWidget {
  const _MissingAssetNotice();

  @override
  Widget build(BuildContext context) => const Card(
        child: Padding(
          padding: EdgeInsets.all(14),
          child: Text(
            'Audio asset unavailable: assets/audio/1000006329 (1).mp3 was not found. Playback is disabled; add the original verified file to enable it.',
          ),
        ),
      );
}
