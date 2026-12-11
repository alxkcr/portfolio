# alexkuchar.com

For any UI work, any text on the site (blog drafts included) and any review of either, use the `design-quality` skill (`.claude/skills/design-quality/`). Every design value comes from `src/styles/tokens.css`; see `README.md` for commands and `docs/tokens.md` for the tokens.

## Commits

Use Conventional Commits: `type(scope): subject`, with type one of feat, fix, docs, style, refactor, perf, test, build, ci, chore. Subject in lowercase imperative, no trailing period. No `Co-Authored-By` trailers or other AI attribution in commits or PR descriptions.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on alxkcr/portfolio, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
