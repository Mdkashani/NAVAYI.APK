import 'package:flutter/material.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  final _code = TextEditingController();
  final _title = TextEditingController();
  final _days = TextEditingController(text: '30');
  final _price = TextEditingController();
  bool _loading = true;
  bool _saving = false;
  String? _error;
  List<Map<String, dynamic>> _orders = [];
  List<Map<String, dynamic>> _plans = [];

  bool get _fa => Localizations.localeOf(context).languageCode == 'fa';
  String _t(String fa, String en) => _fa ? fa : en;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _code.dispose();
    _title.dispose();
    _days.dispose();
    _price.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final result = await NavayiBackend.invokeApi({'action': 'admin_overview'});
      setState(() {
        _orders = (result['orders'] as List? ?? [])
            .whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
        _plans = (result['plans'] as List? ?? [])
            .whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
      });
    } catch (_) {
      setState(() => _error = _t('دریافت اطلاعات مدیریت ناموفق بود. دسترسی مدیر و Edge Function را بررسی کنید.',
          'Could not load admin data. Check admin role and Edge Function configuration.'));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _createPlan() async {
    if (_saving) return;
    setState(() => _saving = true);
    try {
      await NavayiBackend.invokeApi({
        'action': 'admin_create_plan',
        'code': _code.text.trim(),
        'title': _title.text.trim(),
        'duration_days': int.tryParse(_days.text) ?? 0,
        'price_usd': double.tryParse(_price.text) ?? 0,
      });
      _code.clear(); _title.clear(); _price.clear();
      await _load();
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_t('ذخیره طرح ناموفق بود. مقادیر را بررسی کنید.', 'Plan could not be saved. Check the values.'))),
      );
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _review(String id, String decision) async {
    try {
      await NavayiBackend.invokeApi({
        'action': 'admin_review_order',
        'order_id': id,
        'decision': decision,
      });
      await _load();
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_t('بررسی سفارش ناموفق بود.', 'Could not review this order.'))),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!NavayiBackend.isAdmin) {
      return Scaffold(
        appBar: AppBar(title: Text(_t('مدیریت NAVAYI', 'NAVAYI Admin'))),
        body: Center(child: Text(_t('دسترسی مدیر برای این حساب فعال نیست.', 'Admin access is not enabled for this account.'))),
      );
    }
    return Scaffold(
      appBar: AppBar(
        title: Text(_t('مدیریت NAVAYI', 'NAVAYI Admin')),
        actions: [IconButton(onPressed: _load, icon: const Icon(Icons.refresh_rounded))],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  if (_error != null)
                    Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(_error!, style: const TextStyle(color: Colors.redAccent))),
                  Text(_t('طرح‌های VIP', 'VIP plans'), style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 10),
                  ..._plans.map((p) => Card(
                    child: ListTile(
                      title: Text('\${p['title']} (\${p['code']})'),
                      subtitle: Text('\${p['duration_days']} days • \$\${p['price_usd']} • \${p['is_active'] == true ? 'Active' : 'Inactive'}'),
                    ),
                  )),
                  const SizedBox(height: 10),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(_t('ایجاد یا به‌روزرسانی طرح', 'Create or update a plan'), style: const TextStyle(fontWeight: FontWeight.w700)),
                          const SizedBox(height: 10),
                          TextField(controller: _code, decoration: InputDecoration(labelText: _t('کد طرح (مثلاً vip_month)', 'Plan code (e.g. vip_month)'))),
                          const SizedBox(height: 8),
                          TextField(controller: _title, decoration: InputDecoration(labelText: _t('عنوان طرح', 'Plan title'))),
                          const SizedBox(height: 8),
                          Row(children: [
                            Expanded(child: TextField(controller: _days, keyboardType: TextInputType.number, decoration: InputDecoration(labelText: _t('مدت (روز)', 'Duration (days)')))),
                            const SizedBox(width: 8),
                            Expanded(child: TextField(controller: _price, keyboardType: const TextInputType.numberWithOptions(decimal: true), decoration: const InputDecoration(labelText: 'USD price'))),
                          ]),
                          const SizedBox(height: 12),
                          FilledButton(
                            onPressed: _saving ? null : _createPlan,
                            child: Text(_t('ذخیره طرح', 'Save plan')),
                          ),
                        ],
                      ),
                    ),
                  )),
                  const SizedBox(height: 22),
                  Text(_t('سفارش‌های پرداخت', 'Payment orders'), style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 10),
                  if (_orders.isEmpty) Text(_t('هنوز سفارشی ثبت نشده است.', 'No payment orders yet.')),
                  ..._orders.map((o) {
                    final submitted = o['status'] == 'submitted';
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('\${o['asset_code']} • \${o['network']} • \$\${o['expected_usd']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                            const SizedBox(height: 5),
                            SelectableText('Order: \${o['id']}'),
                            SelectableText('User: \${o['user_id']}'),
                            SelectableText('TXID: \${o['tx_hash'] ?? '-'}'),
                            Text('Status: \${o['status']}'),
                            if (submitted) ...[
                              const SizedBox(height: 8),
                              Row(children: [
                                Expanded(child: OutlinedButton(
                                  onPressed: () => _review(o['id'].toString(), 'rejected'),
                                  child: Text(_t('رد', 'Reject')),
                                )),
                                const SizedBox(width: 8),
                                Expanded(child: FilledButton(
                                  onPressed: () => _review(o['id'].toString(), 'confirmed'),
                                  child: Text(_t('تأیید و فعال‌سازی VIP', 'Confirm & activate VIP')),
                                )),
                              ]),
                            ],
                          ],
                        ),
                      ),
                    );
                  }),
                ],
              ),
            ),
    );
  }
}
