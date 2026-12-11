# Bookshelf: plan

Status: planned, not built. The section waits for Dogear's reader API, which does not exist yet. Until then, About mentions reading in a sentence or two and nothing else on the site depends on this plan.

## What it is

A Bookshelf page at `/bookshelf` showing what Alex is reading, has read and wants to read, taken from Alex's own shelf in [Dogear](https://github.com/alxkcr/dogear). The site stays static: the data is fetched when the site is built, never by the visitor's browser.

## Data

The shape follows Dogear's shelf entry (`docs/shelf.md` and `ShelfController.ShelfEntryResponse` in the Dogear repo), so the portfolio needs no mapping layer of its own beyond dropping fields it does not show:

```ts
type ShelfStatus = "WANT_TO_READ" | "READING" | "READ" | "DID_NOT_FINISH";

interface ShelfEntry {
  book: {
    id: string; // UUID
    title: string;
    authors: { id: string; name: string }[];
    cover: { medium: string; large: string } | null;
  };
  status: ShelfStatus;
  addedAt: string; // ISO 8601 instant
  updatedAt: string;
}
```

For books currently being read, Dogear's currently-reading item adds `currentPage`, `totalPages` and `percentage`; the page may show progress from those.

`DID_NOT_FINISH` entries are not shown unless Alex decides otherwise. The page groups by status, most recently updated first (Dogear's own order).

## Source: Dogear's reader API

Dogear's shelf endpoints (`/api/v1/me/shelf`) need a user's access token. The portfolio will instead call a read-only reader API that Dogear will expose for one public shelf. That API is Dogear's to design; this plan only assumes:

- one request (or a few pages) returns the whole public shelf in the shape above;
- it needs no user token, or a read-only token stored as a build secret (`DOGEAR_READER_TOKEN`), never committed;
- cover URLs point at Dogear's own cover storage.

## Build-time loading

- An Astro content loader (`src/content.config.ts`, collection `bookshelf`) fetches the shelf during `astro build` and validates it with a schema matching `ShelfEntry`. A response that does not match fails the build, so a broken API never ships an empty or garbled page.
- If the API cannot be reached, the build fails rather than publishing an empty shelf; Cloudflare keeps serving the last good deploy.
- Covers are downloaded at build time and served from alexkuchar.com, so the page makes no request to a third-party origin (the site-wide Playwright check enforces this).
- Tests through the built-site seam run against a fixture shelf (a local JSON file used when `DOGEAR_READER_URL` is unset), so CI does not depend on the live API.

## Nightly rebuild

The shelf changes without any commit to this repo, so the site is rebuilt on a schedule. Cloudflare never builds the site (see [deploy.md](deploy.md)): CI builds, tests and uploads it, because the build needs Chromium for the CV PDFs and the `IMPRINT_ADDRESS` secret. So the nightly rebuild is a scheduled run of the same CI workflow, not a Cloudflare deploy hook. A Direct Upload project has no deploy hooks anyway.

Add a schedule to the triggers in `.github/workflows/ci.yml`:

```yaml
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: "0 3 * * *" # 03:00 UTC, on main
  workflow_dispatch:
```

The deploy job already deploys every run that isn't a pull request, under the branch name `main` for scheduled and manual runs. If the shelf fetch fails, the build fails, and the last good deploy stays live.

GitHub pauses scheduled workflows in a repository with no activity for 60 days; a commit or a manual run re-enables it.

## When it ships

- Add Bookshelf to the navigation and the footer if it earns a place there.
- Mention it in About instead of the reading sentence.
- Add a short note to the privacy policy if covers or data come from anywhere other than Dogear.
