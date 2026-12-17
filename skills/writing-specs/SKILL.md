---
name: writing-specs
description: "Turn the current conversation into a specification and save it."
disable-model-invocation: true
argument-hint: "What are we specifying?"
metadata:
  author: Joan Sebastian Castro Garcia
  version: "2026.12.12"
  adapted_from:
    - https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md (Matt Pocock)
    - https://github.com/github/spec-kit/blob/main/templates/spec-template.md (GitHub Spec Kit)
    - https://github.com/Fission-AI/OpenSpec (OpenSpec)
---

Whoever builds this gets two things: the code and your **specification**. Every decision you leave out, they make for you.

Record what was agreed and ruled out here. Skip the interview: open points are Assumptions.

## Process

**1. Read the code**

Follow the glossary and ADRs. Check facts the design needs, with `research` if available. Done when you know what each affected behaviour does today.

**2. Agree where to test**

Propose test points: existing, closest to the user, ideally one. Wait for an answer.

**3. Draft**

Keep the template's section headings in English. Write everything else in the language the user speaks with you, bold labels included (**When**, **then**, **Why**). Drop empty sections. Check:

- Every agreement appears.
- Each scenario passes or fails.
- Each use case can be tested alone, or names the one it needs.
- Each thing has one name.

**4. Get approval**

Show the full specification. Revise until the user says yes.

**5. Ask where to save it**

Check `AGENTS.md`, `CLAUDE.md`, `docs/agents/issue-tracker.md`, earlier specifications, then `git remote`. Say what you found and ask: save it there? Otherwise, ask where.

**6. Save**

On a tracker: one issue, no labels unless asked. If access fails, say what is missing. Reply with the URL or path.

<specification-template>

# <Feature>

## Problem

What fails or is missing for the user today.

## Solution

What the user can do once it is built.

## Use Cases

A few broad use cases, one per user goal, numbered from most to least important. Variations are extra scenarios.

### 1. <Use case>

Who does what, and why.

- **When** <action>, **then** <observable result>.

## Implementation Decisions

Those that would force a rewrite or data migration to change: modules, data model, interfaces, dependencies, what stays untouched.

### <Decision in one line>

- **Decision:** what changes, in which modules and contracts.
- **Why:** the reason and its evidence.
- **Rejected:** the alternative and what ruled it out.

## Testing Decisions

Each test point, the behaviour it checks, and a test to copy.

## Out of Scope

What is left out.

## Assumptions

What nobody confirmed.

</specification-template>

Name modules, not file paths: paths go stale. Code only for schemas, types or state machines.
