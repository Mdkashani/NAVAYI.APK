export type BuiltInNarratorKey = "mother" | "father" | "young_man" | "young_woman";

export type BuiltInNarrator = {
  key: BuiltInNarratorKey;
  name: string;
  description: string;
  primaryUse: string;
};

export const BUILT_IN_NARRATORS: readonly BuiltInNarrator[] = [
  {
    key: "mother",
    name: "مادر",
    description: "صدای زنانه بزرگسال و پخته، گرم، اطمینان‌بخش و آشکارا مادرانه.",
    primaryUse: "قصه شب، خاطرات و گفت‌وگوی آرام",
  },
  {
    key: "father",
    name: "پدر",
    description: "صدای مردانه بزرگسال و پخته، متین، مهربان و آشکارا پدرانه.",
    primaryUse: "روایت، تجربه زندگی و داستان",
  },
  {
    key: "young_man",
    name: "مرد جوان",
    description: "صدای مردانه جوان، گرم و دلنشین با بافت کمی خش‌دار و دو‌رگه طبیعی.",
    primaryUse: "داستان، ماجراجویی و گفت‌وگوی روزمره",
  },
  {
    key: "young_woman",
    name: "زن جوان",
    description: "صدای زنانه جوان، شفاف، گرم، گیرا و دلنشین با بیان طبیعی.",
    primaryUse: "داستان، آموزش و محتوای روزانه",
  },
] as const;

export type CustomFrameAssignment = {
  slot: 1 | 2;
  voiceProfileId: string;
};

export type SavedMemoryItem = {
  id: string;
  title: string;
  savedAt: string;
  isSaved: boolean;
  contentType: "story" | "conversation" | "memory" | "audio";
};

export type WeeklyMemoryAlbum = {
  key: string;
  title: string;
  weekStart: string;
  weekEnd: string;
  itemIds: string[];
  itemCount: number;
};

type LocalDateParts = { year: number; month: number; day: number };

function localDateParts(instant: Date, timeZone: string): LocalDateParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
}

function dateKey(parts: LocalDateParts): string {
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function weekBounds(parts: LocalDateParts): { start: string; end: string } {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  const start = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  date.setUTCDate(date.getUTCDate() + 6);
  const end = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  return { start: dateKey(start), end: dateKey(end) };
}

/**
 * Returns the first free house portrait frame for a custom profile.
 * The two wall frames are shortcuts, not a limit on Library profiles.
 * Existing assignments are never replaced implicitly.
 */
export function assignNextCustomFrame(
  assignments: readonly CustomFrameAssignment[],
  voiceProfileId: string,
): CustomFrameAssignment | null {
  const normalizedId = voiceProfileId.trim();
  if (!normalizedId || assignments.some((entry) => entry.voiceProfileId === normalizedId)) return null;

  const occupied = new Set(assignments.map((entry) => entry.slot));
  const slot = ([1, 2] as const).find((candidate) => !occupied.has(candidate));
  return slot ? { slot, voiceProfileId: normalizedId } : null;
}

/**
 * Groups only explicitly saved items by Monday-to-Sunday weeks in the
 * supplied IANA time zone. The week key is its local Monday date, avoiding
 * locale-dependent week-number ambiguity.
 */
export function groupSavedItemsIntoWeeklyAlbums(
  items: readonly SavedMemoryItem[],
  timeZone: string,
): WeeklyMemoryAlbum[] {
  // Validate the IANA time zone even when there are no saved items.
  new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date(0));

  const groups = new Map<string, { bounds: { start: string; end: string }; items: SavedMemoryItem[] }>();
  for (const item of items) {
    if (!item.isSaved) continue;
    const instant = new Date(item.savedAt);
    if (!Number.isFinite(instant.getTime())) {
      throw new RangeError(`Invalid savedAt timestamp for memory item: ${item.id}`);
    }
    const bounds = weekBounds(localDateParts(instant, timeZone));
    const existing = groups.get(bounds.start);
    if (existing) existing.items.push(item);
    else groups.set(bounds.start, { bounds, items: [item] });
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, group]) => {
      const ordered = [...group.items].sort((a, b) => Date.parse(a.savedAt) - Date.parse(b.savedAt));
      return {
        key: weekStart,
        title: `هفته منتهی به ${group.bounds.end}`,
        weekStart,
        weekEnd: group.bounds.end,
        itemIds: ordered.map((item) => item.id),
        itemCount: ordered.length,
      };
    });
}
