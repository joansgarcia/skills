---
name: code-review
description: "Review the changes on this branch against the project's standards and the spec, and hunt for bugs in them. Findings must be about code this change adds or modifies. Use when the user asks for a code review, or when an implementation is finished and needs verifying."
argument-hint: "What should I review? (default: this branch)"
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.12"
  adapted_from:
    - https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md (Matt Pocock)
    - https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/SKILL.md (Superpowers)
    - https://github.com/anthropics/knowledge-work-plugins/blob/main/engineering/skills/code-review/SKILL.md (Anthropic)
---

The author of a change is its most lenient reader. Fresh reviewers judge the diff on three **axes**, and the user gets one short list to act on.

- **Standards**: does the code follow how this project writes code?
- **Spec**: does it do what was asked?
- **Bugs**: does it break?

## Process

**1. Pin the diff**

The base is what the user passed, else the default branch. The diff is `git diff --merge-base <base>` plus the untracked files (`git ls-files --others --exclude-standard`); the commits are `git log <base>..HEAD --oneline`.

Build the **scope set** from the same base: the changed files (`git diff --name-only --merge-base <base>` plus the untracked files) and the changed line ranges (`git diff -U0 --merge-base <base>`). Every sub-agent receives it.

Done when the base resolves and the diff is non-empty. Otherwise say which failed and stop.

**2. Find the spec**

First match wins: what the user passed, what this conversation agreed, the task referenced by the branch or commits. If none, ask. If there is no spec, skip that axis and say so in the report.

**3. Find the standards**

Collect every source in the project that says how code should be written or what things are called, whatever its name or location. The `<smells>` baseline applies on top of them.

If an installed skill covers the language or framework of the diff, name it and ask whether the reviewers should use it.

**4. Review**

Running this skill, on its own or from another skill, is the user's explicit request to spawn these subagents. Spawn one subagent per axis, in parallel, each with a fresh context. Each brief carries both diff commands, the commit list, the scope set, the `<reviewer-rules>` and its axis:

- **Standards**: the standards sources and the `<smells>` pasted in full. Report every breach of a documented standard, citing source and rule, and every smell, naming it.
- **Spec**: the spec. Report requirements missing or partial, behaviour nobody asked for, and requirements implemented wrongly. Quote the spec line for each.
- **Bugs**: edge cases (empty, null, overflow), off-by-one, race conditions, error handling and propagation, type safety, tests that miss real behaviour. Include security and performance faults (injection, authorization, exposed secrets, N+1 queries, unbounded loops, resource leaks) only when a changed line introduces or exposes them.

Done when three subagent reports (Standards, Spec, Bugs) are in hand; a review you wrote yourself is not one of them.

**5. Report**

Merge the findings into one list ranked by severity, one entry per defect even if several axes raised it. Before ranking, move to `Preexistente` every finding whose `path` is not in the scope set. Fill the `<report-template>` in the user's language.

Detail every 🔴, then 🟡 until the list holds five entries. Count the rest in one line and show them on request.

**6. Fix what the user picks**

Wait for the user to choose, then fix only that. Push back, with code or tests as proof, on a finding that is wrong.

If any fix was for a 🔴, one fresh subagent verifies those fixes and nothing else.

<reviewer-rules>

- Read-only: the working tree, index, HEAD and branches stay as they are.
- Do the whole review yourself, without spawning subagents.
- Where the spec is silent, judge by what a reasonable person using this software would expect.
- Report only code you read, each finding with `path:line`, what is wrong, why it matters and a fix.
- Scope: a finding must point at a line the diff adds or changes, or at a behaviour the diff changes. Code read elsewhere is context, not a finding. Follow calls outside the diff only to check how a changed line behaves.
- Pre-existing defects go under `Preexistente`, not in the ranked list. Mark one only when the diff makes it reachable, and say how.
- Grade by actual severity:
  - 🔴 Critical: bugs, security issues, data loss, broken functionality. Needs a trigger reachable from the code as it stands after the change; name the call path.
  - 🟡 Important: design problems, missing features, poor error handling, test gaps.
  - ⚪ Minor: style, optimization, documentation polish.
- Skip anything tooling already enforces.
- Under 400 words.

</reviewer-rules>

<smells>

Fowler code smells (_Refactoring_, ch.3), as _what it is_ → _how to fix_. Each is a judgement call, and a documented project standard overrides it.

- **Mysterious Name**: the name hides what it does or holds → rename; if no honest name comes, the design is murky.
- **Duplicated Code**: the same logic shape in more than one place → extract it.
- **Feature Envy**: a method uses another object's data more than its own → move it there.
- **Data Clumps**: the same fields or params travel together → bundle them into a type.
- **Primitive Obsession**: a primitive stands in for a domain concept → give it a type.
- **Repeated Switches**: the same cascade on the same type recurs → polymorphism, or one shared map.
- **Shotgun Surgery**: one logical change forces edits across many files → gather what changes together.
- **Divergent Change**: one module is edited for unrelated reasons → split it.
- **Speculative Generality**: abstraction for needs the spec lacks → delete it.
- **Message Chains**: long `a.b().c().d()` navigation → hide it behind one method.
- **Middle Man**: something that mostly delegates onward → call the target directly.
- **Refused Bequest**: a subclass ignores most of what it inherits → use composition.

</smells>

<report-template>

## Review: <n> findings · Ready to merge: <Yes | With fixes | No>

1. 🔴 [<Axis>] `path:line`
   <What is wrong and why it matters.>
   → <Fix in one line.>

<n> more important and <n> minor not shown.

Preexistente: <n>, not counted above.

Which ones should I fix?

</report-template>
