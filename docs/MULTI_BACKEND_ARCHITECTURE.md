# NAVAYI multi-backend architecture

NAVAYI یک اپ واحد و یک frontend واحد دارد، اما دو مسیر backend قابل انتخاب دارد:

```text
Global users                 → Supabase (Frankfurt / eu-central-1)
Eligible Iran-region users   → NAVAYI Regional API (Node.js / MySQL)
```

این دو مسیر از طریق یک قرارداد مشترک در Expo مصرف می‌شوند. صفحات نباید مستقیماً به Supabase یا provider منطقه‌ای وابسته شوند.

## Providerها

### Global: Supabase

Supabase برای کاربران بین‌المللی، Auth، Database، Storage و Edge Functions را ارائه می‌کند. اپ فقط URL و publishable key عمومی را می‌گیرد؛ service-role/secret key و هر secret دیگر فقط در backend باقی می‌ماند.

### Regional: NAVAYI Regional API روی Node.js/MySQL

مسیر منطقه‌ای روی Node.js API فعلی با MySQL/Drizzle اجرا می‌شود. adapter با `EXPO_PUBLIC_REGIONAL_API_BASE_URL` کار می‌کند و UI به implementation وابسته نیست. مسیر منطقه‌ای باید قبل از استفاده عمومی، با health check، احراز هویت، TLS، migration و آزمون دسترسی از داخل ایران تأیید شود.

## انتخاب مسیر

سه mode وجود دارد:

- `global`: همیشه Supabase
- `regional`: همیشه API منطقه‌ای؛ فقط برای override صریح و deployment کنترل‌شده
- `auto`: فعلاً Supabase جهانی

**قاعده مهم:** زبان رابط کاربری به‌تنهایی معیار محل استقرار یا صلاحیت شبکه‌ای کاربر نیست. کاربر فارسی‌زبان ممکن است خارج از ایران باشد و کاربر غیرفارسی‌زبان ممکن است داخل ایران باشد. بنابراین `auto` تا زمانی که یک eligibility result معتبر از سمت سرور و مسیر region آماده نشده، به Supabase جهانی می‌رود. هرگز فقط بر اساس locale، IP حدس‌زده‌شده یا زبان، کاربر را به Regional API نفرستید.

## Environment

```env
EXPO_PUBLIC_BACKEND_MODE=auto
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
EXPO_PUBLIC_REGIONAL_API_BASE_URL=
```

موارد زیر هرگز نباید در Expo یا اپ موبایل قرار بگیرند:

```text
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_SECRET_KEY
DATABASE_URL
OPENAI_API_KEY
TTS_PROVIDER_SECRET
PAYMENT_SECRET
```

## API contract مشترک

صفحات فقط از domain serviceها استفاده می‌کنند:

```text
AuthRepository
ProfileRepository
ContentRepository
LibraryRepository
AudioRepository
MemoryRepository
VipRepository
```

هر repository باید خروجی domain یکسان بدهد. برای مثال صفحه‌ی Library نباید بداند item از Supabase آمده یا API منطقه‌ای.

## ترتیب راه‌اندازی Regional

1. تنظیم URL و کلیدهای عمومی در environmentهای جداگانه.
2. استقرار Regional API روی Node.js/MySQL و اجرای migrationها.
3. health check عمومی و authenticated از شبکه‌های داخل ایران و خارج ایران.
4. یکسان‌سازی Auth/session و API contract با Supabase.
5. آزمون RLS/مالکیت داده در Supabase و مجوزهای معادل در Regional API.
6. اتصال Storage با signed URL و retention policy.
7. آزمون failover/timeout/retry و جلوگیری از تغییر provider در میانه‌ی session.
8. فعال‌کردن eligibility سمت سرور و سپس `auto` منطقه‌ای؛ تا آن زمان auto جهانی می‌ماند.

## وضعیت فعلی

- Supabase production در Frankfurt فعال است و Edge Function مستقل `navayi-content-api` مستقر شده است.
- قرارداد frontend برای Supabase و Regional API وجود دارد؛ اما health check واقعی Regional API و آزمون شبکه‌ای داخل ایران هنوز مدرک production ندارد.
- `resolveBackendRegion("auto", locale)` فعلاً مستقل از locale، `global` برمی‌گرداند.
- `navayi-content-api` در Supabase مستقر است، اما در پنجره‌ی لاگ بررسی‌شده invocation ثبت نشده؛ بنابراین deployment تأیید شده، نه end-to-end traffic.
- کاتالوگ صوتی و داده‌های تولیدشده هنوز خالی‌اند؛ Explore باید empty state واقعی نشان دهد.
- leaked-password protection در Supabase Auth خاموش است و باید از Auth settings فعال شود.
- Regional نباید برای کاربران واقعی فعال شود تا health check، احراز هویت و آزمون شبکه‌ای آن تأیید شود.
