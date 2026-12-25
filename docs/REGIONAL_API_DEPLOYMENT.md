# استقرار Regional API پروژهٔ NAVAYI

## تصمیم معماری

مسیر regional با **Node.js + Express + MySQL/Drizzle** حفظ شده است. این مسیر مستقل از Supabase و Nhost است تا کاربران فارسی‌زبان بتوانند از API منطقه‌ای استفاده کنند و frontend فقط از قراردادهای adapter مشترک مصرف کند.

- Global: Supabase به‌صورت پیش‌فرض؛ Nhost فقط پشت feature flag اختیاری
- Regional: همین Node API مستقل
- Frontend: Expo/React Native با `AuthRepository`

Regional API در مهاجرت Global به Nhost تغییر نکرده است.

## آدرس عمومی فعلی

Deployment فعلی روی hosting عمومی WebDev با حالت `on_demand` قرار دارد:

```text
https://navayi-4zznjw9i.manus.space
```

متغیر لازم برای Expo:

```env
EXPO_PUBLIC_REGIONAL_API_BASE_URL=https://navayi-4zznjw9i.manus.space
```

## endpointهای بررسی‌شده

در بررسی آخر، هر دو endpoint زیر پاسخ `200 OK` داده‌اند:

```text
GET https://navayi-4zznjw9i.manus.space/api/health
GET https://navayi-4zznjw9i.manus.space/api/regional/health
```

Routeهای احراز هویت نیز در کد موجودند، اما برای جلوگیری از تغییر دادهٔ production، ثبت‌نام یا ورود واقعی روی محیط عمومی در این مرحله اجرا نشده است:

```text
GET  /api/regional/auth/session
POST /api/regional/auth/sign-up
POST /api/regional/auth/sign-in
POST /api/regional/auth/sign-out
```

## وضعیت repository و deployment

- `Dockerfile` production در ریشهٔ repository وجود دارد.
- entrypoint و routeهای health در پروژه موجودند.
- revision موفق گزارش‌شده برای deployment: `c50af69e5a1d1cffc82e0a9a41e4865f43d351f1`
- شاخهٔ توسعه: `navayi-expo-mobile`
- `main` نباید مستقیم تغییر کند.

## محدودیت رایگان و دسترسی کاربران داخل ایران

hosting فعلی رایگان/عمومی و قابل استفاده است، اما `on_demand` است؛ بنابراین ممکن است بعد از idle شدن به خواب برود و اولین درخواست با cold start پاسخ دهد. این وضعیت با «همیشه روشن و بدون محدودیت زمانی» یکسان نیست.

حالت `always_on` یا Reserved برای بی‌وقفه‌بودن در این محیط به membership/منابع پولی نیاز دارد و رایگان دائمی اعلام نمی‌شود. برای production حساس، باید uptime، دیتابیس، backup، دامنه و محدودیت دسترسی از داخل ایران جداگانه با تست واقعی کاربر بررسی شود.

Cloudflare Workers جایگزین مستقیم این deployment نیست، زیرا backend فعلی Node.js/Express و MySQL/Drizzle است و انتقال به Workers/D1 نیازمند بازطراحی معماری است.

## secretها

مقادیر زیر فقط روی server/runtime deployment قرار می‌گیرند و نباید در Expo یا `EXPO_PUBLIC_*` باشند:

```env
DATABASE_URL=mysql://user:password@host:3306/navayi
COOKIE_SECRET=<long-random-secret>
```

همچنین service-role key، کلید AI، TTS و payment secret نباید داخل bundle موبایل قرار بگیرند.

## commandهای استقرار مرجع

```bash
pnpm install --frozen-lockfile
pnpm exec drizzle-kit migrate
pnpm build
NODE_ENV=production pnpm start
```

## وضعیت فعلی

■ کد API و Dockerfile موجود است.

■ URL عمومی و دو health endpoint در بررسی قبلی `200 OK` بوده‌اند.

¤ احراز هویت production به‌دلیل ممنوعیت ایجاد دادهٔ آزمایشی روی محیط عمومی، فقط از نظر route و کد بررسی شده است.

□ تست دسترسی از چند شبکهٔ واقعی داخل ایران، uptime دائمی، backup و دیتابیس production هنوز انجام نشده است.
