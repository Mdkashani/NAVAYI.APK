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
        _InteractivePreviewPanel(index: widget.index, fa: fa, accent: accent),
        const SizedBox(height: 18),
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


class _InteractivePreviewPanel extends StatefulWidget {
  const _InteractivePreviewPanel({required this.index, required this.fa, required this.accent});
  final int index;
  final bool fa;
  final Color accent;
  @override
  State<_InteractivePreviewPanel> createState() => _InteractivePreviewPanelState();
}

class _InteractivePreviewPanelState extends State<_InteractivePreviewPanel> {
  int choice = 0;
  bool enabled = true;
  bool playing = false;
  double level = .64;
  String language = 'فارسی';
  String network = 'TRC20';

  String t(String fa, String en) => widget.fa ? fa : en;

  Widget title(String fa, String en) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Row(children: [
      Text(t(fa, en), style: const TextStyle(fontSize: 10, letterSpacing: 1.1,
        color: NavayiColors.violet, fontWeight: FontWeight.w800)),
      const Spacer(),
      Text(t('پیش‌نمایش تعاملی', 'INTERACTIVE PREVIEW'),
        style: const TextStyle(fontSize: 8, color: NavayiColors.textSecondary)),
    ]),
  );

  Widget card(IconData icon, String fa, String en, {String? detail, bool active = false}) =>
    Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: active ? widget.accent.withValues(alpha: .15) : NavayiColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: active ? widget.accent.withValues(alpha: .5) : Colors.white.withValues(alpha: .06)),
      ),
      child: Row(children: [
        Icon(icon, color: widget.accent, size: 20),
        const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(t(fa, en), style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
          if (detail != null) ...[
            const SizedBox(height: 3),
            Text(detail, style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
          ],
        ])),
        if (active) Icon(Icons.check_circle, color: widget.accent, size: 18),
      ]),
    );

  Widget chips(List<String> faItems, List<String> enItems) => Wrap(
    spacing: 7, runSpacing: 7,
    children: List.generate(faItems.length, (i) => ChoiceChip(
      label: Text(t(faItems[i], enItems[i]), style: const TextStyle(fontSize: 10)),
      selected: choice == i,
      onSelected: (_) => setState(() => choice = i),
      selectedColor: widget.accent.withValues(alpha: .24),
      side: BorderSide(color: choice == i ? widget.accent : Colors.white12),
    )),
  );

  Widget slider(String fa, String en) => Container(
    padding: const EdgeInsets.fromLTRB(13, 10, 13, 6),
    margin: const EdgeInsets.only(bottom: 8),
    decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(15)),
    child: Column(children: [
      Row(children: [
        Expanded(child: Text(t(fa, en), style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600))),
        Text((level * 100).round().toString() + '%', style: TextStyle(fontSize: 9, color: widget.accent)),
      ]),
      Slider(value: level, onChanged: (v) => setState(() => level = v), activeColor: widget.accent),
    ]),
  );

  Widget field(String fa, String en, {int lines = 1, bool obscure = false}) => Padding(
    padding: const EdgeInsets.only(bottom: 9),
    child: TextField(
      obscureText: obscure,
      maxLines: obscure ? 1 : lines,
      decoration: InputDecoration(
        hintText: t(fa, en),
        hintStyle: const TextStyle(fontSize: 11, color: NavayiColors.textSecondary),
        prefixIcon: const Icon(Icons.edit_outlined, size: 18),
        filled: true,
        fillColor: NavayiColors.surface,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(15), borderSide: BorderSide.none),
      ),
    ),
  );

  Widget action(String fa, String en, {IconData icon = Icons.arrow_forward_rounded}) =>
    SizedBox(width: double.infinity, child: FilledButton.icon(
      onPressed: () => setState(() => enabled = !enabled),
      icon: Icon(icon, size: 17),
      label: Text(t(fa, en)),
      style: FilledButton.styleFrom(backgroundColor: widget.accent,
        padding: const EdgeInsets.symmetric(vertical: 13)),
    ));

  Widget metric(String value, String fa, String en) => Expanded(child: Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(color: NavayiColors.surface, borderRadius: BorderRadius.circular(15)),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(value, style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: widget.accent)),
      const SizedBox(height: 4),
      Text(t(fa, en), style: const TextStyle(fontSize: 9, color: NavayiColors.textSecondary)),
    ]),
  ));

  @override
  Widget build(BuildContext context) {
    Widget body;
    switch (widget.index) {
      case 0:
        body = Container(height: 170, decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(20),
          gradient: const RadialGradient(colors: [Color(0xFF6545B9), Color(0xFF090B20)])),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(Icons.blur_on_rounded, size: 52, color: widget.accent),
            const SizedBox(height: 12),
            const Text('NAVAYI', style: TextStyle(fontSize: 24, letterSpacing: 5, fontWeight: FontWeight.w300)),
            Text(t('جهان زنده آرامش', 'THE LIVING CALM UNIVERSE'),
              style: const TextStyle(fontSize: 8, letterSpacing: 2, color: Colors.white70)),
          ]));
        break;
      case 1:
        body = Column(children: [
          Row(children: List.generate(3, (i) => Expanded(child: Container(
            height: 4, margin: const EdgeInsets.only(right: 5),
            decoration: BoxDecoration(color: i <= choice ? widget.accent : Colors.white12, borderRadius: BorderRadius.circular(4)))))),
          const SizedBox(height: 15),
          card(Icons.bedtime_outlined, 'خواب عمیق‌تر', 'Deeper sleep', detail: t('روایت و صدا برای پایان روز', 'Narration and sound for the end of day'), active: choice == 0),
          card(Icons.spa_outlined, 'آرامش روزانه', 'Daily calm', active: choice == 1),
          card(Icons.center_focus_strong, 'تمرکز و حضور', 'Focus and presence', active: choice == 2),
          action('ادامه آشنایی', 'Continue onboarding'),
        ]);
        break;
      case 2:
        body = Column(children: [
          field('ایمیل یا نام کاربری', 'Email or username'),
          field('رمز عبور', 'Password', obscure: true),
          Align(alignment: AlignmentDirectional.centerEnd, child: TextButton(onPressed: () {},
            child: Text(t('فراموشی رمز عبور', 'Forgot password?')))),
          action('ورود به نوایی', 'Sign in'),
          TextButton(onPressed: () {}, child: Text(t('ساخت حساب جدید', 'Create a new account'))),
        ]);
        break;
      case 3:
        body = Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          title('هدف اصلی تو چیست؟', 'What is your main goal?'),
          chips(['خواب بهتر','کاهش تنش','تمرکز','مدیتیشن'], ['Better sleep','Less stress','Focus','Meditation']),
          const SizedBox(height: 16),
          slider('حساسیت به صدا', 'Sound sensitivity'),
          slider('نور محیط', 'Ambient light'),
        ]);
        break;
      case 4:
        body = Column(children: [
          card(Icons.play_circle_fill, 'ادامه جلسه قبلی', 'Continue last session',
            detail: t('جنگل مه‌آلود · ۲۴ دقیقه باقی‌مانده', 'Misty forest · 24 min left'), active: true),
          Row(children: [
            metric('04', 'جهان منتخب', 'Saved worlds'),
            const SizedBox(width: 8), metric('7h', 'هدف خواب', 'Sleep goal'),
          ]),
          const SizedBox(height: 10),
          action('شروع تجربه امشب', 'Start tonight’s session', icon: Icons.play_arrow_rounded),
        ]);
        break;
      case 5:
        body = Column(children: [
          field('جست‌وجوی جهان، صدا یا حال‌وهوا', 'Search worlds, sounds or moods'),
          GridView.count(shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
            crossAxisCount: 2, mainAxisSpacing: 8, crossAxisSpacing: 8, childAspectRatio: 1.65,
            children: [
              _WorldTile('جنگل مه‌آلود', 'Misty forest', Icons.forest, widget.accent),
              _WorldTile('اقیانوس نیمه‌شب', 'Midnight ocean', Icons.waves, widget.accent),
              _WorldTile('باران آرام', 'Gentle rain', Icons.grain, widget.accent),
              _WorldTile('آسمان کیهانی', 'Cosmic sky', Icons.stars, widget.accent),
            ]),
        ]);
        break;
      case 6:
        body = Column(children: [
          card(Icons.forest, 'جنگل مه‌آلود', 'Misty forest',
            detail: t('مجموعه‌ای برای رهایی و تنفس آرام', 'A collection for slow breathing and release'), active: true),
          card(Icons.water_drop, 'باران در شب', 'Night rain'),
          card(Icons.air, 'نسیم کوهستان', 'Mountain breeze'),
        ]);
        break;
      case 7:
        body = Column(children: [
          card(Icons.graphic_eq, 'نجوای جنگل', 'Whispers of the forest',
            detail: t('روایت ۱۸ دقیقه‌ای · صدای آوا', '18-minute narration · Ava voice'), active: true),
          Row(children: [metric('18:24', 'مدت', 'Duration'), const SizedBox(width: 8), metric('4.9', 'امتیاز', 'Rating')]),
          const SizedBox(height: 10), action('افزودن و شروع پخش', 'Save and play'),
        ]);
        break;
      case 8:
        body = Column(children: [
          card(Icons.movie_creation_outlined, 'روایت و تصویر', 'Story & visuals', detail: t('ساخت تجربه روایی سینمایی', 'Create a cinematic narrated experience'), active: choice == 0),
          card(Icons.music_note, 'موسیقی و طبیعت', 'Music & nature', detail: t('ترکیب صداهای محیطی و موسیقی', 'Blend ambient sounds and music'), active: choice == 1),
          chips(['روایت','موسیقی'], ['Narration','Music']),
          action('رفتن به مرحله بعد', 'Continue to next step'),
        ]);
        break;
      case 9:
        body = Column(children: [
          card(Icons.record_voice_over, 'آوا · گرم و آرام', 'Ava · warm and calm', active: choice == 0),
          card(Icons.auto_awesome, 'رها · سینمایی', 'Raha · cinematic', active: choice == 1),
          card(Icons.graphic_eq, 'آرین · عمیق و متین', 'Arian · deep and steady', active: choice == 2),
          chips(['آوا','رها','آرین'], ['Ava','Raha','Arian']),
        ]);
        break;
      case 10:
        body = Column(children: [
          card(Icons.mic, 'نمونه صدای راوی', 'Narrator voice sample', detail: t('پیش‌نمایش نمایشی؛ اتصال TTS در مرحله بعد', 'Demo preview; TTS integration is pending')),
          slider('سرعت گفتار', 'Speaking speed'),
          slider('گرمی و عمق صدا', 'Warmth and depth'),
          slider('مکث و تأکید', 'Pauses and emphasis'),
        ]);
        break;
      case 11:
        body = GridView.count(shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2, mainAxisSpacing: 8, crossAxisSpacing: 8, childAspectRatio: 1.35,
          children: [
            _WorldTile('جنگل مه‌آلود','Misty forest',Icons.forest,widget.accent),
            _WorldTile('ساحل آرام','Quiet coast',Icons.waves,widget.accent),
            _WorldTile('باران جنگل','Forest rain',Icons.water_drop,widget.accent),
            _WorldTile('سپیده‌دم','Mountain dawn',Icons.landscape,widget.accent),
          ]);
        break;
      case 12:
        body = Column(children: [
          slider('باران و قطره‌ها', 'Rain and droplets'),
          slider('جریان آب و موج', 'Stream and waves'),
          slider('باد و پرندگان', 'Wind and birds'),
          slider('کاسه تبتی و هارمونیک', 'Tibetan bowl and harmonics'),
        ]);
        break;
      case 13:
        body = Column(children: [
          field('ایده اصلی روایت را بنویس...', 'Describe the core story idea...', lines: 4),
          chips(['آرام و شاعرانه','امیدبخش','بدون گفتار'], ['Calm & poetic','Hopeful','No narration']),
          const SizedBox(height: 12), action('تحلیل ایده', 'Analyze idea'),
        ]);
        break;
      case 14:
        body = Column(children: [
          title('مدت تجربه', 'Experience duration'),
          chips(['۱۰ دقیقه','۲۰ دقیقه','۳۰ دقیقه','۴۵ دقیقه','۶۰ دقیقه'], ['10 min','20 min','30 min','45 min','60 min']),
          const SizedBox(height: 12),
          title('کیفیت خروجی', 'Output quality'),
          chips(['استاندارد','بالا','فوق‌العاده'], ['Standard','High','Ultra']),
        ]);
        break;
      case 15:
        body = Column(children: [
          const LinearProgressIndicator(value: .72, minHeight: 6),
          const SizedBox(height: 16),
          card(Icons.check_circle, 'تحلیل درخواست', 'Request analyzed', active: true),
          card(Icons.check_circle, 'ساخت فضای صوتی', 'Soundscape generated', active: true),
          card(Icons.autorenew, 'آماده‌سازی خروجی', 'Preparing output'),
        ]);
        break;
      case 16:
        body = Column(children: [
          card(Icons.movie_filter_outlined, 'پیش‌نمایش تجربه', 'Experience preview',
            detail: t('روایت + باران + صدای جریان آب', 'Narration + rain + flowing water'), active: true),
          Row(children: [metric('30m','مدت','Duration'),const SizedBox(width:8),metric('3','لایه صدا','Sound layers')]),
          const SizedBox(height: 12), action('تأیید و ذخیره', 'Confirm and save'),
        ]);
        break;
      case 17:
        body = Column(children: [
          Container(height: 150, decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            gradient: const RadialGradient(colors: [Color(0xFF6545B9),Color(0xFF11152D)])),
            child: Center(child: Icon(Icons.graphic_eq, size: 62, color: widget.accent))),
          const SizedBox(height: 12),
          Row(children: [const Text('03:42',style:TextStyle(fontSize:10)),Expanded(child:Slider(value:level,onChanged:(v)=>setState(()=>level=v))),const Text('28:00',style:TextStyle(fontSize:10))]),
          Center(child: IconButton.filled(onPressed:()=>setState(()=>playing=!playing),
            icon:Icon(playing?Icons.pause:Icons.play_arrow),iconSize:30)),
        ]);
        break;
      case 18:
        body = Column(children: [
          chips(['بدون زمان‌سنج','۱۵ دقیقه','۳۰ دقیقه','۴۵ دقیقه','۶۰ دقیقه'], ['Off','15 min','30 min','45 min','60 min']),
          const SizedBox(height: 12),
          card(Icons.bedtime, 'خاموشی تدریجی', 'Gradual fade-out',
            detail: t('صدا و نور پیش از پایان جلسه آرام کم می‌شوند', 'Sound and light fade before session ends'), active: enabled),
          SwitchListTile(value:enabled,onChanged:(v)=>setState(()=>enabled=v),
            title:Text(t('کاهش تدریجی صدا','Fade audio gradually')),
            tileColor:NavayiColors.surface,shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(16))),
        ]);
        break;
      case 19:
        body = Column(children: [
          slider('روایت اصلی', 'Main narration'),
          slider('موسیقی پس‌زمینه', 'Background music'),
          slider('صدای طبیعت', 'Nature ambience'),
          slider('افکت‌های فضایی', 'Atmospheric effects'),
        ]);
        break;
      case 20:
        body = Column(children: [
          chips(['همه','ذخیره‌شده','تاریخچه','ساخته‌ها'], ['All','Saved','History','Creations']),
          card(Icons.play_circle_outline, 'جنگل مه‌آلود', 'Misty forest', active: true),
          card(Icons.music_note, 'باران و پیانو', 'Rain and piano'),
          card(Icons.headphones, 'تمرکز آرام', 'Quiet focus'),
        ]);
        break;
      case 21:
        body = Column(children: [
          card(Icons.album, 'آرامش در جنگل', 'Calm in the forest',
            detail: t('ساخته‌شده در ۲۸ آبان · ۲۴ دقیقه', 'Created Nov 19 · 24 minutes'), active: true),
          Row(children: [
            Expanded(child:OutlinedButton.icon(onPressed:()=>setState(()=>playing=!playing),icon:const Icon(Icons.play_arrow),label:Text(t('پخش','Play')))),
            const SizedBox(width:8),
            Expanded(child:OutlinedButton.icon(onPressed:()=>setState(()=>enabled=!enabled),icon:const Icon(Icons.edit),label:Text(t('ویرایش','Edit')))),
          ]),
        ]);
        break;
      case 22:
        body = Column(children: [
          card(Icons.bedtime, 'خواب عمیق', 'Deep sleep', active: choice == 0),
          card(Icons.spa, 'رهایی از تنش', 'Stress release', active: choice == 1),
          card(Icons.center_focus_strong, 'تمرکز آرام', 'Quiet focus', active: choice == 2),
          chips(['خواب','آرامش','تمرکز'], ['Sleep','Calm','Focus']),
        ]);
        break;
      case 23:
        body = Column(children: [
          card(Icons.auto_awesome, 'سلام، من همراه نوایی هستم.', 'Hello, I’m your NAVAYI companion.',
            detail: t('برای امشب چه حسی را می‌خواهی تجربه کنی؟', 'What would you like to feel tonight?'), active: true),
          chips(['آرامش','خواب','تمرکز'], ['Calm','Sleep','Focus']),
          field('پیامت را بنویس...', 'Write a message...'),
          action('ارسال پیام', 'Send message', icon: Icons.send),
        ]);
        break;
      case 24:
        body = Column(children: [
          card(Icons.person, 'می‌خواهم راحت‌تر بخوابم.', 'I want to sleep more easily.', active: true),
          card(Icons.auto_awesome, 'می‌توانیم یک منظره صوتی آرام بسازیم.', 'We can create a calm soundscape.'),
          field('پاسخ خود را بنویس...', 'Write your reply...'),
          action('ارسال', 'Send', icon: Icons.send),
        ]);
        break;
      case 25:
        body = Column(children: [
          card(Icons.account_circle, 'حساب کاربری من', 'My account',
            detail: t('عضو نوایی از آبان ۱۴۰۵', 'NAVAYI member since Nov 2026'), active: true),
          Row(children: [metric('12','جلسه','Sessions'),const SizedBox(width:8),metric('6h','شنیدن','Listening')]),
          const SizedBox(height: 10), card(Icons.translate, 'زبان‌ها و ترجیحات', 'Languages & preferences'),
          card(Icons.shield_outlined, 'امنیت حساب', 'Account security'),
        ]);
        break;
      case 26:
        body = Column(children: [
          SwitchListTile(value:enabled,onChanged:(v)=>setState(()=>enabled=v),title:Text(t('تم تیره','Dark theme'))),
          SwitchListTile(value:light,onChanged:(v)=>setState(()=>light=v),title:Text(t('حرکت‌های نرم','Reduced motion'))),
          SwitchListTile(value:reminders,onChanged:(v)=>setState(()=>reminders=v),title:Text(t('ذخیره تنظیمات','Save preferences'))),
        ]);
        break;
      case 27:
        body = Column(children: [
          _LanguageDropdown(label:t('زبان رابط کاربری','Interface language'),value:language,onChanged:(v)=>setState(()=>language=v)),
          const SizedBox(height:8),
          _LanguageDropdown(label:t('زبان راوی','Narrator language'),value:language,onChanged:(v)=>setState(()=>language=v)),
          const SizedBox(height:8),
          _LanguageDropdown(label:t('زبان مکالمه هوشمند','AI conversation language'),value:language,onChanged:(v)=>setState(()=>language=v)),
        ]);
        break;
      case 28:
        body = Column(children: [
          SwitchListTile(value:enabled,onChanged:(v)=>setState(()=>enabled=v),title:Text(t('یادآوری زمان خواب','Sleep reminders'))),
          SwitchListTile(value:light,onChanged:(v)=>setState(()=>light=v),title:Text(t('پیشنهاد روزانه','Daily suggestions'))),
          SwitchListTile(value:reminders,onChanged:(v)=>setState(()=>reminders=v),title:Text(t('گزارش هفتگی','Weekly report'))),
        ]);
        break;
      case 29:
        body = Column(children: [
          card(Icons.stars, 'رایگان', 'Free', detail: t('شروع تجربه‌های پایه', 'Core experiences'), active: choice == 0),
          card(Icons.workspace_premium, 'پلاس', 'Plus', detail: t('ساخت بیشتر و کتابخانه گسترده‌تر', 'More creation and a larger library'), active: choice == 1),
          card(Icons.diamond, 'پریمیوم', 'Premium', detail: t('امکانات پیشرفته و تجربه کامل', 'Advanced features and full experience'), active: choice == 2),
          chips(['رایگان','پلاس','پریمیوم'], ['Free','Plus','Premium']),
          action('ادامه با طرح انتخابی', 'Continue with selected plan'),
        ]);
        break;
      case 30:
        body = Column(children: [
          chips(['USDT','BTC','ETH'], ['USDT','BTC','ETH']),
          const SizedBox(height: 12),
          _LanguageDropdown(label:t('شبکه انتقال','Transfer network'),value:network,
            items:const ['TRC20','ERC20','BEP20'],onChanged:(v)=>setState(()=>network=v)),
          const SizedBox(height: 12),
          card(Icons.receipt_long, 'مبلغ سفارش', 'Order amount', detail: '12.00 USDT', active: true),
          action('ایجاد سفارش پرداخت', 'Create payment order'),
        ]);
        break;
      case 31:
        body = Column(children: [
          card(Icons.qr_code_2, 'آدرس پرداخت', 'Payment address',
            detail: 'TQx7...8k9M  ·  TRC20', active: true),
          action('کپی آدرس', 'Copy address', icon: Icons.copy),
          const SizedBox(height: 12), field('شناسه تراکنش (TXID)', 'Transaction ID (TXID)'),
          action('ثبت تراکنش', 'Submit transaction'),
        ]);
        break;
      case 32:
        body = Column(children: [
          Row(children: [metric('2.4k','کاربران','Users'),const SizedBox(width:8),metric('81%','فعال','Active')]),
          const SizedBox(height:8),
          Row(children: [metric('98.7%','سلامت API','API health'),const SizedBox(width:8),metric('3','هشدار','Alerts')]),
          const SizedBox(height:12), card(Icons.monitor_heart, 'وضعیت سرویس‌ها', 'Service status', active: true),
        ]);
        break;
      case 33:
        body = Column(children: [
          field('جست‌وجوی محتوا', 'Search content'),
          card(Icons.folder_open, 'مجموعه جنگل', 'Forest collection', detail: t('۱۲ محتوا · منتشرشده', '12 items · Published')),
          card(Icons.music_note, 'موسیقی و طبیعت', 'Music & nature', detail: t('۸ محتوا · پیش‌نویس', '8 items · Draft')),
          action('افزودن محتوا', 'Add content', icon: Icons.add),
        ]);
        break;
      case 34:
        body = Column(children: [
          SwitchListTile(value:enabled,onChanged:(v)=>setState(()=>enabled=v),title:const Text('OpenAI API')),
          SwitchListTile(value:light,onChanged:(v)=>setState(()=>light=v),title:const Text('TTS Provider')),
          SwitchListTile(value:reminders,onChanged:(v)=>setState(()=>reminders=v),title:const Text('Audio Generation')),
          card(Icons.key, 'مدیریت کلیدها', 'Key management',
            detail: t('مقادیر محرمانه در این پیش‌نمایش نمایش داده نمی‌شوند.', 'Secrets are not displayed in this preview.')),
        ]);
        break;
      case 35:
        body = Column(children: [
          field('جست‌وجوی کاربر', 'Search users'),
          card(Icons.person, 'کاربر شماره ۱', 'User 001', detail: 'Premium · Active'),
          card(Icons.person_outline, 'کاربر شماره ۲', 'User 002', detail: 'Free · Active'),
          card(Icons.person_outline, 'کاربر شماره ۳', 'User 003', detail: 'Plus · Pending'),
        ]);
        break;
      default:
        body = card(Icons.dashboard, 'پیش‌نمایش صفحه', 'Screen preview');
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      title('چیدمان اختصاصی صفحه', 'SCREEN LAYOUT'),
      body,
    ]);
  }
}

class _WorldTile extends StatelessWidget {
  const _WorldTile(this.fa, this.en, this.icon, this.accent);
  final String fa,en; final IconData icon; final Color accent;
  @override
  Widget build(BuildContext context)=>Container(
    padding:const EdgeInsets.all(12),
    decoration:BoxDecoration(borderRadius:BorderRadius.circular(16),
      gradient:LinearGradient(begin:Alignment.topLeft,end:Alignment.bottomRight,
        colors:[accent.withValues(alpha:.28),NavayiColors.surface]),
      border:Border.all(color:accent.withValues(alpha:.22))),
    child:Column(crossAxisAlignment:CrossAxisAlignment.start,mainAxisAlignment:MainAxisAlignment.spaceBetween,children:[
      Icon(icon,color:accent,size:23),
      Text(fa,style:const TextStyle(fontSize:11,fontWeight:FontWeight.w700)),
      Text(en,style:const TextStyle(fontSize:8,color:NavayiColors.textSecondary)),
    ]));
}

class _LanguageDropdown extends StatelessWidget {
  const _LanguageDropdown({required this.label,required this.value,required this.onChanged,this.items=const ['فارسی','English','Deutsch','Italiano']});
  final String label,value;final ValueChanged<String> onChanged;final List<String> items;
  @override
  Widget build(BuildContext context)=>Container(
    padding:const EdgeInsets.symmetric(horizontal:12),
    decoration:BoxDecoration(color:NavayiColors.surface,borderRadius:BorderRadius.circular(15)),
    child:DropdownButtonFormField<String>(
      value:items.contains(value)?value:items.first,
      decoration:InputDecoration(labelText:label,border:InputBorder.none),
      dropdownColor:NavayiColors.surface,
      items:items.map((v)=>DropdownMenuItem(value:v,child:Text(v,style:const TextStyle(fontSize:11)))).toList(),
      onChanged:(v){if(v!=null)onChanged(v);},
    ));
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
  const _Spec(this.fa,this.en,this.sub,this.headline,this.featuresText,this.icon);
  final String fa,en,sub,headline,featuresText;
  final IconData icon;
  String get section => fa;
  List<String> get features => featuresText.split('، ');
}
const _colors=<Color>[
  Color(0xFF9B83FF),Color(0xFF36CFC5),Color(0xFFE5B982),Color(0xFF7D9DFF),
  Color(0xFFCB8DEB),Color(0xFF56C9A8),Color(0xFFE59C8C),Color(0xFF85B7E8),
];
