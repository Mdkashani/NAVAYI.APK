# گزارش ممیزی خانه و UI/UX پروژه NAVAYI

تاریخ ممیزی: ۲۰۲۶-۱۲-۲۶
شاخهٔ بررسی: `navayi-expo-mobile`

## خلاصهٔ صادقانه

خانهٔ NAVAYI در این مرحله از یک UI prototype به یک تجربهٔ قابل لمس 2.5D ارتقا یافته است، اما هنوز **خانهٔ سه‌بعدی واقعی** نیست. پیاده‌سازی فعلی با `react-native-svg` انجام شده و شامل نمای cutaway دوبعدیِ عمق‌دار، خانهٔ دوطبقه، حیاط، حوض، پنجره‌های رنگی، نور رنگی روی آب، باغ و رود پس‌زمینه، hotspot، باران، شدت باران، حالت overview/POV و pan لمسی است.

هیچ `three`، `expo-gl`، `expo-three`، `@react-three/fiber`، GLB/GLTF، renderer سه‌بعدی، camera rig یا gyro واقعی در repository پیدا نشد. بنابراین این قابلیت‌ها تکمیل‌شده اعلام نمی‌شوند.

## ماتریس قابلیت‌های خانه

| قابلیت | وضعیت واقعی | مسیر | تکمیل | مشکل/وابستگی | کار باقیمانده | اولویت | شواهد |
|---|---|---|---:|---|---|---|---|
| خانهٔ دوطبقهٔ درون‌گرا | پیاده‌سازی شده به‌صورت SVG 2.5D | `components/navayi/house-scene.tsx` | ۶۵٪ | هندسهٔ vector است، نه mesh سه‌بعدی | مدل‌سازی واقعی معماری و asset pipeline | ☆ بالا | `pnpm check`, `pnpm lint` |
| نمای سه‌رخ cutaway | fallback 2.5D موجود | `components/navayi/house-scene.tsx` | ۶۰٪ | دوربین واقعی و عمق قابل‌چرخش وجود ندارد | scene graph و camera rig سه‌بعدی | ☆ بالا | کد SVG شامل polygonهای نما |
| حیاط مرکزی و حوض | موجود و قابل لمس | `components/navayi/house-scene.tsx` | ۶۵٪ | تعامل آب هنوز state صوتی/فیزیکی نیست | ripple shader/animation و audio binding | ☆ بالا | hotspot `courtyard` و SVG water gradient |
| پنجره‌های رنگی و نور روی آب | موجود به‌صورت رنگ و انعکاس بصری | `components/navayi/house-scene.tsx` | ۵۵٪ | واکنش به waveform واقعی نیست | اتصال به amplitude و نور dynamic | ☆ بالا | پنجره‌های rose/sky/gold و `water` gradient |
| باغ، درخت و رود پس‌زمینه | fallback vector موجود | `components/navayi/house-scene.tsx` | ۴۵٪ | باد و اکوسیستم واقعی وجود ندارد | asset، انیمیشن باد و صدای محیط | ¤ | pathهای درخت و رود در SVG |
| باران و شدت باران | state و کنترل لمسی موجود | `components/navayi/house-scene.tsx` | ۵۰٪ | particle system واقعی نیست | ذرات native/GL و sync با soundscape | ☆ | `rain`, `rainIntensity` و کنترل‌ها |
| ابر قابل لمس | فقط آسمان/ماه بصری | `components/navayi/house-scene.tsx` | ۱۵٪ | cloud interaction پیاده نشده | cloud layer و gesture semantics | □ | نبود component cloud قابل تعامل |
| پرندگان | وجود ندارد | کل repository | ۰٪ | asset و animation موجود نیست | sprite/3D asset، path animation و صوت | □ | جست‌وجوی repository |
| تعامل درخت با چندلمسی/باد | وجود ندارد | کل repository | ۰٪ | `DeviceMotion`/`Gyroscope` وجود ندارد | native sensor permission و fallback | □ | جست‌وجوی dependency و source |
| دوربین از لوگو به خانه | وجود ندارد | `app/_layout.tsx`, intro files | ۰٪ | intro فعلی motion-to-house ندارد | transition واقعی و route handoff | ☆ | بررسی intro و routeها |
| POV واقعی | toggle مفهومی overview/POV موجود | `components/navayi/house-scene.tsx` | ۳۰٪ | تغییر camera perspective واقعی نیست | camera rig و avatar framing | ☆ | `cameraMode` state |
| ژیروسکوپ گوشی | وجود ندارد | کل repository | ۰٪ | dependency و permission موجود نیست | `expo-sensors` یا native bridge + fallback | ☆ | جست‌وجوی `DeviceMotion`, `Gyroscope` |
| Live Light صوتی | رنگ و glow prototype در UI موجود است | `components/navayi/ui.tsx`, `house-scene.tsx` | ۳۵٪ | به صدای واقعی/موسیقی وصل نیست | audio analyser و mapping شدت | ☆ | LivingLight و رنگ پنجره‌ها |
| hotspotها | موجود با accessibility label | `components/navayi/house-scene.tsx` | ۷۵٪ | routeها هنوز تجربهٔ داخل خانه نیستند | modal/transition context-aware | ■ | ۷ hotspot و map در Home |

## ممیزی پنج تب اصلی

| تب | مسیر | وضعیت | تکمیل تقریبی | شواهد/کار باقی‌مانده |
|---|---|---|---:|---|
| Home | `app/(tabs)/index.tsx` | واقعی و تعاملی، اکنون دارای صحنهٔ خانه | ۷۰٪ | mood، quick actions، player و house scene موجود؛ persistence و 3D باقی است |
| Explore | `app/(tabs)/explore.tsx` | prototype عملیاتی با دادهٔ local | ۶۰٪ | اتصال محتوای backend و discovery واقعی باقی است |
| Create | `app/(tabs)/create.tsx` | flow محلی چندمرحله‌ای | ۵۵٪ | processing/retry/cancel و voice backend باقی است |
| Library | `app/(tabs)/library.tsx` | local state و دسته‌بندی‌ها | ۶۰٪ | sync، account boundary و collections واقعی باقی است |
| Profile | `app/(tabs)/profile.tsx` | UI و تنظیمات local | ۵۵٪ | auth/profile persistence، privacy و avatar storage باقی است |

## معماری و backend

- قرارداد مشترک backend در `lib/backend/` قرار دارد.
- Supabase برای Global حفظ شده است.
- Regional API در `lib/backend/regional.ts` و routeهای `server/_core/` دست‌نخورده و مستقل است.
- adapter اختیاری Nhost در `lib/backend/nhost.ts` و `lib/backend/nhost-storage.ts` اضافه شده است.
- انتخاب Nhost فقط با `EXPO_PUBLIC_GLOBAL_PROVIDER=nhost` و فقط در مسیر Global انجام می‌شود؛ مقدار پیش‌فرض Supabase است.
- secretها، `DATABASE_URL` و JWT/COOKIE secret وارد Expo نشده‌اند.

## commandهای شواهد

در این مرحله commandهای زیر با موفقیت اجرا شدند:

```text
pnpm check  -> موفق
pnpm lint   -> موفق
pnpm test   -> ۲۹ passed، ۱ skipped
```

تست واقعی Android/iOS، renderer سه‌بعدی، gyro و audio analyser در این sandbox انجام نشده است؛ بنابراین این موارد verified محسوب نمی‌شوند.

## backlog اولویت‌دار

1. ☆ انتخاب و تثبیت renderer سه‌بعدی واقعی، مدل معماری و camera rig.
2. ☆ افزودن gyro با permission، fallback لمسی و تست روی دستگاه Android واقعی.
3. ☆ اتصال Living Light به amplitude واقعی و ripple آب.
4. ¤ تکمیل adapterهای Nhost برای profile/content و اجرای acceptance test با پروژهٔ واقعی Nhost؛ auth adapter اضافه شده ولی migration کامل محسوب نمی‌شود.
5. □ اتصال Home و پنج تب به API و persistence production.
6. □ تست route smoke، Metro/Expo و build نصب‌شدنی Android.
