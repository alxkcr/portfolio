import { getCollection, type CollectionEntry } from "astro:content";
import { showsInThisBuild } from "../drafts.ts";
import type { Tag } from "./tags.ts";

export type Post = CollectionEntry<"writing">;

/** What Writing covers, for the Writing index and the RSS feed. */
export const WRITING_DESCRIPTION =
  "Posts by Alex Kuchar on backend engineering with Java and Spring, the web, and working with AI agents.";

/**
 * The posts a reader can see, newest first. Drafts show up under `astro dev`
 * so Alex can read them locally, and never in a production build.
 */
export async function visiblePosts(): Promise<Post[]> {
  const posts = await getCollection("writing", (entry) => showsInThisBuild(!entry.data.draft));
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** The visible posts carrying `tag`, newest first. */
export async function postsTagged(tag: Tag): Promise<Post[]> {
  return (await visiblePosts()).filter((entry) => entry.data.tags.includes(tag));
}

/** The post with this id if a reader can see it; undefined for a draft in a production build. */
export async function visiblePost(id: string): Promise<Post | undefined> {
  return (await visiblePosts()).find((entry) => entry.id === id);
}

export function postPath(entry: Post): string {
  return `/writing/${entry.id}/`;
}

/** Reading speed used for the reading time, in words per minute. */
const WORDS_PER_MINUTE = 230;

/** Minutes to read the post's prose, rounded up, at least one. Code blocks are skimmed, not read, so they don't count. */
export function readingMinutes(entry: Post): number {
  const prose = (entry.body ?? "").replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "");
  const words = prose.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "11 December 2026", and the matching `datetime` value for a <time> element. */
export function formatDate(date: Date): { text: string; datetime: string } {
  return { text: DATE_FORMAT.format(date), datetime: date.toISOString().slice(0, 10) };
}
