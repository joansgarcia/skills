---
name: pr
description: "Use when opening a pull request."
argument-hint: "[base-branch] [--draft] [--ticket <id>] [--provider <name>] (default: main)"
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.12"
---

# Create Pull Request

**Input**: `$ARGUMENTS` — optional, may contain a base branch name and/or flags. Natural language is also valid (e.g., "towards dev as draft and link ticket 4521").

**Parse `$ARGUMENTS`**:
- Extract any recognized flags (`--draft`)
- Extract `--ticket <id>` flag (any ID format; provider decides how to link)
- Extract `--provider <name>` flag (overrides auto-detection; for self-hosted / unrecognized hosts)
- Treat remaining non-flag text as the base branch name
- Default base branch to `main` if none specified

---

## Phase 0 — DETECT PROVIDER

1. `--provider` given → use it. Else infer from host of `git remote get-url origin`.
2. All provider ops (auth check, existing PR lookup, create, view, CI checks, open in browser, merge) → provider's official CLI, non-interactive. Verify CLI installed + authenticated before push.
3. Provider unknown, no CLI, or CLI missing/unauthenticated → look for provider-related skills (project or installed), follow if found. Else ask user. No push until resolved.

Use provider's own term for PR in all messages.

---

## Phase 1 — VALIDATE

```bash
git branch --show-current
git status --short
git log origin/<base>..HEAD --oneline
```

| Check | Condition | Action if Failed |
|---|---|---|
| Not on base branch | Current branch ≠ base | Stop: "Switch to a feature branch first." |
| Clean working directory | No uncommitted changes | Run the `commit` skill without flags, then re-check. Not installed → warn: "You have uncommitted changes. Commit or stash first." |
| Has commits ahead | `git log origin/<base>..HEAD` not empty | Stop: "No commits ahead of `<base>`. Nothing to PR." |
| No existing PR | Provider CLI finds no open PR for this branch | Stop: "PR already exists: <url>." |

---

## Phase 2 — DISCOVER

### Template

Search case-insensitive, first hit wins:
1. Explore repo: root dot-folders (provider config), then `docs/`, then root.
2. Match `.md` files/dirs named as PR template. Common names: `pull_request_template.md`, `PULL_REQUEST_TEMPLATE/`, `pull-request-template.md`, `merge_request_templates/`, `pull_request_template/`.
3. Template scoped to `<base>` (e.g. `pull_request_template/branches/<base>.md`) beats generic one.
4. Template dir with several files → use `default.md` if present, else ask user.

Provider uses unusual paths → check provider-related skills (see Phase 0) before giving up.

### Commit Analysis

```bash
git log origin/<base>..HEAD --format="%h %s" --reverse
```

- **Title**: conventional commit format (`feat: ...`, `fix: ...`); dominant type if mixed; single commit → use its message as-is.
- **Change summary**: group commits by type/area.

### File Analysis

```bash
git diff origin/<base>..HEAD --stat
git diff origin/<base>..HEAD --name-only
```

Categorize changed files: source, tests, docs, config, migrations.

### Planning Artifacts

Explore repo for planning docs (PRDs, plans, specs, reports). Common locations:
- `.claude/prds/`, `.claude/plans/`
- `.claude/PRPs/prds/`, `.claude/PRPs/plans/`, `.claude/PRPs/reports/`
- `plans/`, `docs/plans/`
- `docs/prd/`, `docs/prds/`
- `docs/spec/`, `docs/specs/`
- `docs/adr/`, `docs/rfcs/`

Reference **only** those in diff (`--name-only`) or whose filename matches branch name / ticket ID.

### Ticket

Resolve the ID, first match wins:
1. `--ticket` flag
2. Ticket-like ID in branch name
3. Ticket-like ID in commit messages

No ID found → no linking, never block, note in output. Never query tracker or guess related tickets.

Link: provider-native — CLI flag and/or closing keyword in body. Unsure → provider skills or CLI `--help`.

---

## Phase 3 — PUSH

```bash
git push -u origin HEAD
```

If push fails due to divergence:
```bash
git fetch origin
git rebase origin/<base>
git push --force-with-lease -u origin HEAD
```

If rebase conflicts occur, stop and inform the user.

---

## Phase 4 — CREATE

### Language

- **Verbatim**: template headings, code, paths, identifiers, watermark.
- **Title**: the language of the repo's commits.
- **Text under headings**: the language collaborators write prose in, judged only by the descriptions and comments of recent PRs. Titles, commits and headings are no evidence: teams often keep those in English. No prose to judge → English.

These rules override any configured response language, which covers only your messages to the user.

### Body

- **With template**: fill every section from the commit/file analysis; write "N/A" where nothing applies.
- **Without template**: use this one, replacing only the `<...>` placeholders. Repeat a bullet as needed, keep related changes together, and check only testing actually done:

```markdown
## Summary
<1-3 sentences: what this PR does and why>

## Changes
- **<bug | new | breaking | docs | perf | refactor>**: <what was added, modified, or removed>

## Testing
- [ ] <testing performed>
- [ ] <new tests added, or "None">

## Related Tickets
<ticket reference, or "None">
```

### Watermark (mandatory)

End **every** body (any provider, with or without template) with:

```markdown
---
_Opened with the help of an agent._
```

No other tool/model attribution or co-author trailer — this line replaces them.

### Create

Before creating, compare the headings in the draft with those in the template: they must all match exactly. Reset any that have not met the standards.

Create it with the provider CLI: title, base, body, draft if `--draft` was parsed, and the ticket link from Phase 2.

---

## Phase 5 — VERIFY

Fetch created PR details and its CI checks with the provider CLI (no CI configured is fine).

---

## Phase 6 — OUTPUT

```
<provider PR term> #<number>: <title>  [<provider>]
URL: <url>
Branch: <head> → <base>
Changes: +<additions> -<deletions> across <changedFiles> files
Ticket: <id linked, or "none found">

CI Checks: <status summary, "pending" or "none configured">

Artifacts referenced:
  - <PRDs/plans linked in body>

Next steps:
  - <provider CLI command>  → open in browser
  - /code-review <number>   → review it
  - <provider CLI command>  → merge when ready
```

---

## Edge Cases

- **Unknown provider, CLI missing or not authenticated**: look for a related skill first, then ask the user (see Phase 0).
- **Force push needed**: use `git push --force-with-lease`, never `--force`.
- **Multiple templates**: list them and ask the user to choose.
- **Large PR (>20 files)**: warn about size; suggest splitting if logically separable.
- **Body exceeds provider limit**: shorten Changes first; keep watermark.
