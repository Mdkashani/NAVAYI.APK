# NAVAYI — وضعیت جاری (فایل زنده)

هر پنجره‌ی کاری با خواندن این فایل شروع و با به‌روزرسانی آن تمام می‌شود.

## آخرین baseline تأییدشده (اجرای واقعی، شاخه navayi-expo-mobile)
- pnpm check: موفق
- pnpm lint: موفق
- pnpm test: موفق (۳۳ تست موفق، ۱ ردشده؛ ۲۹ مورد پیش از افزودن تست‌های دوربین)
- آخرین CI تأییدشده: اجرای 50770980649 برای commit 073c72e (check، lint، test، expo export وب موفق)
- native (Android/iOS): تست نشده

## سند حاکم در تعارض
docs/NAVAYI_CLOUD_ROLE_AND_INSPIRATION.md (خانه‌ی یک‌طبقه‌ی سنتی ایرانی)

## چک‌لیست
- ■ بررسی مخزن و baseline
- ■ سند نقش Cloud و یادداشت الهام
- ■ CI روی GitHub (نتیجه‌ی اولین اجرا هنوز بررسی نشده)
- ■ tokens مرکزی با پالت Nasir (COLORS در constants/navayi.ts، MOTION و CameraMode در tokens.ts)
- ■ Home به‌صورت حیاط‌خانه با ۹ شیء تعاملی (components/navayi/courtyard-house.tsx)
- ¤ Design System: کامپوننت‌های Card/Chip/Input/Modal/BottomSheet/EmptyState هنوز مانده
- □ Navigation، backend contract، Explore، Create، Player، Presence، QA
- ☆ Design System و Home

## بلوک مرحله ۱ — Tokens و Home
- عامل: Cloud؛ شاخه: navayi-expo-mobile؛ SHA مبنا: c961c61
- تست‌ها: check، lint، test (۲۹ موفق)، expo export --platform web و git diff --check همه موفق (اجرای محلی)
- تست‌نشده: Android، iOS و دستگاه واقعی؛ انیمیشن گذار POV فقط در سطح کد بررسی شده
- محدودیت: نمای خانه فعلاً طرح‌واره‌ی Layout است؛ تصویر نهایی سه‌رخ/cutaway هنوز نیامده؛ پنجره فقط نور را عوض می‌کند و صفحه‌ی جدا ندارد
- راهنمای مسیر: پنجره=تغییر نور، درِ باغ=Explore (POV)، دیوار خاطره=Memory (POV)، تخت=Sleep (POV)، گرامافون=Voice (POV)، کتابخانه=Library، قاب‌ها و میز=Create، صندوقچه=VIP

## گام بعدی
کامپوننت‌های Design System باقی‌مانده، سپس Navigation و Mini Player پایدار.

## بلوک مرحله ۲ — پاسخ به بازبینی مستقل ChatGPT (commit 073c72e)
- ۱ (تکرار tap و race): انجام شد. components/navayi/camera-transition.ts + tests/camera-transition.test.ts (۴ تست: یک بار navigate، نادیده‌گرفتن tapهای سریع، لغو هنگام unmount، اجرای دوباره). تست رندر RN وجود ندارد؛ فقط منطق خالص تست شده.
- ۲ (گذار دوربین): فقط پرده‌ی تیره است و در کد صراحتاً «PROTOTYPE» علامت خورده؛ حرکت واقعی دوربین ساخته نشده.
- ۳ (Living Light): پنجره فقط چرخه‌ی رنگ محلی است (prototype)؛ به amplitude صدا وصل نیست.
- ۴ (نگاشت اشیا): تصمیم مالک لازم است. «قاب‌ها = Narrators» فعلاً به تب Create می‌رود چون انتخاب راوی آنجاست؛ صفحه‌ی مستقل Narrators وجود ندارد.
- ۶ (Design System): Card، Chip، Input، Modal، BottomSheet، EmptyState و تست RTL/LTR هنوز انجام نشده‌اند.
- ۷ (دستگاه): Android/iOS تست نشده است.
- مرجع بصری لوگو: ویدئوی VID_20261214_071121_049_bsl.mp4 (۱۸٫۱ ثانیه، 1440x2560، دارای صدا) فقط رونمایی لوگو روی کاغذ کرم است؛ خانه و حرکت دوربین ندارد. پس‌زمینه‌ی کرم Intro با همین ویدئو هماهنگ است.

## بلوک مرحله ۳ — تصمیم‌های مالک و ماه‌لوگو
- تصمیم مالک (۲۰۲۶-۱۲-۲۱): پس‌زمینه‌ی کرم Intro می‌ماند؛ فقط لوگو و حرکتش دیده شود. بعد از لودینگ، لوگو داخل ماه اپ می‌نشیند و رنگ ماه همان کرم است.
- تصمیم مالک: نگاشت اشیای خانه را Cloud تعیین کند. تصمیم: «قاب‌ها = Narrators» به تب Create می‌رود (انتخاب راوی همان‌جاست)؛ در فاز Presence بخش Narrators جدا داخل Create/Profile ساخته می‌شود.
- انجام شد: components/navayi/moon-logo.tsx (ماه کرم با لوگو و ورود نرم) در Home؛ assets/brand/navayi-logo.png.
- لوگو: assets/brand/navayi-logo.png از فایل لوگوی ارسالی مالک (webp، ۲۷۵۲×۱۵۳۶) بریده و دایره‌ای شد (۵۶۰ پیکسل)؛ واترمارک گوشه خارج از برش است. برای چاپ/استور فایل اصلی بدون واترمارک لازم است.
- تست‌نشده: Android، iOS و دستگاه واقعی. حرکت واقعی «ورود لوگو به ماه» از Intro به Home ساخته نشده؛ فقط ورود نرم در Home وجود دارد.

## بلوک مرحله ۴ — Design System (بخش اول)
- عامل: Cloud؛ SHA مبنا: f576d3d
- فایل‌ها: components/navayi/design-system.tsx (Card، Chip، Input، NavayiModal، BottomSheet، StatePanel برای loading/empty/error)، lib/text-direction.ts، tests/text-direction.test.ts
- تست: check، lint، expo export وب و ۳۷ تست موفق (اجرای محلی). تست رندر RN/RTL واقعی نداریم؛ فقط منطق تشخیص جهت متن (۴ تست) تست شده است.
- Input بر اساس اولین حرف قوی (فارسی/لاتین) جهت متن را تعیین می‌کند؛ رفتار روی دستگاه تست نشده.
- هنوز در صفحه‌ها استفاده نشده‌اند؛ مرحله‌ی بعد جایگزینی در Library، Create و Settings.
- Avatar، Frame، AudioControl و TabBar سفارشی هنوز مانده‌اند.

## بلوک مرحله ۵ — Mini Player پایدار
- عامل: Cloud؛ SHA مبنا: 4740f2d
- فایل‌ها: lib/player-store.ts، lib/mini-player-placement.ts، components/navayi/global-mini-player.tsx، app/_layout.tsx، app/player.tsx، حذف MiniPlayer تکراری از ۴ تب، tests/player-store.test.ts
- رفتار: یک Mini Player در Root Layout؛ بالای تب‌بار در ۵ تب، پایین صفحه در VIP و Settings، پنهان در Player، Sleep، Voice، Memory (POV) و هنگام Intro؛ با بازشدن Player فعال می‌شود.
- تست: check، lint (بدون خطا/هشدار)، expo export وب و ۴۵ تست موفق (اجرای محلی). تست‌ها فقط منطق store و محل نمایش را می‌پوشانند.
- هنوز نیست: پخش صدای واقعی (فقط وضعیت UI)، deep link، رفتار دکمه‌ی Back در Android، تست روی دستگاه.

## بلوک مرحله ۶ — deep link، Back و route fallback
- عامل: Cloud؛ SHA مبنا: b2661f7
- فایل‌ها: app.config.ts (scheme دوگانه: scheme قدیمی OAuth + navayi، و intent filter اندروید)، app/(tabs)/_layout.tsx (backBehavior=initialRoute)، app/+not-found.tsx
- نمونه لینک‌ها (فقط در تنظیمات و کد؛ روی دستگاه تست نشده): navayi://player ، navayi://sleep ، navayi://explore
- تست: check، lint، ۴۵ تست، expo export وب (مسیر +not-found ساخته شد)، git diff --check؛ همه محلی.
- تست‌نشده: رفتار Back در Android، باز شدن لینک روی دستگاه.
- تصمیم مالک لازم: شناسه‌ی بسته (bundle id / package) هنوز مقدار قالب `space.manus...` است. تغییرش پیش از انتشار الزامی است ولی روی OAuth و buildها اثر دارد؛ بدون تصمیم تغییر نکرد.

## بلوک مرحله ۷ — بررسی مرزها (۲۰۲۶-۱۲-۲۵)
- HEAD شاخه: 99a2726؛ CI پنج اجرای آخر: موفق (آخرین: 51059794016).
- expo-audio ~58.0.12 نصب است و فقط در Intro استفاده شده؛ در Player واقعی نیست.
- PRهای باز ChatGPT: #5 (backend)، #8 (موتور صوتی)، #9 (Library+صحنه‌ی سه‌بعدی)، #10، #13، #14، #4 (بازبینی). هیچ‌کدام ادغام نشده.
- هم‌پوشانی: PR #8 با کار Cloud روی Mini Player/Player؛ PR #9 با Home و صحنه‌ی خانه. بنا بر قاعده‌ی عدم دوباره‌کاری، Cloud موتور صوتی را موازی پیاده نکرد و منتظر تصمیم مالک است.
- A1 تا A5 فقط ChatGPT؛ Cloud وارد نمی‌شود.
- سند طراحی خانه: docs/house/NAVAYI_HOUSE_DESIGN.md (پیش‌نویس ۱).

## بلوک مرحله ۸ — تصمیم معماری خانه و قرارداد Living Light (۲۰۲۶-۱۲-۲۵)
- پایه: 8d7dd32؛ CI آن موفق (51732870324). PR #8=0fe52d6، PR #9=36530e8، هر دو باز.
- فایل‌ها: lib/house/living-light.ts، tests/living-light.test.ts، docs/house/LIVING_LIGHT_CONTRACT.md، docs/house/NAVAYI_HOUSE_DESIGN.md (پیش‌نویس ۲).
- تست محلی: check و lint بدون خطا؛ test: 50 موفق، 1 رد‌شده. Build وب در این مرحله اجرا نشد (فقط منطق خالص و سند).
- وابستگی: موتور PR #8 سطح صدا ندارد (درخواست به ChatGPT ثبت شد).
- دستگاه: هیچ اجرای Android/iOS/ژیروسکوپ/Galaxy A16 انجام نشده.

## بلوک مرحله ۹ — رجیستری اتاق‌ها و تعیین‌کننده‌ی حالت صفحه (۲۰۲۶-۱۲-۲۶)
- فایل‌ها: lib/house/rooms.ts، tests/rooms.test.ts. منطق خالص؛ هنوز به صفحه‌ها وصل نیست.
- تست: 54 موفق، 1 ردشده؛ check و lint بدون خطا. Build وب اجرا نشد.
- Loading/Empty/Error/Success در UI اتاق‌ها هنوز پیاده نشده؛ فقط تعیین‌کننده‌ی حالت آماده است.
- دستگاه: اجرا نشده.
