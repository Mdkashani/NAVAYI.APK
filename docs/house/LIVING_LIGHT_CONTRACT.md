# قرارداد Living Light با Audio Engine

وضعیت: **پیشنهاد قرارداد، هنوز توسط ChatGPT تأیید یا پیاده نشده**.

## واقعیت فعلی
موتور صوتی PR #8 (`lib/audio-engine-core.ts`، HEAD 0fe52d6) فقط status/currentTime/duration/volume/repeat را در `EngineSnapshot` دارد. هیچ سطح صدا (level/metering) ارائه نمی‌شود.

## سمت Cloud (پیاده‌شده، فقط منطق خالص)
`lib/house/living-light.ts` ورودی `{playing, sample:{level 0..1, at ms}|null, now}` را به `{mode: off|unavailable|live, intensity}` تبدیل می‌کند. بدون نمونه‌ی واقعی یا با نمونه‌ی کهنه (>500ms) نور ثابت و کم می‌ماند؛ هیچ چرخه‌ی رنگ نمایشی وجود ندارد. تست واحد دارد. هنوز به رندر خانه وصل نیست.

## درخواست از سمت ChatGPT (وابستگی ثبت‌شده، بدون تغییر موازی)
افزودن یک منبع سطح صدا به موتور: `subscribeLevel(cb: (s:{level:number; at:number}) => void)`، با نرخ ≤ ۳۰ بار در ثانیه، مقدار نرمال‌شده ۰..۱ از صدای در حال پخش. اگر expo-audio روی پلتفرم metering ندهد باید صراحتاً «در دسترس نیست» اعلام شود (نه مقدار ساختگی). امکان‌سنجی metering در expo-audio ~58 هنوز بررسی نشده و روی دستگاه تست نشده است.
