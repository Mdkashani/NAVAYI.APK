import 'package:flutter/material.dart';
import '../../core/theme/navayi_theme.dart';

class NavayiScreenMap extends StatelessWidget {
  const NavayiScreenMap({super.key});

  static const groups = <_Group>[
    _Group('شروع و ورود', 'FOUNDATION', [0,1,2,3]),
    _Group('کشف و تجربه', 'DISCOVER', [4,5,6,7]),
    _Group('استودیوی ساخت', 'CREATE STUDIO', [8,9,10,11,12,13,14,15]),
    _Group('شنیدن و کتابخانه', 'LISTENING', [16,17,18,19,20,21]),
    _Group('هوش مصنوعی و حساب', 'INTELLIGENCE & ACCOUNT', [22,23,24,25,26,27,28,29]),
    _Group('اشتراک و مدیریت', 'COMMERCE & ADMIN', [30,31,32,33,34,35]),
  ];

  static const screens = <_Spec>[
    _Spec('آغاز نوایی','Splash','ورود آرام به جهان زنده نوایی','جهان تو، با یک نفس آغاز می‌شود','هویت متحرک، شفق قطبی، بارگذاری نرم',Icons.blur_on_rounded),
    _Spec('آشنایی اولیه','Onboarding','معرفی تجربه و ارزش‌های اصلی','آرامش، با سلیقه تو شکل می‌گیرد','خواب عمیق‌تر، ساخت تجربه صوتی، همراهی هوشمند',Icons.waving_hand_outlined),
    _Spec('ورود و ثبت‌نام','Authentication','ورود امن و ساخت حساب کاربری','به فضای شخصی خودت برگرد','ورود با ایمیل، ساخت حساب، بازیابی رمز',Icons.lock_outline_rounded),
    _Spec('شخصی‌سازی تجربه','Personalization','شناخت ترجیحات شنیداری و خواب','نوایی را مطابق ریتم زندگی‌ات تنظیم کن','هدف اصلی، مدت تجربه، حساسیت به صدا و نور',Icons.tune_rounded),
    _Spec('خانه','Home','مرکز فرمان تجربه‌های روزانه','امشب کدام جهان را انتخاب می‌کنی؟','ادامه آخرین تجربه، پیشنهاد روزانه، شروع سریع',Icons.home_rounded),
    _Spec('اکتشاف','Explore','جهان‌های صوتی و مجموعه‌ها','هر صدا، دری به یک جهان تازه','جنگل مه‌آلود، اقیانوس نیمه‌شب، باران بر سقف شیشه‌ای',Icons.explore_rounded),
    _Spec('جزئیات دسته‌بندی','Category Detail','مرور مجموعه‌های منتخب','درون یک جهان صوتی قدم بگذار','حال‌وهوای مجموعه، مدت تجربه، محتوای پیشنهادی',Icons.grid_view_rounded),
    _Spec('جزئیات محتوا','Content Detail','اطلاعات و پیش‌نمایش هر اثر','این تجربه برای لحظه تو ساخته شده','معرفی روایت، انتخاب راوی، افزودن به کتابخانه',Icons.subject_rounded),
    _Spec('استودیوی ساخت','Create Studio','ساخت روایت و منظره صوتی','تجربه‌ای بساز که فقط متعلق به توست','روایت ویدئویی، موسیقی و طبیعت، ترکیب صداها',Icons.auto_awesome_rounded),
    _Spec('انتخاب راوی','Voice Selection','انتخاب شخصیت و لحن صدا','کدام صدا با حال تو هماهنگ است؟','آوا گرم و آرام، رها سینمایی، آرین عمیق و متین',Icons.record_voice_over_rounded),
    _Spec('تنظیم صدای راوی','Voice Customization','کنترل لحن، سرعت و مکث','جزئیات صدا را دقیق تنظیم کن','سرعت گفتار، عمق و گرمی صدا، مکث و بیان احساسی',Icons.graphic_eq_rounded),
    _Spec('حال‌وهوا و محیط','Mood & Environment','انتخاب فضای احساسی و تصویری','کدام منظره تو را آرام می‌کند؟','جنگل مه‌آلود، ساحل آرام، سپیده‌دم کوهستان',Icons.nightlight_round),
    _Spec('لایه‌های طبیعت','Nature Sound Layers','انتخاب و تنظیم صداهای محیطی','طبیعت را لایه‌به‌لایه بچین','باران و قطره‌ها، جریان آب و موج، باد و پرندگان',Icons.waves_rounded),
    _Spec('متن و ایده روایت','Story Prompt','نوشتن یا هدایت داستان','روایتت از یک جمله شروع می‌شود','موضوع و شخصیت، فضای احساسی، پایان‌بندی آرام',Icons.edit_note_rounded),
    _Spec('تنظیمات ساخت','Creation Settings','مدت، کیفیت و خروجی','خروجی را پیش از ساخت تنظیم کن','مدت ۱۰ تا ۶۰ دقیقه، کیفیت و فرمت، شدت نور زنده',Icons.settings_suggest_rounded),
    _Spec('ساخت و پردازش','Generation','نمایش مراحل تولید محتوا','ایده در حال تبدیل شدن به تجربه است','تحلیل درخواست، ساخت لایه‌ها، آماده‌سازی خروجی',Icons.hourglass_top_rounded),
    _Spec('پیش‌نمایش ساخت','Creation Preview','مرور تنظیمات و نتیجه آماده','قبل از ذخیره، تجربه را مرور کن','نمای کلی روایت، ترکیب صداها، تأیید و ذخیره',Icons.preview_rounded),
    _Spec('پخش غوطه‌ور','Immersive Player','محیط شنیدن بدون حواس‌پرتی','از جهان بیرون فاصله بگیر','کنترل پخش، نوار پیشرفت، نور زنده هماهنگ با صدا',Icons.play_circle_outline_rounded),
    _Spec('زمان‌سنج خواب','Sleep Timer','خاموشی هوشمند و تدریجی','بگذار نوایی در زمان مناسب آرام بگیرد','۱۵ دقیقه، ۳۰ دقیقه، ۴۵ دقیقه یا پایان ترک',Icons.bedtime_outlined),
    _Spec('میکس زنده صدا','Live Audio Mixer','تنظیم هم‌زمان لایه‌های صوتی','تعادل هر صدا را جداگانه کنترل کن','صدای اصلی، محیط و طبیعت، افکت و فرکانس زمینه',Icons.equalizer_rounded),
    _Spec('کتابخانه من','Library','ذخیره‌ها و تاریخچه شنیدن','همه تجربه‌هایت در یک جا','ذخیره‌شده‌ها، اخیراً شنیده‌شده، ساخته‌های من',Icons.library_music_rounded),
    _Spec('جزئیات ساخته‌ها','Creation Detail','مدیریت و بازپخش آثار شخصی','ساخته‌ات را دوباره زندگی کن','بازپخش، ویرایش تنظیمات، اشتراک‌گذاری یا حذف',Icons.album_outlined),
    _Spec('پیش‌تنظیم‌ها','Presets','قالب‌های آماده برای شروع سریع','از یک ترکیب آماده شروع کن','خواب عمیق، تمرکز آرام، رهایی از تنش',Icons.dashboard_customize_rounded),
    _Spec('دستیار هوشمند','AI Assistant','پیشنهاد و راهنمایی شخصی','بگو به چه تجربه‌ای نیاز داری','پیشنهاد محتوا، کمک به ساخت روایت، تنظیم تجربه',Icons.auto_awesome),
    _Spec('گفت‌وگوی هوشمند','AI Conversation','گفت‌وگوی پیوسته و چندزبانه','با زبان خودت حرف بزن','متن و صدا، حافظه ترجیحات، زبان مکالمه',Icons.forum_outlined),
    _Spec('پروفایل','Profile','نمای کلی حساب و ترجیحات','تنظیمات تو، تجربه تو','اطلاعات حساب، زبان‌ها و ترجیحات، امنیت و خروج',Icons.person_outline_rounded),
    _Spec('تنظیمات عمومی','Core Settings','کنترل تجربه و دسترس‌پذیری','نوایی را با شیوه استفاده‌ات هماهنگ کن','ظاهر و تم، اعلان‌ها، حریم خصوصی',Icons.settings_outlined),
    _Spec('تنظیمات زبان','Language Settings','زبان مستقل رابط، راوی و هوش مصنوعی','هر بخش می‌تواند زبان خودش را داشته باشد','زبان رابط کاربری، زبان روایت، زبان مکالمه هوشمند',Icons.translate_rounded),
    _Spec('اعلان‌ها','Notifications','یادآوری‌های هوشمند و قابل‌کنترل','فقط وقتی لازم است خبرت می‌کنیم','یادآوری زمان خواب، پیشنهاد روزانه، گزارش هفتگی',Icons.notifications_none_rounded),
    _Spec('طرح‌های اشتراک','Subscription Plans','مقایسه امکانات رایگان و ویژه','امکاناتی را انتخاب کن که واقعاً نیاز داری','رایگان، پلاس، پریمیوم',Icons.workspace_premium_outlined),
    _Spec('پرداخت رمزارزی','Crypto Checkout','انتخاب شبکه و ایجاد سفارش','روش پرداخت را با دقت بررسی کن','انتخاب رمزارز، انتخاب شبکه، مبلغ و کارمزد',Icons.account_balance_wallet_outlined),
    _Spec('جزئیات سفارش','Payment Order','نمایش آدرس و ثبت شناسه تراکنش','وضعیت سفارش را پیگیری کن','آدرس کیف پول، مهلت پرداخت، ثبت TXID',Icons.receipt_long_outlined),
    _Spec('داشبورد مدیریت','Admin Dashboard','نمای کلی شاخص‌های سامانه','وضعیت سرویس را یک‌جا ببین','کاربران فعال، مصرف و درآمد، هشدارهای سامانه',Icons.admin_panel_settings_outlined),
    _Spec('مدیریت محتوا','Content Management','کنترل مجموعه‌ها و آثار منتشرشده','محتوا را سازمان‌دهی و منتشر کن','مجموعه‌ها، صداها و روایت‌ها، وضعیت انتشار',Icons.video_library_outlined),
    _Spec('مدیریت هوش مصنوعی و API','AI & API Management','پیکربندی سرویس‌ها و کلیدها','سلامت اتصال‌ها را پایش کن','ارائه‌دهنده‌ها، مصرف و محدودیت، وضعیت کلیدها',Icons.hub_outlined),
    _Spec('کاربران و اشتراک‌ها','Users & Subscriptions','مدیریت دسترسی و وضعیت حساب‌ها','دسترسی‌ها را شفاف مدیریت کن','فهرست کاربران، وضعیت اشتراک، سوابق و پشتیبانی',Icons.groups_2_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    final fa = Localizations.localeOf(context).languageCode == 'fa';
    return Scaffold(
      appBar: AppBar(title: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(fa ? 'نقشه کامل NAVAYI' : 'NAVAYI screen map'),
        Text(fa ? '۳۶ تجربه · طراحی و مسیرها' : '36 experiences · UI and flows',
          style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
      ])),
      body: ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 32), children: [
        _Hero(fa: fa),
        const SizedBox(height: 14),
        _GrokGallery(fa: fa),
        const SizedBox(height: 22),
        Row(children: [
          Text(fa ? '۳۶ صفحه محصول' : '36 product screens',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const Spacer(), const _Pill(),
        ]),
        const SizedBox(height: 6),
        Text(fa ? 'هر کارت وارد صفحه مستقل همان بخش می‌شود. اتصال سرویس‌های واقعی باید جداگانه آزمون شود.'
          : 'Open each card to inspect its dedicated screen. Production integrations require separate verification.',
          style: const TextStyle(fontSize: 11, height: 1.6, color: NavayiColors.textSecondary)),
        const SizedBox(height: 16),
        for (final group in groups) ...[
          _GroupTitle(group),
          const SizedBox(height: 10),
          for (final i in group.indices)
            _Card(index: i, spec: screens[i], fa: fa, onTap: () {
              Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => NavayiScreenDetail(index: i)));
            }),
          const SizedBox(height: 14),
        ],
      ]),
    );
  }
}

class NavayiScreenDetail extends StatefulWidget {
  const NavayiScreenDetail({super.key, required this.index});
  final int index;
  @override
  State<NavayiScreenDetail> createState() => _DetailState();
}

class _DetailState extends State<NavayiScreenDetail> {
  final Set<int> selected = {0};
  double intensity = .62;
  double atmosphere = .38;
  bool light = true;
  bool reminders = true;
  bool saved = false;
  bool get fa => Localizations.localeOf(context).languageCode == 'fa';

  @override
  Widget build(BuildContext context) {
    final s = NavayiScreenMap.screens[widget.index];
    final accent = _colors[widget.index % _colors.length];
    return Scaffold(
      appBar: AppBar(title: Text(fa ? s.fa : s.en),
        actions: [IconButton(onPressed: () => setState(() => saved = !saved),
          icon: Icon(saved ? Icons.bookmark : Icons.bookmark_border,
            color: saved ? NavayiColors.warmGold : null))]),
      body: ListView(padding: const EdgeInsets.fromLTRB(18,8,18,28), children: [
        _DetailHero(spec: s, index: widget.index, accent: accent, fa: fa),
        const SizedBox(height: 22),
        _Section(fa ? 'بخش اصلی' : 'OVERVIEW', s.section),
        const SizedBox(height: 10),
        Text(s.headline, style: const TextStyle(fontSize: 23, height: 1.35, fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        Text(s.sub, style: const TextStyle(fontSize: 12, height: 1.7, color: NavayiColors.textSecondary)),
        const SizedBox(height: 20),
        _Section(fa ? 'اجزای این صفحه' : 'SCREEN COMPONENTS', fa ? 'تعامل و ساختار' : 'INTERACTION & STRUCTURE'),
        const SizedBox(height: 10),
        for (int i=0; i<s.features.length; i++)
          _Feature(i+1, s.features[i], accent, selected.contains(i), () => setState(() {
            if (selected.contains(i)) { selected.remove(i); } else { selected.add(i); }
          })),
        const SizedBox(height: 18),
        _Section(fa ? 'کنترل‌های زنده' : 'LIVE CONTROLS', fa ? 'نمونه تعاملی' : 'INTERACTIVE PREVIEW'),
        const SizedBox(height: 10),
        _Slider(title: fa ? 'شدت تجربه' : 'Experience intensity', value: intensity, color: accent,
          onChanged: (v) => setState(() => intensity = v)),
        const SizedBox(height: 8),
        _Slider(title: fa ? 'عمق فضاسازی' : 'Atmosphere depth', value: atmosphere, color: accent,
          onChanged: (v) => setState(() => atmosphere = v)),
        SwitchListTile(value: light, onChanged: (v) => setState(() => light = v),
          title: Text(fa ? 'نور زنده' : 'Living Light'),
          subtitle: Text(fa ? 'هماهنگی تدریجی نور با تجربه' : 'Light responds to the experience',
            style: const TextStyle(fontSize: 10, color: NavayiColors.textSecondary)),
          tileColor: NavayiColors.surface, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
        SwitchListTile(value: reminders, onChanged: (v) => setState(() => reminders = v),
          title: Text(fa ? 'یادآوری هوشمند' : 'Smart reminders'),
          tileColor: NavayiColors.surface, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))),
        const SizedBox(height: 14),
        Container(padding: const EdgeInsets.all(15),
          decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(18),
            border: Border.all(color: Colors.white.withValues(alpha: .07))),
          child: Row(children: [
            Icon(Icons.info_outline, color: accent), const SizedBox(width: 10),
            Expanded(child: Text(fa
              ? 'این صفحه در نقشه محصول طراحی شده است؛ اتصال سرویس‌های واقعی و داده‌های زنده باید جداگانه آزمون شود.'
              : 'This screen is designed in the product map. Live services and production data require separate verification.',
              style: const TextStyle(fontSize: 10, height: 1.6, color: NavayiColors.textSecondary))),
          ])),
        const SizedBox(height: 18),
        FilledButton.icon(
          onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(
            builder: (_) => NavayiScreenDetail(index: (widget.index+1) % NavayiScreenMap.screens.length))),
          icon: const Icon(Icons.arrow_forward_rounded),
          label: Text(fa ? 'صفحه بعدی' : 'Next screen'),
          style: FilledButton.styleFrom(backgroundColor: accent, padding: const EdgeInsets.symmetric(vertical: 15))),
      ]),
    );
  }
}


class _GrokGallery extends StatelessWidget {
  const _GrokGallery({required this.fa});
  final bool fa;
  static const urls = <String>[
    'https://uc6112d4b872c1b994b520c0df83.previews.dropboxusercontent.com/p/thumb/ADS2sz2nYpN09BUo790QrPKRGEazLh2rkc0jep2Q9suiZ9K5f4NM8kmK5AMOFS7eYAlA1ZlB0Ia6Zjst4Y5QHzV92jU2nP7VLRRnkmMpw2v5ysySQr_NSth1EBsoXIvpI35EYApnVgiYJvk3OE2at8cZvahUhdc1s3NO16gJ2VRdw4AaEBIzdL1LIJxyku8sRE5BTIbBIjnLzLKFQXYabZRnunyzvKf1YBRhM3am6sF5cCMbj9Q23x7zs89TLupvFgNRFoYoS2pVbSkkOpzY0llqReTR9TXpM5w-PlWsaHQwtg/p.jpeg',
    'https://uc937c393e2f8302af03e6c04fab.previews.dropboxusercontent.com/p/thumb/ADTKe_YU5GCn-cThINLoK_3HillyH8WRwsvbKgMcqwrSec2c-aKld6K3MT1lBflm1KP1nBccNjYQkuOt1NYeqkUHJSKblOUKZhndmKrehWUOFYelHFZ0bUMo2q9c_lrSYOPtG5-Pp1plhiaHlL4cSjGdlOgkoZ3B-KZ3jTpVsja7nqd7uMvYb8eVXWT_jqwglLg0zW_cyF_46Ugk8Vygn8bHISDdVkxsVtLYuA4s1fgBDyF9qcCl6wmeaikg1Xi9eI7cshlXUUZWxvX6b21OmwFuiQXp_1Lg808HwGAiUjQYCA/p.jpeg',
    'https://uc384ba17f1be463fae9c5099a14.previews.dropboxusercontent.com/p/thumb/ADTv1WXJ_vVFLf9vstASgoWN3ukmseXVG_BisAcfqckiN3__a9_P4AVK13NCOerdo1huLPmv1ZFFwmqJRhtxVScWfVgN2TJDmpL9BVnHOMf9OM5pHFxhBDWQZgQ1I8HVDHUtgQH2I5L7urP_1WK5LJUs0gKqvdKfQY-QTGpqYzEAGU1oz3AYLyH0C3t2u2MypFPw4gd2E9xSAHDLWvaan4eTPhGiD1bszutMel-9OPrK2hGBd2LxwKe2BekjajmmohqxHX5LJWFuYwvmQJwvALksvUBV6aiEnsvrgiaoZRdxkA/p.jpeg',
    'https://uc0152979f617b507a648403fed0.previews.dropboxusercontent.com/p/thumb/ADTh2cT1HUGSNjMA_xXR3rbu0H7BCdYjOW-gBv_zbqzwRFPLrSMERe7osWRu5vy1sJ1bkyHwScT6QrqQ2Fn8FxpoKxDTan1qCx9-zV0liGDH6o23bIFFgMNTi_B1LSwx9CNqaNH5Mf_fRNdD_eMG961wF0QkUH2pcnUYfCI4uIED-QatF-01JSYCkuQX4NnM2wjRmuZSaWgKoKMz8e-A1sddNcBl0h-G3SHdU9T7Hct_7dIdzIESDTSLqu76qdiSxLNUyThNd50NROA5b9oy-rp9SRz6o_f12Dio_03Kt_bakw/p.jpeg',
    'https://uccf30b2fe5ff5e4903200b7967f.previews.dropboxusercontent.com/p/thumb/ADQwTQTHBy51sqoCzKaQRIthCw07XPyfrsu-vsAnuRL67q--afIwNKccAWGMUWIyKZ40CjdoH2A9PS7bO3bpMBj1By43XC0Ito-J8MFSNIYzNP_cgxOzNpIILmwz8Ku3-V4RvbcOJGVG3gxmitvxMClfk0O1Ss6S5JpDm713g8qi0MqCsS1Cj1KxjGWRQiO7CqzS8ItudCxTxgKm29b_sXz6D3owuSUjSkmlgAgLS4twmfOoXVpUKVaAxn7vK3gnrgEUhbX6LU1vIElbH1WmH4oOM_ZqvHGZ3J37dne_z6KNpg/p.jpeg',
    'https://uc9bc40db2068a34b7c854f9c76b.previews.dropboxusercontent.com/p/thumb/ADSFK6er8NnAFjyM4jokWVC1-unC8QEzE8JUEchFR3iITeiFAocUKW1awI-Gpaml7HrCAC5wYUYk6pthaTP_A8JwAZOUKF0BBcl0yu0xNmglm0BcnkSQqXHvTl63RJpS74d6Vi7-0TuAnzNicMx8jFStpbOq3LPgifOM6Iwzsc6wgPXFArB5vEbErPq-Yi26KRCTIZf3VgimpmDanjQ5NMdxMZ7WPGsjWaTZdwoNeQHRzT7fmQ4TbdDFVMo-e-sR7OuPJfu2IUXyknzmFhcYbYjB0WWSmGoh8jWpf532GG1qhA/p.jpeg',
    'https://uced0ee91fdf62e7c31b8b94fe60.previews.dropboxusercontent.com/p/thumb/ADSQKYEWr3jT5m11uF-HpnYPVOX2AaeP7XZQJBXWmO0b1UlkR8pqfT2N9z2xCc-SZdH5h5oMK-wOrguKreQzW0FMHuepb5ZCrY2Ifhf0b6Za745-066BgzhLC24N2gHDrwIh4LmI6BFZ_wwUEDR5LIoQd1sM0Y0vwNgISpXlql-kONqhAW1L791CMTjiBQPtlG4xtxG7dCOD-T2HRxyGdWc3JiXapAEr9GdYYebjj1mphiHOC2VuaVPQ7vOhLnDUXdoUqZcwA-B0-nzX6emJei0ja5hTAI_t7mkt-d0E1AlugA/p.jpeg',
    'https://uc308a83b902a26360d556bda356.previews.dropboxusercontent.com/p/thumb/ADRuGnvmweO7yw4bxIc2XxHCXaJbsi0TL8DyHLcBNujHU-pfTNoe_yr4KTtJpbEVoKjyDgRyCRC0DtHU7J0tfbRBVmQ73mTejN47VR2ppi-WEgMA-k1tvS62HGveNL3bPLQlmh4rMewYc0MtZj2NdMS0z2u06iiQ5AsdS92GT0bSyhXa5cr_qDu8p8X9sIhhtmccxoF9xYi_qSQmjIFVaftGjHOS9D1co5U0QREuKUUjJJEfpjhG0dYh9LrgbWKowGO7EqFGamakYvTCfsPGoiR0Z9XTjpKcSDYivh2ITcd8Ug/p.jpeg',
  ];
  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
    Text(fa ? 'تصاویر مرجع Grok' : 'Grok visual references',
      style: const TextStyle(fontSize: 10, letterSpacing: 1.2, color: NavayiColors.violet, fontWeight: FontWeight.w800)),
    const SizedBox(height: 9),
    SizedBox(height: 142, child: ListView.separated(
      scrollDirection: Axis.horizontal,
      itemCount: urls.length,
      separatorBuilder: (_, __) => const SizedBox(width: 10),
      itemBuilder: (context, i) => ClipRRect(
        borderRadius: BorderRadius.circular(17),
        child: SizedBox(width: 218, child: Stack(fit: StackFit.expand, children: [
          Image.network(urls[i], fit: BoxFit.cover,
            loadingBuilder: (context, child, progress) => progress == null ? child :
              Container(color: NavayiColors.surface, child: const Center(child: CircularProgressIndicator(strokeWidth: 2))),
            errorBuilder: (_, __, ___) => Container(
              decoration: const BoxDecoration(gradient: LinearGradient(colors: [Color(0xFF30265F), Color(0xFF0B353A)])),
              child: const Icon(Icons.image_not_supported_outlined, color: Colors.white54, size: 32))),
          Positioned(left: 9, bottom: 8, child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(color: Colors.black.withValues(alpha: .5), borderRadius: BorderRadius.circular(20)),
            child: Text('GROK 0' + (i + 1).toString(), style: const TextStyle(fontSize: 8, letterSpacing: 1, color: Colors.white)))),
        ])),
      ),
    )),
    const SizedBox(height: 5),
    Text(fa ? 'پیش‌نمایش‌های متصل به Dropbox؛ برای نسخه آفلاین باید فایل اصلی در assets بسته‌بندی شود.'
      : 'Dropbox previews. Original files still need to be bundled for offline use.',
      style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
  ]);
}

class _Hero extends StatelessWidget {
  const _Hero({required this.fa});
  final bool fa;
  @override
  Widget build(BuildContext context) => Container(height: 190, clipBehavior: Clip.antiAlias,
    decoration: BoxDecoration(borderRadius: BorderRadius.circular(26),
      gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
        colors: [Color(0xFF30265F),Color(0xFF182B48),Color(0xFF0B353A)]),
      border: Border.all(color: Colors.white.withValues(alpha: .13)),
      boxShadow: [BoxShadow(color: NavayiColors.auroraViolet.withValues(alpha: .17),blurRadius:32,offset: const Offset(0,12))]),
    child: Stack(children: [
      Positioned(right:-24,top:-64,child:_Orb(190,const Color(0xFF9B83FF).withValues(alpha:.22))),
      Positioned(left:-35,bottom:-100,child:_Orb(190,NavayiColors.livingTeal.withValues(alpha:.17))),
      Positioned(right:26,bottom:25,child:Icon(Icons.auto_awesome,size:42,color:Colors.white.withValues(alpha:.7))),
      Padding(padding:const EdgeInsets.all(20),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
        Text('LIVING COSMIC UNIVERSE',style:TextStyle(fontSize:9,letterSpacing:2,color:NavayiColors.livingTeal,fontWeight:FontWeight.w800)),
        const Spacer(),
        Text(fa?'یک جهان، ۳۶ مسیر تجربه':'One universe. 36 journeys.',style:const TextStyle(fontSize:22,fontWeight:FontWeight.w800)),
        const SizedBox(height:7),
        Text(fa?'از ورود تا شنیدن، ساختن و مدیریت؛ ساختار کامل تجربه نوایی.':'From onboarding to listening, creation and management.',
          style:const TextStyle(fontSize:11,height:1.5,color:Colors.white70)),
      ])),
    ]));
}

class _DetailHero extends StatelessWidget {
  const _DetailHero({required this.spec,required this.index,required this.accent,required this.fa});
  final _Spec spec; final int index; final Color accent; final bool fa;
  @override
  Widget build(BuildContext context)=>Container(height:220,clipBehavior:Clip.antiAlias,
    decoration:BoxDecoration(borderRadius:BorderRadius.circular(26),
      gradient:RadialGradient(center:const Alignment(-.45,-.55),radius:1.2,
        colors:[accent.withValues(alpha:.75),NavayiColors.cosmicPurple,NavayiColors.midnight]),
      border:Border.all(color:Colors.white.withValues(alpha:.13))),
    child:Stack(children:[
      Positioned(right:-28,top:-48,child:_Orb(170,Colors.white.withValues(alpha:.09))),
      Positioned(left:-48,bottom:-82,child:_Orb(190,NavayiColors.livingTeal.withValues(alpha:.12))),
      Positioned(right:22,top:20,child:Text((index+1).toString().padLeft(2,'0')+' / 36',
        style:const TextStyle(fontSize:10,letterSpacing:1.4,color:Colors.white70))),
      Padding(padding:const EdgeInsets.all(22),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
        Icon(spec.icon,size:34,color:Colors.white),const Spacer(),
        Text(fa?spec.fa:spec.en,style:const TextStyle(fontSize:24,fontWeight:FontWeight.w800)),
        const SizedBox(height:6),Text(spec.sub,style:const TextStyle(fontSize:11,color:Colors.white70)),
      ])),
    ]));
}

class _Card extends StatelessWidget {
  const _Card({required this.index,required this.spec,required this.fa,required this.onTap});
  final int index; final _Spec spec; final bool fa; final VoidCallback onTap;
  @override
  Widget build(BuildContext context){
    final c=_colors[index%_colors.length];
    return Padding(padding:const EdgeInsets.only(bottom:8),child:Material(
      color:NavayiColors.surface,borderRadius:BorderRadius.circular(18),
      child:InkWell(onTap:onTap,borderRadius:BorderRadius.circular(18),
        child:Padding(padding:const EdgeInsets.symmetric(horizontal:13,vertical:13),
          child:Row(children:[
            Container(width:42,height:42,decoration:BoxDecoration(borderRadius:BorderRadius.circular(14),
              color:c.withValues(alpha:.16),border:Border.all(color:c.withValues(alpha:.3))),
              child:Icon(spec.icon,color:c,size:20)),
            const SizedBox(width:12),
            Expanded(child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
              Text((index+1).toString().padLeft(2,'0')+'  ·  '+(fa?spec.fa:spec.en),
                style:const TextStyle(fontSize:12,fontWeight:FontWeight.w700)),
              const SizedBox(height:4),Text(spec.sub,maxLines:1,overflow:TextOverflow.ellipsis,
                style:const TextStyle(fontSize:9,color:NavayiColors.textSecondary)),
            ])),
            const Icon(Icons.chevron_right_rounded,color:NavayiColors.textSecondary),
          ])),
      )));
  }
}

class _Feature extends StatelessWidget {
  const _Feature(this.number,this.title,this.color,this.selected,this.onTap);
  final int number; final String title; final Color color; final bool selected; final VoidCallback onTap;
  @override
  Widget build(BuildContext context)=>Padding(padding:const EdgeInsets.only(bottom:8),
    child:Material(color:NavayiColors.surface,borderRadius:BorderRadius.circular(16),
      child:InkWell(onTap:onTap,borderRadius:BorderRadius.circular(16),
        child:Padding(padding:const EdgeInsets.symmetric(horizontal:13,vertical:13),
          child:Row(children:[
            Container(width:28,height:28,decoration:BoxDecoration(color:color.withValues(alpha:.15),shape:BoxShape.circle),
              alignment:Alignment.center,child:Text(number.toString(),style:TextStyle(color:color,fontSize:10,fontWeight:FontWeight.w800))),
            const SizedBox(width:11),Expanded(child:Text(title,style:const TextStyle(fontSize:11,fontWeight:FontWeight.w600))),
            Icon(selected?Icons.check_circle_rounded:Icons.add_circle_outline_rounded,size:19,
              color:selected?color:NavayiColors.textSecondary),
          ])))));
}

class _Slider extends StatelessWidget {
  const _Slider({required this.title,required this.value,required this.color,required this.onChanged});
  final String title;final double value;final Color color;final ValueChanged<double> onChanged;
  @override
  Widget build(BuildContext context)=>Container(padding:const EdgeInsets.fromLTRB(14,12,14,8),
    decoration:BoxDecoration(color:NavayiColors.surface,borderRadius:BorderRadius.circular(17)),
    child:Column(children:[
      Row(children:[Expanded(child:Text(title,style:const TextStyle(fontSize:11,fontWeight:FontWeight.w600))),
        Text((value*100).round().toString()+'%',style:TextStyle(fontSize:10,color:color,fontWeight:FontWeight.w700))]),
      Slider(value:value,onChanged:onChanged,activeColor:color),
    ]));
}

class _GroupTitle extends StatelessWidget {
  const _GroupTitle(this.group);final _Group group;
  @override
  Widget build(BuildContext context)=>Padding(padding:const EdgeInsets.only(top:8),
    child:Row(children:[
      Container(width:3,height:29,decoration:BoxDecoration(color:NavayiColors.livingTeal,borderRadius:BorderRadius.circular(4))),
      const SizedBox(width:10),
      Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
        Text(group.eyebrow,style:const TextStyle(fontSize:8,letterSpacing:1.5,color:NavayiColors.livingTeal,fontWeight:FontWeight.w800)),
        const SizedBox(height:3),Text(group.title,style:const TextStyle(fontSize:14,fontWeight:FontWeight.w800)),
      ]),
    ]));
}

class _Section extends StatelessWidget {
  const _Section(this.title,this.sub);final String title;final String sub;
  @override
  Widget build(BuildContext context)=>Row(children:[
    Text(title,style:const TextStyle(fontSize:9,letterSpacing:1.3,color:NavayiColors.violet,fontWeight:FontWeight.w800)),
    const Spacer(),Text(sub,style:const TextStyle(fontSize:9,color:NavayiColors.textSecondary)),
  ]);
}

class _Pill extends StatelessWidget {
  const _Pill();
  @override
  Widget build(BuildContext context)=>Container(padding:const EdgeInsets.symmetric(horizontal:9,vertical:5),
    decoration:BoxDecoration(color:NavayiColors.warmGold.withValues(alpha:.1),borderRadius:BorderRadius.circular(30),
      border:Border.all(color:NavayiColors.warmGold.withValues(alpha:.3))),
    child:const Text('DESIGN MAP',style:TextStyle(fontSize:8,letterSpacing:1,color:NavayiColors.warmGold,fontWeight:FontWeight.w800)));
}

class _Orb extends StatelessWidget {
  const _Orb(this.size,this.color);final double size;final Color color;
  @override
  Widget build(BuildContext context)=>Container(width:size,height:size,
    decoration:BoxDecoration(shape:BoxShape.circle,color:color,
      boxShadow:[BoxShadow(color:color,blurRadius:55,spreadRadius:12)]));
}

class _Group {
  const _Group(this.title,this.eyebrow,this.indices);
  final String title;final String eyebrow;final List<int> indices;
}
class _Spec {
  const _Spec(this.fa,this.en,this.sub,this.section,this.headline,this.featuresText,this.icon);
  final String fa,en,sub,section,headline,featuresText;
  final IconData icon;
  List<String> get features => featuresText.split('، ');
}
const _colors=<Color>[
  Color(0xFF9B83FF),Color(0xFF36CFC5),Color(0xFFE5B982),Color(0xFF7D9DFF),
  Color(0xFFCB8DEB),Color(0xFF56C9A8),Color(0xFFE59C8C),Color(0xFF85B7E8),
];
