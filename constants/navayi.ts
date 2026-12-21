import { Ionicons } from "@expo/vector-icons";

/** Central palette — Nasir light language (docs/NAVAYI_CLOUD_ROLE_AND_INSPIRATION.md).
 * Legacy accent keys are kept so existing screens keep working:
 * lavender = Nasir Rose (night / sleep), blue = Soft Sky, teal = Turquoise,
 * gold = Soft Gold, warm = Warm Rose. Turquoise is the action colour (`primary`). */
export const COLORS = {
  ink: "#040D1C",
  navy: "#071326",
  surface: "#071326",
  surfaceElevated: "#102A4D",
  surfaceMuted: "#050F20",
  border: "#153C62",
  text: "#EFE5D2",
  textStrong: "#F8F5EE",
  muted: "#A7B4BC",
  dim: "#6F8594",
  primary: "#42C6C3",
  lavender: "#C98286",
  blue: "#78B8C2",
  teal: "#42C6C3",
  gold: "#D6B36A",
  warm: "#E3A6A0",
  danger: "#E08A8A",
} as const;

export type Accent = "lavender" | "blue" | "teal" | "gold" | "warm";
export type IconName = keyof typeof Ionicons.glyphMap;

export type Mood = { label: string; icon: IconName; accent: Accent; prompt: string };
export type AudioItem = { title: string; subtitle: string; duration: string; accent: Accent; icon: IconName; type?: string };

export const MOODS: Mood[] = [
  { label: "Sleep deeply", icon: "moon-outline", accent: "lavender", prompt: "A slower world for tonight." },
  { label: "Unwind", icon: "water-outline", accent: "teal", prompt: "Let the noise soften around you." },
  { label: "Focus", icon: "scan-outline", accent: "blue", prompt: "A quiet current for clear work." },
  { label: "Feel close", icon: "heart-outline", accent: "warm", prompt: "Make room for a familiar voice." },
  { label: "Explore", icon: "sparkles-outline", accent: "gold", prompt: "Follow a sound you have not heard yet." },
];

export const REALMS = [
  { title: "Moonlit Harbor", subtitle: "A warm story carried by slow ocean light.", meta: "8 min · Story", icon: "moon-outline" as IconName, accent: "lavender" as Accent },
  { title: "Rain on Glass", subtitle: "Soft rain, distant thunder and a quiet room.", meta: "45 min · Nature", icon: "rainy-outline" as IconName, accent: "blue" as Accent },
  { title: "Deep Forest Air", subtitle: "A green, spacious soundscape for exhale.", meta: "32 min · Ambient", icon: "leaf-outline" as IconName, accent: "teal" as Accent },
  { title: "Letters to Home", subtitle: "A gentle narrated memory for slower evenings.", meta: "10 min · Voice", icon: "heart-outline" as IconName, accent: "warm" as Accent },
];

export const AUDIO_ITEMS: AudioItem[] = [
  { title: "Moonlit Harbor", subtitle: "Warm female narrator", duration: "08:24", icon: "moon-outline", accent: "lavender", type: "Sleep story" },
  { title: "River, 3 AM", subtitle: "Water and distant wind", duration: "26:10", icon: "water-outline", accent: "teal", type: "Nature" },
  { title: "A Soft Place to Land", subtitle: "Calm companion voice", duration: "12:04", icon: "heart-outline", accent: "warm", type: "Voice experience" },
  { title: "Blue Hour Focus", subtitle: "Ambient synth and rain", duration: "42:00", icon: "musical-notes-outline", accent: "blue", type: "Focus" },
  { title: "Night Garden", subtitle: "Leaves, crickets and low light", duration: "18:22", icon: "leaf-outline", accent: "teal", type: "Soundscape" },
];

export const CATEGORIES = [
  { title: "Sleep stories", subtitle: "6–10 minute journeys", icon: "moon-outline" as IconName, accent: "lavender" as Accent },
  { title: "Relaxation", subtitle: "Slow the room down", icon: "water-outline" as IconName, accent: "teal" as Accent },
  { title: "Nature sounds", subtitle: "Rain, water, forest", icon: "leaf-outline" as IconName, accent: "teal" as Accent },
  { title: "Narrations", subtitle: "Voices with a point of view", icon: "book-outline" as IconName, accent: "warm" as Accent },
  { title: "Ambient soundscapes", subtitle: "Music, air and space", icon: "musical-notes-outline" as IconName, accent: "blue" as Accent },
  { title: "Focus spaces", subtitle: "Ambient, slow and clear", icon: "radio-outline" as IconName, accent: "blue" as Accent },
  { title: "Smart Discovery", subtitle: "Popular, then personal", icon: "sparkles-outline" as IconName, accent: "gold" as Accent },
];

export const NARRATORS = [
  { name: "Mira", detail: "Warm · intimate", accent: "warm" as Accent, icon: "person-outline" as IconName },
  { name: "Nora", detail: "Soft · airy", accent: "lavender" as Accent, icon: "moon-outline" as IconName },
  { name: "Arman", detail: "Low · grounded", accent: "blue" as Accent, icon: "mic-outline" as IconName },
  { name: "Sol", detail: "Bright · curious", accent: "gold" as Accent, icon: "sunny-outline" as IconName },
];

export const AMBIENCES = [
  { name: "Rain", icon: "rainy-outline" as IconName, accent: "blue" as Accent },
  { name: "Ocean", icon: "water-outline" as IconName, accent: "teal" as Accent },
  { name: "Forest", icon: "leaf-outline" as IconName, accent: "teal" as Accent },
  { name: "Fireplace", icon: "flame-outline" as IconName, accent: "warm" as Accent },
];

export const VIP_FEATURES = [
  { title: "Premium sleep worlds", subtitle: "Long-form stories and deeper night atmospheres.", icon: "moon-outline" as IconName },
  { title: "Advanced Voice Studio", subtitle: "More control over narrator, tone and sound design.", icon: "mic-outline" as IconName },
  { title: "Private voice experiences", subtitle: "More room for personal, consent-led conversations.", icon: "lock-closed-outline" as IconName },
  { title: "Exclusive discovery", subtitle: "Editorial collections shaped around your listening.", icon: "sparkles-outline" as IconName },
];
