import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class CryptoPaymentsScreen extends StatefulWidget {
  const CryptoPaymentsScreen({super.key});
  @override
  State<CryptoPaymentsScreen> createState() => _CryptoPaymentsScreenState();
}

class _CryptoPaymentsScreenState extends State<CryptoPaymentsScreen> {
  List<Map<String, dynamic>> _wallets = [];
  List<Map<String, dynamic>> _plans = [];
  String? _selectedPlan;
  String _selectedCurrency = 'USD';
  Map<String, dynamic> _fxRates = {'USD': 1};
  String? _fxDate;
  static const _currencies = ['USD','EUR','GBP','CAD','AUD','CHF','JPY','CNY','INR','KRW','MXN','TRY','BRL','PLN','SEK','NOK','SGD','HKD','IDR','ZAR','THB','PHP','MYR','NZD','CZK','DKK','HUF','ILS','RON','ISK'];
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
      final fxFuture = NavayiBackend.invokeApi({'action': 'fx_rates'});
      final data = await Future.wait([
        db.from('wallet_addresses').select().eq('is_active', true).order('asset_code'),
        db.from('vip_plans').select().eq('is_active', true).order('duration_days'),
      ]);
      Map<String, dynamic> fx = {'rates': {'USD': 1}};
      try { fx = await fxFuture; } catch (_) { /* USD remains available as a safe fallback. */ }
      if (!mounted) return;
      setState(() {
        _fxRates = Map<String, dynamic>.from(fx['rates'] as Map? ?? {'USD': 1});
        _fxDate = fx['rate_date']?.toString();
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
      final result = await NavayiBackend.invokeApi({'action': 'create_order', 'plan_code': _selectedPlan, 'asset_code': wallet['asset_code'], 'network': wallet['network'], 'currency_code': _selectedCurrency});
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

  Widget _orderCard(Map<String, dynamic> order) {
    final l10n = AppLocalizations.of(context)!;
    return Card(
    child: Padding(
      padding: const EdgeInsets.all(14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(_t('سفارش پرداخت شما', 'Your payment order'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17)),
        SelectableText('Order ID: ' + order['id'].toString()),
        Text('Asset: ' + order['asset_code'].toString() + ' • ' + order['network'].toString()),
        if (order['crypto_expected_amount'] != null)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 10),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: NavayiColors.cosmicPurple.withValues(alpha: .35),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: NavayiColors.violet.withValues(alpha: .35)),
              ),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(_t('مبلغ دقیق قابل واریز', 'Exact amount to send'),
                  style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 11)),
                const SizedBox(height: 5),
                SelectableText(
                  order['crypto_expected_amount'].toString() + ' ' + order['asset_code'].toString(),
                  style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                ),
                if (order['crypto_quote_expires_at'] != null)
                  Text(
                    _t('اعتبار نرخ تا: ', 'Quote expires: ') +
                    DateFormat('yyyy-MM-dd HH:mm').format(DateTime.parse(order['crypto_quote_expires_at'].toString()).toLocal()),
                    style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary),
                  ),
                if (order['crypto_quote_source'] != null)
                  Text('Rate: ' + order['crypto_quote_source'].toString(),
                    style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
              ]),
            ),
          ),
        Text(l10n.basePrice + ': ' + String.fromCharCode(36) + order['expected_usd'].toString() + ' USD'),
        if (order['display_amount'] != null) Text(l10n.priceInSelectedCurrency + ': ' + NumberFormat('#,##0.00').format(num.tryParse(order['display_amount'].toString()) ?? 0) + ' ' + (order['currency_code'] ?? 'USD').toString()),
        if (order['fx_rate_date'] != null) Text(l10n.fxRateDate + ': ' + order['fx_rate_date'].toString(), style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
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
        if (order['status'] == 'pending') TextField(controller: _txController, textDirection: ui.TextDirection.ltr, decoration: InputDecoration(labelText: _t('هش کامل تراکنش (TXID)', 'Full transaction hash (TXID)'))),
        if (order['status'] == 'pending') FilledButton(
          onPressed: _working || (order['crypto_quote_expires_at'] != null &&
            DateTime.tryParse(order['crypto_quote_expires_at'].toString())?.isBefore(DateTime.now()) == true)
            ? null : _submitTx,
          child: Text(_t('ثبت هش تراکنش', 'Submit transaction hash')),
        ),
        if (order['status'] == 'pending' && order['crypto_quote_expires_at'] != null &&
          DateTime.tryParse(order['crypto_quote_expires_at'].toString())?.isBefore(DateTime.now()) == true)
          Text(_t('مهلت این نرخ تمام شده است؛ سفارش تازه ایجاد کنید و با مبلغ جدید پرداخت کنید.',
            'This quote has expired. Create a new order and pay the newly quoted amount.'),
            style: const TextStyle(color: Colors.amberAccent, fontSize: 11)),
        if (order['status'] != 'pending') Text(_t('در انتظار بررسی مدیر', 'Awaiting admin review'), style: const TextStyle(color: Colors.amberAccent)),
      ]),
    ),
  );
  }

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
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
    appBar: AppBar(title: Text(_t('روش‌های پرداخت', 'Payment methods'))),
    body: _loading ? const Center(child: CircularProgressIndicator()) : ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(_t('روش پرداخت', 'Payment method'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.currency_bitcoin_rounded, size: 30),
                  title: Text(_t('پرداخت با رمزارز', 'Cryptocurrency')),
                  subtitle: Text(_t('روش اصلی پرداخت؛ شبکه‌های فعال در ادامه نمایش داده می‌شوند.', 'Primary payment method; active networks are listed below.')),
                  trailing: Chip(label: Text(_t('پشتیبانی می‌شود', 'Supported'))),
                ),
                const Divider(height: 8),
                ListTile(
                  enabled: false,
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.account_balance_wallet_outlined, size: 28),
                  title: const Text('PayPal'),
                  subtitle: Text(_t('فعلاً غیرفعال است و امکان پرداخت ندارد.', 'Temporarily disabled. Checkout is unavailable.')),
                  trailing: Chip(label: Text(_t('به‌زودی', 'Coming soon'))),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 10),
        Text(_t('فقط روی شبکه مشخص‌شده پرداخت کنید؛ شبکه اشتباه می‌تواند باعث از دست رفتن دارایی شود.', 'Pay only on the specified network. A wrong network can cause permanent loss.'), style: const TextStyle(color: Colors.amberAccent, height: 1.5)),
        const SizedBox(height: 16),
        Text(_t('انتخاب اشتراک VIP', 'Choose a VIP plan'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        if (_plans.isEmpty) Text(_t('طرح فعالی تعریف نشده است. ابتدا از پنل مدیریت، قیمت و مدت اشتراک را ثبت کنید.', 'No active VIP plans. Create a plan in the admin dashboard first.'), style: const TextStyle(color: NavayiColors.textSecondary)),
        DropdownButtonFormField<String>(
          initialValue: _fxRates.containsKey(_selectedCurrency) ? _selectedCurrency : 'USD',
          isExpanded: true,
          decoration: InputDecoration(labelText: l10n.displayCurrency),
          items: _currencies.where((c) => _fxRates.containsKey(c)).map((c) => DropdownMenuItem<String>(
            value: c, child: Text(c),
          )).toList(),
          onChanged: _order == null ? (v) { if (v != null) setState(() => _selectedCurrency = v); } : null,
        ),
        if (_fxDate != null) Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text(l10n.dailyReferenceRate + ' • ' + l10n.fxRateDate + ': ' + _fxDate!,
            style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary)),
        ),
        if (_plans.isNotEmpty) DropdownButtonFormField<String>(
          initialValue: _selectedPlan,
          isExpanded: true,
          items: _plans.map((p) => DropdownMenuItem<String>(value: p['code'].toString(), child: Text(p['title'].toString() + ' • ' + p['duration_days'].toString() + ' days • ' + NumberFormat('#,##0.00').format((num.tryParse(p['price_usd'].toString()) ?? 0) * (num.tryParse(_fxRates[_selectedCurrency]?.toString() ?? '') ?? 1)) + ' ' + _selectedCurrency))).toList(),
          onChanged: _order == null ? (v) => setState(() => _selectedPlan = v) : null,
        ),
        if (_order != null) _orderCard(_order!),
        const SizedBox(height: 16),
        Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        ..._wallets.map(_walletCard),
        const SizedBox(height: 10),
        Text(l10n.fxRateDisclaimer + ' ' + _t('مبلغ دلاری سفارش مبنای نهایی پرداخت است؛ پس از ثبت TXID، مدیر تراکنش را بررسی می‌کند.', 'The USD amount remains the canonical order price; an admin reviews the TXID after TXID submission.'), style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12, height: 1.5)),
      ],
    ),
  );
  }
}