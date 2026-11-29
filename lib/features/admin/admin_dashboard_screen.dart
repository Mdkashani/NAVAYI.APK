import 'package:flutter/material.dart';
import '../../core/backend/navayi_backend.dart';
import '../../l10n/generated/app_localizations.dart';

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

  Widget _planCard(Map<String, dynamic> p) {
    final l10n = AppLocalizations.of(context)!;
    return Card(
      child: ListTile(
        title: Text(p['title'].toString() + ' (' + p['code'].toString() + ')'),
        subtitle: Text(p['duration_days'].toString() + ' ' + l10n.durationDays + ' • ' + String.fromCharCode(36) + p['price_usd'].toString() + ' ' + l10n.usdPrice),
      ),
    );
  }

  Widget _orderCard(Map<String, dynamic> o) {
    final l10n = AppLocalizations.of(context)!;
    final id = o['id'].toString();
    final submitted = o['status'] == 'submitted';
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(o['asset_code'].toString() + ' • ' + o['network'].toString() + ' • ' + String.fromCharCode(36) + o['expected_usd'].toString() + ' USD', style: const TextStyle(fontWeight: FontWeight.w700)),
            SelectableText(l10n.orderId + ': ' + id),
            SelectableText(l10n.userId + ': ' + o['user_id'].toString()),
            SelectableText(l10n.transactionId + ': ' + (o['tx_hash']?.toString() ?? '-')),
            if (o['display_amount'] != null) Text(l10n.priceInSelectedCurrency + ': ' + o['display_amount'].toString() + ' ' + (o['currency_code'] ?? 'USD').toString() + ' • ' + l10n.fxRateDate + ': ' + (o['fx_rate_date'] ?? '-').toString()),
            Text(l10n.statusLabel + ': ' + o['status'].toString()),
            if (submitted) Row(children: [
              Expanded(child: OutlinedButton(onPressed: () => _review(id, 'rejected'), child: Text(l10n.rejectOrder))),
              const SizedBox(width: 8),
              Expanded(child: FilledButton(onPressed: () => _review(id, 'confirmed'), child: Text(l10n.confirmActivateVip))),
            ]),
          ],
        ),
      ),
    );
  }

  Widget _planForm() {
    final l10n = AppLocalizations.of(context)!;
    return Card(
    child: Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(l10n.createOrUpdatePlan, style: const TextStyle(fontWeight: FontWeight.w700)),
          TextField(controller: _code, decoration: InputDecoration(labelText: l10n.planCode)),
          TextField(controller: _title, decoration: InputDecoration(labelText: l10n.planTitle)),
          Row(children: [
            Expanded(child: TextField(controller: _days, keyboardType: TextInputType.number, decoration: InputDecoration(labelText: l10n.durationDays))),
            const SizedBox(width: 8),
            Expanded(child: TextField(controller: _price, keyboardType: const TextInputType.numberWithOptions(decimal: true), decoration: InputDecoration(labelText: l10n.usdPrice))),
          ]),
          const SizedBox(height: 8),
          FilledButton(onPressed: _saving ? null : _createPlan, child: Text(l10n.savePlan)),
        ],
      ),
    ),
  );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    if (!NavayiBackend.isAdmin) return Scaffold(appBar: AppBar(title: Text(l10n.adminTitle)), body: Center(child: Text(l10n.adminAccessDisabled)));
    return Scaffold(
      appBar: AppBar(title: Text(_t('مدیریت NAVAYI', 'NAVAYI Admin')), actions: [IconButton(onPressed: _load, icon: const Icon(Icons.refresh_rounded))]),
      body: _loading ? const Center(child: CircularProgressIndicator()) : RefreshIndicator(
        onRefresh: _load,
        child: ListView(padding: const EdgeInsets.all(16), children: [
          if (_error != null) Text(_error!, style: const TextStyle(color: Colors.redAccent)),
          Text(l10n.vipPlans, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          ..._plans.map(_planCard),
          _planForm(),
          const SizedBox(height: 20),
          Text(l10n.paymentOrders, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          if (_orders.isEmpty) Text(l10n.noPaymentOrders),
          ..._orders.map(_orderCard),
        ]),
      ),
    );
  }
}