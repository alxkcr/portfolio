import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { TAGS } from "./tags.ts";

/**
 * The Writing collection: one Markdown file per post in src/content/writing/.
 * An unknown tag or a missing required field fails the build.
 */
export const writing = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    // Unquoted YAML dates (2026-12-11) arrive as Date; z.date() reports a missing one as "Required".
    pubDate: z.date(),
    updatedDate: z.date().optional(),
    tags: z.array(z.enum(TAGS)).min(1),
    draft: z.boolean().default(false),
  }),
});
