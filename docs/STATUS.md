# NAVAYI — وضعیت جاری (فایل زنده)

هر پنجره‌ی کاری با خواندن این فایل شروع و با به‌روزرسانی آن تمام می‌شود.

## آخرین baseline تأییدشده (اجرای واقعی، شاخه navayi-expo-mobile)
- pnpm check: موفق
- pnpm lint: موفق
- pnpm test: موفق (۲۹ تست موفق، ۱ رد‌شده)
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
