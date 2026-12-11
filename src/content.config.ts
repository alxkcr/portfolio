import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { writing } from "./writing/collection.ts";

/**
 * Work: one Markdown file per project in src/content/work/. Adding a project
 * means adding one file. The body follows problem → what was built → stack →
 * what was learned or the outcome.
 */
const work = defineCollection({
  loader: glob({ base: "./src/content/work", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences, shown on the Work index and under the title. */
    summary: z.string(),
    /** Position on the Work index, lowest first. */
    order: z.number().int(),
    /** The main technologies, named as the project's own README names them. */
    stack: z.array(z.string()).nonempty(),
    links: z.strictObject({
      repo: z.url().optional(),
      docs: z.url().optional(),
      live: z.url().optional(),
    }),
    /**
     * False until Alex has read and approved the write-up. An unreviewed
     * write-up shows only under `astro dev`, with a draft notice; production
     * builds leave it out.
     */
    reviewed: z.boolean().default(false),
    /**
     * A post about the project, by its file name in src/content/writing/.
     * The write-up links to it at the end, once the post is published.
     */
    post: reference("writing").optional(),
  }),
});

export const collections = { work, writing };
