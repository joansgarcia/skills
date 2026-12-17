---
name: implement
description: "Implement a ticket, spec, plan or described task in code, test-first and reviewed."
disable-model-invocation: true
argument-hint: "[ticket | spec | plan | task] [--with <name,...>] [--commit] [--pr]"
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.12"
  adapted_from:
    - https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md (Matt Pocock)
    - https://github.com/mattpocock/skills/blob/main/skills/engineering/implement-spec/SKILL.md (Matt Pocock)
    - https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md (Superpowers)
    - https://github.com/cursor/plugins/blob/main/pstack/skills/architect/SKILL.md (Lauren Tan, pstack)
    - https://github.com/affaan-m/ECC/blob/main/commands/prp-implement.md (ECC, from PRPs by Wirasm)
---

The plan already did the thinking. Execute it, and prove each behaviour that matters with a test you watched fail and then pass.

## Arguments

Natural language is also valid.

- **The work**: a ticket, spec or plan (number, URL or path), or the task described in words.
- `--with <name,...>`: skills, commands or rules to follow throughout. Find each by name; ask about any you cannot find.
- `--commit`: commit the work.
- `--pr`: commit the work and open a PR.

With neither `--commit` nor `--pr`, leave the changes uncommitted.

## Process

**1. Load the work**

Read the reference in full, with its comments and its parent spec. To find the tracker, check `AGENTS.md`, `CLAUDE.md`, `docs/agents/issue-tracker.md`, then `git remote`; if none settles it, ask. Tickets are read-only here.

With no reference, take the goal from this conversation. If there is no clear goal, ask for one before touching anything.

- **A ticket or a described task**: implement that alone. If a ticket that blocks it is still open, say so and ask.
- **A spec, a plan, or a ticket with sub-tickets**: look for its tickets. If it has them, show the **frontier** (the tickets whose blockers are all done), recommend where to start, and ask: that ticket, or all of them in order? If it has none, implement the whole thing, phase by phase.

**2. Settle the doubts**

Read the code the work touches, the project's standards, and any installed skill that covers its language or framework. Name the ones you will follow.

Then ask, in one round, only what the code cannot answer and would change what gets built:

- **Requirements**: an ambiguity or a contradiction.
- **Architecture**: only when two shapes are valid and the wrong one is expensive to undo. Sketch both (types, signatures, module boundaries) and recommend the one where each piece of state has one owner and callers need to know least.
- **Seams**: where to test. Those named in the ticket, spec or plan are already agreed; otherwise propose them.

Most work leaves few doubts or none: continue straight through.

**3. Branch**

On a branch that others merge into (`main` or the repo's equivalent), create one for this work, following the repo's naming. If it has uncommitted changes, ask first. On any other branch, stay there.

**4. Build**

Take each phase or ticket in dependency order, without pausing between them:

- Run the `tdd` skill at the agreed seams. If it is missing, write one failing test, then only enough code to pass it, and repeat.
- Write a test only if it catches a bug that types, linting and other tests would miss. Test behavior through the public interface at the agreed seam: integration by default, unit only for logic complex enough to stand alone. A test that a behavior-preserving refactor would break is implementation-coupled; don't write it, and don't force hard-to-reach lines for coverage. A step with no behavior to prove needs no test.
- Run typechecking and the affected tests regularly. If a validation fails, fix it before moving on.
- With `--commit` or `--pr`, commit once it is green, staging only the files that are part of it.

When the plan is wrong, rule on the smallest change that satisfies the spec, note what changed and why, and keep going. Stop and ask only for an irreversible or destructive operation, a security-sensitive action, or a plan so broken that every path forward is a guess.

If a screen changed and a QA or browser skill is installed, ask whether to use it. One passed in `--with` needs no question.

Done when every acceptance criterion is met and the full test suite, run once at the end, passes.

**5. Review**

Run the `code-review` skill, passing the commit you started from as the base and the work as the spec. If it is missing, one fresh subagent reviews that diff against the spec and the project's standards.

Show the findings and wait for the user to choose. Fix those, run the full suite again and, with `--commit` or `--pr`, commit the fixes on top.

**6. Open the PR**

Only with `--pr`. Read the repo's contribution rules first: if they bar PRs from agents, hand the user the title and body instead.

Otherwise run the `pr` skill or command. If there is none, use the repo's PR template and the provider's CLI, and link the ticket.

**7. Report**

Fill the `<report-template>` in the user's language. Drop empty lines, and say which skill was missing, if any.

<report-template>

## ✅ <The work>

<What the user can do now, in one or two sentences.>

- **Branch:** <name> · <n commits | uncommitted> · <PR URL>
- **Tests:** <result of the full suite>
- **Review:** <what it found, what was fixed, what was left>
- **Decided on the way:** <what changed from the plan → why>
- **Pending:** <what needs the user>

</report-template>
