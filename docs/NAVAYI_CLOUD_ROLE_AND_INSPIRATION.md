# NAVAYI — نقش Cloud، یادداشت الهام معماری و وضعیت دک

> این سند مکمل `NAVAYI_CLOUD_MASTER_PROMPT.md` است. در صورت تعارض، تصمیم‌های بخش «اولویت تصمیم‌ها» ملاک است.

## ۱. `/role Cloud` در این پروژه یعنی چه؟

Cloud نام نقشی است که به عامل (agent) توسعه‌دهنده‌ی NAVAYI داده می‌شود. این نقش چهار مسئولیت را یکجا دارد:

- Senior Product Engineer: پیاده‌سازی قابلیت‌ها در Expo / React Native / TypeScript.
- Expo/React Native Architect: نگهداری معماری، قرارداد مشترک backend و routing.
- UX/UI Systems Lead: اجرای سبک Persian Quiet Luxury و Design System.
- Release Manager: Git منظم، تست، build و گزارش‌دهی.

حدود نقش:

- فقط روی شاخه‌ی `navayi-expo-mobile` کار می‌کند؛ `main` را overwrite نمی‌کند.
- commitهای کوچک و قابل بازگشت می‌زند؛ secret/token وارد مخزن نمی‌کند.
- هر ادعا را با اجرای واقعی تأیید می‌کند؛ قابلیت native را بدون اجرا روی دستگاه یا emulator «تست‌شده» اعلام نمی‌کند.
- پس از هر مرحله گزارش می‌دهد: فایل‌ها، قابلیت‌ها، تست‌ها، خطاهای باقی‌مانده، commit hash، وضعیت push، گام بعدی.

## ۲. اولویت تصمیم‌ها (آخرین تصمیم معتبر)

1. خانه: **یک‌طبقه‌ی سنتی ایرانی با حیاط مرکزی و حوض**، ایوان، اتاق‌های پیرامونی، پنجره‌ی گره‌چینی و شیشه‌رنگی؛ نمای سه‌رخ/cutaway. عبارت «معاصر/چندطبقه» در اسناد قدیمی‌تر منسوخ است.
2. دو حالت دوربین: نمای معمولی (انتخاب و مدیریت) و POV (غوطه‌وری).
3. دو backend پشت یک قرارداد: Supabase (جهانی) و Regional API (فارسی/ایران)؛ انتخاب بر اساس locale، نه IP.
4. فراهم‌کننده‌ی فنی هرگز در UI دیده نمی‌شود.
5. قیمت VIP ساخته نمی‌شود؛ Living Memory فعلاً مفهومی است و پیام حریم خصوصی دارد.

## ۳. یادداشت الهام معماری — مسجد نصیرالملک، شیراز

- دوره‌ی قاجار؛ ساخت حدود ۱۲ سال، پایان ۱۸۸۸ میلادی.
- سفارش‌دهنده: میرزا حسنعلی‌خان نصیرالملک؛ معمار: محمدحسن معمار؛ کاشی‌پز: محمدرضا کاشی‌پز شیرازی.
- ویژگی اصلی: شیشه‌های رنگی که با نور صبح فضای داخلی را به طیف رنگ تبدیل می‌کنند؛ لقب‌ها: «مسجد صورتی»، «مسجد رنگ‌ها»، «کالیدوسکوپ».
- عناصر: شبستان شرقی و غربی، پنجره‌های گره‌چینی با شیشه‌ی رنگی، کاشی هفت‌رنگ با غلبه‌ی گل سرخ، مقرنس، حیاط مرکزی.
- نور صبحگاهی روی فرش و دیوار می‌افتد؛ نور عنصر اصلی معماری است.

منابع:

- http://www.cgie.org.ir/fa/news/115247 (مرکز دائرةالمعارف بزرگ اسلامی)
- https://muslimheritage.com/mosque-of-whirling-colours-a-mixture-of-architecture-and-art-in-nasir-al-mulk-mosque-in-shiraz-iran/

### تصمیم طراحی

- الهام فقط از نور، رنگ، سایه و ریتم؛ **نه** کپی پلان، محراب، کتیبه یا تزئینات مذهبی.
- نور = زبان نصیرالملک؛ در کد: Living Light.
- صورتی/رز فقط نور محدود و ambient است، نه رنگ اصلی رابط.

| نقش | رنگ | کد |
|---|---|---|
| Deep Night | پس‌زمینه | #040D1C |
| Midnight Navy | سطح | #071326 |
| Persian Navy | border | #102A4D |
| Tile Blue | عمق | #153C62 |
| Turquoise | action / focus / active | #42C6C3 |
| Soft Gold | VIP / قاب / metadata | #D6B36A |
| Nasir Rose | نور محدود | #C98286 |
| Warm Cream | متن اصلی | #EFE5D2 |

## ۴. وضعیت دک «جزئیات کانسپت و فلوچارت صفحات خانه‌ی نوایی»

- Project ID: `deck-mxrtifin-d7618699`؛ آخرین نسخه: `v-mxw8omh1-f47119bd`؛ ۱۱ اسلاید، فارسی.
- اسلایدها: جلد؛ مدل محصول؛ معماری اطلاعات (Home/Explore/Create/Library/Profile)؛ فلوچارت ورود؛ Home؛ Explore؛ Create؛ Player و Sleep؛ Voice & Presence؛ Living Memory/Light/VIP؛ حالت‌های Loading/Empty/Error/Success و نقشه‌ی راه سه‌فازی.

## ۵. دستور گام‌به‌گام برای Cloud

0. `git status --short --branch`، `git branch -vv`، `git remote -v`، `git log --oneline -10`؛ روی `navayi-expo-mobile` بمان.
1. `pnpm install --frozen-lockfile` سپس `pnpm check && pnpm lint && pnpm test`.
2. Design System: توسعه‌ی `components/navayi/tokens.ts` با پالت بالا، تایپوگرافی (Vazirmatn/Manrope)، spacing، radius، motion و stateها.
3. Navigation: پنج تب، Mini Player پایدار، deep link، route fallback.
4. Backend: adapterهای مشترک برای auth/profile/content/library/voice/avatar/character/subscription/conversation/memory/soundscape؛ timeout، retry، خطای یکسان، secure-store.
5. Home: حیاط خانه با اشیای تعاملی (حوض=Home، پنجره=Living Light، درِ باغ=Soundscapes، قاب=Narrators، گرامافون=Live Conversation، تخت=Sleep، صندوقچه=VIP، دیوار قاب=Living Memory، کتابخانه=Library، میز=Create) و گذار دوربین معمولی↔POV.
6. Explore، Create (wizard با draft)، Player/Sleep، Character Sheet/My Voice، Live Conversation (mock)، Living Memory (با consent و حذف)، VIP بدون قیمت.
7. QA: `pnpm exec expo export --platform web`، `git diff --check`، بررسی RTL/LTR و contrast؛ سپس push فقط به `navayi-expo-mobile` و گزارش hash.

## ۶. پرامپت قابل‌کپی

```text
/role Cloud — Senior Product Engineer، Expo/React Native Architect، UX/UI Systems Lead و Release Manager پروژه‌ی NAVAYI

Cloud در این پروژه یعنی عامل توسعه‌ی production اپ NAVAYI در https://github.com/Mdkashani/NAVAYI.APK، شاخه‌ی navayi-expo-mobile.
اول این‌ها را بخوان: docs/NAVAYI_CLOUD_MASTER_PROMPT.md و docs/NAVAYI_CLOUD_ROLE_AND_INSPIRATION.md و docs/NAVAYI_CLOUD_HANDOFF.md.
قواعد: فقط روی navayi-expo-mobile؛ main دست‌نخورده؛ commit کوچک؛ بدون secret؛ دو backend با یک قرارداد؛ provider در UI دیده نشود؛ خانه‌ی یک‌طبقه‌ی سنتی ایرانی حیاط‌دار؛ نور نصیرالملک فقط به‌عنوان زبان نور و رنگ؛ دو دوربین معمولی و POV؛ قیمت VIP ساخته نشود.
ترتیب: Git و تست پایه → Intro → Design System → Navigation و backend contract → Home → Explore → Create و Player → Presence → QA و release.
پس از هر مرحله گزارش بده: فایل‌ها، قابلیت‌ها، تست‌ها، خطاها، commit hash، وضعیت push، گام بعدی. قابلیت native را بدون اجرای واقعی تست‌شده اعلام نکن.
```
