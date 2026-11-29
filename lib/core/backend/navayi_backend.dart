import 'package:supabase_flutter/supabase_flutter.dart';

class NavayiBackend {
  NavayiBackend._();
  static bool get isConfigured =>
      const String.fromEnvironment('SUPABASE_URL').isNotEmpty &&
      const String.fromEnvironment('SUPABASE_PUBLISHABLE_KEY').isNotEmpty;

  static Future<void> initialize() async {
    if (!isConfigured) return;
    await Supabase.initialize(
      url: const String.fromEnvironment('SUPABASE_URL'),
      publishableKey: const String.fromEnvironment('SUPABASE_PUBLISHABLE_KEY'),
    );
  }

  static SupabaseClient? get client => isConfigured ? Supabase.instance.client : null;
  static User? get currentUser => client?.auth.currentUser;

  static Future<void> signInWithEmail({required String email, required String password}) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.signInWithPassword(email: email.trim(), password: password);
  }

  static Future<void> signUpWithEmail({required String email, required String password}) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.signUp(email: email.trim(), password: password);
  }

  static Future<void> signOut() async {
    final db = client;
    if (db != null) await db.auth.signOut();
  }

  static Future<void> saveLanguagePreferences({
    required String uiLocale,
    required String narratorLocale,
    required String conversationLocale,
  }) async {
    final db = client;
    final user = db?.auth.currentUser;
    if (db == null || user == null) return;
    await db.from('user_preferences').upsert({
      'user_id': user.id,
      'ui_locale': uiLocale,
      'narrator_locale': narratorLocale,
      'conversation_locale': conversationLocale,
      'updated_at': DateTime.now().toUtc().toIso8601String(),
    });
  }

  static Future<Map<String, dynamic>?> loadLanguagePreferences() async {
    final db = client;
    final user = db?.auth.currentUser;
    if (db == null || user == null) return null;
    return await db.from('user_preferences').select().eq('user_id', user.id).maybeSingle();
  }
}