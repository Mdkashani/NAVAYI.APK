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
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _txController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final db = NavayiBackend.client;
      if (db == null) throw StateError('Backend unavailable');
      final results = await Future.wait([
        db.from('wallet_addresses').select().eq('is_active', true).order('asset_code'),
        db.from('vip_plans').select().eq('is_active', true).order('duration_days'),
      ]);
      if (!mounted) return;
      setState(() {
        _wallets = (results[0] as List).map((e) => Map<String, dynamic>.from(e)).toList();
        _plans = (results[1] as List).map((e) => Map<String, dynamic>.from(e)).toList();
        if (_selectedPlan == null && _plans.isNotEmpty) {
          _selectedPlan = _plans.first['code']?.toString();
        }
      });
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(_t('دریافت اطلاعات پرداخت ناموفق بود.', 'Could not load payment information.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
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
      final result = await NavayiBackend.invokeApi({
        'action': 'create_order',
        'plan_code': _selectedPlan,
        'asset_code': wallet['asset_code'],
        'network': wallet['network'],
      });
      if (!mounted) return;
      setState(() {
        _order = Map<String, dynamic>.from(result['order'] as Map);
        _txController.clear();
      });
    } catch (error) {
      final raw = error.toString();
      final message = raw.contains('PLAN_NOT_AVAILABLE')
          ? _t('این طرح در حال حاضر فعال نیست.', 'This plan is not currently available.')
          : _t('ایجاد سفارش ناموفق بود. تنظیمات سرور را بررسی کنید.', 'Could not create the order. Check server configuration.');
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
    } finally {
      if (mounted) setState(() => _working = false);
    }
  }

  Future<void> _submitTx() async {
    final order = _order;
    final tx = _txController.text.trim();
    if (order == null || tx.length < 8 || _working) return;
    setState(() => _working = true);
    try {
      final result = await NavayiBackend.invokeApi({
        'action': 'submit_tx',
        'order_id': order['id'],
        'tx_hash': tx,
      });
      if (!mounted) return;
      setState(() {
        _order = {...order, 'status': 'submitted', 'tx_hash': result['order']?['tx_hash'] ?? tx};
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_t('شناسه تراکنش ثبت شد و در انتظار بررسی است.', 'Transaction submitted and awaiting review.'))),
      );
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_t('ثبت شناسه تراکنش ناموفق بود.', 'Could not submit the transaction ID.'))),
      );
    } finally {
      if (mounted) setState(() => _working = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final order = _order;
    return Scaffold(
      appBar: AppBar(title: Text(_t('پرداخت با رمزارز', 'Crypto payments'))),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(18),
              children: [
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: const Color(0xFF25284A),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: Colors.white.withValues(alpha: .10)),
                  ),
                  child: Text(
                    _t(
                      'فقط دارایی را روی شبکه دقیقاً مشخص‌شده ارسال کنید. انتقال روی شبکه اشتباه ممکن است باعث از دست رفتن دارایی شود.',
                      'Send only the asset on the exact network shown. Transfers on the wrong network may result in permanent loss.',
                    ),
                    style: const TextStyle(color: Colors.white70, height: 1.5),
                  ),
                ),
                const SizedBox(height: 16),
                Text(_t('انتخاب اشتراک VIP', 'Choose a VIP plan'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                if (_plans.isEmpty)
                  Text(_t(
                    'هنوز طرح فعالی تعریف نشده است. ابتدا از پنل مدیریت، قیمت و مدت اشتراک را ثبت کنید.',
                    'No active plans are configured. Add a price and duration from the admin dashboard first.',
                  ), style: const TextStyle(color: NavayiColors.textSecondary, height: 1.5))
                else
                  DropdownButtonFormField<String>(
                    initialValue: _selectedPlan,
                    isExpanded: true,
                    decoration: InputDecoration(
                      filled: true,
                      fillColor: NavayiColors.surface,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    items: _plans.map((p) => DropdownMenuItem<String>(
                      value: p['code'].toString(),
                      child: Text(
                        p['title'].toString() + ' • ' +
                        p['duration_days'].toString() + ' days • ' + String.fromCharCode(36) +
                        p['price_usd'].toString(),
                      ),
                    )).toList(),
                    onChanged: order == null ? (v) => setState(() => _selectedPlan = v) : null,
                  ),
                if (order != null) ...[
                  const SizedBox(height: 18),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(15),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(_t('سفارش پرداخت شما', 'Your payment order'),
                              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                          const SizedBox(height: 8),
                          Text('Order ID: ' + order['id'].toString()),
                          Text('Asset: ' + order['asset_code'].toString() + ' • ' + order['network'].toString()),
                          Text('Expected value: ' + String.fromCharCode(36) + order['expected_usd'].toString() + ' USD'),
                          const SizedBox(height: 8),
                          SelectableText(order['wallet_address']?.toString() ?? '',
                              style: const TextStyle(fontSize: 12, fontFamily: 'monospace')),
                          Align(
                            alignment: AlignmentDirectional.centerEnd,
                            child: TextButton.icon(
                              onPressed: () async {
                                await Clipboard.setData(ClipboardData(text: order['wallet_address'].toString()));
                                if (mounted) ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text(_t('آدرس کپی شد', 'Address copied'))),
                                );
                              },
                              icon: const Icon(Icons.copy_rounded, size: 16),
                              label: Text(_t('کپی آدرس', 'Copy address')),
                            ),
                          ),
                          if (order['status'] == 'pending') ...[
                            TextField(
                              controller: _txController,
                              textDirection: TextDirection.ltr,
                              decoration: InputDecoration(
                                labelText: _t('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'),
                                hintText: 'Transaction hash',
                              ),
                            ),
                            const SizedBox(height: 8),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton(
                                onPressed: _working ? null : _submitTx,
                                child: Text(_t('ثبت شناسه تراکنش', 'Submit transaction ID')),
                              ),
                            ),
                          ] else
                            Text(_t('وضعیت: در انتظار بررسی مدیر', 'Status: awaiting admin review'),
                                style: const TextStyle(color: Colors.amberAccent)),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 18),
                Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                if (_wallets.isEmpty)
                  Text(_t('کیف‌پول فعالی برای پرداخت ثبت نشده است.', 'No active receiving wallets are configured.')),
                ..._wallets.map((wallet) => Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          if (_logo(wallet['asset_code'].toString()).isNotEmpty)
                            Image.network(
                              _logo(wallet['asset_code'].toString()),
                              width: 40,
                              height: 40,
                              errorBuilder: (_, __, ___) => const Icon(Icons.currency_bitcoin_rounded, size: 32),
                            )
                          else
                            const Icon(Icons.currency_bitcoin_rounded, size: 32),
                          const SizedBox(width: 12),
                          Expanded(child: Text(wallet['asset_code'].toString(),
                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
                        ]),
                        const SizedBox(height: 8),
                        Text(wallet['network'].toString(),
                            style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
                        const SizedBox(height: 6),
                        SelectableText(wallet['address'].toString(),
                            style: const TextStyle(fontSize: 12, height: 1.5, fontFamily: 'monospace')),
                        if (wallet['asset_code'] == 'XRP') ...[
                          const SizedBox(height: 8),
                          Text(_t(
                            'اگر کیف‌پول مبدأ درخواست Destination Tag کرد، پیش از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.',
                            'If your sending wallet asks for a Destination Tag, stop and contact support before transferring.',
                          ), style: const TextStyle(color: Colors.amberAccent, fontSize: 11, height: 1.4)),
                        ],
                        const SizedBox(height: 8),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: _plans.isEmpty || _working || order != null
                                ? null
                                : () => _createOrder(wallet),
                            child: Text(_t('ایجاد سفارش با این رمزارز', 'Create order with this asset')),
                          ),
                        ),
                      ],
                    ),
                  ),
                )),
                const SizedBox(height: 12),
                Text(
                  _t(
                    'مبلغ سفارش به دلار مشخص می‌شود؛ مقدار دقیق رمزارز باید با نرخ زمان پرداخت محاسبه شود. پس از ثبت TXID، سفارش توسط مدیر بررسی می‌شود و تنها پس از تأیید، اشتراک فعال خواهد شد.',
                    'Orders are priced in USD. The exact crypto amount must be calculated using the rate at payment time. After TXID submission, an admin reviews the order; the subscription activates only after approval.',
                  ),
                  style: const TextStyle(color: Colors.amberAccent, fontSize: 12, height: 1.5),
                ),
              ],
            ),
    );
  }
}
 +
                        p['price_usd'].toString(),
                      ),
                    )).toList(),
                    onChanged: order == null ? (v) => setState(() => _selectedPlan = v) : null,
                  ),
                if (order != null) ...[
                  const SizedBox(height: 18),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(15),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(_t('سفارش پرداخت شما', 'Your payment order'),
                              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                          const SizedBox(height: 8),
                          Text('Order ID: ' + order['id'].toString()),
                          Text('Asset: ' + order['asset_code'].toString() + ' • ' + order['network'].toString()),
                          Text('Expected value: $' + order['expected_usd'].toString() + ' USD'),
                          const SizedBox(height: 8),
                          SelectableText(order['wallet_address']?.toString() ?? '',
                              style: const TextStyle(fontSize: 12, fontFamily: 'monospace')),
                          Align(
                            alignment: AlignmentDirectional.centerEnd,
                            child: TextButton.icon(
                              onPressed: () async {
                                await Clipboard.setData(ClipboardData(text: order['wallet_address'].toString()));
                                if (mounted) ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text(_t('آدرس کپی شد', 'Address copied'))),
                                );
                              },
                              icon: const Icon(Icons.copy_rounded, size: 16),
                              label: Text(_t('کپی آدرس', 'Copy address')),
                            ),
                          ),
                          if (order['status'] == 'pending') ...[
                            TextField(
                              controller: _txController,
                              textDirection: TextDirection.ltr,
                              decoration: InputDecoration(
                                labelText: _t('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'),
                                hintText: 'Transaction hash',
                              ),
                            ),
                            const SizedBox(height: 8),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton(
                                onPressed: _working ? null : _submitTx,
                                child: Text(_t('ثبت شناسه تراکنش', 'Submit transaction ID')),
                              ),
                            ),
                          ] else
                            Text(_t('وضعیت: در انتظار بررسی مدیر', 'Status: awaiting admin review'),
                                style: const TextStyle(color: Colors.amberAccent)),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 18),
                Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                if (_wallets.isEmpty)
                  Text(_t('کیف‌پول فعالی برای پرداخت ثبت نشده است.', 'No active receiving wallets are configured.')),
                ..._wallets.map((wallet) => Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          if (_logo(wallet['asset_code'].toString()).isNotEmpty)
                            Image.network(
                              _logo(wallet['asset_code'].toString()),
                              width: 40,
                              height: 40,
                              errorBuilder: (_, __, ___) => const Icon(Icons.currency_bitcoin_rounded, size: 32),
                            )
                          else
                            const Icon(Icons.currency_bitcoin_rounded, size: 32),
                          const SizedBox(width: 12),
                          Expanded(child: Text(wallet['asset_code'].toString(),
                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
                        ]),
                        const SizedBox(height: 8),
                        Text(wallet['network'].toString(),
                            style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
                        const SizedBox(height: 6),
                        SelectableText(wallet['address'].toString(),
                            style: const TextStyle(fontSize: 12, height: 1.5, fontFamily: 'monospace')),
                        if (wallet['asset_code'] == 'XRP') ...[
                          const SizedBox(height: 8),
                          Text(_t(
                            'اگر کیف‌پول مبدأ درخواست Destination Tag کرد، پیش از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.',
                            'If your sending wallet asks for a Destination Tag, stop and contact support before transferring.',
                          ), style: const TextStyle(color: Colors.amberAccent, fontSize: 11, height: 1.4)),
                        ],
                        const SizedBox(height: 8),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: _plans.isEmpty || _working || order != null
                                ? null
                                : () => _createOrder(wallet),
                            child: Text(_t('ایجاد سفارش با این رمزارز', 'Create order with this asset')),
                          ),
                        ),
                      ],
                    ),
                  ),
                )),
                const SizedBox(height: 12),
                Text(
                  _t(
                    'مبلغ سفارش به دلار مشخص می‌شود؛ مقدار دقیق رمزارز باید با نرخ زمان پرداخت محاسبه شود. پس از ثبت TXID، سفارش توسط مدیر بررسی می‌شود و تنها پس از تأیید، اشتراک فعال خواهد شد.',
                    'Orders are priced in USD. The exact crypto amount must be calculated using the rate at payment time. After TXID submission, an admin reviews the order; the subscription activates only after approval.',
                  ),
                  style: const TextStyle(color: Colors.amberAccent, fontSize: 12, height: 1.5),
                ),
              ],
            ),
    );
  }
}
 + order['expected_usd'].toString() + ' USD'),
                          const SizedBox(height: 8),
                          SelectableText(order['wallet_address']?.toString() ?? '',
                              style: const TextStyle(fontSize: 12, fontFamily: 'monospace')),
                          Align(
                            alignment: AlignmentDirectional.centerEnd,
                            child: TextButton.icon(
                              onPressed: () async {
                                await Clipboard.setData(ClipboardData(text: order['wallet_address'].toString()));
                                if (mounted) ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text(_t('آدرس کپی شد', 'Address copied'))),
                                );
                              },
                              icon: const Icon(Icons.copy_rounded, size: 16),
                              label: Text(_t('کپی آدرس', 'Copy address')),
                            ),
                          ),
                          if (order['status'] == 'pending') ...[
                            TextField(
                              controller: _txController,
                              textDirection: TextDirection.ltr,
                              decoration: InputDecoration(
                                labelText: _t('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'),
                                hintText: 'Transaction hash',
                              ),
                            ),
                            const SizedBox(height: 8),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton(
                                onPressed: _working ? null : _submitTx,
                                child: Text(_t('ثبت شناسه تراکنش', 'Submit transaction ID')),
                              ),
                            ),
                          ] else
                            Text(_t('وضعیت: در انتظار بررسی مدیر', 'Status: awaiting admin review'),
                                style: const TextStyle(color: Colors.amberAccent)),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 18),
                Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                if (_wallets.isEmpty)
                  Text(_t('کیف‌پول فعالی برای پرداخت ثبت نشده است.', 'No active receiving wallets are configured.')),
                ..._wallets.map((wallet) => Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          if (_logo(wallet['asset_code'].toString()).isNotEmpty)
                            Image.network(
                              _logo(wallet['asset_code'].toString()),
                              width: 40,
                              height: 40,
                              errorBuilder: (_, __, ___) => const Icon(Icons.currency_bitcoin_rounded, size: 32),
                            )
                          else
                            const Icon(Icons.currency_bitcoin_rounded, size: 32),
                          const SizedBox(width: 12),
                          Expanded(child: Text(wallet['asset_code'].toString(),
                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
                        ]),
                        const SizedBox(height: 8),
                        Text(wallet['network'].toString(),
                            style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
                        const SizedBox(height: 6),
                        SelectableText(wallet['address'].toString(),
                            style: const TextStyle(fontSize: 12, height: 1.5, fontFamily: 'monospace')),
                        if (wallet['asset_code'] == 'XRP') ...[
                          const SizedBox(height: 8),
                          Text(_t(
                            'اگر کیف‌پول مبدأ درخواست Destination Tag کرد، پیش از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.',
                            'If your sending wallet asks for a Destination Tag, stop and contact support before transferring.',
                          ), style: const TextStyle(color: Colors.amberAccent, fontSize: 11, height: 1.4)),
                        ],
                        const SizedBox(height: 8),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: _plans.isEmpty || _working || order != null
                                ? null
                                : () => _createOrder(wallet),
                            child: Text(_t('ایجاد سفارش با این رمزارز', 'Create order with this asset')),
                          ),
                        ),
                      ],
                    ),
                  ),
                )),
                const SizedBox(height: 12),
                Text(
                  _t(
                    'مبلغ سفارش به دلار مشخص می‌شود؛ مقدار دقیق رمزارز باید با نرخ زمان پرداخت محاسبه شود. پس از ثبت TXID، سفارش توسط مدیر بررسی می‌شود و تنها پس از تأیید، اشتراک فعال خواهد شد.',
                    'Orders are priced in USD. The exact crypto amount must be calculated using the rate at payment time. After TXID submission, an admin reviews the order; the subscription activates only after approval.',
                  ),
                  style: const TextStyle(color: Colors.amberAccent, fontSize: 12, height: 1.5),
                ),
              ],
            ),
    );
  }
}
 +
                        p['price_usd'].toString(),
                      ),
                    )).toList(),
                    onChanged: order == null ? (v) => setState(() => _selectedPlan = v) : null,
                  ),
                if (order != null) ...[
                  const SizedBox(height: 18),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(15),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(_t('سفارش پرداخت شما', 'Your payment order'),
                              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                          const SizedBox(height: 8),
                          Text('Order ID: ' + order['id'].toString()),
                          Text('Asset: ' + order['asset_code'].toString() + ' • ' + order['network'].toString()),
                          Text('Expected value: $' + order['expected_usd'].toString() + ' USD'),
                          const SizedBox(height: 8),
                          SelectableText(order['wallet_address']?.toString() ?? '',
                              style: const TextStyle(fontSize: 12, fontFamily: 'monospace')),
                          Align(
                            alignment: AlignmentDirectional.centerEnd,
                            child: TextButton.icon(
                              onPressed: () async {
                                await Clipboard.setData(ClipboardData(text: order['wallet_address'].toString()));
                                if (mounted) ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text(_t('آدرس کپی شد', 'Address copied'))),
                                );
                              },
                              icon: const Icon(Icons.copy_rounded, size: 16),
                              label: Text(_t('کپی آدرس', 'Copy address')),
                            ),
                          ),
                          if (order['status'] == 'pending') ...[
                            TextField(
                              controller: _txController,
                              textDirection: TextDirection.ltr,
                              decoration: InputDecoration(
                                labelText: _t('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'),
                                hintText: 'Transaction hash',
                              ),
                            ),
                            const SizedBox(height: 8),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton(
                                onPressed: _working ? null : _submitTx,
                                child: Text(_t('ثبت شناسه تراکنش', 'Submit transaction ID')),
                              ),
                            ),
                          ] else
                            Text(_t('وضعیت: در انتظار بررسی مدیر', 'Status: awaiting admin review'),
                                style: const TextStyle(color: Colors.amberAccent)),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 18),
                Text(_t('شبکه‌های قابل پرداخت', 'Available payment networks'),
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                if (_wallets.isEmpty)
                  Text(_t('کیف‌پول فعالی برای پرداخت ثبت نشده است.', 'No active receiving wallets are configured.')),
                ..._wallets.map((wallet) => Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(children: [
                          if (_logo(wallet['asset_code'].toString()).isNotEmpty)
                            Image.network(
                              _logo(wallet['asset_code'].toString()),
                              width: 40,
                              height: 40,
                              errorBuilder: (_, __, ___) => const Icon(Icons.currency_bitcoin_rounded, size: 32),
                            )
                          else
                            const Icon(Icons.currency_bitcoin_rounded, size: 32),
                          const SizedBox(width: 12),
                          Expanded(child: Text(wallet['asset_code'].toString(),
                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
                        ]),
                        const SizedBox(height: 8),
                        Text(wallet['network'].toString(),
                            style: const TextStyle(color: NavayiColors.textSecondary, fontSize: 12)),
                        const SizedBox(height: 6),
                        SelectableText(wallet['address'].toString(),
                            style: const TextStyle(fontSize: 12, height: 1.5, fontFamily: 'monospace')),
                        if (wallet['asset_code'] == 'XRP') ...[
                          const SizedBox(height: 8),
                          Text(_t(
                            'اگر کیف‌پول مبدأ درخواست Destination Tag کرد، پیش از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.',
                            'If your sending wallet asks for a Destination Tag, stop and contact support before transferring.',
                          ), style: const TextStyle(color: Colors.amberAccent, fontSize: 11, height: 1.4)),
                        ],
                        const SizedBox(height: 8),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: _plans.isEmpty || _working || order != null
                                ? null
                                : () => _createOrder(wallet),
                            child: Text(_t('ایجاد سفارش با این رمزارز', 'Create order with this asset')),
                          ),
                        ),
                      ],
                    ),
                  ),
                )),
                const SizedBox(height: 12),
                Text(
                  _t(
                    'مبلغ سفارش به دلار مشخص می‌شود؛ مقدار دقیق رمزارز باید با نرخ زمان پرداخت محاسبه شود. پس از ثبت TXID، سفارش توسط مدیر بررسی می‌شود و تنها پس از تأیید، اشتراک فعال خواهد شد.',
                    'Orders are priced in USD. The exact crypto amount must be calculated using the rate at payment time. After TXID submission, an admin reviews the order; the subscription activates only after approval.',
                  ),
                  style: const TextStyle(color: Colors.amberAccent, fontSize: 12, height: 1.5),
                ),
              ],
            ),
    );
  }
}
