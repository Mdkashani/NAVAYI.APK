import 'package:flutter/material.dart';
import '../../core/backend/navayi_backend.dart';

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
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { _code.dispose(); _title.dispose(); _days.dispose(); _price.dispose(); super.dispose(); }

  Future<void> _load() async {
    if (mounted) setState(() { _loading = true; _error = null; });
    try {
      final data = await NavayiBackend.invokeApi({'action': 'admin_overview'});
      if (!mounted) return;
      setState(() {
        _orders = (data['orders'] as List? ?? []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
        _plans = (data['plans'] as List? ?? []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
      });
    } catch (_) {
      if (mounted) setState(() => _error = _t('دریافت اطلاعات مدیریت ناموفق بود. دسترسی مدیر و سرور را بررسی کنید.', 'Could not load admin data. Check admin role and server configuration.'));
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
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('ذخیره طرح ناموفق بود.', 'Could not save plan.'))));
    } finally { if (mounted) setState(() => _saving = false); }
  }

  Future<void> _review(String id, String decision) async {
    try {
      await NavayiBackend.invokeApi({'action': 'admin_review_order', 'order_id': id, 'decision': decision});
      await _load();
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('بررسی سفارش ناموفق بود.', 'Could not review this order.'))));
    }
  }

  Widget _planCard(Map<String, dynamic> p) => Card(
    child: ListTile(
      title: Text(p['title'].toString() + ' (' + p['code'].toString() + ')'),
      subtitle: Text(p['duration_days'].toString() + ' days • ' + String.fromCharCode(36) + p['price_usd'].toString()),
    ),
  );

  Widget _orderCard(Map<String, dynamic> o) {
    final id = o['id'].toString();
    final submitted = o['status'] == 'submitted';
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(o['asset_code'].toString() + ' • ' + o['network'].toString() + ' • ' + String.fromCharCode(36) + o['expected_usd'].toString(), style: const TextStyle(fontWeight: FontWeight.w700)),
            SelectableText('Order: ' + id),
            SelectableText('User: ' + o['user_id'].toString()),
            SelectableText('TXID: ' + (o['tx_hash']?.toString() ?? '-')),
            Text('Status: ' + o['status'].toString()),
            if (submitted) Row(children: [
              Expanded(child: OutlinedButton(onPressed: () => _review(id, 'rejected'), child: Text(_t('رد', 'Reject')))),
              const SizedBox(width: 8),
              Expanded(child: FilledButton(onPressed: () => _review(id, 'confirmed'), child: Text(_t('تأیید و فعال‌سازی VIP', 'Confirm & activate VIP')))),
            ]),
          ],
        ),
      ),
    );
  }

  Widget _planForm() => Card(
    child: Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(_t('ایجاد یا به‌روزرسانی طرح', 'Create or update a plan'), style: const TextStyle(fontWeight: FontWeight.w700)),
          TextField(controller: _code, decoration: InputDecoration(labelText: _t('کد طرح', 'Plan code'))),
          TextField(controller: _title, decoration: InputDecoration(labelText: _t('عنوان طرح', 'Plan title'))),
          Row(children: [
            Expanded(child: TextField(controller: _days, keyboardType: TextInputType.number, decoration: InputDecoration(labelText: _t('مدت (روز)', 'Duration (days)')))),
            const SizedBox(width: 8),
            Expanded(child: TextField(controller: _price, keyboardType: const TextInputType.numberWithOptions(decimal: true), decoration: const InputDecoration(labelText: 'USD price'))),
          ]),
          const SizedBox(height: 8),
          FilledButton(onPressed: _saving ? null : _createPlan, child: Text(_t('ذخیره طرح', 'Save plan'))),
        ],
      ),
    ),
  );

  @override
  Widget build(BuildContext context) {
    if (!NavayiBackend.isAdmin) return Scaffold(appBar: AppBar(title: Text(_t('مدیریت NAVAYI', 'NAVAYI Admin'))), body: Center(child: Text(_t('دسترسی مدیر فعال نیست.', 'Admin access is not enabled.'))));
    return Scaffold(
      appBar: AppBar(title: Text(_t('مدیریت NAVAYI', 'NAVAYI Admin')), actions: [IconButton(onPressed: _load, icon: const Icon(Icons.refresh_rounded))]),
      body: _loading ? const Center(child: CircularProgressIndicator()) : RefreshIndicator(
        onRefresh: _load,
        child: ListView(padding: const EdgeInsets.all(16), children: [
          if (_error != null) Text(_error!, style: const TextStyle(color: Colors.redAccent)),
          Text(_t('طرح‌های VIP', 'VIP plans'), style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          ..._plans.map(_planCard),
          _planForm(),
          const SizedBox(height: 20),
          Text(_t('سفارش‌های پرداخت', 'Payment orders'), style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          if (_orders.isEmpty) Text(_t('هنوز سفارشی ثبت نشده است.', 'No payment orders yet.')),
          ..._orders.map(_orderCard),
        ]),
      ),
    );
  }
}