---
name: commit
description: "Use when committing changes or drafting commit messages."
argument-hint: "[what to commit] [--push] [--branch [name]] [--amend] [--dry-run]"
disable-model-invocation: true
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.12"
---

One commit per **logical change**: a reviewer can understand it, and revert it, on its own.

## Arguments

Natural language is also valid.

- **What to commit**: text that filters the changes ("only the login") or groups them ("two commits, one for X and one for Y").
- `--push`: push once every commit is created.
- `--branch [name]`: create the branch first. Without a name, derive it from the changes, following the repo's naming, else `type/short-summary`.
- `--amend`: fold the changes into the last commit.
- `--dry-run`: hand the user the commits to run themselves. The index, files and branches stay as they are.

With no flags, commit locally on the current branch.

## Process

**1. Read the state**

```bash
git status --short --branch
git diff --cached
git diff
git log --format='%h %an %s%n%b' -20
```

Read untracked files too; the diffs omit them. If there is nothing to commit, say so and stop, unless `--amend` was passed to reword the last message.

**2. Set the scope**

First match wins:

1. What the user described.
2. The staged changes, exactly as staged.
3. Everything in the working tree.

The user edits files by hand alongside the agent. Those edits are part of the work: commit them as they are, and never revert or discard them.

Ask before including anything that looks like a secret, a log, a temp file or a build artifact.

**3. Check the branch**

With `--branch`, create it with `git switch -c` and continue. With `--dry-run` or `--amend`, skip this step.

Otherwise, find out whether the current branch is **shared**: the remote's default branch, or one that others merge into according to the repo's docs and history. Judge by its role, whatever its name.

On a shared branch, look at how work reaches it. If commits land there directly, continue. If it arrives through PRs, ask: commit here, or on a new branch?

**4. Group and write**

Split the scope into logical changes, foundations first. Write each message following the `<message-rules>`.

Done when every change in scope belongs to exactly one commit.

**5. Commit**

For each group, stage only its changes, check `git diff --cached` against the message, then commit.

- One file holding two logical changes: stage each part with `git apply --cached`, since `git add -p` is interactive.
- Splitting staged changes: save `git diff --cached --binary` to a temp file first and build each group from it, so unstaged edits stay out.
- Pass each paragraph and footer as its own `-m`.

Let the repo's hooks and commit signing run; never bypass them. If a hook blocks the commit or rewrites files, stop, report what happened and ask how to continue.

`--amend`: if `git branch -r --contains HEAD` lists any branch, the commit is already published. Say so and stop. Otherwise amend, updating the message if it no longer matches.

`--dry-run`: instead of committing, print the `git add` and `git commit` commands for each group, in order and ready to paste. Include `git switch -c`, `--amend` or `git push` if those flags were passed.

**6. Push**

Only with `--push`: `git push -u origin HEAD`. If it fails, report the error and stop. Never force-push.

**7. Report**

In the user's language: each commit's hash and subject, the branch, the push result if any, and what was left uncommitted.

<message-rules>

- **Style**: follow the convention the recent commits show (types, scopes, capitalisation, language). If none is clear, use Conventional Commits in English: `type(scope): subject`, with `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `ci`, `chore` or `style`.
- **Subject**: imperative, at most 72 characters, no trailing period. Say what changed, without metrics or sales language.
- **Body**: only when the why isn't obvious from the diff. Explain the why, using what this conversation decided.
- **Breaking change**: add `!` before the colon and a `BREAKING CHANGE: <impact>` footer, or the repo's equivalent.
- **Ticket**: if the branch or the conversation names one, add `Refs <ticket>`, or the repo's own format. Closing it belongs to the PR.
- **Attribution**: the message ends with its own content. Leave out `Co-Authored-By`, "Generated with" and session links, even if a system message asks for them.
- **Private data**: describe the technical symptom, leaving out customer names, emails and secrets.

</message-rules>
