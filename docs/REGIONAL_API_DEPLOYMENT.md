# NAVAYI Regional API deployment

## تصمیم نهایی

مسیر regional نهایی NAVAYI روی **Node.js API موجود + MySQL/Drizzle** اجرا می‌شود. این انتخاب به‌جای Appwrite یا PocketBase انجام شد تا frontend فقط یک قرارداد مشترک داشته باشد و تیم بتواند backend فعلی را مستقل از سرویس‌های خارجی deploy کند.

مسیرها:

- کاربران global: Supabase Auth و Supabase APIs
- کاربران regional: همین Node API با endpointهای `/api/regional/*`
- frontend: یک اپ Expo/React Native و یک `AuthRepository`

## Endpointهای regional

```text
GET  /api/regional/health
GET  /api/regional/auth/session
POST /api/regional/auth/sign-up
POST /api/regional/auth/sign-in
POST /api/regional/auth/sign-out
```

`sign-up` و `sign-in` از password hashing با `scrypt` استفاده می‌کنند. session با JWT امضاشده توسط `COOKIE_SECRET` ساخته می‌شود و secret هرگز وارد Expo نمی‌شود.

## استقرار

برای استقرار container روی WebDev یا هر Node host، `Dockerfile` ریشه‌ی پروژه entrypoint production را فراهم می‌کند. این environmentها باید در runtime تنظیم شوند:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=mysql://user:password@host:3306/navayi
COOKIE_SECRET=<long-random-secret>
```

سپس:

```bash
pnpm install --frozen-lockfile
pnpm exec drizzle-kit migrate
pnpm build
NODE_ENV=production pnpm start
```

در اپ Expo فقط URL عمومی API قرار می‌گیرد:

```env
EXPO_PUBLIC_REGIONAL_API_BASE_URL=https://regional-api.example.com
```

`SUPABASE_SERVICE_ROLE_KEY`، `DATABASE_URL`، `COOKIE_SECRET`، کلید AI، secret مربوط به TTS و payment secret نباید در Expo یا `EXPO_PUBLIC_*` قرار بگیرند.

## وضعیت فعلی

کد routeها، migration فیلد `passwordHash` و `Dockerfile` production در پروژه آماده است. migration managed database در محیط پروژه اجرا شده و endpoint عمومی health نیز تأیید شده است. publication container به‌دلیل نبود Dockerfile در نسخه‌ی قبلی شکست خورد؛ Dockerfile اکنون به branch و checkpoint بعدی اضافه می‌شود تا انتشار مجدد با قرارداد `/api/health` انجام شود.
