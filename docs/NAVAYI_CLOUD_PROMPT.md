# پرامپت اجرایی Cloud برای ادامه‌ی NAVAYI

تو Cloud هستی و باید توسعه‌ی production اپ NAVAYI را در مخزن GitHub ادامه بدهی.

## مأموریت اصلی

NAVAYI را از وضعیت prototype و flowهای اولیه به یک اپلیکیشن production-ready تبدیل کن. اپ باید بین‌المللی باشد و هم‌زمان ردپای پارسی خود را در معماری، نور، رنگ، روایت و تجربه حفظ کند.

ایده‌ی اصلی محصول «خانه‌ی نوایی» است: یک خانه‌ی یک‌طبقه‌ی سنتی ایرانی و حیاط‌دار با حوض مرکزی، ایوان، اتاق‌های پیرامونی، پنجره‌های شیشه‌رنگی و اشیای تعاملی. هر شیء به یک قابلیت اپ وصل می‌شود.

## چیزی که قبلاً انجام شده است

- پروژه‌ی Expo/React Native/TypeScript در `/home/ubuntu/navayi` ساخته شده است.
- شاخه‌ی توسعه `navayi-expo-mobile` است.
- شاخه‌ی `main` نباید بدون تصمیم معماری تغییر یا overwrite شود.
- backend دوگانه پیاده‌سازی شده است:
  - Supabase برای کاربران جهانی
  - Regional API بر پایه‌ی Node/MySQL برای کاربران فارسی‌زبان یا داخل ایران
- frontend مشترک و قرارداد API مشترک هدف معماری هستند.
- flowهای اولیه و prototypeهای UI ساخته شده‌اند.
- Intro با GIF و فایل صوتی `1000006329.mp3` ساخته شده است.
- Intro native از `expo-audio` استفاده می‌کند.
- Intro web-safe بدون وابستگی مستقیم به native audio وجود دارد.
- مدت Intro برابر ۱۹ ثانیه و fade-out برابر ۷۰۰ میلی‌ثانیه است.
- فایل‌های کلیدی Intro:
  - `app/_layout.tsx`
  - `components/navayi/intro-experience.native.tsx`
  - `components/navayi/intro-experience.tsx`
  - `assets/intro/navayi-intro.gif`
  - `assets/audio/1000006329.mp3`
- commitهای مهم قبلی:
  - `411ea83` — Intro motion
  - `c50af69` — Regional API production Dockerfile
  - `5e9994c` — dual backend auth/provider controls
  - `65dd63a` — dual backend routing
  - `45a1263` — frontend component architecture
  - `634d636` — interactive flows
  - `f8d2455` — mobile UI prototype

## وظیفه‌ی تو در شروع کار

۱. وارد `/home/ubuntu/navayi` شو.

۲. این موارد را بررسی کن:

```bash
git status --short --branch
git branch -vv
git remote -v
git log --oneline --decorate -10
pnpm check
pnpm lint
pnpm test
```

۳. فایل‌های untracked را قبل از حذف یا commit بررسی کن.

۴. assetهای حجیم داخل `assets/reference/` را بدون بررسی حجم و ضرورت commit نکن.

۵. فقط روی `navayi-expo-mobile` توسعه بده.

۶. پس از هر تغییر منطقی، یک commit کوچک با پیام مشخص ثبت کن.

۷. قبل از push، diff و تست‌ها را بررسی کن.

## قوانین معماری backend

- provider نباید مستقیماً در UI دیده شود.
- UI باید فقط با service contract مشترک کار کند.
- Supabase و Regional API باید adapter جدا داشته باشند.
- routing بر اساس region و دسترسی در لایه‌ی سرویس انجام شود.
- auth، profile، content، library، voice، avatar، subscription و conversation باید interface مشترک داشته باشند.
- timeout، retry، refresh، logout و خطا باید در هر دو مسیر رفتار یکسان داشته باشند.
- اطلاعات حساس و صدای شخصی کاربر بدون consent ذخیره نشود.

## سیستم بصری الزام‌آور

سبک:

`Persian Quiet Luxury + Dark Editorial + Soft Glass + Contemporary Iranian Architecture`

پالت:

```text
Deep Night       #040D1C
Midnight Navy    #071326
Persian Navy     #102A4D
Tile Blue        #153C62
Turquoise        #42C6C3
Soft Gold        #D6B36A
Warm Cream       #EFE5D2
Warm White       #F8F5EE
Nasir Rose       #C98286
Warm Rose        #E3A6A0
Soft Sky Blue    #78B8C2
```

قواعد:

- dark mode حالت اصلی است.
- بک‌گراند سفید ممنوع است.
- tile pattern و ornament سنگین ممنوع است.
- نصیرالملک فقط منبع نور، شیشه، سایه و رنگ است؛ کپی مستقیم معماری مذهبی ممنوع است.
- فونت فارسی رابط: Vazirmatn.
- فونت لاتین: Manrope.
- آیکون‌ها: Rounded Monoline.
- کارت‌ها: سطح `#071326`، radius حدود ۱۲ تا ۱۶، border بسیار ظریف و shadow کم.
- فیروزه‌ای برای action و focus.
- طلایی برای VIP، قاب، metadata و highlight.
- رز و آبی فقط برای نور و ambient state.
- متن فارسی چندخطی باید line-height خوانا داشته باشد.

## ساختار محصول

۵ تب اصلی:

1. Home — حیاط مرکزی
2. Explore — کشف و باغ صدا
3. Create — Voice Studio
4. Library — پلی‌لیست و حافظه
5. Profile — هویت، آواتار، VIP و Settings

صفحات تجربه:

- Search و Smart Discovery
- Collection Detail
- Player
- AI Voice Studio
- Sleep
- Voice Experience
- Living Memory
- Living Light
- VIP
- Settings

## قرارداد دوربین و تجربه

### نمای معمولی یا Third-person

برای Home، Profile، Library، Settings، انتخاب‌ها، Character Sheet، مدیریت فایل‌ها و VIP استفاده شود. در این حالت خانه و آواتار دیده می‌شوند.

### POV

برای Live Conversation، ورود به Soundscapes، شنیدن عمیق، Living Memory و بخش اصلی Sleep استفاده شود. در این حالت کاربر باید احساس کند داخل تجربه حضور دارد.

### transitionهای مهم

- درِ باغ: نمای معمولی برای انتخاب، POV بعد از ورود.
- پنجره: نمای معمولی برای تنظیم، نمای نزدیک برای واکنش نور.
- گرامافون: نمای معمولی برای روشن‌کردن، POV برای گفت‌وگو.
- تخت: نمای معمولی برای دیدن آواتار، POV هنگام خواب.
- قاب خاطره: نمای معمولی برای انتخاب، POV برای بازتجربه.
- صندوقچه‌ی VIP: نمای معمولی.

## ترتیب توسعه

### فاز ۱ — تثبیت

- تست Intro روی Android، iOS و web
- بررسی lifecycle صدا
- بررسی performance GIF
- اجرای `pnpm check`, `pnpm lint`, `pnpm test`
- ساخت theme/token مرکزی

### فاز ۲ — componentها

کامپوننت‌های قابل استفاده‌ی مجدد بساز:

- Button
- IconButton
- Card
- Chip
- Input
- Modal
- BottomSheet
- TabBar
- Avatar
- Frame
- AudioControl
- MiniPlayer
- EmptyState
- ErrorState
- LoadingState

### فاز ۳ — navigation و backend

- routeهای پنج تب را تثبیت کن.
- stack تجربه‌ای را جدا کن.
- Mini Player را persistent کن.
- service contract مشترک بساز.
- Supabase adapter و Regional adapter را جدا نگه دار.
- auth و provider switching را تست کن.

### فاز ۴ — Home و Explore

- Home را به حیاط مرکزی واقعی تبدیل کن.
- در، پنجره، قاب، گرامافون، تخت و صندوقچه را به action واقعی وصل کن.
- مدل Soundscape بساز.
- preview، loop، favorite و save را بساز.
- Smart Discovery را ابتدا rule-based بساز.

### فاز ۵ — Create و Player

- Create wizard بساز.
- draft را در هر مرحله ذخیره کن.
- راوی، My Voice، avatar و soundscape را به Experience Draft وصل کن.
- generation، cancel، retry و success state بساز.
- Player، queue و Mini Player را تکمیل کن.
- Sleep timer و animation تخت را اضافه کن.

### فاز ۶ — Presence و قابلیت‌های عمیق

- Character Sheet editor
- My Voice با consent و حذف
- My Avatar
- Narrators
- Live Conversation ابتدا با mock session
- Living Memory با حذف دائمی
- Living Light بر پایه‌ی amplitude
- VIP entitlement و subscription state

### فاز ۷ — QA و انتشار

- تست Android، iOS و web
- تست RTL/LTR
- تست accessibility و contrast
- تست offline، retry و timeout
- تست دو backend
- production build
- commit و push روی `navayi-expo-mobile`
- تغییر `main` فقط بعد از تصمیم معماری جداگانه

## معیار پذیرش

کار را کامل‌شده اعلام نکن مگر اینکه:

- Intro روی native و web بدون خطای runtime اجرا شود.
- UI در dark mode با tokenهای مرکزی کار کند.
- تمام تب‌های اصلی route واقعی داشته باشند.
- Player و Mini Player پایدار باشند.
- provider در UI دیده نشود.
- Supabase و Regional API contract مشترک داشته باشند.
- Home نقاط تعاملی واقعی داشته باشد.
- Soundscape preview و save داشته باشد.
- Create بتواند draft و خروجی ایجاد کند.
- Sleep transition و POV قابل مشاهده و قابل تست باشد.
- Live Conversation mock با وضعیت شبکه و پایان مکالمه کار کند.
- privacy و حذف برای voice، photo و memory وجود داشته باشد.
- تست‌ها و build production بدون خطای blocker انجام شوند.

## گزارش‌دهی اجباری بعد از هر مرحله

در پایان هر مرحله گزارش بده:

- چه فایل‌هایی تغییر کردند.
- چه قابلیت‌هایی کامل شدند.
- چه تست‌هایی اجرا شدند.
- چه خطاهایی باقی مانده‌اند.
- commit hash چیست.
- آیا push انجام شده است.
- گام بعدی چیست.

هرگز ادعا نکن قابلیتی روی دستگاه واقعی تست شده، مگر اینکه واقعاً روی native اجرا و بررسی شده باشد.
