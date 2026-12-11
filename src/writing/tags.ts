/**
 * The fixed tag list. A post may only use these tags; anything else fails the
 * build. Add a tag here, with its label, before using it in a post.
 */
export const TAGS = ["engineering", "ai-workflow", "java", "web"] as const;

export type Tag = (typeof TAGS)[number];

/** How each tag reads in visible text; the tag itself is used in URLs. */
export const TAG_LABELS: Record<Tag, string> = {
  engineering: "Engineering",
  "ai-workflow": "AI workflow",
  java: "Java",
  web: "Web",
};

export function tagPath(tag: Tag): string {
  return `/writing/tags/${tag}/`;
}
