import { getCollection, type CollectionEntry } from "astro:content";
import { showsInThisBuild } from "./drafts.ts";

export type WorkEntry = CollectionEntry<"work">;

/**
 * The Work entries a reader can see, in the order the Work index shows them:
 * by `order`, then title. A write-up Alex hasn't reviewed shows only under
 * `astro dev`, with a draft notice; production builds leave it out entirely.
 */
export async function getWorkEntries(): Promise<WorkEntry[]> {
  const entries = await getCollection("work", (entry) => showsInThisBuild(entry.data.reviewed));
  return entries.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** The address of an entry's write-up. */
export function workPath(entry: WorkEntry): string {
  return `/work/${entry.id}/`;
}
