import 'package:supabase_flutter/supabase_flutter.dart';

class NavayiBackend {
  NavayiBackend._();

  // Publishable keys are designed for use in client apps. RLS protects user data.
  static const _projectUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://jumzuzpnaxobzycrbefr.supabase.co',
  );
  static const _publishableKey = String.fromEnvironment(
    'SUPABASE_PUBLISHABLE_KEY',
    defaultValue: 'sb_publishable_nnanZ_g4ztw25eVcQ1DAvw_4ZlirIay',
  );

  // Must also be added to Supabase Auth > URL Configuration > Redirect URLs.
  static const oauthRedirectUrl = 'io.navayi.app://login-callback/';

  static bool get isConfigured =>
      _projectUrl.isNotEmpty && _publishableKey.isNotEmpty;

  static Future<void> initialize() async {
    if (!isConfigured) return;
    await Supabase.initialize(
      url: _projectUrl,
      publishableKey: _publishableKey,
    );
  }

  static SupabaseClient? get client =>
      isConfigured ? Supabase.instance.client : null;
  static User? get currentUser => client?.auth.currentUser;
  static Stream<AuthState>? get authChanges => client?.auth.onAuthStateChange;

  static Future<void> signInWithEmail({
    required String email,
    required String password,
  }) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.signInWithPassword(
      email: email.trim(),
      password: password,
    );
  }

  static Future<void> signUpWithEmail({
    required String email,
    required String password,
  }) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.signUp(
      email: email.trim(),
      password: password,
      emailRedirectTo: oauthRedirectUrl,
    );
  }

  static Future<void> signInWithGoogle() async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.signInWithOAuth(
      OAuthProvider.google,
      redirectTo: oauthRedirectUrl,
    );
  }

  static Future<void> sendPasswordResetEmail(String email) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.resetPasswordForEmail(
      email.trim(),
      redirectTo: oauthRedirectUrl,
    );
  }

  static Future<void> updatePassword(String password) async {
    final db = client;
    if (db == null) throw StateError('Supabase is not configured.');
    await db.auth.updateUser(UserAttributes(password: password));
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
    return await db
        .from('user_preferences')
        .select()
        .eq('user_id', user.id)
        .maybeSingle();
  }
}
