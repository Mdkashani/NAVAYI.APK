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

### Regional: NAVAYI Regional API

مسیر منطقه‌ای یک API مستقل است که می‌تواند روی backend Node.js فعلی، Appwrite self-hosted یا PocketBase + API adapter اجرا شود. در کد فعلی، adapter آن با `EXPO_PUBLIC_REGIONAL_API_BASE_URL` کار می‌کند تا انتخاب محصول بین Appwrite و PocketBase به UI وابسته نشود.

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
2. ساخت Auth repository با session persistence برای هر provider.
3. ساخت Profile و Preferences repository.
4. ساخت Content و Library repository.
5. اتصال Storage با signed URL و retention policy.
6. اتصال Player به audio URL واقعی.
7. اتصال TTS، Living Memory و VIP فقط از backend امن.
8. اضافه‌کردن provider override به Settings.

## وضعیت فعلی

در این مرحله client و factory ساخته شده‌اند، اما به‌دلیل نداشتن credentials واقعی، هیچ request production اجرا نمی‌شود. UI فعلی همچنان با داده‌ی prototype کار می‌کند و بعد از آماده‌شدن contract می‌تواند بدون تغییر اساسی به repositoryها متصل شود.
