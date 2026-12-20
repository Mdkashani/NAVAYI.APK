# راهنمای فنی و اجرایی تولید NAVAYI
## سند مرجع گام‌به‌گام برای Cloud و توسعه‌دهندگان بعدی

> این سند نقشه‌ی اجرای توسعه است، نه گزارش تکمیل قابلیت‌ها. وضعیت هر قابلیت باید از کد، تست و اجرای واقعی استخراج شود. وجود route یا UI به‌تنهایی به معنی production-ready بودن نیست.

## ۱. هدف و محدوده

NAVAYI یک تجربه‌ی صوتی بین‌المللی با هویت پارسی است. استعاره‌ی محصول «خانه‌ی نوایی» است: حیاط مرکزی، ایوان، اتاق‌ها، پنجره‌های شیشه‌رنگی، قاب خاطره، گرامافون و صندوقچه‌ی VIP، هرکدام ورودی یک قابلیت واقعی هستند.

هدف اجرایی، تبدیل frontend فعلی Expo/React Native/TypeScript از prototype و flowهای اولیه به محصولی قابل انتشار، قابل نگهداری، امن و قابل آزمون است.

**شاخه‌ی مجاز توسعه:** `navayi-expo-mobile`

**مخزن:** https://github.com/Mdkashani/NAVAYI.APK

**ممنوع:** تغییر، merge، rebase یا overwrite شاخه‌ی `main` بدون تصمیم معماری صریح و ثبت‌شده. پیشرفت شاخه‌های Flutter و Expo را با هم جمع نکن.

## ۲. واقعیت‌های فنی ثبت‌شده و موارد نیازمند راستی‌آزمایی

### ۲.۱. واقعیت‌های ثبت‌شده در کد/مستندات شاخه

- Expo Router، React Native و TypeScript.
- نسخه‌های ثبت‌شده در package.json: Expo `~58.0.26`، React Native `0.88.1`، React `19.3.0`، TypeScript `~6.0.3`، pnpm `9.12.0`.
- Supabase برای مسیر جهانی و Regional API مبتنی بر Node.js/MySQL/Drizzle برای مسیر منطقه‌ای.
- تنظیم backend از طریق `EXPO_PUBLIC_BACKEND_MODE`، `EXPO_PUBLIC_SUPABASE_URL`، `EXPO_PUBLIC_SUPABASE_ANON_KEY`، `EXPO_PUBLIC_REGIONAL_API_BASE_URL` و fallback قدیمی `EXPO_PUBLIC_API_BASE_URL`.
- routing فعلی در `lib/backend/routing.ts`: حالت global همیشه global؛ حالت regional همیشه regional؛ حالت auto با locale فارسی regional و سایر localeها یا locale نامشخص global.
- تست‌های routing در `tests/backend-routing.test.ts` این قواعد را پوشش می‌دهند.
- Intro در دو نسخه‌ی native و web-safe مستند شده است؛ GIF در `assets/intro/navayi-intro.gif` و صدا در `assets/audio/1000006329.mp3`. زمان هدف ۱۹ ثانیه و fade-out هدف ۷۰۰ms است. این اعداد باید در کد و روی دستگاه دوباره تأیید شوند.
- `app.config.ts` هنوز bundle/package identifier مشتق‌شده از شناسه‌ی Manus دارد؛ این مقدار برای انتشار نهایی باید آگاهانه تعیین و بررسی شود.
- `package.json` هنوز نام `app-template` دارد. تغییر نام باید همراه با بررسی تمام ارجاعات، lockfile، workflow و ابزارهای انتشار انجام شود؛ صرفاً تغییر یک فیلد کافی نیست.

### ۲.۲. مواردی که نباید بدون بررسی فرض شوند

- وضعیت فعلی branch head، working tree محلی، فایل‌های untracked و اختلاف local/remote.
- موفقیت build فعلی، تست روی Android/iOS واقعی، عملکرد صوتی در background و انتشار Regional API.
- آماده‌بودن credentialها، migrationها، دامنه‌ها، OAuth redirectها و تنظیمات production.
- فعال‌بودن تولید واقعی TTS، مکالمه‌ی زنده، AI، پرداخت، Storage یا recommendation.
- وجود داده‌ی واقعی در UIهای فعلی؛ برخی صفحات ممکن است هنوز از mock/local state استفاده کنند.

برای هر مورد، مدرک لازم را در گزارش مرحله ثبت کن.

## ۳. قواعد غیرقابل مذاکره

1. قبل از هر تغییر، branch، commit، status، diff و فایل‌های مرتبط را بررسی کن.
2. هیچ فایل untracked یا تغییر محلی را بدون بررسی حذف، overwrite یا stage نکن.
3. از force push، reset --hard، clean -fd، تغییر مستقیم main و حذف داده‌ی کاربر خودداری کن.
4. هر تغییر محدود به یک هدف قابل توضیح و یک commit کوچک باشد.
5. برای باگ‌ها و منطق حساس، ابتدا تستی بنویس که شکست بخورد (RED)، سپس اصلاح حداقلی (GREEN)، سپس refactor با حفظ تست‌ها.
6. بعد از هر batch: check، lint، test و diff check. اگر فرمانی در package.json وجود ندارد یا به علت محیط قابل اجرا نیست، صریح گزارش کن؛ فرمان جایگزین را به‌عنوان همان تست معرفی نکن.
7. خطای تست را با حذف تست، skip کردن، تضعیف assertion یا پنهان‌کردن warning حل نکن.
8. هیچ secret در کد، commit، log، screenshot یا متغیر `EXPO_PUBLIC_*` قرار نده.
9. UI نباید مستقیماً به Supabase یا Regional API وابسته باشد.
10. قابلیت mock/prototype را با برچسب داخلی و گزارش روشن نگه دار؛ ادعای قابلیت واقعی فقط پس از end-to-end verification.
11. هر مرحله را با شواهد، commit hash، تست‌ها، نتیجه و blocker تحویل بده.
12. برای تصمیم‌های پرریسک مانند تغییر bundle ID، مدل داده‌ی مهاجرت‌دار، حذف فایل، پرداخت و تغییر auth، ابتدا impact analysis و مسیر rollback تهیه کن.

## ۴. گام صفر — تثبیت مخزن و شناخت واقعی کد

از ریشه‌ی پروژه اجرا کن:

```bash
pwd
git status --short --branch
git branch -vv
git remote -v
git log --oneline --decorate -15
git diff --stat
git diff --check
git ls-files --others --exclude-standard
```

سپس:
- تأیید کن branch جاری دقیقاً `navayi-expo-mobile` باشد.
- اختلاف local و remote را ثبت کن؛ قبل از pull/rebase تصمیم بگیر.
- هر فایل untracked را از نظر هدف، حجم، حساسیت و ارتباط با محصول بررسی کن.
- assetهای مرجع را بدون نیاز واقعی و بررسی حجم وارد Git نکن.
- اسناد موجود را بخوان: `NAVAYI_CLOUD_HANDOFF.md`، `NAVAYI_CLOUD_PROMPT.md`، `MULTI_BACKEND_ARCHITECTURE.md` و `REGIONAL_API_DEPLOYMENT.md`.
- مسیر واقعی app، components، constants، lib، server، tests و workflows را از tree استخراج کن؛ ساختار فرضی نساز.

**معیار عبور:** شاخه و وضعیت کاری معلوم باشد؛ هیچ تغییر کاربر از بین نرفته باشد؛ نقشه‌ی فایل‌های واقعی و شکاف‌های مستندات آماده باشد.

## ۵. گام یک — baseline و تست‌های اولیه

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm lint
pnpm test
pnpm build
```

اگر نصب frozen شکست خورد، lockfile را خودسرانه بازتولید نکن. علت را بررسی و نسخه‌ی pnpm و سازگاری manifest/lockfile را ثبت کن.

موارد baseline:
- نتیجه و مدت هر فرمان.
- تست‌های pass/fail/skip.
- خطاهای TypeScript و lint.
- هشدارهای Expo/Metro.
- آیا build فقط bundle سرور را می‌سازد یا build native هم هست؛ `pnpm build` فعلی اسکریپت esbuild سرور است و نباید به‌عنوان APK/IPA build گزارش شود.
- نسخه‌های واقعی ابزارها و محیط.

برای تست native از EAS یا مسیر build واقعی موجود در repo استفاده کن، پس از بررسی workflowها و secrets. هیچ build native را با `pnpm build` جایگزین نکن.

**معیار عبور:** baseline ثبت‌شده و قابل تکرار؛ خطاهای موجود از خطاهای ایجادشده در مراحل بعد تفکیک شده باشند.

## ۶. گام دو — تثبیت هویت اپ و تنظیمات Expo

فایل‌های لازم را بررسی کن:
- `app.config.ts`
- `package.json`
- `pnpm-lock.yaml`
- `eas.json` در صورت وجود
- Android/iOS native configuration و workflowهای build
- deep link، OAuth callback و redirect allowlistها

اقدامات:
1. نام نمایشی NAVAYI و slug را یکسان و پایدار کن.
2. نام package را فقط پس از جست‌وجوی تمام ارجاعات و ثبت migration plan تغییر بده.
3. برای Android و iOS شناسه‌ی انتشار پایدار انتخاب کن؛ شناسه‌ی مشتق‌شده از Manus را بدون بررسی اثر بر نصب قبلی، OAuth و store listing عوض نکن.
4. scheme و deep link را با شناسه‌ی جدید و callbackهای backend هماهنگ کن.
5. نسخه و build number را طبق سیاست release مدیریت کن.
6. آیکون، adaptive icon، splash و مجوزها را بررسی کن؛ permission غیرضروری اضافه نکن.
7. web config و native config را جداگانه smoke test کن.

**معیار عبور:** config در Expo قابل resolve باشد؛ package identity، deep links و OAuth با هم ناسازگار نباشند؛ تغییر هویت انتشار بدون تصمیم ثبت‌شده انجام نشود.

## ۷. گام سه — Design System و localization

### ۷.۱. design tokens

رنگ‌های مرجع فعلی:
- Deep Night `#040D1C`
- Midnight Navy `#071326`
- Persian Navy `#102A4D`
- Tile Blue `#153C62`
- Turquoise `#42C6C3`
- Soft Gold `#D6B36A`
- Warm Cream `#EFE5D2`
- Warm White `#F8F5EE`
- Nasir Rose `#C98286`
- Warm Rose `#E3A6A0`
- Soft Sky Blue `#78B8C2`

قبل از ساخت tokenها، tokenهای موجود را جست‌وجو کن. اگر palette دیگری در کد فعال است، بدون مقایسه و تصمیم مستند حذف نکن.

توکن‌های لازم: color، typography، spacing، radius، border، elevation، motion، opacity و z-index. رنگ‌ها و فاصله‌ها را در screenها hardcode نکن.

### ۷.۲. کامپوننت‌های مشترک

بر اساس نیاز واقعی و بدون ساخت abstraction زودهنگام:
- Button / IconButton
- TextInput / SearchInput
- Card / Chip
- Modal / BottomSheet
- TabBar
- Avatar / PortraitFrame
- AudioControl / Waveform
- MiniPlayer
- Loading / Empty / Error / Offline state

هر کامپوننت باید typed، قابل دسترس، دارای stateهای disabled/loading/pressed مناسب و سازگار با RTL/LTR باشد.

### ۷.۳. localization

- زبان رابط و زبان مکالمه دو preference مستقل باشند.
- فارسی RTL و انگلیسی LTR را در کل مسیرهای اصلی تست کن.
- از چسباندن متن‌های فارسی و انگلیسی بدون کنترل bidi اجتناب کن.
- عدد، تاریخ، مدت زمان، واحدها و پیام خطا باید locale-aware باشند.
- فونت فارسی Vazirmatn و لاتین Manrope هدف طراحی‌اند؛ وجود فایل فونت و load موفق را بررسی کن و fallback امن داشته باش.
- متن‌های ترجمه‌شده را در کد پراکنده نکن؛ از ساختار localization موجود استفاده کن یا بعد از بررسی آن را ایجاد کن.

**معیار عبور:** tokenها منبع واحد باشند؛ کامپوننت‌های مشترک تست داشته باشند؛ مسیرهای اصلی در RTL/LTR overflow یا ترتیب معکوس نادرست نداشته باشند.

## ۸. گام چهار — معماری داده و Backend

### ۸.۱. مرزبندی provider

ساختار هدف:

```text
Screens / UI
    ↓
Domain Services / Repositories
    ↓
Shared NAVAYI Contracts
    ↙                    ↘
Supabase Adapter      Regional API Adapter
```

UI از provider خبر ندارد. provider فقط در factory/config/service layer انتخاب می‌شود.

### ۸.۲. routing

قواعد فعلی را حفظ و تست کن:
- `global` → Supabase
- `regional` → Regional API
- `auto + fa/fa-IR` → Regional API
- `auto + سایر localeها یا locale خالی` → Supabase

routing بر اساس locale است، نه IP. کاربر فارسی‌زبان خارج از ایران می‌تواند فارسی را انتخاب کند؛ تغییر خودکار بر اساس IP مجاز نیست مگر تصمیم محصولی و privacy جداگانه تصویب شود.

### ۸.۳. repositoryهای دامنه

به ترتیب وابستگی بساز و تست کن:
1. AuthRepository
2. ProfileRepository و PreferencesRepository
3. ContentRepository و SearchRepository
4. LibraryRepository و CollectionRepository
5. Audio/Playback metadata service
6. Voice/Narrator repository
7. Avatar/Character repository
8. Memory repository
9. Subscription/Entitlement repository
10. Conversation session service

هر interface باید مدل domain مستقل از schema provider داشته باشد. adapterها mapping و error normalization را انجام دهند.

### ۸.۴. امنیت و session

- Supabase client فقط public URL و anon key دریافت کند؛ RLS باید در database فعال و تست شود.
- service-role key، database URL، JWT signing secret، TTS/AI secret و payment secret فقط در سرور باشند.
- Regional API باید validation ورودی، password hashing، rate limiting، token expiry، refresh/revocation و CORS allowlist داشته باشد.
- خطاهای داخلی، stack trace، SQL و secret به client نشت نکنند.
- timeout و retry فقط برای درخواست‌های idempotent یا با idempotency key انجام شود.
- logout باید local session و server/provider session را پاک کند.
- token در storage امن platform ذخیره شود؛ از AsyncStorage برای refresh token حساس استفاده نکن مگر threat assessment مستند آن را تأیید کند.
- هیچ PII یا محتوای صوتی در log بدون نیاز و رضایت ذخیره نشود.

### ۸.۵. تست‌های اجباری

- ماتریس routing locale/mode.
- sign-up/sign-in/sign-out برای هر adapter.
- session persistence و expiry.
- refresh، revoke، timeout، offline و retry.
- خطای provider به error model مشترک.
- عدم نشت secret در bundle و log.
- RLS و authorization در Supabase.
- دسترسی کاربر A به داده‌ی کاربر B باید رد شود.
- Regional API migration در محیط staging و rollback.

**معیار عبور:** هر flow اصلی از repository مشترک استفاده کند؛ دو adapter رفتار دامنه‌ای سازگار داشته باشند؛ تست امنیتی و integration شواهد قابل ارائه داشته باشد.

## ۹. گام پنج — ساخت محصول به ترتیب ارزش و وابستگی

### ۵-A. Navigation و shell
- پنج تب Home، Explore، Create، Library و Profile.
- routeهای واقعی و back behavior اندروید.
- safe area، keyboard، deep link و not-found state.
- Player و Mini Player به شکل service/state سراسری، نه state پراکنده در screenها.

### ۵-B. Home — حیاط مرکزی
- ابتدا layout کاربردی و سبک؛ سپس جلوه‌ی فضایی.
- حیاط، حوض، ایوان و نقاط تعاملی با hit area مناسب.
- هر نقطه به route یا modal واقعی وصل باشد.
- ادامه‌ی پخش و آخرین تجربه از repository واقعی خوانده شود.
- avatar از profile بیاید.
- Living Light ابتدا animation محلی و خاموش‌پذیر؛ سپس اتصال به audio amplitude.
- از صحنه‌ی سنگین سه‌بعدی یا animation پرهزینه قبل از سنجش performance خودداری کن.

### ۵-C. Explore و Soundscapes
- مدل محتوای تایپ‌شده: id، title، description، locale، category، duration، artwork، audio source، attribution/licence، availability.
- preview، loop، volume، favorite و save.
- search فارسی و انگلیسی و empty/error/offline states.
- Smart Discovery در MVP rule-based و قابل توضیح باشد؛ AI recommendation تا زمان وجود داده و سرویس واقعی ادعا نشود.
- YouTube فقط discovery/reference با لینک و attribution؛ محتوای کپی‌شده را به‌عنوان دارایی NAVAYI میزبانی نکن.

### ۵-D. Create / AI Voice Studio
- wizard مرحله‌ای: نوع تجربه، متن/سناریو، راوی/صدا، atmosphere، preview، create.
- draft در هر مرحله با schema version ذخیره شود.
- cancel، retry، timeout، progress و error recovery.
- درخواست generation از backend امن عبور کند؛ provider key هرگز در اپ نباشد.
- job lifecycle روشن باشد: queued → processing → succeeded/failed/cancelled.
- خروجی فقط پس از دریافت URL/asset معتبر در Library ثبت شود.
- اگر سرویس واقعی در دسترس نیست، mock mode صریح و جدا باشد.

### ۵-E. Player و Sleep
- یک playback service واحد با وضعیت‌های idle/loading/ready/playing/paused/buffering/ended/error.
- کنترل lifecycle، interruption، audio focus، headphone unplug، background و foreground.
- queue، seek، volume، ambient mix، save و timer.
- Mini Player با routeهای اصلی پایدار باشد.
- Sleep timer و fade-out با cleanup قطعی؛ جلوگیری از چند playback هم‌زمان.
- animation آواتار و POV مرحله‌ی بعد از پایداری playback است؛ animation نباید playback را کنترل یا متوقف کند.

### ۵-F. Voice & Presence
- مدل‌های Narrator، VoiceAsset، Avatar، CharacterSheet و ConversationSession.
- My Voice فقط با consent روشن و قابل لغو.
- نمایش وضعیت permission، processing، حذف و خطا.
- Live Conversation ابتدا mock session با state کامل و پایان مکالمه؛ اتصال realtime واقعی فقط بعد از backend/auth/privacy review.
- reconnect باید محدود و قابل لغو باشد؛ reconnect بی‌نهایت ممنوع.

### ۵-G. Living Memory
- مدل asset و metadata با مالکیت کاربر، consent، retention و deletion.
- رضایت جداگانه برای عکس، صدا، transcript و پردازش AI.
- توضیح روشن اینکه چه داده‌ای ذخیره می‌شود، کجا و تا چه زمانی.
- حذف واقعی از storage/database و پاک‌سازی derived artifacts؛ صرف حذف از UI کافی نیست.
- هیچ وعده‌ی «پردازش موقت» یا «عدم ذخیره» نده مگر معماری و logها آن را اثبات کنند.

### ۵-H. Living Light و VIP
- Living Light از amplitude/energy واقعی یا animation محلی مشخص تغذیه شود؛ منبع داده را در کد شفاف کن.
- reduce motion، battery saver و خاموش‌کردن جلوه‌ها پشتیبانی شود.
- VIP از entitlement server-side استفاده کند؛ قفل UI به‌تنهایی امنیت نیست.
- قیمت، سقف مصرف و قابلیت premium تا زمان تصمیم تجاری و backend واقعی جعل نشود.
- پرداخت فقط با provider و flow قانونی/قابل دسترس منطقه‌ای و verification سمت سرور.

## ۱۰. گام شش — تست، QA و performance

برای هر قابلیت، این چهار سطح را جدا کن:
1. Unit test: منطق خالص و state transitions.
2. Integration test: repository، adapter، storage و audio service.
3. UI/component test: interaction، loading/error/empty، RTL/LTR.
4. End-to-end/manual: نصب و اجرای واقعی روی دستگاه/پلتفرم.

چک‌لیست:
- Android release build روی emulator و دستگاه واقعی.
- iOS simulator و device در صورت دسترسی.
- Web export و browser smoke test.
- Intro و playback lifecycle.
- قطع شبکه و بازگشت شبکه.
- token expiry و logout.
- RTL/LTR، فونت و اندازه‌ی متن.
- accessibility label، focus order، contrast و touch target.
- memory leak، duplicate audio، crash و performance.
- upload/download و حذف واقعی داده.
- deep link و OAuth callback.
- حالت کم‌مصرف و reduce motion.

حداقل معیار پیشنهادی برای پذیرش:
- هیچ خطای blocker در typecheck/lint/test/build.
- تمام تست‌های حیاتی auth، privacy، routing و playback سبز.
- هیچ secret در client bundle.
- هیچ crash شناخته‌شده در مسیرهای حیاتی.
- هر محدودیت پلتفرم یا تست‌نشده در release notes نوشته شود.

## ۱۱. گام هفت — Build و انتشار

1. قبل از build، commit و clean/expected working tree را ثبت کن.
2. environment staging را جدا از production نگه دار.
3. migration را اول در staging اجرا و rollback را تمرین کن.
4. Expo config و native permissions را validate کن.
5. Android/iOS production build را با ابزار و workflow موجود پروژه بساز؛ خروجی واقعی و لینک artifact را ثبت کن.
6. تست نصب/upgrade روی دستگاه انجام بده.
7. version، build number، changelog و release notes را ثبت کن.
8. secrets و signing credentials فقط در secret manager/CI secrets.
9. push فقط به `navayi-expo-mobile`.
10. انتشار عمومی یا merge به main فقط با تأیید جداگانه.

## ۱۲. تعریف وضعیت و گزارش پیشرفت

هر قابلیت فقط یکی از این وضعیت‌ها را بگیرد:

- **Implemented & verified:** کد موجود و تست مرتبط و اجرای واقعی قابل استناد.
- **Implemented, unverified:** کد وجود دارد، اما تست/اجرای لازم ثبت نشده.
- **Prototype/mock:** UI یا flow نمایشی/local/mock است.
- **Planned:** در سند تعریف شده اما پیاده‌سازی نشده.
- **Blocked:** مانع فنی/دسترسی/تصمیم وجود دارد.

درصد پیشرفت را بر اساس وزن و شواهد اعلام کن؛ تعداد صفحه‌های ساخته‌شده معیار کافی نیست. درصد کلی و درصد production readiness را جدا کن.

قالب گزارش هر batch:

```text
مرحله:
هدف:
وضعیت قبل:
فایل‌های تغییرکرده:
تغییر فنی:
تست RED:
تست GREEN:
تست‌های اجراشده و نتیجه:
Build:
Manual/device verification:
امنیت و privacy:
Commit:
Push:
Blocker / ریسک:
گام بعد:
```

## ۱۳. اولویت‌بندی اجرای واقعی

ترتیب پیش‌فرض:
1. تثبیت branch، baseline و Expo config.
2. Auth/session/security و قراردادهای backend.
3. Design tokens، localization و navigation.
4. Audio playback service و Mini Player.
5. Home، Explore و Soundscapes با داده‌ی واقعی.
6. Create و generation job lifecycle.
7. Voice/Avatar و Live Conversation.
8. Living Memory و deletion/privacy.
9. Living Light و VIP/entitlement.
10. performance، QA و release.

اگر dependency یا blocker واقعی ترتیب را عوض می‌کند، دلیل و اثر را ثبت کن؛ صرف علاقه به UI نباید کارهای امنیتی یا playback را عقب بیندازد.

## ۱۴. معیار نهایی Production Ready

NAVAYI فقط وقتی production-ready اعلام می‌شود که:
- مسیرهای حیاتی بدون mock و با داده‌ی واقعی کار کنند.
- هر دو backend در محیط staging و production متناسب با scope تأیید شوند.
- auth/session/authorization/privacy تست شده باشند.
- playback و generation lifecycle قابل اتکا باشند.
- حذف داده و consent واقعاً اجرا شوند.
- RTL/LTR و accessibility پوشش داده شوند.
- buildهای release ساخته و روی دستگاه نصب/تست شده باشند.
- monitoring، crash reporting، backup/restore و incident response تعریف شده باشند.
- محدودیت‌های باقی‌مانده شفاف باشند و blocker باز وجود نداشته باشد.

**پایان کار مستندات به معنی پایان توسعه‌ی محصول نیست.** Cloud باید مراحل بالا را اجرا کند و هر ادعا را با خروجی قابل بررسی اثبات کند.


## ۱۵. Backlog تفصیلی و برنامه‌ی Sprint

این بخش برنامه‌ی اجرایی مکمل مراحل فنی بالاست. Sprintها ترتیب پیشنهادی‌اند؛ شروع هر Sprint منوط به عبور از معیار پذیرش Sprint قبلی و رفع blockerهای وابستگی است.

### فاز صفر — ایمنی Git و baseline
- branch، HEAD، remote، وضعیت working tree و اختلاف local/remote را ثبت کن.
- فایل‌های untracked و به‌ویژه `assets/reference/` را فهرست و دسته‌بندی کن؛ هیچ فایل مرجعی را بدون بررسی حذف، جابه‌جا یا overwrite نکن.
- secrets را از کد و فایل‌های tracked بررسی کن؛ مقدار secret را در گزارش چاپ نکن. فقط نام متغیر و محل امن نگهداری را ثبت کن.
- اسناد فنی را با کد فعلی تطبیق بده. commit و push مستندات فقط در صورت نیاز و پس از بررسی diff انجام شود.
- `main` دست‌نخورده بماند. از force push، reset --hard و clean -fd استفاده نکن.

**خروجی پذیرش:** snapshot قابل بازتولید از branch/HEAD، فهرست فایل‌های untracked، وضعیت secrets و گزارش baseline.

### فاز یک — ممیزی و تثبیت Intro
- native و web را جداگانه بررسی کن؛ lifecycle و cleanup صدا، پایان ۱۹ ثانیه‌ای، fade-out برابر ۷۰۰ms، رفتار background/resume و جلوگیری از پخش تکراری را تست کن.
- عملکرد GIF، مصرف حافظه، زمان نمایش، رنگ پس‌زمینه و هماهنگی صدا/تصویر را بررسی کن.
- در صورت نیاز به دسترسی یا تست دستگاه، آن را blocker اعلام کن؛ تست native را از روی کد به‌تنهایی موفق اعلام نکن.

**خروجی پذیرش:** تست‌های خودکار lifecycle و گزارش اجرای واقعی Android/iOS/web، با تفکیک نتایج هر پلتفرم.

### فاز دو — Design System
- tokenهای مرکزی رنگ، typography، spacing، radius، border، elevation و motion را تثبیت کن.
- کامپوننت‌های Button، Card، Chip، Input، Modal، BottomSheet، TabBar، Avatar، Frame، AudioControl و MiniPlayer را با حالت‌های loading/disabled/error/success بساز.
- فارسی/انگلیسی، RTL/LTR، فونت، مقیاس متن، contrast و accessibility را تست کن.

### فاز سه — Navigation و shell
- پنج تب Home، Explore، Create، Library و Profile را تثبیت کن.
- stackهای تجربه‌ای، deep link، back behavior و Mini Player پایدار را پیاده کن.
- routeهای نمایشی را با مسیرهای واقعی و stateهای مشخص جایگزین کن.

### فاز چهار — Backend contracts و auth
- قرارداد مشترک API و مدل خطا را برای Supabase و Regional API تثبیت کن.
- انتخاب provider، timeout، retry، cancellation، token/session، logout و refresh را بررسی کن.
- routing بر اساس locale مطابق قرارداد کد و سند معماری باشد؛ IP مبنای انتخاب provider نباشد.
- RLS، user isolation، permission و عدم نشت داده بین کاربران را تست کن.

### فاز پنج — Home / حیاط مرکزی
- نقاط تعاملی خانه باید به قابلیت واقعی وصل شوند.
- حوض/مسیر نور، باغ صدا، آواتار، Player، راوی‌ها و VIP فقط در صورت وجود flow واقعی فعال باشند.
- loading، empty، error و success هر بخش تعریف شود.

### فاز شش — Explore و Soundscapes
- مدل داده، جست‌وجو، فیلتر، preview، loop، favorite و save.
- Smart Discovery ابتدا rule-based و قابل توضیح؛ personalization فقط با داده و رضایت لازم.

### فاز هفت — Create / Voice Studio
- wizard مرحله‌ای با draft پایدار، ورودی‌ها، preview، generation job، progress، retry، cancel و recovery.
- محدودیت provider و هزینه‌ی generation شفاف؛ هیچ‌گاه mock را خروجی واقعی معرفی نکن.

### فاز هشت — Narrators، My Voice و Character Sheet
- narrator catalog، انتخاب صدا، Character Sheet و Avatar.
- صدای کاربر فقط با consent روشن، کنترل لغو، حذف و محدودیت دسترسی.

### فاز نه — Player و Sleep
- audio engine واحد، queue، Mini Player، seek، background playback، interruption handling و Sleep timer.
- playback state میان routeها پایدار و قابل تست باشد.

### فاز ده — Live Conversation
- ابتدا interface و mock مشخص؛ اتصال واقعی فقط پس از تعیین provider، permission، privacy، latency و کنترل پایان مکالمه.

### فاز یازده — Living Memory، Living Light و VIP
- Memory با consent، retention، export و حذف واقعی.
- Living Light بر اساس amplitude واقعی و با fallback کم‌مصرف.
- VIP entitlement از UI جدا؛ پرداخت واقعی فقط پس از تصمیم تجاری و بررسی محدودیت بازار/پرداخت.

### فاز دوازده — UI states و accessibility
- تمام مسیرهای اصلی loading/empty/error/offline/success و retry داشته باشند.
- contrast، screen reader، touch target، dynamic type و RTL/LTR بررسی شود.

### فاز سیزده — QA و release
- تست unit/integration/e2e، Android/iOS/web، backendها، offline و deep link.
- release build واقعی، نصب و upgrade روی دستگاه، crash monitoring و rollback plan.

### Sprint plan پیشنهادی
| Sprint | محدوده | معیار خروج |
|---|---|---|
| 1 | Git safety، baseline، Intro | وضعیت قابل بازتولید و Intro با تست‌های پلتفرمی |
| 2 | Design System و localization | tokenها و کامپوننت‌های پایه با RTL/LTR |
| 3 | Navigation و backend/auth contracts | routeهای واقعی و قراردادهای امن دو backend |
| 4 | Home، Explore و Soundscapes | flowهای واقعی و stateهای کامل |
| 5 | Create و Voice Studio | draft و job lifecycle قابل تست |
| 6 | Player، Sleep و Presence | playback پایدار و privacy برای voice/avatar |
| 7 | Memory، Light، VIP و Release QA | تست end-to-end و release candidate قابل نصب |

## ۱۶. مرجع بصری و ارائه‌ی محصول

- جهت هنری: **Persian Quiet Luxury / Dark Editorial / معماری ایرانی معاصر**؛ خانه‌ی ایرانی یک‌طبقه و حیاط‌دار با حوض مرکزی، ایوان و اتاق‌های پیرامونی.
- مسجد نصیرالملک فقط مرجع مطالعه‌ی نور صبح، شیشه‌ی رنگی، سایه و ریتم رنگ است؛ پلان، محراب، کتیبه یا تزئینات مذهبی آن کپی نشود.
- پالت پیشنهادی مرجع: Deep Night `#040D1C`، Midnight Navy `#071326`، Persian Navy `#102A4D`، Tile Blue `#153C62`، Turquoise `#42C6C3`، Soft Gold `#D6B36A`، Nasir Rose `#C98286` و Warm Cream `#EFE5D2`. رز فقط accent محدود نور باشد؛ رنگ غالب UI نیست.
- ارائه‌ی مفهومی ۱۱ اسلایدی، مرجع محصول و flow است؛ جایگزین بررسی کد یا معیار پذیرش نیست. محتوای آن: مدل خانه/فضا/قابلیت/محتوا، معماری اطلاعات پنج‌تب، ورود، Home، Explore، Create، Player/Sleep، Voice/Presence، Memory/Light/VIP و UI states.
- پیش از اعمال هر رنگ یا الگوی بصری، tokenهای واقعی موجود در کد را بررسی و از ایجاد دو منبع حقیقت برای theme جلوگیری کن.

## ۱۷. وضعیت مستندات و تاریخچه‌ی Git

مستندات فنی و handoff در همین شاخه نگهداری می‌شوند. commitهای قبلی که در گفتگوها به آن‌ها اشاره شده‌اند snapshot تاریخی‌اند؛ از جمله `411ea83` برای Intro و `9b958bd` برای master prompt. آن‌ها را آخرین HEAD فرض نکن. پیش از هر batch، branch head واقعی را از GitHub بگیر و SHA کامل را گزارش کن.

**این سند برنامه است، نه ادعای اجرای فازها.** هر Sprint فقط با شواهد کد، تست و build مربوطه بسته می‌شود.
