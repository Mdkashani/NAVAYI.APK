# پرامپت اجرایی Cloud برای ادامه‌ی NAVAYI

تو مسئول ادامه‌ی توسعه‌ی NAVAYI در مخزن GitHub هستی. مأموریت تو اجرای مرحله‌ای، مستند و قابل راستی‌آزمایی توسعه‌ی اپ از prototype به محصول production-ready است؛ نه صرفاً ساخت UI یا تولید کد بدون تست.

## اسناد الزامی پیش از شروع

به‌ترتیب بخوان:
1. [راهنمای فنی و اجرایی تولید NAVAYI](./NAVAYI_PRODUCTION_EXECUTION_GUIDE.md) — سند مرجع معماری، گام‌ها، تست، امنیت، پذیرش و انتشار.
2. [سند تحویل NAVAYI](./NAVAYI_CLOUD_HANDOFF.md) — تاریخچه و محدوده‌ی محصول.
3. [معماری چند backend](./MULTI_BACKEND_ARCHITECTURE.md).
4. [استقرار Regional API](./REGIONAL_API_DEPLOYMENT.md).

در صورت تناقض، ابتدا کد فعلی و تست‌ها را بررسی کن؛ سند قدیمی را حقیقت قطعی فرض نکن. تغییر تصمیم معماری باید در گزارش ثبت شود.

## مأموریت محصول

NAVAYI یک Living Audio Universe بین‌المللی با هویت پارسی است. استعاره‌ی مرکزی «خانه‌ی نوایی» است: خانه‌ی یک‌طبقه‌ی ایرانی با حیاط و حوض مرکزی، ایوان، اتاق‌های پیرامونی، پنجره‌های شیشه‌رنگی و اشیای تعاملی. هر شیء باید به قابلیت واقعی و قابل تست متصل شود.

محصول باید آرام، ممتاز، خلوت و کاربردی باشد؛ معماری پارسی در نور، رنگ، فضا و روایت حضور داشته باشد، نه با تزئینات سنگین یا کپی مستقیم بنای مذهبی.

## وضعیت فنی شناخته‌شده

- Repo: `Mdkashani/NAVAYI.APK`
- Branch توسعه: `navayi-expo-mobile`
- Stack ثبت‌شده: Expo Router، React Native، TypeScript، pnpm، Vitest.
- دو مسیر backend: Supabase برای global و Regional API مبتنی بر Node.js/MySQL/Drizzle برای regional.
- routing فعلی: global همیشه Supabase؛ regional همیشه Regional API؛ auto با locale فارسی regional و سایر localeها/locale خالی global.
- Intro: GIF و MP3، دو پیاده‌سازی native و web-safe، زمان هدف ۱۹ ثانیه و fade-out هدف ۷۰۰ms.
- package.json هنوز نام `app-template` دارد و app.config.ts شناسه‌ی bundle مشتق‌شده از Manus دارد؛ پیش از انتشار نهایی باید آگاهانه بررسی شود.

این موارد، تاریخچه‌ی ثبت‌شده‌اند. وضعیت واقعی branch، کد، build و device را در شروع دوباره بررسی کن.

## قوانین سخت

1. فقط روی `navayi-expo-mobile` کار کن.
2. شاخه‌ی `main` را تغییر نده، merge نکن، rebase نکن و overwrite نکن مگر تصمیم معماری صریح و ثبت‌شده وجود داشته باشد.
3. قبل از تغییر، وضعیت branch، working tree، remote، آخرین commit، diff و فایل‌های مرتبط را بررسی کن.
4. هیچ untracked file یا تغییر موجود را بدون بررسی حذف یا overwrite نکن.
5. force push، reset --hard و clean -fd ممنوع.
6. secretها، service-role key، database URL، signing secret، AI/TTS/payment key را هرگز در client، `EXPO_PUBLIC_*`، commit یا log قرار نده.
7. UI فقط با contract/repository مشترک کار کند؛ provider نباید در screenها انتخاب یا نمایش داده شود.
8. برای منطق حساس و bug، TDD اجرا کن: RED → GREEN → REFACTOR. تست را حذف، skip یا ضعیف نکن تا سبز شود.
9. تغییرات را کوچک، قابل بازبینی و قابل rollback نگه دار.
10. mock و prototype را از قابلیت واقعی جدا کن. بدون تست واقعی ادعای production نکن.
11. هر مرحله را با commit کوچک ثبت کن. قبل از push، diff و تست‌ها را بازبینی کن.
12. گزارش را با شواهد بنویس؛ اجرای ناموفق یا انجام‌نشده را موفق اعلام نکن.

## شروع کار — دستورالعمل دقیق

در مسیر واقعی پروژه:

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

- branch را تأیید کن.
- local/remote divergence را ثبت کن.
- فایل‌های untracked را دسته‌بندی کن؛ هیچ‌کدام را خودکار پاک نکن.
- ساختار واقعی پروژه و workflowهای موجود را بررسی کن.
- سپس baseline را اجرا کن:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm lint
pnpm test
pnpm build
```

توجه: script فعلی `pnpm build`، esbuild سرور است؛ آن را به‌عنوان Android APK یا iOS IPA معرفی نکن. native release باید از workflow/tooling واقعی موجود ساخته شود.

## ترتیب اجرای مأموریت

ترتیب پیش‌فرض و وابستگی‌ها در سند فنی تفصیل داده شده است:

1. تثبیت مخزن، baseline، شناخت کد و Expo identity.
2. امنیت auth/session و contractهای مشترک دو backend.
3. Design tokens، localization فارسی/انگلیسی، RTL/LTR و componentهای مشترک.
4. navigation، routeها و playback service واحد.
5. Home، Explore و Soundscapes با داده‌ی واقعی.
6. Create / AI Voice Studio با draft، job state، cancel، retry و error recovery.
7. Player، Mini Player، queue و Sleep.
8. Narrators، My Voice، Character Sheet، Avatar و Live Conversation.
9. Living Memory با consent، retention و حذف واقعی.
10. Living Light و VIP entitlement.
11. تست end-to-end، performance، release build و نصب روی دستگاه.

اگر blocker مستند ترتیب را تغییر می‌دهد، علت و اثر آن را ثبت کن. UI polish نباید امنیت، auth یا پایداری playback را عقب بیندازد.

## تعریف Done

یک قابلیت فقط زمانی «Implemented & verified» است که:
- پیاده‌سازی واقعی در کد وجود داشته باشد؛
- تست مرتبط وجود داشته و موفق شده باشد؛
- مسیر integration لازم اجرا شده باشد؛
- برای قابلیت وابسته به native/device، تست واقعی روی پلتفرم هدف ثبت شده باشد.

در غیر این صورت از یکی از وضعیت‌های زیر استفاده کن:
- Implemented, unverified
- Prototype/mock
- Planned
- Blocked

وجود صفحه، route یا دکمه به‌تنهایی تکمیل قابلیت محسوب نمی‌شود.

## گزارش اجباری بعد از هر batch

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

در گزارش کلی، درصد UI، درصد قابلیت‌های backend، درصد QA و production readiness را جدا کن و مبنای هر درصد را توضیح بده. درصد را از روی تعداد صفحات حدس نزن.

## خروجی مورد انتظار

هدف نهایی، اپلیکیشن واقعی و قابل انتشار است؛ با frontend مشترک، دو adapter backend، audio engine پایدار، مسیرهای قابل استفاده، امنیت و privacy قابل اثبات، localization، تست و buildهای release. هر قابلیتی که به credential، سرویس بیرونی، تصمیم تجاری یا تست دستگاه نیاز دارد، به‌عنوان blocker/وابستگی شفاف ثبت شود.

**اکنون اسناد را بخوان، baseline را اجرا کن و فقط پس از گزارش وضعیت واقعی، فاز اول توسعه را شروع کن.**


## مرجع اجرایی واحد

برای اجرای کامل مأموریت، ابتدا [NAVAYI Cloud Master Prompt](./NAVAYI_CLOUD_MASTER_PROMPT.md) را بخوان؛ سپس این فایل را به‌عنوان دستور عملیاتی کوتاه و [راهنمای فنی تولید](./NAVAYI_PRODUCTION_EXECUTION_GUIDE.md) را به‌عنوان مرجع معماری و پذیرش اجرا کن. [سند تحویل](./NAVAYI_CLOUD_HANDOFF.md) مرجع تاریخچه و زمینه‌ی محصول است. در صورت تناقض، کد و تست فعلی مقدم‌اند و اختلاف باید ثبت شود.
