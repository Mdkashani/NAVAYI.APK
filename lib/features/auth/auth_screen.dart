import 'package:flutter/material.dart';
import '../../core/backend/navayi_backend.dart';
import '../../core/i18n/navayi_locale.dart';
import '../../core/theme/navayi_theme.dart';
import '../../l10n/generated/app_localizations.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key, required this.locale, required this.onLocaleChanged});
  final Locale locale;
  final ValueChanged<Locale> onLocaleChanged;

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _isSignUp = false;
  bool _busy = false;
  bool _obscurePassword = true;

  bool get _isPersian => Localizations.localeOf(context).languageCode == 'fa';

  String _t(String fa, String en) => _isPersian ? fa : en;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _message(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _submitEmail() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      if (_isSignUp) {
        await NavayiBackend.signUpWithEmail(
          email: _emailController.text,
          password: _passwordController.text,
        );
        if (NavayiBackend.currentUser == null) {
          _message(_t(
            'حساب ایجاد شد. لینک تأیید را از ایمیل خود باز کنید و سپس وارد شوید.',
            'Account created. Open the verification link sent to your email, then sign in.',
          ));
        }
      } else {
        await NavayiBackend.signInWithEmail(
          email: _emailController.text,
          password: _passwordController.text,
        );
      }
    } catch (error) {
      _message(_friendlyError(error));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _resetPassword() async {
    final email = _emailController.text.trim();
    if (!email.contains('@') || !email.contains('.')) {
      _message(_t('ابتدا ایمیل معتبر خود را وارد کنید.', 'Enter a valid email address first.'));
      return;
    }
    setState(() => _busy = true);
    try {
      await NavayiBackend.sendPasswordResetEmail(email);
      _message(_t('لینک بازیابی رمز عبور به ایمیل شما ارسال شد.', 'Password reset link sent to your email.'));
    } catch (error) {
      _message(_friendlyError(error));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _continueWithGoogle() async {
    setState(() => _busy = true);
    try {
      await NavayiBackend.signInWithGoogle();
    } catch (error) {
      _message(_friendlyError(error));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }


  String _friendlyError(Object error) {
    final raw = error.toString();
    if (raw.contains('Invalid login credentials')) {
      return _t('ایمیل یا رمز عبور صحیح نیست.', 'Email or password is incorrect.');
    }
    if (raw.contains('User already registered')) {
      return _t('این ایمیل قبلاً ثبت شده است؛ وارد شوید.', 'This email is already registered. Sign in instead.');
    }
    if (raw.contains('Password should be at least')) {
      return _t('رمز عبور باید حداقل ۶ کاراکتر باشد.', 'Password must be at least 6 characters.');
    }
    if (raw.contains('provider is not enabled') || raw.contains('Unsupported provider')) {
      return _t('ورود گوگل هنوز در تنظیمات سرور فعال نشده است.', 'Google sign-in has not been enabled in the server settings yet.');
    }
    return raw.replaceFirst('Exception: ', '');
  }

  @override
  Widget build(BuildContext context) {
    final isFa = _isPersian;
    final l10n = AppLocalizations.of(context)!;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Align(
                    alignment: AlignmentDirectional.centerEnd,
                    child: PopupMenuButton<Locale>(
                      tooltip: l10n.language,
                      icon: const Icon(Icons.language_rounded),
                      onSelected: widget.onLocaleChanged,
                      itemBuilder: (_) => NavayiLocale.supportedLocales.map((item) =>
                        PopupMenuItem<Locale>(
                          value: item,
                          child: Row(children: [
                            if (item == widget.locale) const Icon(Icons.check_rounded, size: 16),
                            if (item == widget.locale) const SizedBox(width: 8),
                            Text(NavayiLocale.label(item)),
                          ]),
                        ),
                      ).toList(),
                    ),
                  ),
                  Center(
                    child: Container(
                      width: 76,
                      height: 76,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(26),
                        gradient: const LinearGradient(
                          colors: [NavayiColors.indigo, NavayiColors.violet],
                        ),
                      ),
                      child: const Icon(Icons.graphic_eq_rounded, color: Colors.white, size: 38),
                    ),
                  ),
                  const SizedBox(height: 22),
                  const Center(
                    child: Text(
                      'NAVAYI',
                      style: TextStyle(
                        fontSize: 27,
                        letterSpacing: 6,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Center(
                    child: Text(
                      l10n.tagline,
                      style: const TextStyle(color: NavayiColors.textSecondary),
                    ),
                  ),
                  const SizedBox(height: 34),
                  OutlinedButton(
                    onPressed: _busy ? null : _continueWithGoogle,
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size.fromHeight(54),
                      side: BorderSide(color: Colors.white.withValues(alpha: .18)),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Text('G', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w700, color: Color(0xFF4285F4))),
                        const SizedBox(width: 12),
                        Text(_t('ادامه با گوگل', 'Continue with Google')),
                      ],
                    ),
                  ),
                  const SizedBox(height: 22),
                  Row(children: [
                    Expanded(child: Divider(color: Colors.white.withValues(alpha: .15))),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      child: Text(_t('یا با ایمیل ادامه دهید', 'OR CONTINUE WITH EMAIL'),
                        style: const TextStyle(fontSize: 10, letterSpacing: 1.1, color: NavayiColors.textSecondary)),
                    ),
                    Expanded(child: Divider(color: Colors.white.withValues(alpha: .15))),
                  ]),
                  const SizedBox(height: 22),
                  Row(children: [
                    Expanded(
                      child: _modeButton(
                        label: l10n.signIn,
                        selected: !_isSignUp,
                        onTap: () => setState(() => _isSignUp = false),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _modeButton(
                        label: _t('ثبت‌نام', 'Sign up'),
                        selected: _isSignUp,
                        onTap: () => setState(() => _isSignUp = true),
                      ),
                    ),
                  ]),
                  const SizedBox(height: 18),
                  Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        _fieldLabel(l10n.email),
                        TextFormField(
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                          autofillHints: const [AutofillHints.email],
                          textDirection: TextDirection.ltr,
                          textAlign: TextAlign.left,
                          decoration: _decoration('name@example.com', Icons.email_outlined),
                          validator: (value) {
                            final email = value?.trim() ?? '';
                            if (!email.contains('@') || !email.contains('.')) {
                              return _t('ایمیل معتبر وارد کنید.', 'Enter a valid email address.');
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 16),
                        _fieldLabel(l10n.password),
                        TextFormField(
                          controller: _passwordController,
                          obscureText: _obscurePassword,
                          autofillHints: _isSignUp
                              ? const [AutofillHints.newPassword]
                              : const [AutofillHints.password],
                          textDirection: TextDirection.ltr,
                          textAlign: TextAlign.left,
                          decoration: _decoration(
                            _t('حداقل ۶ کاراکتر', 'At least 6 characters'),
                            Icons.lock_outline_rounded,
                          ).copyWith(
                            suffixIcon: IconButton(
                              onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                              icon: Icon(_obscurePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                            ),
                          ),
                          validator: (value) {
                            if ((value ?? '').length < 6) {
                              return _t('رمز عبور حداقل ۶ کاراکتر باشد.', 'Use at least 6 characters.');
                            }
                            return null;
                          },
                        ),
                        if (!_isSignUp)
                          Align(
                            alignment: isFa ? Alignment.centerLeft : Alignment.centerRight,
                            child: TextButton(
                              onPressed: _busy ? null : _resetPassword,
                              child: Text(_t('فراموشی رمز عبور؟', 'Forgot password?')),
                            ),
                          ),
                        const SizedBox(height: 10),
                        FilledButton(
                          onPressed: _busy ? null : _submitEmail,
                          style: FilledButton.styleFrom(
                            backgroundColor: NavayiColors.indigo,
                            foregroundColor: Colors.white,
                            minimumSize: const Size.fromHeight(54),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                          ),
                          child: _busy
                              ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2))
                              : Text(_isSignUp
                                  ? _t('ایجاد حساب', 'Create account')
                                  : _t('ورود به حساب', 'Sign in')),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 22),
                  Center(
                    child: Text(
                      _t('با ادامه، شرایط استفاده و حریم خصوصی NAVAYI را می‌پذیرید.',
                          'By continuing, you agree to NAVAYI Terms and Privacy Policy.'),
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary, height: 1.5),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _modeButton({
    required String label,
    required bool selected,
    required VoidCallback onTap,
  }) => OutlinedButton(
    onPressed: onTap,
    style: OutlinedButton.styleFrom(
      backgroundColor: selected ? NavayiColors.indigo.withValues(alpha: .2) : Colors.transparent,
      side: BorderSide(color: selected ? NavayiColors.violet : Colors.white.withValues(alpha: .12)),
      minimumSize: const Size.fromHeight(46),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ),
    child: Text(label),
  );

  Widget _fieldLabel(String value) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
  );

  InputDecoration _decoration(String hint, IconData icon) => InputDecoration(
    hintText: hint,
    prefixIcon: Icon(icon, size: 19),
    filled: true,
    fillColor: Colors.white.withValues(alpha: .035),
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 17),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(15),
      borderSide: BorderSide(color: Colors.white.withValues(alpha: .12)),
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(15),
      borderSide: BorderSide(color: Colors.white.withValues(alpha: .12)),
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(15),
      borderSide: const BorderSide(color: NavayiColors.violet),
    ),
  );
}
