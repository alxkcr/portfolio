---
title: Dogear
summary: A book-tracking REST API in Java and Spring Boot, built as a modular monolith with typo-tolerant search, an Open Library catalog import and tests against real infrastructure.
order: 1
stack: [Java 25, Spring Boot 4.2, Spring Modulith, PostgreSQL, Elasticsearch, Testcontainers]
links:
  repo: https://github.com/alxkcr/dogear
  docs: https://github.com/alxkcr/dogear/blob/main/docs/README.md
reviewed: false
---

The API is not deployed yet. It is feature-complete and waiting for its first deployment. The repository’s [quick start](https://github.com/alxkcr/dogear#quick-start) runs the whole stack locally with Docker Compose.

## The problem

Readers want to find a book even when they misspell its title, keep track of where they are in it, review it and get suggestions based on what they enjoyed. Doing that with real books needs real data. Open Library publishes its catalog as monthly CC0 dumps, about 12 GB compressed for works, editions and authors, but most records lack ISBNs, covers or descriptions.

I wanted to build Dogear as a system that could run in production, from design decisions to tests to deployment, and to build and run it alone on one server.

## What I built

Dogear is one Spring Boot application split into seven feature modules: accounts, catalog, search, covers, tracking, reviews and recommendations. Modules talk only through public APIs and events, and a Spring Modulith test checks those boundaries in CI ([ADR 0001](https://github.com/alxkcr/dogear/blob/main/docs/adr/0001-modular-monolith.md)). PostgreSQL holds all data. Elasticsearch holds a search index that can always be rebuilt from PostgreSQL, kept in sync through events stored in the same transaction as the change ([ADR 0002](https://github.com/alxkcr/dogear/blob/main/docs/adr/0002-postgres-source-of-truth.md)).

<figure>
  <svg class="diagram" viewBox="0 0 340 700" role="img" aria-labelledby="dogear-architecture-title" aria-describedby="dogear-architecture-caption">
    <title id="dogear-architecture-title">Dogear architecture</title>
    <defs>
      <marker id="dogear-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
        <path class="diagram-arrow" d="M0 0 L8 4 L0 8 Z" />
      </marker>
    </defs>
    <rect class="diagram-box" x="70" y="0" width="200" height="52" />
    <text class="diagram-name" x="170" y="18">Clients</text>
    <text class="diagram-note" x="170" y="36">mobile app, website</text>
    <line class="diagram-line" x1="170" y1="52" x2="170" y2="76" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="70" y="76" width="200" height="52" />
    <text class="diagram-name" x="170" y="94">Caddy</text>
    <text class="diagram-note" x="170" y="112">TLS</text>
    <line class="diagram-line" x1="170" y1="128" x2="170" y2="152" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-group" x="8" y="152" width="324" height="268" />
    <text class="diagram-title" x="170" y="176">Dogear API · Spring Boot</text>
    <rect class="diagram-box" x="24" y="196" width="132" height="36" />
    <text class="diagram-name" x="90" y="214">catalog</text>
    <rect class="diagram-box" x="184" y="196" width="132" height="36" />
    <text class="diagram-name" x="250" y="214">search</text>
    <line class="diagram-line" x1="156" y1="214" x2="184" y2="214" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="24" y="252" width="132" height="36" />
    <text class="diagram-name" x="90" y="270">covers</text>
    <line class="diagram-line" x1="90" y1="232" x2="90" y2="252" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="184" y="252" width="132" height="36" />
    <text class="diagram-name" x="250" y="270">tracking</text>
    <rect class="diagram-box" x="24" y="308" width="132" height="36" />
    <text class="diagram-name" x="90" y="326">accounts</text>
    <rect class="diagram-box" x="184" y="308" width="132" height="36" />
    <text class="diagram-name" x="250" y="326">reviews</text>
    <rect class="diagram-box" x="80" y="364" width="180" height="36" />
    <text class="diagram-name" x="170" y="382">recommendations</text>
    <line class="diagram-line" x1="170" y1="420" x2="170" y2="674" />
    <line class="diagram-line" x1="170" y1="470" x2="148" y2="470" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="8" y="444" width="140" height="52" />
    <text class="diagram-name" x="78" y="462">PostgreSQL</text>
    <text class="diagram-note" x="78" y="480">source of truth</text>
    <line class="diagram-line" x1="170" y1="470" x2="192" y2="470" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="192" y="444" width="140" height="52" />
    <text class="diagram-name" x="262" y="462">Elasticsearch</text>
    <text class="diagram-note" x="262" y="480">search index</text>
    <line class="diagram-line" x1="170" y1="538" x2="148" y2="538" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="8" y="512" width="140" height="52" />
    <text class="diagram-name" x="78" y="530">Redis</text>
    <text class="diagram-note" x="78" y="548">cache</text>
    <line class="diagram-line" x1="170" y1="538" x2="192" y2="538" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="192" y="512" width="140" height="52" />
    <text class="diagram-name" x="262" y="530">Cloudflare R2</text>
    <text class="diagram-note" x="262" y="548">covers</text>
    <line class="diagram-line" x1="170" y1="606" x2="148" y2="606" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="8" y="580" width="140" height="52" />
    <text class="diagram-name" x="78" y="598">Open Library</text>
    <text class="diagram-note" x="78" y="616">dumps and API</text>
    <line class="diagram-line" x1="170" y1="606" x2="192" y2="606" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box" x="192" y="580" width="140" height="52" />
    <text class="diagram-name" x="262" y="598">SMTP</text>
    <text class="diagram-note" x="262" y="616">email</text>
    <line class="diagram-line diagram-dashed" x1="148" y1="674" x2="170" y2="674" marker-end="url(#dogear-arrow)" />
    <rect class="diagram-box diagram-dashed" x="8" y="648" width="140" height="52" />
    <text class="diagram-name" x="78" y="666">Vault</text>
    <text class="diagram-note" x="78" y="684">secrets</text>
  </svg>
  <figcaption id="dogear-architecture-caption">The mobile app and the website reach the API through Caddy, which handles TLS. Inside the API, the catalog module feeds search and covers. The API keeps its data in PostgreSQL, indexes it in Elasticsearch, caches in Redis, stores covers in Cloudflare R2, imports books from Open Library and sends email over SMTP. Vault supplies its secrets. Redrawn from the diagram in Dogear’s README, with the Redis cache from ADR 0021 added.</figcaption>
</figure>

- Catalog: a restartable Spring Batch job ranks Open Library’s works by its reading-log and ratings dumps and imports the top 20,000. Books outside that set are imported on demand, when a reader looks one up by ISBN or opens one from an Open Library search ([ADR 0003](https://github.com/alxkcr/dogear/blob/main/docs/adr/0003-popularity-seeded-catalog.md)).
- Search: Elasticsearch with fuzzy, edge-n-gram and phonetic matching and ASCII folding, so “Tolkein” finds Tolkien and “Godel” finds Gödel. When Elasticsearch is down or takes longer than a second, PostgreSQL answers with trigram matching instead ([ADR 0013](https://github.com/alxkcr/dogear/blob/main/docs/adr/0013-search-design.md)).
- Recommendations: content-based, built from the books a reader finished and liked. Books similar to ones they abandoned or rated low rank lower. New readers pick favorite genres at signup, so suggestions work from the first day ([ADR 0009](https://github.com/alxkcr/dogear/blob/main/docs/adr/0009-content-based-recommendations.md)).
- Accounts: RS256 JWTs with rotating refresh tokens, Google and Apple sign-in, email verification and rate-limited login and registration. Secrets such as the token signing key come from HashiCorp Vault ([ADR 0007](https://github.com/alxkcr/dogear/blob/main/docs/adr/0007-authentication.md), [ADR 0010](https://github.com/alxkcr/dogear/blob/main/docs/adr/0010-vault-for-secrets.md)).
- API contract: the OpenAPI spec is committed to the repository, a test fails the build when the live API drifts from it, and a typed TypeScript client is generated from it for the app and the website ([API contract](https://github.com/alxkcr/dogear/blob/main/docs/api-contract.md)).
- Tests: API tests run the whole application against PostgreSQL, Elasticsearch, Redis, an S3 stand-in, Mailpit and Vault in Testcontainers, with Open Library, Google and Apple faked by WireMock. CI runs them in four parallel shards ([ADR 0012](https://github.com/alxkcr/dogear/blob/main/docs/adr/0012-testing-strategy.md)).

Every major decision has an Architecture Decision Record that lists the alternatives I rejected. There are 21 so far, listed in the [ADR index](https://github.com/alxkcr/dogear/blob/main/docs/adr/README.md).

## Stack

- API: Java 25, Spring Boot 4.2, Spring Modulith, Spring Batch, Spring Security, PostgreSQL with Flyway, Elasticsearch, Redis, HashiCorp Vault, Cloudflare R2, Resilience4j
- Testing and delivery: JUnit 5, Testcontainers, RestAssured, WireMock, Docker Compose, Caddy, GitHub Actions
- Clients: TypeScript, a client generated from the OpenAPI spec, Expo for the mobile app, Astro for the website

I chose a modular monolith over microservices because one developer with no need to scale would pay for network calls, distributed transactions and several deployments and get nothing back ([ADR 0001](https://github.com/alxkcr/dogear/blob/main/docs/adr/0001-modular-monolith.md)). For the same reason, production is planned as Docker Compose on a single Hetzner server rather than Kubernetes ([ADR 0011](https://github.com/alxkcr/dogear/blob/main/docs/adr/0011-deployment.md)).

## What I learned

The ADRs also record where the first version was wrong. Two changes stand out.

- Search first asked Open Library in the same request whenever Elasticsearch found fewer than five books. An uncached call with a five-second timeout stalled search as you type, and search failed whenever Elasticsearch was down. Now Elasticsearch answers, PostgreSQL answers when it can’t, Open Library has its own endpoint that the app calls after a longer typing pause, and Redis caches book details and Open Library results ([ADR 0021](https://github.com/alxkcr/dogear/blob/main/docs/adr/0021-search-fallbacks-and-redis-cache.md)).
- CI took about six minutes. Sharding the API tests by module set a target of two to two and a half, but five jobs downloading dependencies from Maven Central at once were rate-limited. Now one job fills the dependency cache and the others run offline ([ADR 0019](https://github.com/alxkcr/dogear/blob/main/docs/adr/0019-sharded-ci.md)).

The API is feature-complete and waiting for its first deployment ([API roadmap](https://github.com/alxkcr/dogear/issues/1)). A mobile app built with Expo and a companion website built with Astro are in progress ([app and website roadmap](https://github.com/alxkcr/dogear/issues/65)).
