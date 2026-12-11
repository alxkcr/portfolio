/**
 * Whether content shows in this build: always under `astro dev`, so Alex can
 * read drafts locally, and in a production build only once `approved`.
 */
export function showsInThisBuild(approved: boolean): boolean {
  return import.meta.env.DEV || approved;
}
