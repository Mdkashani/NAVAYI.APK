import 'package:flutter/material.dart';

import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class NavayiExploreScreen extends StatelessWidget {
  const NavayiExploreScreen({super.key, required this.onUseTemplate});

  final ValueChanged<String> onUseTemplate;

  static const _items = [
    (
      fa: 'خواب عمیق',
      en: 'Deep sleep',
      descFa: 'روایت آرام و فضای شبانه برای آماده‌شدن جهت خواب.',
      descEn: 'A slow, quiet wind-down for bedtime.',
      prompt: 'Create a gentle sleep journey with slow breathing cues, reassuring language, and a quiet nighttime atmosphere.',
      icon: Icons.nightlight_round,
    ),
    (
      fa: 'تمرکز شفاف',
      en: 'Clear focus',
      descFa: 'فضایی خلوت برای تمرکز و کار عمیق.',
      descEn: 'A minimal soundscape for focused work.',
      prompt: 'Create a focused session with clear pacing, minimal imagery, and a calm, distraction-free tone.',
      icon: Icons.center_focus_strong,
    ),
    (
      fa: 'باران پاییزی',
      en: 'Autumn rain',
      descFa: 'باران نرم روی پنجره و حس پناه و آرامش.',
      descEn: 'Soft rain against a window, intimate and calm.',
      prompt: 'Create an immersive autumn rain ambience with gentle drops on glass, distant wind, and no abrupt changes.',
      icon: Icons.water_drop,
    ),
    (
      fa: 'رهایی از فشار روز',
      en: 'Release the day',
      descFa: 'روایتی کوتاه برای فاصله‌گرفتن از تنش روز.',
      descEn: 'A grounded transition out of a demanding day.',
      prompt: 'Write a compassionate, non-clinical decompression session that helps the listener mentally close the day.',
      icon: Icons.spa,
    ),
    (
      fa: 'تأمل و خودشناسی',
      en: 'Reflection',
      descFa: 'پرسش‌های آرام برای مرور تجربه‌های روز.',
      descEn: 'Gentle prompts for personal reflection.',
      prompt: 'Create a reflective guided narration with thoughtful pauses and open questions, without giving prescriptive advice.',
      icon: Icons.auto_awesome,
    ),
    (
      fa: 'ساحل نیمه‌شب',
      en: 'Midnight coast',
      descFa: 'موج‌های آهسته، نسیم و فضای ساحلی شبانه.',
      descEn: 'Slow waves and a quiet midnight shoreline.',
      prompt: 'Generate a seamless midnight coastal ambience with soft rolling waves and a light sea breeze, without voices or music.',
      icon: Icons.waves,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final titles = [l10n.exploreDeepSleep, l10n.exploreClearFocus, l10n.exploreAutumnRain, l10n.exploreReleaseDay, l10n.exploreReflection, l10n.exploreMidnightCoast];
    final descriptions = [l10n.exploreDeepSleepDesc, l10n.exploreClearFocusDesc, l10n.exploreAutumnRainDesc, l10n.exploreReleaseDayDesc, l10n.exploreReflectionDesc, l10n.exploreMidnightCoastDesc];
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(24),
            gradient: const LinearGradient(
              colors: [
                Color(0xFF34245E),
                Color(0xFF12404A),
                Color(0xFF11152D),
              ],
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                l10n.exploreEyebrow,
                style: const TextStyle(
                  color: NavayiColors.violet,
                  fontSize: 10,
                  letterSpacing: 1.4,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                l10n.exploreHeadline,
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 6),
              Text(
                l10n.exploreIntro,
                style: const TextStyle(color: NavayiColors.textSecondary),
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        LayoutBuilder(builder: (context, constraints) {
          final columns = constraints.maxWidth >= 620 ? 3 : constraints.maxWidth < 350 ? 1 : 2;
          return GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: _items.length,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: columns,
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            childAspectRatio: .9,
          ),
          itemBuilder: (context, index) {
            final item = _items[index];
            return Container(
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: NavayiColors.surface,
                borderRadius: BorderRadius.circular(19),
                border: Border.all(
                  color: NavayiColors.violet.withValues(alpha: .16),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(item.icon, color: NavayiColors.violet, size: 26),
                  const Spacer(),
                  Text(
                    titles[index],
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    descriptions[index],
                    maxLines: 3,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 10,
                      color: NavayiColors.textSecondary,
                      height: 1.35,
                    ),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.tonal(
                      onPressed: () => onUseTemplate(item.prompt),
                      child: Text(
                        l10n.exploreUseTemplate,
                        style: const TextStyle(fontSize: 10),
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
          );
        }),
      ],
    );
  }
}
