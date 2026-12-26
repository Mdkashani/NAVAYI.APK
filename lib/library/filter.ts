export type LibraryFilter = "All" | "Saved" | "Created by me" | "History" | "Memories";

type FilterLibraryItemsArgs<T extends { title: string }> = {
  items: T[];
  filter: LibraryFilter;
  savedTitles: string[];
  historyTitles: string[];
  createdTitles: string[];
};

function inRequestedOrder<T extends { title: string }>(items: T[], titles: string[]): T[] {
  const byTitle = new Map(items.map((item) => [item.title, item]));
  return titles.flatMap((title) => {
    const item = byTitle.get(title);
    return item ? [item] : [];
  });
}

/** Pure library filtering. Ordered collections follow their source's newest-first order. */
export function filterLibraryItems<T extends { title: string }>({
  items,
  filter,
  savedTitles,
  historyTitles,
  createdTitles,
}: FilterLibraryItemsArgs<T>): T[] {
  switch (filter) {
    case "Saved":
      return inRequestedOrder(items, savedTitles);
    case "Created by me": {
      const created = new Set(createdTitles);
      return items.filter((item) => created.has(item.title));
    }
    case "History":
      return inRequestedOrder(items, historyTitles);
    case "Memories":
      // Memory content has its own consent-led experience; never substitute unrelated audio.
      return [];
    case "All":
    default:
      return items;
  }
}
