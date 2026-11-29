import 'package:flutter/material.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';

class AiAssistantScreen extends StatefulWidget {
  const AiAssistantScreen({super.key});

  @override
  State<AiAssistantScreen> createState() => _AiAssistantScreenState();
}

class _AiAssistantScreenState extends State<AiAssistantScreen> {
  final _controller = TextEditingController();
  final _scroll = ScrollController();
  final List<Map<String, String>> _messages = [];
  bool _sending = false;

  bool get _fa => Localizations.localeOf(context).languageCode == 'fa';
  String _t(String fa, String en) => _fa ? fa : en;

  @override
  void dispose() {
    _controller.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _sending) return;
    _controller.clear();
    setState(() {
      _messages.add({'role': 'user', 'content': text});
      _sending = true;
    });
    try {
      final result = await NavayiBackend.invokeApi({
        'action': 'assistant',
        'messages': _messages,
      });
      final answer = result['answer']?.toString() ?? '';
      if (answer.isEmpty) throw Exception('EMPTY_AI_RESPONSE');
      if (mounted) {
        setState(() => _messages.add({'role': 'assistant', 'content': answer}));
      }
    } catch (error) {
      final raw = error.toString();
      final message = raw.contains('AI_DAILY_LIMIT_REACHED')
          ? _t('سهمیه روزانه گفت‌وگوی هوشمند شما به پایان رسیده است.',
              'Your daily AI chat allowance has been reached.')
          : raw.contains('AI_NOT_CONFIGURED')
          ? _t('کلید سرویس هوش مصنوعی هنوز در تنظیمات سرور ثبت نشده است.',
              'The AI provider key has not been configured on the server yet.')
          : raw.contains('AI_PROVIDER_ERROR')
              ? _t('سرویس هوش مصنوعی موقتاً پاسخ نمی‌دهد.',
                  'The AI service is temporarily unavailable.')
              : _t('ارسال پیام ناموفق بود. اتصال را بررسی و دوباره تلاش کنید.',
                  'Message failed. Check your connection and try again.');
      if (mounted) {
        setState(() => _messages.add({'role': 'assistant', 'content': message}));
      }
    } finally {
      if (mounted) {
        setState(() => _sending = false);
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (_scroll.hasClients) {
            _scroll.animateTo(
              _scroll.position.maxScrollExtent,
              duration: const Duration(milliseconds: 220),
              curve: Curves.easeOut,
            );
          }
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: Text(_t('دستیار هوشمند NAVAYI', 'NAVAYI AI Assistant')),
    ),
    body: SafeArea(
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(18, 8, 18, 12),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: NavayiColors.elevated,
                borderRadius: BorderRadius.circular(18),
              ),
              child: Text(
                _t(
                  'برای آرام‌سازی، انتخاب تجربه صوتی و ساخت یک روال شخصی با NAVAYI گفتگو کنید.',
                  'Talk with NAVAYI about relaxation, choosing audio experiences, and building a personal routine.',
                ),
                style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5),
              ),
            ),
          ),
          Expanded(
            child: _messages.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Text(
                        _t('گفتگو را با یک جمله شروع کنید.', 'Start the conversation with a message.'),
                        style: const TextStyle(color: NavayiColors.textSecondary),
                      ),
                    ),
                  )
                : ListView.builder(
                    controller: _scroll,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    itemCount: _messages.length + (_sending ? 1 : 0),
                    itemBuilder: (context, index) {
                      if (_sending && index == _messages.length) {
                        return Align(
                          alignment: AlignmentDirectional.centerStart,
                          child: Padding(
                            padding: const EdgeInsets.all(10),
                            child: SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2, color: NavayiColors.violet),
                            ),
                          ),
                        );
                      }
                      final item = _messages[index];
                      final isUser = item['role'] == 'user';
                      return Align(
                        alignment: isUser ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
                        child: Container(
                          constraints: BoxConstraints(
                            maxWidth: MediaQuery.sizeOf(context).width * .82,
                          ),
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 12),
                          decoration: BoxDecoration(
                            color: isUser ? const Color(0xFF34346D) : NavayiColors.surface,
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(color: Colors.white.withValues(alpha: .07)),
                          ),
                          child: SelectableText(item['content'] ?? '', style: const TextStyle(height: 1.5)),
                        ),
                      );
                    },
                  ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 8, 14, 14),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    minLines: 1,
                    maxLines: 4,
                    textDirection: _fa ? TextDirection.rtl : TextDirection.ltr,
                    textInputAction: TextInputAction.send,
                    onSubmitted: (_) => _send(),
                    decoration: InputDecoration(
                      hintText: _t('پیام خود را بنویسید...', 'Write a message...'),
                      filled: true,
                      fillColor: NavayiColors.surface,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(18),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: _sending ? null : _send,
                  icon: const Icon(Icons.send_rounded),
                  style: IconButton.styleFrom(
                    backgroundColor: NavayiColors.indigo,
                    foregroundColor: Colors.white,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}
