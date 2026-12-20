# تحویل وضعیت پروژه — دک جزئیات خانه‌ی نوایی

## وضعیت فعلی

دک ارائه‌ی فارسی «جزئیات کانسپت و فلوچارت صفحات خانه‌ی نوایی» با ۱۱ اسلاید در Slides آماده و ارائه شده است.

- Project ID: `deck-mxrtifin-d7618699`
- Resource URI: `manus-resource://manus-slides/deck/deck-mxrtifin-d7618699`
- آخرین نسخه‌ی ارائه‌شده: `v-mxw8omh1-f47119bd`
- حالت authoring: `pptx`
- تعداد اسلاید: ۱۱
- زبان: فارسی با برچسب‌های رسمی انگلیسی کوچک
- سبک: Persian Quiet Luxury / Dark Editorial / معماری ایرانی معاصر

## اسلایدهای تکمیل‌شده

۱. جلد: خانه‌ی سه‌رخ برش‌خورده و مفهوم «هر اتاق یک قابلیت»
۲. مدل محصول: خانه، فضا، قابلیت و محتوای شخصی
۳. معماری اطلاعات: Home، Explore، Create، Library و Profile
۴. فلوچارت ورود: از Intro و ماه نوایی تا حیاط مرکزی
۵. Home / حیاط مرکزی با مسیرهای نور، باغ صدا، آواتار، Player، راوی‌ها و VIP
۶. Explore / باغ صدا و Smart Discovery
۷. Create / اتاق آفرینش و Voice Studio
۸. Player و Sleep با مسیر Playlist، تخت، POV و Fade out
۹. Voice & Presence، راوی، My Voice، Character Sheet و Gramophone Room
۱۰. Living Memory، Living Light و VIP Chest
۱۱. حالت‌های Loading، Empty/Error، Success و نقشه‌ی راه سه‌فازی

## فایل‌های دک

مسیر دک:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699`

فایل طراحی:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/design.xml`

فایل‌های صفحات:
`cover.xml`, `product_model.xml`, `information_architecture.xml`, `entry_flow.xml`, `home_flow.xml`, `explore_soundscapes.xml`, `create_flow.xml`, `player_sleep.xml`, `presence_live.xml`, `memory_light_vip.xml`, `states_roadmap.xml`

## تصاویر موفق تولیدشده

- جلد خانه:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/cover-house-e70d93948e18.webp`
- محصول Home:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/product-home-a04959d98653.webp`
- محصول Explore:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/product-explore-f40cf29ba69d.webp`
- محصول Create:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/product-create-477d4e82b4b1.webp`
- محصول Library:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/product-library-ddf007bced92.webp`
- نوار معماری:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/architecture-strip-180970d0cb80.webp`
- ورودی خانه:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/entry-door-71bf4d85cb58.webp`
- هاب Home:
`/home/ubuntu/manus-slides/deck-mxrtifin-d7618699/assets/generated/home-hub-6b379c8d950c.webp`

## محدودیت اعتبار

تولید دسته‌ی دوم تصاویر با خطای `INSUFFICIENT_CREDITS` متوقف شد. نباید تا زمان تأمین اعتبار دوباره‌ی ابزار تولید تصویر صدا زده شود.

تصاویر باقی‌مانده‌ای که در صورت تأمین اعتبار ارزش افزوده دارند:

- باران پشت پنجره
- رودخانه و طبیعت
- کاسه‌ی تبتی
- اتاق Create / Voice Studio
- Player و اتاق Sleep
- Gramophone Room / Live Conversation
- Living Memory
- Living Light
- VIP Chest
- سه تصویر roadmap یا state در صورت نیاز به تصویرسازی بیشتر

## ترتیب پیشنهادی ادامه

۱. پس از تأمین اعتبار، فقط تصاویر باقی‌مانده‌ی ضروری را تولید کن؛ هر تصویر را یک‌بار و با نسبت فریم از design brief بساز.
۲. تصاویر را در اسلایدهای ۶ تا ۱۰ جایگزین کارت‌های native یا به‌عنوان visual frame اضافه کن، بدون تغییر در فلوچارت‌ها.
۳. اسلایدهای `home_flow.xml`، `player_sleep.xml` و `presence_live.xml` را یک بار از نظر فاصله‌ی متن و خطوط اتصال بازبینی کن؛ ارائه انجام شده اما Slides هشدار داده بود که native rendering آن‌ها به‌صورت کامل بررسی نشده است.
۴. بدون درخواست صریح کاربر، `slides/export` اجرا نکن؛ خروجی فعلی باید با Resource URI ارائه شود.
۵. تغییرات اپ Expo/RN در این مرحله انجام نشده‌اند؛ آخرین commit کد اپ همان `411ea83` است.

## قرارداد طراحی ثابت

پس‌زمینه: `#040D1C`
سطح کارت: `#071326`
فیروزه‌ای اصلی: `#42C6C3`
طلایی: `#D6B36A`
متن کرم: `#EFE5D2`
فونت نمایش: Markazi Text
فونت بدنه: Noto Sans Arabic
کارت‌ها با radius 12 و accent bar فیروزه‌ای؛ حاشیه‌ی طلایی ۲۰٪؛ متن فارسی با `dir="rtl"` و line-height حداقل 1.4.

## چک‌لیست تحویل

- ■ طراحی XML و پالت دک
- ■ ۱۱ صفحه‌ی native
- ■ ارائه‌ی رسمی Slides
- ■ چهار تصویر اصلی و چهار تصویر محصول/ساختاری
- ■ ثبت وضعیت و مسیر ادامه
- □ تولید و افزودن تصاویر تکمیلی پس از تأمین اعتبار
- □ بازبینی native سه اسلاید پرتراکم
- ☆ تأمین اعتبار تصویر و تکمیل visual storytelling
- ¤ هیچ کار در حال اجرای وابسته‌ای وجود ندارد
