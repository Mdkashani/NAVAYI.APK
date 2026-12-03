import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class NavayiOnboardingScreen extends StatelessWidget {
  const NavayiOnboardingScreen({super.key, required this.onContinue});
  final VoidCallback onContinue;
  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
    body: SafeArea(child: Padding(
      padding: const EdgeInsets.all(28),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const Spacer(),
        const Icon(Icons.auto_awesome, size: 62, color: NavayiColors.violet),
        const SizedBox(height: 28),
        Text(l10n.homeTitle, textAlign: TextAlign.center,
          style: TextStyle(fontSize: 27, fontWeight: FontWeight.w700)),
        const SizedBox(height: 14),
        Text(l10n.homeDescription,
          textAlign: TextAlign.center, style: TextStyle(color: NavayiColors.textSecondary, height: 1.6)),
        const Spacer(),
        FilledButton(
          onPressed: () async {
            final prefs = await SharedPreferences.getInstance();
            await prefs.setBool('navayi_onboarding_done', true);
            onContinue();
          },
          child: Text(l10n.startSession),
        ),
      ]),
    )),
  );
  }
}
