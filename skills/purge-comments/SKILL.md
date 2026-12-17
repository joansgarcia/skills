---
name: purge-comments
description: "Spawn Comment Sicko and fix accepted findings. Use only when the user asks for it by name or asks to remove comments."
disable-model-invocation: true
argument-hint: "[path | repo] (default: this branch's diff)"
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.13"
  adapted_from:
    - https://github.com/cursor/plugins/blob/main/pstack/skills/no-comments/SKILL.md (Lauren Tan, poteto, pstack)
    - https://github.com/cursor/plugins/blob/main/pstack/agents/comment-sicko.md (Lauren Tan, poteto, pstack)
---

# Purge comments

Spawn Comment Sicko. Act on accepted findings.

Defer to Comment Sicko's fresh perspective.

## Scope

Use the caller's files, diff or whole repo. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. Spawn a fresh subagent with [`comment-sicko.md`](comment-sicko.md) as its prompt. Pass the scope.
2. Inspect its report. Reject scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable. A keep survives only with proof it is about something we cannot change. Audit missed scoped lint and TypeScript suppressions. Correctness or safety suppressions stay actionable `MUST KILL`s. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it.
3. Delete without asking. Fix trivial accepted flags directly by renaming, extracting, deleting a dead path, dropping a parameter, or using the real API. Remove every named workaround. Never bolt on symptom guards. Report larger reshapes and out-of-scope root causes open.
4. List any documents in scope that nobody uses. Delete them only if the user approves.
5. Run the typecheck, linter and tests.
6. Report the deletion count, fixes and open work.
