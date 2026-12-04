import 'dart:typed_data';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../backend/navayi_backend.dart';

class NavayiContentService {
  NavayiContentService._();

  static SupabaseClient get _client {
    final client = NavayiBackend.client;
    if (client == null || client.auth.currentUser == null) {
      throw StateError('Sign in to use your private NAVAYI workspace.');
    }
    return client;
  }

  static Future<Map<String, dynamic>> generateExperience({
    required String title,
    required String contentType,
    required String locale,
    required String prompt,
    required String mood,
    required String goal,
    required String narrator,
    required String tone,
    required List<String> soundscape,
    required int durationMinutes,
  }) async {
    final result = await NavayiBackend.invokeApi({
      'action': 'generate_experience',
      'title': title,
      'content_type': contentType,
      'locale': locale,
      'prompt': prompt,
      'mood': mood,
      'goal': goal,
      'narrator': narrator,
      'tone': tone,
      'soundscape': soundscape,
      'duration_minutes': durationMinutes,
    });
    final content = result['content'];
    if (content is! Map) throw const FormatException('Invalid generated content response.');
    return Map<String, dynamic>.from(content);
  }

  static Future<Uint8List> previewNarration({
    required String text,
    required String locale,
    required String narrator,
    required String tone,
  }) async {
    final db = _client;
    final response = await db.functions.invoke('navayi-api', body: {
      'action': 'tts_generate',
      'text': text,
      'locale': locale,
      'narrator': narrator,
      'tone': tone,
    });
    if (response.status < 200 || response.status >= 300) {
      final data = response.data;
      final message = data is Map ? data['error']?.toString() : null;
      throw Exception(message ?? 'Voice preview failed.');
    }
    final data = response.data;
    if (data is Uint8List) return data;
    if (data is List<int>) return Uint8List.fromList(data);
    throw const FormatException('The voice provider returned an invalid audio response.');
  }

  static Future<String> generateNarration({
    required String contentId,
    required String text,
    required String locale,
    required String narrator,
    required String tone,
  }) async {
    final result = await NavayiBackend.invokeApi({
      'action': 'tts_generate',
      'content_id': contentId,
      'text': text,
      'locale': locale,
      'narrator': narrator,
      'tone': tone,
    });
    final path = result['audio_path'];
    if (path is! String || path.isEmpty) {
      throw const FormatException('The voice service did not return a stored audio path.');
    }
    return path;
  }

  static Future<String> generateAmbient({
    required String contentId,
    required String prompt,
    double durationSeconds = 30,
  }) async {
    final result = await NavayiBackend.invokeApi({
      'action': 'ambient_generate',
      'content_id': contentId,
      'prompt': prompt,
      'duration_seconds': durationSeconds,
    });
    final path = result['audio_path'];
    if (path is! String || path.isEmpty) {
      throw const FormatException('The ambient service did not return a stored audio path.');
    }
    return path;
  }

  static Future<String> signedAudioUrl(String path, {int expiresIn = 3600}) async {
    return _client.storage.from('navayi-private').createSignedUrl(path, expiresIn);
  }

  static Future<List<Map<String, dynamic>>> loadLibrary() async {
    final db = _client;
    final userId = db.auth.currentUser!.id;
    final items = await db.from('library_items')
        .select('id,content_id,content_type,created_at')
        .eq('user_id', userId)
        .order('created_at', ascending: false);
    if (items.isEmpty) return [];
    final ids = items.map((row) => row['content_id'] as String).toSet().toList();
    final contents = await db.from('generated_contents')
        .select('id,title,content_type,locale,content_text,mood,goal,narrator,tone,soundscape,duration_minutes,audio_path,status,created_at')
        .inFilter('id', ids);
    final byId = <String, Map<String, dynamic>>{
      for (final row in contents) row['id'] as String: Map<String, dynamic>.from(row),
    };
    return items.map((row) {
      final item = Map<String, dynamic>.from(row);
      item['content'] = byId[item['content_id']];
      return item;
    }).toList();
  }

  static Future<void> removeFromLibrary(String itemId) async {
    final db = _client;
    await db.from('library_items').delete()
        .eq('id', itemId)
        .eq('user_id', db.auth.currentUser!.id);
  }

  static Future<List<Map<String, dynamic>>> loadMemories() async {
    final db = _client;
    final rows = await db.from('memory_entries')
        .select('id,title,note,mood,tags,created_at,updated_at')
        .eq('user_id', db.auth.currentUser!.id)
        .order('created_at', ascending: false)
        .limit(100);
    return rows.map((row) => Map<String, dynamic>.from(row)).toList();
  }

  static Future<void> saveMemory({
    required String title,
    required String note,
    String? mood,
    List<String> tags = const [],
  }) async {
    final db = _client;
    final userId = db.auth.currentUser!.id;
    await db.from('memory_entries').insert({
      'user_id': userId,
      'title': title.trim(),
      'note': note.trim(),
      'mood': mood,
      'tags': tags.take(12).toList(),
    });
  }

  static Future<void> deleteMemory(String id) async {
    final db = _client;
    await db.from('memory_entries').delete()
        .eq('id', id)
        .eq('user_id', db.auth.currentUser!.id);
  }

  static Future<void> recordSession({
    required String contentId,
    required String contentType,
    required String locale,
    required int durationSeconds,
  }) async {
    final db = _client;
    await db.from('audio_sessions').insert({
      'user_id': db.auth.currentUser!.id,
      'content_id': contentId,
      'content_type': contentType == 'story' ? 'voice' : contentType,
      'narrator_locale': locale,
      'duration_seconds': durationSeconds,
      'completed': true,
      'ended_at': DateTime.now().toUtc().toIso8601String(),
    });
  }
}
