# NAVAYI multi-backend architecture

NAVAYI یک اپ واحد و یک frontend واحد دارد، اما دو مسیر backend قابل انتخاب دارد:

```text
English / global users       → Supabase
Persian / regional users     → NAVAYI Regional API
```

این دو مسیر از طریق یک قرارداد مشترک در Expo مصرف می‌شوند. صفحات نباید مستقیماً به Supabase یا provider منطقه‌ای وابسته شوند.

## Providerها

### Global: Supabase

Supabase برای کاربران بین‌المللی، Auth، Database، Storage و Realtime را ارائه می‌کند. Expo فقط URL و `anon key` عمومی را می‌گیرد؛ service-role key و هر secret دیگر فقط در backend باقی می‌ماند.

### Regional: NAVAYI Regional API روی Node.js/MySQL

مسیر نهایی منطقه‌ای روی Node.js API فعلی با MySQL/Drizzle اجرا می‌شود. Appwrite و PocketBase به‌عنوان گزینه‌های آینده کنار گذاشته نشده‌اند، اما برای نسخه‌ی فعلی انتخاب نمی‌شوند تا auth، session و migrationها تحت کنترل مستقیم NAVAYI باشند. adapter با `EXPO_PUBLIC_REGIONAL_API_BASE_URL` کار می‌کند و UI به implementation وابسته نیست.

## انتخاب مسیر

سه mode وجود دارد:

- `global`: همیشه Supabase
- `regional`: همیشه API منطقه‌ای
- `auto`: اگر locale با `fa` شروع شود regional، در غیر این صورت global

`auto` از IP geolocation استفاده نمی‌کند؛ چون ممکن است کاربر فارسی‌زبان خارج از ایران باشد یا کاربر انگلیسی‌زبان داخل ایران. در مرحله‌ی بعد Settings باید اجازه‌ی override صریح به کاربر بدهد.

## Environment

فایل `.env.example` فقط نام متغیرها را نشان می‌دهد:

```env
EXPO_PUBLIC_BACKEND_MODE=auto
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_REGIONAL_API_BASE_URL=
```

موارد زیر هرگز نباید در Expo قرار بگیرند:

```text
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
OPENAI_API_KEY
TTS_PROVIDER_SECRET
PAYMENT_SECRET
```

## API contract مشترک

مرحله‌ی اول فقط transport و health check را استاندارد می‌کند. در مرحله‌ی بعد domain repositoryهای زیر روی هر دو adapter ساخته می‌شوند:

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

## ترتیب پیاده‌سازی

1. تنظیم URL و public keys در environmentهای جداگانه.
2. اجرای migration و استقرار Regional API روی Node.js/MySQL.
3. ساخت Auth repository با session persistence برای هر provider.
4. ساخت Profile و Preferences repository.
5. ساخت Content و Library repository.
6. اتصال Storage با signed URL و retention policy.
7. اتصال Player به audio URL واقعی.
8. اتصال TTS، Living Memory و VIP فقط از backend امن.
9. اضافه‌کردن provider override به Settings.

## وضعیت فعلی

client، factory، AuthRepository مشترک، endpointهای auth منطقه‌ای و provider override ذخیره‌شونده در Settings ساخته شده‌اند. به‌دلیل نداشتن credentials واقعی و دامنه‌ی production، migration و health check production هنوز از این Sandbox اجرا نشده‌اند. UI محتوایی فعلی همچنان با داده‌ی prototype کار می‌کند و بعد از آماده‌شدن repositoryهای domain می‌تواند بدون تغییر اساسی به backend متصل شود. جزئیات استقرار در `docs/REGIONAL_API_DEPLOYMENT.md` است.
