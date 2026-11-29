import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class CryptoPaymentsScreen extends StatelessWidget {
  const CryptoPaymentsScreen({super.key});

  static const _wallets = <_Wallet>[
    _Wallet(asset: 'Bitcoin (BTC)', network: 'Bitcoin network', address: 'bc1qmzh3mzrq06dva6lw0gfnhkqy3fr7f77kc7xrp7', logoUrl: 'https://cdn.crypto-logo.com/logos/bitcoin-btc/128x128/transparent.png'),
    _Wallet(asset: 'Solana (SOL)', network: 'Solana network', address: 'xTzEWFu4kd7GptMtAJa9ybF4yC696LejtvDZjheaEJY', logoUrl: 'https://cdn.crypto-logo.com/logos/solana-sol/128x128/transparent.png'),
    _Wallet(asset: 'TRON (TRX)', network: 'TRON network (TRC20)', address: 'TSt72mBbMeywdakgHWDpBNcmEB3qRXijrG', logoUrl: 'https://cdn.crypto-logo.com/logos/tron-trx/128x128/transparent.png'),
    _Wallet(asset: 'BNB', network: 'BNB Smart Chain (BEP20)', address: '0xbc942Eb5FCFD557e86BA8205Fc99f9db9c6f1111', logoUrl: 'https://cdn.crypto-logo.com/logos/binance-coin-bnb/128x128/transparent.png'),
    _Wallet(asset: 'XRP', network: 'XRP Ledger', address: 'rpdvKhNUrrfQXjdBfpLqHnhqQSov9vbrvE', logoUrl: 'https://cdn.crypto-logo.com/logos/xrp-xrp/128x128/transparent.png', note: 'destination-tag'),
    _Wallet(asset: 'USDT (TRC20)', network: 'TRON network (TRC20)', address: 'TSt72mBbMeywdakgHWDpBNcmEB3qRXijrG', logoUrl: 'https://cdn.crypto-logo.com/logos/tether-usdt/128x128/transparent.png'),
  ];

  bool _isPersian(BuildContext context) => Localizations.localeOf(context).languageCode == 'fa';

  @override
  Widget build(BuildContext context) {
    final fa = _isPersian(context);
    return Scaffold(
      appBar: AppBar(title: Text(fa ? 'پرداخت با رمزارز' : 'Crypto payments')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF25284A),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: Colors.white.withValues(alpha: .10)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(fa ? 'کیف‌پول‌های رسمی دریافت NAVAYI' : 'NAVAYI receiving wallets',
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                Text(
                  fa
                      ? 'فقط دارایی را روی شبکه دقیقاً مشخص‌شده ارسال کنید. انتقال روی شبکه اشتباه ممکن است باعث از دست رفتن دارایی شود.'
                      : 'Send only the asset on the exact network shown. Transfers on the wrong network may result in permanent loss.',
                  style: const TextStyle(color: Colors.white70, height: 1.5),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          ..._wallets.map((wallet) => _WalletCard(wallet: wallet, isPersian: fa)),
          const SizedBox(height: 12),
          Text(
            fa
                ? 'مهم: این صفحه فقط آدرس‌های دریافت را نمایش می‌دهد. تا زمان اتصال درگاه پایش بلاکچین و تأیید تراکنش، فعال‌سازی VIP به‌صورت خودکار انجام نمی‌شود. پس از پرداخت، شناسه تراکنش را برای پشتیبانی ارسال کنید.'
                : 'Important: This page displays receiving addresses only. VIP is not activated automatically until blockchain monitoring and transaction verification are integrated. After payment, send the transaction ID to support.',
            style: const TextStyle(color: Colors.amberAccent, fontSize: 12, height: 1.5),
          ),
          const SizedBox(height: 24),
        ],
      ),
    );
  }
}

class _Wallet {
  const _Wallet({
    required this.asset,
    required this.network,
    required this.address,
    required this.logoUrl,
    this.note,
  });

  final String asset;
  final String network;
  final String address;
  final String logoUrl;
  final String? note;
}

class _WalletCard extends StatelessWidget {
  const _WalletCard({required this.wallet, required this.isPersian});
  final _Wallet wallet;
  final bool isPersian;

  @override
  Widget build(BuildContext context) => Card(
        margin: const EdgeInsets.only(bottom: 12),
        child: Padding(
          padding: const EdgeInsets.all(15),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(24),
                    child: Image.network(
                      wallet.logoUrl,
                      width: 42,
                      height: 42,
                      fit: BoxFit.contain,
                      errorBuilder: (_, __, ___) => Container(
                        width: 42,
                        height: 42,
                        alignment: Alignment.center,
                        decoration: const BoxDecoration(color: Color(0xFF34346D), shape: BoxShape.circle),
                        child: const Icon(Icons.currency_bitcoin_rounded, size: 23),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(child: Text(wallet.asset, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                    decoration: BoxDecoration(color: const Color(0xFF34346D), borderRadius: BorderRadius.circular(20)),
                    child: Text(wallet.network, style: const TextStyle(fontSize: 10)),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              SelectableText(wallet.address, style: const TextStyle(fontSize: 12, height: 1.5, fontFamily: 'monospace')),
              if (wallet.note != null) ...[
                const SizedBox(height: 8),
                Text(
                  isPersian
                      ? 'اگر کیف‌پول مبدأ درخواست Destination Tag کرد، پیش از انتقال متوقف شوید و با پشتیبانی تماس بگیرید.'
                      : 'If your sending wallet asks for a Destination Tag, stop and contact support before transferring.',
                  style: const TextStyle(color: Colors.amberAccent, fontSize: 11, height: 1.4),
                ),
              ],
              const SizedBox(height: 8),
              Align(
                alignment: AlignmentDirectional.centerEnd,
                child: OutlinedButton.icon(
                  onPressed: () async {
                    await Clipboard.setData(ClipboardData(text: wallet.address));
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(isPersian ? 'آدرس کپی شد' : 'Address copied'),
                          duration: const Duration(seconds: 2),
                        ),
                      );
                    }
                  },
                  icon: const Icon(Icons.copy_rounded, size: 16),
                  label: Text(isPersian ? 'کپی آدرس' : 'Copy address'),
                ),
              ),
            ],
          ),
        ),
      );
}
