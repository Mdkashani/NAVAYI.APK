# سند تحویل حرفه‌ای NAVAYI برای ادامه‌ی توسعه

این سند تاریخچه و محدوده‌ی محصول را ثبت می‌کند. دستور شروع Cloud در [`NAVAYI_CLOUD_PROMPT.md`](./NAVAYI_CLOUD_PROMPT.md) و نقشه‌ی فنی/اجرایی مرحله‌به‌مرحله در [`NAVAYI_PRODUCTION_EXECUTION_GUIDE.md`](./NAVAYI_PRODUCTION_EXECUTION_GUIDE.md) قرار دارد. Cloud باید هر سه سند را پیش از توسعه مطالعه کند؛ راهنمای فنی جدید مرجع مراحل، تست، امنیت، معیار پذیرش و انتشار است.

> **توجه به تازگی اطلاعات:** وضعیت Git، فایل‌های untracked، commitها، CI و تست‌های ذکرشده در بخش‌های بعدی snapshotهای تاریخی‌اند. آن‌ها را وضعیت زنده فرض نکن. پیش از هر تغییر، branch و working tree و آخرین commit را از GitHub و محیط اجرایی دوباره بررسی کن. فقط شاخه‌ی `navayi-expo-mobile` مجاز به توسعه است؛ `main` بدون تصمیم معماری تغییر نکند.

## ۱. خلاصه‌ی اجرایی

NAVAYI یک اپلیکیشن صوتی و تجربه‌محور بین‌المللی است. محصول باید برای بازار جهانی ساخته شود، اما زبان بصری، روایت، معماری و منطق تجربه‌ی آن ردپای پارسی داشته باشد.

ایده‌ی مرکزی محصول «خانه‌ی نوایی» است: یک خانه‌ی معاصر ایرانی که هر اتاق، پنجره، در، قاب عکس و صندوقچه‌ی آن به یک قابلیت اپلیکیشن وصل می‌شود. کاربر فقط بین صفحات جابه‌جا نمی‌شود؛ در یک جهان صوتی شخصی‌شده حرکت می‌کند.

محصول دو مسیر backend دارد:

- کاربران جهانی: Supabase
- کاربران فارسی‌زبان یا داخل ایران: Regional API مستقل بر پایه‌ی Node/MySQL
- frontend: یک Expo/React Native مشترک
- قرارداد API: یک قرارداد مشترک برای هر دو مسیر

هدف معماری این نیست که بازار جهانی حذف شود. هدف این است که محصول در هر دو محیط قابل استفاده بماند.

## ۲. وضعیت مخزن و شاخه‌ها

مسیر پروژه:

`/home/ubuntu/navayi`

مخزن GitHub:

`https://github.com/Mdkashani/NAVAYI.APK`

شاخه‌ی فعال:

`navayi-expo-mobile`

وضعیت آخر بررسی‌شده:

```text
## navayi-expo-mobile...github/navayi-expo-mobile
?? assets/reference/
?? docs/INSPIRATION_NOTES.md
?? docs/NAVAYI_SLIDES_HANDOFF.md
?? docs/NAVAYI_CLOUD_HANDOFF.md
```

آخرین commit شاخه‌ی Expo:

`411ea83 Add 19-second NAVAYI intro motion`

commitهای مهم قبلی:

- `c50af69 Add production Dockerfile for regional API`
- `5e9994c Complete dual backend auth and provider controls`
- `65dd63a Add dual backend routing for NAVAYI`
- `45a1263 Document NAVAYI frontend component architecture`
- `634d636 Complete NAVAYI interactive flows`
- `f8d2455 Build NAVAYI mobile UI prototype`
- `259c02e Initial project scaffold`

`main` همچنان شاخه‌ی معماری قبلی و backend است. آن را بدون تصمیم صریح overwrite نکن.

فایل‌های مستنداتی و reference فعلی در worktree ممکن است هنوز commit نشده باشند. قبل از commit نهایی، باید آن‌ها را بررسی، دسته‌بندی و در صورت تأیید به شاخه‌ی `navayi-expo-mobile` اضافه کنی.

## ۳. فناوری‌ها و قرارداد اجرایی

پروژه با Expo Router، React Native و TypeScript ساخته شده است.

نسخه‌ها و ابزارهای اصلی از `package.json`:

- Expo: `~58.0.26`
- Expo Router: `~58.0.32`
- React Native: `0.88.1`
- React: `19.3.0`
- TypeScript: `~6.0.3`
- Supabase JS: `^2.120.0`
- TanStack React Query: `^5.90.12`
- tRPC client/server: `11.7.2`
- Axios: `^1.13.2`
- Drizzle ORM و Drizzle Kit
- MySQL2
- NativeWind و Tailwind CSS
- Expo Audio، Expo Image، Expo Video، Expo Notifications، Expo Haptics
- React Native Reanimated، Gesture Handler، Safe Area Context
- Vitest برای تست

فرمان‌های مهم:

```bash
pnpm dev
pnpm dev:server
pnpm dev:metro
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm android
pnpm ios
pnpm qr
```

نام package فعلاً `app-template` است. در صورت تصمیم برای انتشار واقعی، آن را به نام محصول یا نام فنی نهایی تغییر بده؛ این کار باید با بررسی Expo config، bundle identifier و تنظیمات build انجام شود.

## ۴. کارهایی که تا الان در کد انجام شده است

### ۴.۱. اسکلت اولیه و UI Prototype

اسکلت اولیه‌ی Expo/React Native ایجاد شده و flowهای تعاملی اولیه‌ی NAVAYI ساخته شده‌اند. پروژه از Expo Router استفاده می‌کند و routeهای اصلی در ساختار اپ تعریف شده‌اند.

commit مرتبط:

`f8d2455 Build NAVAYI mobile UI prototype`

### ۴.۲. معماری کامپوننت‌های frontend

ساختار کامپوننت‌های frontend مستند شده و برای بخش‌های NAVAYI مسیر توسعه مشخص شده است.

commit مرتبط:

`45a1263 Document NAVAYI frontend component architecture`

### ۴.۳. flowهای تعاملی

بخش مهمی از flowهای اولیه‌ی تعاملی ساخته شده است.

commit مرتبط:

`634d636 Complete NAVAYI interactive flows`

### ۴.۴. backend دوگانه

routing دوگانه برای انتخاب provider و backend اضافه شده است. کنترل provider و authentication دو مسیر نیز تکمیل شده‌اند.

commitهای مرتبط:

`65dd63a Add dual backend routing for NAVAYI`

`5e9994c Complete dual backend auth and provider controls`

### ۴.۵. Regional API

برای backend منطقه‌ای، production Dockerfile اضافه شده است.

commit مرتبط:

`c50af69 Add production Dockerfile for regional API`

backend منطقه‌ای برای دسترسی کاربران داخل ایران طراحی شده است و نباید به‌عنوان جایگزین کامل Supabase برای کل بازار استفاده شود.

### ۴.۶. Intro موشن ۱۹ ثانیه‌ای

Intro با GIF و موسیقی اختصاصی NAVAYI پیاده‌سازی شده است.

فایل‌های asset:

```text
assets/intro/navayi-intro.gif
assets/audio/1000006329.mp3
```

کامپوننت native:

```text
components/navayi/intro-experience.native.tsx
```

کامپوننت web-safe:

```text
components/navayi/intro-experience.tsx
```

اتصال به root layout:

```text
app/_layout.tsx
```

رفتار فعلی:

- طول Intro: ۱۹ ثانیه
- پخش صدا با `expo-audio` در native
- توقف صدا هنگام پایان یا unmount
- fade-out در ۷۰۰ میلی‌ثانیه‌ی آخر
- پخش صدا در حالت silent با `playsInSilentMode: true`
- نسخه‌ی web-safe بدون وابستگی مستقیم به native audio

مقادیر اصلی فایل native:

```ts
const INTRO_DURATION_MS = 19_000;
const FADE_OUT_MS = 700;
```

در `app/_layout.tsx`:

```tsx
const [showIntro, setShowIntro] = useState(true);

const handleIntroFinish = useCallback(() => {
  setShowIntro(false);
}, []);
```

`IntroExperience` بعد از Stack render می‌شود و تا پایان خود روی صفحه قرار دارد.

### ۴.۷. Root layout و providerها

`app/_layout.tsx` اکنون این مسئولیت‌ها را دارد:

- import کردن global CSS
- ایجاد QueryClient
- ایجاد tRPC client
- قراردادن اپ داخل `GestureHandlerRootView`
- قراردادن اپ داخل `SafeAreaProvider`
- پشتیبانی از web safe-area
- فعال‌سازی ThemeProvider
- پنهان‌کردن header پیش‌فرض Expo Router
- اتصال Intro
- تنظیم StatusBar روشن

قبل از تغییر Root Layout، سازگاری native و web را حفظ کن.

## ۵. زبان بصری و UI/UX نهایی

### ۵.۱. نام سبک

سبک کلی:

**Persian Quiet Luxury + Dark Editorial + Soft Glass + Contemporary Iranian Architecture**

این سبک نباید به یک UI تزئینی و شلوغ تبدیل شود. معماری ایرانی باید در فضا، نور، رنگ، قاب‌بندی و ریتم دیده شود؛ نه با تکرار کاشی‌کاری و ornamentهای سنگین.

### ۵.۲. فضای احساسی

اپ باید این حس‌ها را منتقل کند:

- شب آرام
- خلوت شخصی
- اعتماد
- کیفیت صوتی
- نور نرم
- کشف تدریجی
- صمیمیت
- حضور انسانی
- لوکس‌بودن بدون تجمل پرسر‌و‌صدا

از رنگ‌های نئونی، کارت‌های بیش از حد رنگی، gradientهای تند و glassmorphism شفاف و بی‌قاعده استفاده نکن.

### ۵.۳. پالت رنگ

```text
Deep Night       #040D1C   پس‌زمینه‌ی اصلی
Midnight Navy    #071326   سطح کارت و پنل
Persian Navy     #102A4D   جداکننده و عمق
Tile Blue        #153C62   مسیر ثانویه و ساختار
Turquoise        #42C6C3   action اصلی، focus و state فعال
Soft Gold        #D6B36A   VIP، metadata و highlight
Warm Cream       #EFE5D2   متن اصلی
Warm White       #F8F5EE   متن روشن و accent روشن
Nasir Rose       #C98286   نور محیطی محدود
Warm Rose        #E3A6A0   نور لطیف و حالت احساسی
Soft Sky Blue    #78B8C2   نور آرام و soundscape
```

قاعده‌ی استفاده:

- پس‌زمینه همیشه عمیق و تیره بماند.
- فیروزه‌ای برای action و focus استفاده شود.
- طلایی برای VIP، metadata، قاب‌ها و کیفیت ویژه استفاده شود.
- رز و آبی آسمانی فقط برای نور، ambient state و soundscape باشند.
- متن اصلی باید Warm Cream یا Warm White باشد.
- کنتراست در dark mode اولویت دارد.

### ۵.۴. تایپوگرافی

برای اپ:

- لاتین: Manrope
- فارسی: Vazirmatn
- عنوان‌های مفهومی یا presentation: Markazi Text
- متن‌های ساختاری فارسی در دک: Noto Sans Arabic

قاعده‌ی متن:

- عنوان‌ها کوتاه باشند.
- body copy مستقیم و آرام باشد.
- از متن‌های طولانی روی کارت‌ها پرهیز شود.
- متن فارسی در حالت چندخطی line-height مناسب داشته باشد.
- اعداد، نام قابلیت‌ها و عبارت‌های لاتین در RTL باید ترتیب خوانا داشته باشند.

### ۵.۵. آیکون‌ها

سبک آیکون:

- Rounded Monoline
- stroke یکنواخت
- گوشه‌های نرم
- رنگ تک‌تن
- بدون آیکون‌های سه‌بعدی شلوغ در UI اصلی

آیکون باید عملکرد را توضیح دهد، نه اینکه فقط تزئین باشد.

### ۵.۶. کارت‌ها و پنل‌ها

مشخصات پیشنهادی:

- fill: `#071326`
- border: طلایی با opacity حدود ۲۰٪
- radius: حدود ۱۲ تا ۱۶
- accent bar فیروزه‌ای روی لبه‌ی بالا برای کارت‌های فعال
- padding کافی برای متن فارسی
- shadow بسیار نرم و محدود

از کارت‌های متراکم با چندین badge و CTA هم‌زمان پرهیز کن.

### ۵.۷. navigation

پنج تب اصلی باید ثابت، قابل پیش‌بینی و کم‌اصطکاک باشند:

1. Home — خانه و حیاط مرکزی
2. Explore — کشف و باغ صدا
3. Create — ساخت تجربه و Voice Studio
4. Library — ذخیره، پلی‌لیست و حافظه
5. Profile — هویت، آواتار، VIP و تنظیمات

در موبایل، bottom tab bar باید ساده و کم‌ارتفاع باشد. صفحه‌ی Home نباید با bottom navigation رقابت بصری کند.

## ۶. شرح کامل صفحات و رفتار مورد انتظار

### ۶.۱. Intro

محتوا:

- GIF لوگوموشن
- پس‌زمینه‌ی سرمه‌ای یا رنگ متناسب با asset
- موسیقی `1000006329.mp3`
- transition آرام به Home

باید بررسی شود:

- Intro در native دقیقاً ۱۹ ثانیه بماند.
- در web صدا باعث خطای runtime نشود.
- در برگشت از background دوباره‌ی ناخواسته پخش نشود.
- روی دستگاه‌های ضعیف، GIF باعث افت شدید فریم نشود.
- assetها به‌درستی در build native bundle شوند.

### ۶.۲. Entry و Authentication

مسیر پیشنهادی:

Intro → انتخاب زبان/منطقه → onboarding کوتاه → ورود یا guest → Home

باید شامل این موارد باشد:

- انتخاب زبان
- تشخیص یا انتخاب region
- تصمیم provider بر اساس region و دسترسی
- ورود با Supabase برای مسیر جهانی
- ورود با Regional API برای مسیر منطقه‌ای
- حالت guest با محدودیت مشخص
- خطای قابل فهم برای عدم دسترسی

کاربر نباید provider فنی را به‌عنوان تصمیم پیچیده ببیند. UI باید ساده باشد و routing در لایه‌ی سرویس انجام شود.

### ۶.۳. Home

Home باید حیاط مرکزی خانه باشد.

عناصر:

- آواتار کاربر
- وضعیت فعلی یا mood
- پنجره‌ی Living Light
- درِ Soundscapes
- اتاق Player
- قاب راوی‌ها
- صندوقچه‌ی VIP
- shortcut به Create
- ادامه‌ی آخرین تجربه

Home نباید شبیه dashboard کلاسیک باشد. باید یک صفحه‌ی کاربردی با چند نقطه‌ی تعاملی واضح باقی بماند.

### ۶.۴. Explore

محتوا:

- جست‌وجو
- Smart Discovery
- دسته‌های حال و نیاز
- Soundscapes
- collectionها
- پیشنهادهای شخصی

فلو:

نیاز یا حال کاربر → پیشنهاد → preview → پخش فوری، ذخیره یا ساخت تجربه‌ی جدید

### ۶.۵. Soundscapes

دسته‌های اولیه:

- باران پشت پنجره
- چکه‌ی آب
- رودخانه‌ی کم‌عمق
- پرندگان
- باد و طبیعت
- کاسه‌ی تبتی
- جنگل
- سکوت شب

هر soundscape باید preview، شدت صدا، loop، favorite و ترکیب با صدای راوی داشته باشد.

### ۶.۶. Create / AI Voice Studio

فلو:

۱. انتخاب هدف
۲. انتخاب متن یا سناریو
۳. انتخاب راوی یا My Voice
۴. انتخاب آواتار و شخصیت
۵. انتخاب soundscape
۶. preview
۷. generate
۸. ذخیره در Library و ارسال به Player

Voice Studio باید از نظر تجربه ساده باشد. کاربر نباید با اصطلاحات فنی model، provider یا pipeline مواجه شود.

### ۶.۷. Narrators و My Voice

Narrators در قاب عکس‌های خانه نشان داده شوند.

My Voice در Voice & Presence Studio قرار گیرد.

قابلیت‌های مورد نیاز:

- فهرست راوی‌ها
- preview صدا
- دسته‌بندی بر اساس حالت و کاربرد
- ضبط یا بارگذاری صدای کاربر
- رضایت و کنترل حریم خصوصی
- حذف صدای شخصی
- وضعیت processing
- خطای واضح در تولید صدا

### ۶.۸. Character Sheet و My Avatar

کاربر باید بتواند شخصیت خود را بسازد.

فیلدهای پیشنهادی:

- نام
- ظاهر کلی
- فرم مو و رنگ
- لباس
- palette شخصیت
- حالت رفتاری
- صدای متصل
- لحن گفت‌وگو
- تصویر یا avatar source

خروجی Character Sheet باید در Home، Player، Sleep و Live Conversation قابل مشاهده باشد.

### ۶.۹. Player

اجزا:

- artwork یا فضای بصری تجربه
- عنوان
- راوی
- progress
- play/pause
- skip
- volume
- تغییر soundscape
- queue
- save
- share
- ورود به Sleep Mode

Mini Player باید در صفحات Explore، Create و Library فعال بماند.

### ۶.۱۰. Sleep

Sleep یک تجربه‌ی بصری جدا از Player عادی است.

رفتار مورد نظر:

- avatar روی تخت می‌خوابد.
- camera سپس به POV برمی‌گردد.
- چشم‌ها به‌تدریج و متناسب با مدت کلیپ بسته می‌شوند.
- نور پنجره با صدا و زمان کم می‌شود.
- fade-out صدا قابل تنظیم است.
- کاربر می‌تواند sleep timer انتخاب کند.

### ۶.۱۱. Voice Experience و Live Conversation

کاربر گرامافون را روشن می‌کند و وارد POV می‌شود.

اجزا:

- شخصیت مقابل
- نشانگر listening و speaking
- mute و پایان گفتگو
- تغییر شخصیت
- انتخاب voice/avatar
- وضعیت شبکه
- fallback برای خطای اتصال
- حفظ امنیت و رضایت کاربر

### ۶.۱۲. Living Memory

کاربر می‌تواند عکس، متن یا صدا را به یک خاطره تبدیل کند.

فلو:

ورودی شخصی → قاب خاطره → صدای همراه → ذخیره در Library → بازپخش در Home

حریم خصوصی و حذف کامل محتوا باید از ابتدا طراحی شود.

### ۶.۱۳. Living Light

نور پنجره‌ها به صدای جاری وصل می‌شود.

پارامترهای قابل کنترل:

- شدت نور
- palette نور
- سرعت تغییر
- واکنش به bass یا amplitude
- حالت آرام
- خاموش‌کردن کامل

### ۶.۱۴. VIP

VIP به شکل صندوقچه نمایش داده شود.

محتوا:

- راوی‌های ویژه
- آواتارهای ویژه
- voice packها
- soundscapeهای premium
- Live Conversation پیشرفته
- حالت‌های عمیق‌تر Living Memory و Living Light

پرداخت و subscription باید در backend امن و در مسیر جدا از UI استعاری مدیریت شود.

### ۶.۱۵. Profile و Settings

Profile:

- اطلاعات کاربر
- Character Sheet
- My Voice
- My Avatar
- My Assets
- VIP
- مدیریت session

Settings:

- زبان
- region
- provider status در صورت نیاز فنی
- کیفیت صدا
- دانلود با Wi-Fi
- اعلان‌ها
- حریم خصوصی
- حذف account
- مدیریت داده و حافظه

## ۷. کارهای باقی‌مانده برای Cloud یا هوش مصنوعی بعدی

### اولویت صفر: تثبیت مخزن

- [ ] ابتدا `git status`, `git branch -vv`, `git remote -v` و `git log` را بررسی کن.
- [ ] فایل‌های untracked را دسته‌بندی کن.
- [ ] فایل‌های reference حجیم را بدون بررسی حجم commit نکن.
- [ ] تصمیم بگیر `INSPIRATION_NOTES.md` و handoffها در کدام شاخه باید commit شوند.
- [ ] `main` را merge یا overwrite نکن.
- [ ] بعد از هر batch تغییر، `pnpm check` و `pnpm lint` اجرا کن.

### اولویت یک: تثبیت Intro

- [ ] روی Android واقعی یا emulator تست کن.
- [ ] timing واقعی GIF و MP3 را مقایسه کن.
- [ ] بررسی کن player هنگام unmount، background و navigation صدا را متوقف می‌کند.
- [ ] بررسی کن web بدون import مشکل‌ساز native audio اجرا می‌شود.
- [ ] background فعلی native در `intro-experience.native.tsx` برابر `#F4F0E8` است؛ با تصمیم بصری نهایی درباره‌ی پس‌زمینه‌ی سرمه‌ای یکدستش کن.
- [ ] اگر نیاز است، برای skip اختیاری Intro یک کنترل بسیار ظریف اضافه کن؛ فقط اگر با تجربه‌ی برند سازگار بود.

### اولویت دو: سیستم design واقعی

- [ ] رنگ‌ها را در یک theme/token file متمرکز کن.
- [ ] typography scale برای فارسی و لاتین تعریف کن.
- [ ] spacing، radius، border، elevation و motion duration را tokenize کن.
- [ ] Button، Card، Chip، Tab Bar، Modal، Bottom Sheet، Audio Control، Avatar، Frame و Empty State را به componentهای قابل استفاده‌ی مجدد تبدیل کن.
- [ ] RTL و LTR را در componentهای مشترک تست کن.
- [ ] dark theme را به‌عنوان theme اصلی نگه دار.
- [ ] از hardcodeکردن رنگ در screenها جلوگیری کن.

### اولویت سه: تکمیل navigation و صفحات

- [ ] routeهای ۵ تب اصلی را بررسی و یکدست کن.
- [ ] stackهای تجربه‌ای را جدا کن.
- [ ] Player و Mini Player را در layout مشترک قرار بده.
- [ ] deep link برای Collection، Player و Live Conversation طراحی کن.
- [ ] loading، empty، error، success و offline state را برای هر صفحه بساز.
- [ ] back behavior در Android را تست کن.
- [ ] keyboard، safe area و orientation را بررسی کن.

### اولویت چهار: تکمیل backend adapter

- [ ] یک interface مشترک برای auth، profile، content، library، voice، avatar، subscription و conversation تعریف کن.
- [ ] Supabase adapter و Regional API adapter را جدا نگه دار.
- [ ] provider selection را در یک لایه‌ی قابل تست متمرکز کن.
- [ ] provider فنی را از componentهای UI حذف کن.
- [ ] token، refresh، logout، timeout و retry را تست کن.
- [ ] خطاهای provider را به error model مشترک تبدیل کن.
- [ ] برای region و language یک قرارداد شفاف تعریف کن.
- [ ] telemetry حساس یا اطلاعات هویتی را بدون رضایت ذخیره نکن.

### اولویت پنج: ساخت Home واقعی

- [ ] Home را از prototype به screen کاربردی تبدیل کن.
- [ ] interactionهای پنجره، در، قاب عکس و صندوقچه را به route یا modal واقعی وصل کن.
- [ ] avatar state را از profile بخوان.
- [ ] آخرین پخش و آخرین تجربه‌ی ساخته‌شده را نمایش بده.
- [ ] Living Light را ابتدا با animation محلی پیاده کن.
- [ ] بعداً amplitude صدا را به شدت نور وصل کن.

### اولویت شش: Explore و Soundscapes

- [ ] مدل داده‌ی Soundscape بساز.
- [ ] preview audio و loop را اضافه کن.
- [ ] favorite و save را متصل کن.
- [ ] Smart Discovery را ابتدا rule-based بساز.
- [ ] بعداً ranking یا recommendation را اضافه کن.
- [ ] جست‌وجوی فارسی و انگلیسی را جداگانه تست کن.

### اولویت هفت: Create و Voice Studio

- [ ] wizard چندمرحله‌ای Create را بساز.
- [ ] draft را در هر مرحله ذخیره کن.
- [ ] وضعیت processing و generation را نمایش بده.
- [ ] retry و cancel برای generation اضافه کن.
- [ ] راوی، My Voice، avatar و soundscape را به یک Experience Draft متصل کن.
- [ ] خروجی را در Library ذخیره کن.

### اولویت هشت: Player و Sleep

- [ ] audio state را در یک store یا service مشترک مدیریت کن.
- [ ] Mini Player را persistent کن.
- [ ] queue و playlist را پیاده کن.
- [ ] sleep timer را اضافه کن.
- [ ] animation آواتار روی تخت را بساز.
- [ ] transition به POV را تست کن.
- [ ] چشم‌ها و نور را با timeline کلیپ هماهنگ کن.

### اولویت نه: Voice & Presence

- [ ] مدل Narrator، Voice Asset، Avatar و Character را تعریف کن.
- [ ] Character Sheet editor بساز.
- [ ] permission و privacy برای صدای شخصی را اضافه کن.
- [ ] Live Conversation را ابتدا با mock session پیاده کن.
- [ ] وضعیت network و reconnect را طراحی کن.
- [ ] interaction گرامافون را به ورود به POV وصل کن.

### اولویت ده: Memory، Light و VIP

- [ ] مدل Memory Asset و metadata بساز.
- [ ] upload عکس و صدا را به storage متصل کن.
- [ ] حذف دائمی محتوا را اضافه کن.
- [ ] Living Light را به audio amplitude متصل کن.
- [ ] entitlementهای VIP را از UI جدا کن.
- [ ] subscription status را در Profile نمایش بده.
- [ ] خرید واقعی فقط بعد از مشخص‌شدن payment flow و confirmation انجام شود.

### اولویت یازده: کیفیت، تست و انتشار

- [ ] `pnpm check`
- [ ] `pnpm lint`
- [ ] `pnpm test`
- [ ] تست Android
- [ ] تست iOS
- [ ] تست web
- [ ] تست Expo Router deep links
- [ ] تست دو backend با regionهای مختلف
- [ ] تست قطع شبکه
- [ ] تست RTL و LTR
- [ ] تست accessibility label و contrast
- [ ] تست performance GIF و audio
- [ ] ساخت production build
- [ ] ثبت commitهای کوچک و قابل بازگشت
- [ ] push فقط روی `navayi-expo-mobile` مگر اینکه تصمیم معماری جدید ثبت شود

## ۸. خط قرمزهای طراحی

- صفحه را با tile pattern و ornament سنتی شلوغ نکن.
- مسجد نصیرالملک را کپی نکن.
- UI را به dashboard اداری تبدیل نکن.
- همه‌چیز را با کارت جداگانه نساز.
- از چند accent رنگی هم‌زمان استفاده نکن.
- متن‌های انگلیسی بزرگ و غالب روی صفحه نگذار.
- provider backend را به کاربر عادی نشان نده.
- Live Conversation را بدون privacy، permission و کنترل پایان گفتگو فعال نکن.
- صدای شخصی یا تصویر کاربر را بدون وضعیت رضایت و امکان حذف ذخیره نکن.
- بدون تست native ادعا نکن که Intro روی دستگاه واقعی کامل است.
- بدون تصمیم معماری `main` را تغییر نده.

## ۹. اسناد مرتبط

- الهام معماری: `/home/ubuntu/navayi/docs/INSPIRATION_NOTES.md`
- وضعیت دک اسلایدها: `/home/ubuntu/navayi/docs/NAVAYI_SLIDES_HANDOFF.md`
- پرامپت اجرایی Cloud: `/home/ubuntu/navayi/docs/NAVAYI_CLOUD_PROMPT.md`
- root layout: `/home/ubuntu/navayi/app/_layout.tsx`
- Intro native: `/home/ubuntu/navayi/components/navayi/intro-experience.native.tsx`
- Intro web-safe: `/home/ubuntu/navayi/components/navayi/intro-experience.tsx`
- package manifest: `/home/ubuntu/navayi/package.json`
- پروژه‌ی ارائه‌ی دوم: `/home/ubuntu/manus-slides/deck-mxrtifin-d7618699`
- لینک دک دوم: `manus-resource://manus-slides/deck/deck-mxrtifin-d7618699`
- سایت منتشرشده‌ی قبلی: `https://navayi-4zznjw9i.manus.space`
- ارائه‌ی بازبینی نهایی UX/UI: `manus-resource://manus-slides/deck/navayi-ux-ui-mxw9c3hh-2d669923`

## ۱۰. وضعیت پایان این سند

NAVAYI از مرحله‌ی prototype، flowهای اولیه، backend دوگانه و Intro موشن عبور کرده است. کار اصلی باقی‌مانده، تبدیل ساختار مفهومی به یک محصول production-ready است: design system واقعی، routeهای کامل، state management صوتی، اتصال کامل دو backend، Voice Studio، Living Memory، Living Light، Live Conversation، تست native و انتشار امن.


## تکمیل مرجع تحویل و برنامه‌ی اجرایی

مرجع اصلی دستور Cloud اکنون [NAVAYI_CLOUD_MASTER_PROMPT.md](./NAVAYI_CLOUD_MASTER_PROMPT.md) است. برنامه‌ی فنی گام‌به‌گام و Sprintها در [NAVAYI_PRODUCTION_EXECUTION_GUIDE.md](./NAVAYI_PRODUCTION_EXECUTION_GUIDE.md) قرار دارد. پیش از اجرای هر ادعای وضعیت، branch و HEAD فعلی را بررسی کن؛ SHAهای ذکرشده در تاریخچه، از جمله `411ea83` و `9b958bd`، به‌تنهایی نشان‌دهنده‌ی HEAD فعلی نیستند.

### مرجع ارائه‌ی مفهومی

ارائه‌ی ۱۱ اسلایدی «جزئیات کانسپت و فلوچارت صفحات خانه‌ی نوایی» مرجع مفهومی محصول است: خانه و فضاها، معماری اطلاعات پنج‌تب، ورود، Home، Explore، Create، Player/Sleep، Voice/Presence، Living Memory، Living Light، VIP و UI states. این ارائه تأیید پیاده‌سازی یا آمادگی انتشار محسوب نمی‌شود.

### مرجع الهام معماری

الهام از مسجد نصیرالملک شیراز صرفاً برای نور صبح، رنگ عبوری از شیشه، سایه و ریتم فضایی است. از کپی پلان، محراب، کتیبه یا تزئینات مذهبی خودداری شود. پالت مرجع در راهنمای فنی ثبت شده و باید از طریق tokenهای واحد اعمال شود.
