import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { SITE_NAME } from "../site.ts";
import { WRITING_DESCRIPTION, postPath, publishedPosts } from "../writing/posts.ts";
import { TAG_LABELS } from "../writing/tags.ts";

export async function GET(context: APIContext) {
  const posts = await publishedPosts();
  return rss({
    title: `${SITE_NAME}: Writing`,
    description: WRITING_DESCRIPTION,
    // astro.config.mjs always sets `site`.
    site: context.site!,
    items: posts.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.pubDate,
      link: postPath(entry),
      categories: entry.data.tags.map((tag) => TAG_LABELS[tag]),
    })),
    customData: "<language>en</language>",
  });
}
