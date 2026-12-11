/** Contact channels shown in the footer and, later, on the CV and About pages. */
export const CONTACT = {
  email: "hello@alexkuchar.com",
  github: "https://github.com/alxkcr",
  linkedin: "https://www.linkedin.com/in/alexkuchar/",
} as const;

/** The two languages the site is written in: English throughout, German for the legal pages and the German CV. */
export type Locale = "en" | "de";

/** Dogear's repository, linked from About and the CV. */
export const DOGEAR_URL = "https://github.com/alxkcr/dogear";

export const SITE_NAME = "Alex Kuchar";

/** The production address; canonical URLs and preview image URLs use it. */
export const SITE_URL = "https://alexkuchar.com";
