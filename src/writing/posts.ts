import { getCollection, type CollectionEntry } from "astro:content";
import type { Tag } from "./tags.ts";

export type Post = CollectionEntry<"writing">;

/**
 * The posts a reader can see, newest first. Drafts show up under `astro dev`
 * so Alex can read them locally, and never in a production build.
 */
export async function publishedPosts(): Promise<Post[]> {
  const posts = await getCollection("writing", (entry) => import.meta.env.DEV || !entry.data.draft);
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** Published posts carrying `tag`, newest first. */
export async function postsTagged(tag: Tag): Promise<Post[]> {
  return (await publishedPosts()).filter((entry) => entry.data.tags.includes(tag));
}

export function postPath(entry: Post): string {
  return `/writing/${entry.id}/`;
}

/** Reading speed used for the reading time, in words per minute. */
const WORDS_PER_MINUTE = 230;

/** Minutes to read the post body, rounded up, at least one. */
export function readingMinutes(entry: Post): number {
  const words = (entry.body ?? "").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "11 December 2026", and the matching `datetime` value for a <time> element. */
export function formatDate(date: Date): { text: string; datetime: string } {
  return { text: DATE_FORMAT.format(date), datetime: date.toISOString().slice(0, 10) };
}
