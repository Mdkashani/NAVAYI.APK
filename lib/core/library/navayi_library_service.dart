import '../../core/backend/navayi_backend.dart';

class NavayiLibraryService {
  NavayiLibraryService._();

  static Future<List<Map<String, dynamic>>> loadItems() async {
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (db == null || user == null) return [];
    final rows = await db
        .from('library_items')
        .select('id, content_id, content_type, created_at')
        .eq('user_id', user.id)
        .order('created_at', ascending: false);
    return rows.map((row) => Map<String, dynamic>.from(row)).toList();
  }

  static Future<void> save({
    required String contentId,
    required String contentType,
  }) async {
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (db == null || user == null) {
      throw StateError('Sign in to save items to your library.');
    }
    await db.from('library_items').upsert(
      {
        'user_id': user.id,
        'content_id': contentId,
        'content_type': contentType,
      },
      onConflict: 'user_id,content_id,content_type',
      ignoreDuplicates: true,
    );
  }

  static Future<void> remove(String id) async {
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (db == null || user == null) {
      throw StateError('Sign in to manage your library.');
    }
    await db
        .from('library_items')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
  }
}


  static Future<List<Map<String, dynamic>>> loadSessions() async {
    final db = NavayiBackend.client;
    final user = NavayiBackend.currentUser;
    if (db == null || user == null) return [];
    final rows = await db
        .from('audio_sessions')
        .select('id, content_id, content_type, duration_seconds, completed, started_at')
        .eq('user_id', user.id)
        .order('started_at', ascending: false)
        .limit(20);
    return rows.map((row) => Map<String, dynamic>.from(row)).toList();
  }
