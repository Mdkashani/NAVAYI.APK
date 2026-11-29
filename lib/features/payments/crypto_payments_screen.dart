import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';

class CryptoPaymentsScreen extends StatefulWidget {
  const CryptoPaymentsScreen({super.key});
  @override
  State<CryptoPaymentsScreen> createState() => _CryptoPaymentsScreenState();
}

class _CryptoPaymentsScreenState extends State<CryptoPaymentsScreen> {
  List<Map<String, dynamic>> _wallets = [];
  List<Map<String, dynamic>> _plans = [];
  String? _selectedPlan;
  Map<String, dynamic>? _order;
  final _txController = TextEditingController();
  bool _loading = true;
  bool _working = false;
  bool get _fa => Localizations.localeOf(context).languageCode == 'fa';
  String _t(String fa, String en) => _fa ? fa : en;

  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() { _txController.dispose(); super.dispose(); }

  Future<void> _load() async {
    try {
      final db = NavayiBackend.client;
      if (db == null) throw StateError('Backend unavailable');
      final data = await Future.wait([
        db.from('wallet_addresses').select().eq('is_active', true).order('asset_code'),
        db.from('vip_plans').select().eq('is_active', true).order('duration_days'),
      ]);
      if (!mounted) return;
      setState(() {
        _wallets = (data[0] as List).map((e) => Map<String, dynamic>.from(e)).toList();
        _plans = (data[1] as List).map((e) => Map<String, dynamic>.from(e)).toList();
        if (_selectedPlan == null && _plans.isNotEmpty) _selectedPlan = _plans.first['code'].toString();
      });
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('دریافت اطلاعات پرداخت ناموفق بود.', 'Could not load payment information.'))));
    } finally { if (mounted) setState(() => _loading = false); }
  }

  String _logo(String asset) {
    const urls = {
      'BTC': 'https://cdn.crypto-logo.com/logos/bitcoin-btc/128x128/transparent.png',
      'SOL': 'https://cdn.crypto-logo.com/logos/solana-sol/128x128/transparent.png',
      'TRX': 'https://cdn.crypto-logo.com/logos/tron-trx/128x128/transparent.png',
      'BNB': 'https://cdn.crypto-logo.com/logos/binance-coin-bnb/128x128/transparent.png',
      'XRP': 'https://cdn.crypto-logo.com/logos/xrp-xrp/128x128/transparent.png',
      'USDT': 'https://cdn.crypto-logo.com/logos/tether-usdt/128x128/transparent.png',
    };
    return urls[asset] ?? '';
  }

  Future<void> _createOrder(Map<String, dynamic> wallet) async {
    if (_selectedPlan == null || _working) return;
    setState(() => _working = true);
    try {
      final result = await NavayiBackend.invokeApi({'action': 'create_order', 'plan_code': _selectedPlan, 'asset_code': wallet['asset_code'], 'network': wallet['network']});
      if (!mounted) return;
      setState(() { _order = Map<String, dynamic>.from(result['order'] as Map); _txController.clear(); });
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('ایجاد سفارش ناموفق بود.', 'Could not create order.'))));
    } finally { if (mounted) setState(() => _working = false); }
  }

  Future<void> _submitTx() async {
    final order = _order;
    final tx = _txController.text.trim();
    if (order == null || tx.length < 8 || _working) return;
    setState(() => _working = true);
    try {
      await NavayiBackend.invokeApi({'action': 'submit_tx', 'order_id': order['id'], 'tx_hash': tx});
      if (!mounted) return;
      setState(() => _order = {...order, 'status': 'submitted', 'tx_hash': tx});
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('شناسه تراکنش ثبت شد و در انتظار بررسی است.', 'Transaction submitted and awaiting review.'))));
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('ثبت شناسه تراکنش ناموفق بود.', 'Could not submit transaction ID.'))));
    } finally { if (mounted) setState(() => _working = false); }
  }

  Widget _orderCard(Map<String, dynamic> order) => Card(
    child: Padding(
      padding: const EdgeInsets.all(14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(_t('سفارش پرداخت شما', 'Your payment order'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17)),
        SelectableText('Order ID: ' + order['id'].toString()),
        Text('Asset: ' + order['asset_code'].toString() + ' • ' + order['network'].toString()),
        Text('Expected USD: ' + String.fromCharCode(36) + order['expected_usd'].toString()),
        const SizedBox(height: 8),
        SelectableText(order['wallet_address'].toString(), style: const TextStyle(fontSize: 12, fontFamily: 'monospace')),
        TextButton.icon(
          onPressed: () async {
            await Clipboard.setData(ClipboardData(text: order['wallet_address'].toString()));
            if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_t('آدرس کپی شد', 'Address copied'))));
          },
          icon: const Icon(Icons.copy_rounded),
          label: Text(_t('کپی آدرس', 'Copy address')),
        ),
        if (order['status'] == 'pending') TextField(controller: _txController, textDirection: TextDirection.ltr, decoration: InputDecoration(labelText: _t('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'))),
        if (order['status'] == 'pending') FilledButton(onPressed: _working ? null : _submitTx, child: Text(_t('ثبت شناسه تراکنش', 'Submit transaction ID'))),
        if (order['status'] != 'pending') Text(_t('در انتظار بررسی مدیر', 'Awaiting admin review'), style: const TextStyle(color: Colors.amberAccent)),
      ]),
    ),
  );

  Widget _walletCard(Map<String, dynamic> wallet) {
    final asset = wallet['asset_code'].toString();
    final url = _logo(asset);
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            if (url.isNotEmpty) Image.network(url, width: 38, height: 38, errorBuilder: (_, __, ___) => const Icon(Icons.currency_bitcoin_rounded, size: 32)) else const Icon(Icons.currency_bitcoin_rounded, size: 32),
            const SizedBox(width: 10),
            Text(asset, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
          ]),
          const SizedBox(height: 6),
          Text(wallet['network'].toString(), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
          SelectableText(wallet['address'].toString(), style: const TextStyle(fontSize: 12, fontFamily: 'monospace', height: 1.5)),
          if (asset == 'XRP') Text(_t('اگر کیف‌پول مبدأ Destination Tag خواست، قبل از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.', 'If the sending wallet asks for a Destination Tag, stop and contact support before transferring.'), style: const TextStyle(color: Colors.amberAccent, fontSize: 11)),
          SizedBox(width: double.infinity, child: OutlinedButton(onPressed: _plans.isEmpty || _working || _order != null ? null : () => _createOrder(wallet), child: Text(_t('ایجاد سفارش با این رمزارز', 'Create order with this asset')))),
        ]),
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(_t('پرداخت با رمزارز', 'Crypto payments'))),
    body: _loading ? const Center(child: CircularProgressIndicator()) : ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Text(_t('فقط روی شبکه مشخص‌شده پرداخت کنید؛ شبکه اشتباه می‌تواند باعث از دست رفتن دارایی شود.', 'Pay only on the specified network. A wrong network can cause permanent loss.'), style: const TextStyle(color: Colors.amberAccent, height: 1.5)),
        const SizedBox(height: 16),
        Text(_t('انتخاب اشتراک VIP', 'Choose a VIP plan'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        if (_plans.isEmpty) Text(_t('طرح فعالی تعریف نشده است. ابتدا از پنل مدیریت، قیمت و مدت اشتراک را ثبت کنید.', 'No active VIP plans. Create a plan in the admin dashboard first.'), style: const TextStyle(color: NavayiColors.textSecondary)),
        if (_plans.isNotEmpty) DropdownButtonFormField<String>(
          initialValue: _selectedPlan,
          isExpanded: true,
          items: _plans.map((p) => DropdownMenuItem<String>(value: p['code'].toString(), child: Text(p['title'].toString() + ' • ' + p['duration_days'].toString() + ' days • ' + String.fromCharCode(36) + p['price_usd'].toString()))).toList(),
          onChanged: _order == null ? (v) => setState(() => _selectedPlan = v) : null,
        ),
        if (_order != null) _orderCard(_order!),
        const SizedBox(height: 16),
        Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        ..._wallets.map(_walletCard),
        const SizedBox(height: 10),
        Text(_t('سفارش به دلار قیمت‌گذاری می‌شود؛ مقدار دقیق رمزارز هنوز از نرخ زنده محاسبه نمی‌شود. پس از ثبت TXID، مدیر تراکنش را بررسی می‌کند و فقط پس از تأیید اشتراک فعال می‌شود.', 'Orders are priced in USD; the exact token amount is not yet calculated from a live rate. An admin reviews the TXID and activates VIP only after confirmation.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12, height: 1.5)),
      ],
    ),
  );
}