import { getCollection, type CollectionEntry } from "astro:content";

export type WorkEntry = CollectionEntry<"work">;

/** Every Work entry in the order the Work index shows them: by `order`, then title. */
export async function getWorkEntries(): Promise<WorkEntry[]> {
  const entries = await getCollection("work");
  return entries.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** The address of an entry's write-up. */
export function workHref(entry: WorkEntry): string {
  return `/work/${entry.id}/`;
}
