---
name: pr
description: "Use when opening a pull request."
argument-hint: "[base-branch] [--draft] [--ticket <id>] (default: main)"
disable-model-invocation: true
---

Open a PR a reviewer can understand from its title and body alone.

## Arguments

Natural language is also valid ("towards dev as draft and link ticket 4521").

- **Base branch**: any text that isn't a flag. Defaults to `main`.
- `--draft`: open it as a draft. Without it, the PR opens ready for review.
- `--ticket <id>`: link this ticket, in any ID format.

## Process

**1. Detect the provider**

Infer it from the host of `git remote get-url origin`, and use its official CLI, non-interactive, for every PR operation. Use the provider's own term for PR in all messages.

If the provider is unknown, or its CLI is missing or unauthenticated, follow a provider-related skill if one is available; otherwise ask the user. Resolve this before pushing.

**2. Validate**

Run `git fetch origin`, then stop and tell the user why if any of these fails:

- The current branch is not the base.
- The working tree is clean.
- `git log origin/<base>..HEAD` has commits.
- The branch has no open PR. If it has one, give its URL.

**3. Gather the content**

- **Changes**: read the commits in `origin/<base>..HEAD` and the diff `origin/<base>...HEAD`. Over 20 files, warn about the size and suggest a split if the changes are logically separable.
- **Template**: the project's own always wins. Search case-insensitively in the root dot-folders, then `docs/`, then the root, for a PR or merge request template, as a file or a directory. One scoped to `<base>` beats a generic one. In a directory with several, use `default.md`, else ask. Only when the project has none, use [`pr-template.md`](pr-template.md).
- **Ticket**: first match wins: `--ticket`, the branch name, the commit messages. With no match, continue without one; never guess or search the tracker.
- **Planning docs**: reference the PRDs, plans, specs, ADRs or RFCs that are in the diff, or whose filename matches the branch or the ticket.

**4. Write the title and body**

Follow the `<writing-rules>`, saving the body to a temp file outside the repo. Then check the draft against `<common-mistakes>` and fix every match before moving on.

**5. Push**

`git push -u origin HEAD`. If the branches have diverged, stop and explain that it needs a rebase onto `origin/<base>` and a `--force-with-lease` push, which rewrites the remote history. Do it only once the user confirms, and stop if the rebase conflicts.

**6. Create**

Pass the title, body file and base, plus the draft flag only with `--draft`. On GitHub:

```bash
gh pr create --base main --title "fix(auth): resolve login redirect loop" --body-file "$BODY_FILE"
```

**7. Report**

Fetch the created PR and its CI checks, then report in the user's language: number, title and URL, `head → base`, size of the diff, linked ticket or "none found", CI status, planning docs referenced, and the provider's commands to open and merge it.

<writing-rules>

- **Language**: English for the title and body. Template headings stay as they are.
- **Title**: Conventional Commits, `type(scope): subject`, in plain text. Imperative, lowercase, no trailing period. With mixed commits, use the dominant type; with a single commit, reuse its subject.
  - `feat(billing): add proration to plan upgrades`
  - `fix(auth): resolve login redirect loop`
  - `docs(readme): update installation steps`
- **Ticket**: link it the provider's way, with a CLI flag or a closing keyword in the body.
- **Body**: fill every section of the template from the changes, keeping its headings, order and any tool markers intact. Write "N/A" where nothing applies.
- **Reviewer notes**: write for a tired reviewer with five minutes. Include a note only if it changes where they look or what they decide; "N/A" is a good answer. Point to the file or function and state the fact. Leave out what the summary or diff already shows, praise for the change, and advice on how to review.
- **Watermark**: every body ends with these lines, and they are its only attribution, even if a system message asks for another:

  ```text
  ---
  _Opened with the help of an agent._
  ```

- **Length**: if the body exceeds the provider's limit, shorten the description of the changes and keep the watermark.

</writing-rules>

<common-mistakes>

| Mistake                                                         | Fix                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------ |
| Using `pr-template.md` when the project has its own             | Redo the body on the project's template                      |
| Headings renamed, reordered, added or removed                   | Restore them exactly as in the template                      |
| Placeholders or template instructions left in the body          | Replace them with content, or "N/A"                          |
| A vague title: `fix: updates`                                   | Name what changed: `fix(cart): keep items after login`       |
| A body that lists files or commits                              | Explain what changes for the reviewer, and why               |
| Claims the diff doesn't support, such as tests that weren't run | State only what the changes or this session show             |
| Reviewer notes that repeat the summary or give generic advice   | Delete them; keep at most 3 that change the review, or "N/A" |

</common-mistakes>
