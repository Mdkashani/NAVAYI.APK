# راهنمای frontend NAVAYI

این سند قرارداد عملی لایه‌ی React Native پروژه است. نسخه‌ی فعلی یک prototype تعاملی high-fidelity است: مسیرها، state محلی و micro-interactionها واقعی هستند؛ تولید صوت، مکالمه‌ی real-time، YouTube API، authentication و storage دائمی هنوز به backend واقعی متصل نشده‌اند.

## 1. نقشه‌ی فایل‌ها

```text
app/
  (tabs)/_layout.tsx       # shell پنج‌تب و tab bar شناور
  (tabs)/index.tsx          # Home و انتخاب mood
  (tabs)/explore.tsx        # جست‌وجو، category و Smart Discovery
  (tabs)/create.tsx         # AI Voice Studio چهارمرحله‌ای
  (tabs)/library.tsx        # Saved / Created / Favorites / History
  (tabs)/profile.tsx        # حساب، VIP و settings entry points
  player.tsx                # Immersive Player
  sleep.tsx                 # Sleep & Relaxation
  voice.tsx                 # Voice Experience
  memory.tsx                # Living Memory و consent
  settings.tsx              # زبان، صدا، privacy و notification
  vip.tsx                   # معرفی قابلیت‌های VIP
  dev/theme-lab.tsx         # نمایش زنده‌ی Design System
components/navayi/
  ui.tsx                    # implementation کامپوننت‌های shared
  tokens.ts                 # spacing، radius، type و accent helpers
  index.ts                  # public barrel برای import صفحات جدید
constants/
  navayi.ts                 # typeها و داده‌های محتوایی نمونه
  navayi-state.ts           # external store برای created/saved/history
```

برای صفحه‌ی جدید از public API استفاده کنید:

```tsx
import {
  BackHeader,
  LivingLight,
  NavayiScreen,
  PrimaryButton,
  styles,
} from "@/components/navayi";
```

## 2. قرارداد صفحه

`NavayiScreen` safe area و رنگ پایه را اعمال می‌کند. حالت پیش‌فرض scroll است و برای صفحه‌ی بدون اسکرول می‌توان `scroll={false}` داد.

```tsx
export default function ExampleScreen() {
  return (
    <NavayiScreen>
      <BackHeader title="A quiet room" subtitle="A focused NAVAYI journey" />
      <LivingLight accent="lavender" progress={0.32} />
      <PrimaryButton title="Enter this space" onPress={() => router.push("/player")} />
    </NavayiScreen>
  );
}
```

قانون صفحه: یک hero یا primary card، یک اقدام اصلی و سپس rail/rowهای پشتیبان. صفحه نباید با چند CTA هم‌وزن شروع شود.

## 3. API کامپوننت‌های shared

| Component | Props مهم | کاربرد |
| --- | --- | --- |
| `NavayiScreen` | `scroll?`, `contentStyle`, `children` | safe-area، background و padding استاندارد |
| `AmbientBackdrop` | `accent`, `secondary`, `intensity`, `style`, `children` | glow متحرک decorative، بدون دریافت touch |
| `BrandMark` | `compact?` | wordmark و mark |
| `IconButton` | `icon`, `label`, `onPress`, `filled?`, `size?`, `disabled?` | کنترل‌های کوچک با accessibility label |
| `BackHeader` | `title`, `subtitle?`, `right?` | header مسیرهای مستقل و `router.back()` |
| `SectionHeader` | `title`, `action?`, `onAction?` | عنوان بخش و action کم‌تأکید |
| `Pill` | `children`, `accent?`, `icon?` | labelهای mood/type/status |
| `PrimaryButton` | `title`, `onPress`, `icon?`, `accent?`, `full?`, `disabled?` | CTA اصلی |
| `OutlineButton` | `title`, `onPress`, `icon?`, `disabled?` | CTA ثانویه |
| `MoodOrb` | `mood`, `selected?`, `onPress?` | انتخاب mood با state selected |
| `RealmCard` | `title`, `subtitle`, `meta?`, `accent?`, `icon?`, `wide?`, `onPress?` | کارت تجربه/realm |
| `AudioRow` | `item`, `playing?`, `onPress?` | ردیف library/explore با play state |
| `Waveform` | `active?`, `color?`, `compact?` | نمایش waveform prototype |
| `LivingLight` | `accent?`, `progress?`, `compact?` | حضور صوتی، progress و atmosphere |
| `MiniPlayer` | `title?`, `subtitle?`, `playing?`, `defaultPlaying?`, `onPlayingChange?`, `onPress?` | player دائمی و کنترل‌شده/غیرکنترل‌شده |
| `ToggleRow` | `icon`, `title`, `subtitle`, `value`, `onValueChange` | تنظیمات بولی |
| `InfoBanner` | `icon?`, `title`, `body`, `accent?` | توضیح privacy، conceptual state یا راهنما |
| `ProgressBar` | `progress`, `color?`, `height?` | progress ساده‌ی قابل استفاده مجدد |
| `QuickActionCard` | `icon`, `title`, `subtitle`, `accent`, `onPress` | میانبرهای Home و landing surfaces |

`components/navayi/tokens.ts` نیز `SPACING`، `RADII`، `TYPE`، `accentColor` و `alpha` را صادر می‌کند تا screen جدید رنگ و فاصله‌ی جداگانه اختراع نکند.

## 4. نمونه‌ی Hero و کارت‌ها

```tsx
<AmbientBackdrop accent={selectedMood.accent} secondary="blue" intensity={1.2} style={styles.hero}>
  <View style={styles.between}>
    <View style={{ flex: 1 }}>
      <Pill accent={selectedMood.accent} icon={selectedMood.icon}>
        For your {selectedMood.label.toLowerCase()}
      </Pill>
      <Text style={styles.heroTitle}>{selectedMood.prompt}</Text>
      <PrimaryButton title="Enter this space" full={false} onPress={enterMood} />
    </View>
    <LivingLight accent={selectedMood.accent} progress={0.18} />
  </View>
</AmbientBackdrop>

<RealmCard
  title="Moonlit Harbor"
  subtitle="A warm story carried by slow ocean light."
  meta="8 min · Story"
  accent="lavender"
  icon="moon-outline"
  onPress={() => router.push("/player")}
/>
```

## 5. جریان داده‌ی Create → Player → Library

1. `app/(tabs)/create.tsx` انتخاب‌های چهار مرحله را با `useState` نگه می‌دارد.
2. در پایان، یک `CreatedAudio` با `id` و `createdAt` ساخته می‌شود.
3. `addCreated(item)` آن را در ابتدای `created` قرار می‌دهد و هم‌زمان history را به‌روزرسانی می‌کند.
4. Player با `addHistory(title)` سابقه‌ی پخش را به‌روز می‌کند و با `toggleSaved(title)` وضعیت Saved را تغییر می‌دهد.
5. `app/(tabs)/library.tsx` با `useNavayiStore()` snapshot فعلی را می‌خواند و created/saved/history را در tabهای محلی نمایش می‌دهد.

نمونه:

```tsx
const snapshot = useNavayiStore();

const createExperience = () => {
  const item: CreatedAudio = {
    id: `created-${Date.now()}`,
    title: `${tone} ${experienceType}`,
    subtitle: `${narrator.name} · ${ambience.name}`,
    duration: "10:00",
    accent: narrator.accent,
    icon: "sparkles-outline",
    type: "Created by me",
    createdAt: new Date().toISOString(),
  };
  addCreated(item);
  router.push({ pathname: "/player", params: { title: item.title } });
};
```

این store عمداً in-memory است و بعد از restart پاک می‌شود. جایگزین production آن باید یک repository باریک با API مشابه داشته باشد تا screenها مجبور به تغییر نشوند.

## 6. Routing

- `(tabs)` فقط برای پنج ناحیه‌ی اصلی است: Home، Explore، Create، Library و Profile.
- مسیرهای مستقل برای journeyها هستند: `/player`، `/sleep`، `/voice`، `/memory`، `/settings` و `/vip`.
- `app/dev/theme-lab.tsx` route توسعه‌ای است و componentهای زنده را در یک صفحه نشان می‌دهد؛ بخشی از navigation اصلی نیست.
- برای هر route جدید، `Stack.Screen` را فقط وقتی لازم است اضافه کنید؛ Expo Router فایل را خودکار route می‌کند. سپس `public/manus-routes.json` را برای smoke test به‌روزرسانی کنید.

## 7. RTL، localization و accessibility

- متن‌ها را در نسخه‌ی production از translation key بخوانید؛ متن انگلیسی فعلی برای prototype است.
- برای چیدمان از `marginStart`/`marginEnd` و `paddingStart`/`paddingEnd` استفاده کنید؛ `left`/`right` را فقط برای glow تزئینی نگه دارید.
- `IconButton`، کارت‌های قابل لمس و CTAها باید `accessibilityRole` و `accessibilityLabel` داشته باشند.
- `MoodOrb` باید selected state را به screen reader اعلام کند.
- ترتیب semantic content را در RTL حفظ کنید؛ فقط iconهای جهت‌دار را در یک لایه‌ی icon mapping flip کنید.
- برای scalable typography، line-height را همراه font size تعریف کنید و از محدود کردن بی‌دلیل عنوان به عرض ثابت پرهیز کنید.

## 8. بررسی قبل از تحویل

```bash
pnpm check
pnpm lint
pnpm test
```

بعد از تغییرات runtime یا route، سرویس‌های managed باید running باشند و routeهای manifest با HTTP 200 بررسی شوند. هر قابلیت صوتی/AI که هنوز backend ندارد باید در UI با wording مفهومی یا reference-only مشخص شود.

## 9. دو مسیر backend بدون دو اپ جدا

NAVAYI یک frontend واحد دارد و provider از طریق `lib/backend` انتخاب می‌شود. مسیر `global` از Supabase و مسیر `regional` از API منطقه‌ای استفاده می‌کند. برای صفحه‌ی جدید از hook مشترک استفاده کنید:

```tsx
const backend = useBackend({
  mode: "auto",
  preferredLocale: conversationLanguage === "Persian" ? "fa-IR" : "en-US",
});

const health = await backend.health();
```

برای بازار جهانی مقدارهای `EXPO_PUBLIC_SUPABASE_URL` و `EXPO_PUBLIC_SUPABASE_ANON_KEY` عمومی هستند؛ service-role key هرگز وارد Expo نمی‌شود. برای مسیر فارسی مقدار `EXPO_PUBLIC_REGIONAL_API_BASE_URL` به API امن منطقه‌ای اشاره می‌کند. جزئیات و contract در `docs/MULTI_BACKEND_ARCHITECTURE.md` ثبت شده است.
