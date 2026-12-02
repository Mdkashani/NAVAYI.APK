import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/theme/navayi_theme.dart';

class LanguageSelectionScreen extends StatelessWidget {
  const LanguageSelectionScreen({super.key, required this.onSelected, this.current});
  final ValueChanged<Locale> onSelected;
  final Locale? current;
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Choose your language')),
    body: SafeArea(child: ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const SizedBox(height: 12),
        const Text('Select the language for your NAVAYI experience.',
          style: TextStyle(color: NavayiColors.textSecondary)),
        const SizedBox(height: 20),
        for (final locale in NavayiLocale.supportedLocales)
          Card(
            child: ListTile(
              leading: Icon(NavayiLocale.isRtl(locale) ? Icons.format_textdirection_r_to_l : Icons.format_textdirection_l_to_r),
              title: Text(NavayiLocale.nativeName(locale), textDirection: NavayiLocale.isRtl(locale) ? TextDirection.rtl : TextDirection.ltr),
              subtitle: Text('${locale.languageCode.toUpperCase()} · ${NavayiLocale.isRtl(locale) ? 'RTL' : 'LTR'}'),
              trailing: current == locale ? const Icon(Icons.check_circle, color: NavayiColors.violet) : const Icon(Icons.chevron_right),
              onTap: () async {
                final prefs = await SharedPreferences.getInstance();
                await prefs.setString('navayi_selected_language', locale.languageCode);
                onSelected(locale);
              },
            ),
          ),
      ],
    )),
  );
}
