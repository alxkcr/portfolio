---
title: "How I build with AI agents"
description: "I build Dogear with AI agents. This post is about the setup that decides whether their code stays: written instructions, ADRs, tests against real Postgres and Elasticsearch, and checks in CI that fail on their own."
pubDate: 2026-12-11
tags: [engineering, ai-workflow]
draft: true
---

Let’s get the honest part out of the way first: I build [Dogear](https://github.com/alxkcr/dogear), my book-tracking API, with AI agents. I’m self-taught, I don’t have years of professional Java behind me, and I’m not going to pretend every line in that repo came out of my own head.

[TODO Alex: optional - roughly how much of Dogear the agents write, in your own words.]

[TODO Alex: one or two sentences on how you started using agents - when, which tool, and what made you stick with it.]

What I *can* say is this: code an agent writes gets into `main` when a set of checks I set up beforehand pass on it. Generating code is the easy part now… knowing whether it does what you meant is the whole job. So this post is mostly about the boring stuff around the agent - which, it turns out, is where all the work is.

## Write it down before anyone writes code

An agent starts every session with no memory of the last one (goldfish, basically). So everything it needs to know has to live in the repo.

Dogear has a short [`CLAUDE.md`](https://github.com/alxkcr/dogear/blob/main/CLAUDE.md) (and an identical [`AGENTS.md`](https://github.com/alxkcr/dogear/blob/main/AGENTS.md) for tools that look for that name). It says what the project is - Java 25, Spring Boot 4.2, a modular monolith - how to run the build, and where the rest lives: the issue tracker, the triage labels, the [glossary](https://github.com/alxkcr/dogear/blob/main/GLOSSARY.md) and the ADRs. The details sit in [`docs/agents/`](https://github.com/alxkcr/dogear/tree/main/docs/agents), so the top-level file stays small enough to actually get read.

The work itself starts as a GitHub issue. There’s a [spec issue for the API](https://github.com/alxkcr/dogear/issues/1) and [another for the mobile app and website](https://github.com/alxkcr/dogear/issues/65), and the work under them is split into sub-issues with acceptance criteria an agent can check itself against. Issues get a label: `ready-for-agent` when an agent can do the whole thing, `ready-for-human` when it can’t (setting up Apple and Google developer accounts, for example… no agent is signing those contracts for me).

A good example is [issue #104](https://github.com/alxkcr/dogear/issues/104), search fallbacks and a Redis cache. It doesn’t say “make search more resilient”. It says that when Elasticsearch is unreachable the search endpoint answers from Postgres, with fuzzy matching, and the response looks the same. And it lists the API tests that have to exist when it’s done. That’s a sentence an agent can be held to.

## Decisions go on the record

An agent that doesn’t know a decision was made will happily make it again… from scratch, every session. That’s what the [ADRs](https://github.com/alxkcr/dogear/tree/main/docs/adr) are for - 21 of them so far, each with the context, the decision and the alternatives that were rejected and why. [ADR 0001](https://github.com/alxkcr/dogear/blob/main/docs/adr/0001-modular-monolith.md) is the modular monolith; microservices are in there as “one developer and no scaling need. Rejected.”

The [domain docs guide](https://github.com/alxkcr/dogear/blob/main/docs/agents/domain.md) tells an agent to read the ADRs that touch the area it’s working in, and to say so out loud if what it’s about to do contradicts one, instead of quietly overriding it. When a decision does change, it changes on the record: issue #104 ended in [ADR 0021](https://github.com/alxkcr/dogear/blob/main/docs/adr/0021-search-fallbacks-and-redis-cache.md), which amends the [testing strategy](https://github.com/alxkcr/dogear/blob/main/docs/adr/0012-testing-strategy.md) and the search design.

[TODO Alex: optional - a time an agent proposed something an ADR had already ruled out, and what happened.]

## Tests that talk to real things

The catch with mocks when an agent writes both the code *and* the test: the mock says whatever the agent told it to say. The test passes, everyone’s happy, and nothing was actually checked.

So Dogear’s integration and API tests run against real infrastructure with Testcontainers. [`TestcontainersConfiguration`](https://github.com/alxkcr/dogear/blob/main/server/src/test/java/com/alexkuchar/dogear/TestcontainersConfiguration.java) starts Postgres, Elasticsearch (built from the same Dockerfile that Docker Compose uses), Redis, Mailpit for email and an S3-compatible store for covers. [ADR 0012](https://github.com/alxkcr/dogear/blob/main/docs/adr/0012-testing-strategy.md) adds Vault to the list, and WireMock stands in only for the things I don’t run myself, like Open Library.

The tests from issue #104 show it best. [`PostgresSearchFallbackApiTest`](https://github.com/alxkcr/dogear/blob/main/server/src/test/java/com/alexkuchar/dogear/search/PostgresSearchFallbackApiTest.java) literally pauses the Elasticsearch container and then checks that search still answers - from Postgres, in the same shape. There’s no way to fake that with a clever mock. Either the fallback works against a real dead Elasticsearch, or the test goes red.

## Checks an agent can’t talk its way past

An agent can tell you “all done, everything works!” with total confidence. CI doesn’t care how confident anyone is.

Two checks in particular guard the things that are easy to break without noticing:

- Module boundaries: Dogear is split into modules like catalog, search, accounts and reviews, and they may only talk through public APIs and events. [`ModuleStructureTest`](https://github.com/alxkcr/dogear/blob/main/server/src/test/java/com/alexkuchar/dogear/ModuleStructureTest.java) calls Spring Modulith’s `verify()`, so an agent that reaches into another module’s internals to “just quickly” grab a repository fails the build.
- The API contract: `openapi.json` at the root is the contract the mobile app and website are built against. [`OpenApiContractApiTest`](https://github.com/alxkcr/dogear/blob/main/server/src/test/java/com/alexkuchar/dogear/OpenApiContractApiTest.java) compares the live spec with the committed file and prints a diff when they differ, and the `api-client` job checks the generated TypeScript types still match it ([how the contract works](https://github.com/alxkcr/dogear/blob/main/docs/api-contract.md)). Changing the API on purpose is fine - but then it shows up as a diff in the same pull request, where I can see it.

All of it runs in [one CI workflow](https://github.com/alxkcr/dogear/blob/main/.github/workflows/ci.yml), sharded so the server tests run in parallel ([ADR 0019](https://github.com/alxkcr/dogear/blob/main/docs/adr/0019-sharded-ci.md)), with a single `ci-ok` gate that fails if any job that ran failed or was cancelled.

## When the checks catch something

This is where the setup earns its keep.

[Issue #113](https://github.com/alxkcr/dogear/issues/113) started as a test failing now and then on pull requests that had nothing to do with the catalog import. Easy to shrug off as flaky… except the test, which shuts the app down in the middle of an import and starts it again, had found a real bug: depending on where the shutdown lands, the next import doesn’t resume - it starts over from scratch and the progress is lost. The issue files it as a real bug, and it’s still open, so no victory lap yet.

And to be fair, not every red test is a hidden bug. [Issue #112](https://github.com/alxkcr/dogear/issues/112) is a recommendations test that’s just plain flaky, and that’s open too. Both got an issue, though, which is the point - a red test gets looked at.

[TODO Alex: how #113 was found - did you spot the pattern, did an agent, and what you did next.]

## Review, with the spec next to it

The review setup in the repo has two axes: Standards (does it follow the repo’s rules?) and Spec (does it do what the issue asked for?). For anything that touches the app, the website or emails, there’s a third, Design, checked against a `design-quality` skill that lives in the repo ([how reviews work](https://github.com/alxkcr/dogear/blob/main/docs/agents/code-review.md), [ADR 0020](https://github.com/alxkcr/dogear/blob/main/docs/adr/0020-ui-quality.md)).

So the question for a change like #104 becomes “does this do what the issue says, line by line?” - which has an answer.

## What I still do myself

[TODO Alex: the parts you do by hand - e.g. writing and grilling the spec, deciding what goes in an ADR, reading diffs, merging. Only what you actually do.]

[TODO Alex: one honest example of an agent getting something wrong, and which check (or which human - you) caught it.]

## So… does it work?

[TODO Alex: your own verdict in a sentence.] Agents do get things wrong. The setup above is about where that gets caught: in a test against a real container, in CI, or in review against the issue. If you want to check my work, everything I mentioned is linked above - [the repo](https://github.com/alxkcr/dogear) is public.

[TODO Alex: a closing line in your own words - what you’d tell someone starting out with agents.]
