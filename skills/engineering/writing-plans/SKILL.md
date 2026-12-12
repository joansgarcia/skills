---
name: writing-plans
description: "Turn the idea in the current conversation into a technical plan that a fresh agent can build from."
disable-model-invocation: true
argument-hint: "What are we planning? (default: the idea in this conversation)"
---

Turn the idea discussed in this conversation into a plan that decides **how** it will be built. The conversation is the source: what the user said, agreed to and ruled out.

Write for an agent in a fresh session that never saw this conversation. It can read the code, but a decision missing from the plan is lost.

The plan stops at the design: the decisions, the phases and the checks.

## Process

**1. Ground the idea in the code**

Explore the area the idea touches, using the project's glossary vocabulary and respecting its ADRs.

Done when you can point to the `path:line` where each affected behaviour lives today, or have confirmed that it does not exist yet.

**2. Draft the plan**

Fill the `<plan-template>` below. Omit a section that has nothing to say. Keep the headings as they are and write the body in the user's language.

Then reread the draft as the fresh agent and fix what fails:

- Everything agreed in the conversation is covered by a decision or listed as out of scope.
- Every line decides something. "Handle errors properly" becomes which error and what happens.
- Each module, entity and term keeps one name throughout.
- No decision rests on a **gap**.

**3. Get approval**

Pick the destination, first match wins:

1. The folder where the repo already keeps plans, following its naming.
2. The project's issue tracker, if its CLI or tool is available and authenticated.
3. `docs/plans/YYYY-MM-DD-<slug>.md`, created if missing.

Show the user the full plan and name its destination, then wait for an explicit yes. Apply any changes and show the result again. Approval covers that destination only.

**4. Save or publish**

Write the file or create a single issue holding the whole plan. Reply with its path or URL and any assumption worth a second look.

## When you hit a gap

A **gap** is something the design depends on that neither the conversation nor the code settles, or where the two contradict each other. Most plans have none: continue straight through. When one appears, at any step, pause there and close it:

- **A missing fact**: run the `research` skill if it is available; otherwise investigate it yourself.
- **A missing decision**, one only the user can weigh: ask through the interactive question tool, with your recommendation first.

Then resume the step you were on. A doubt that would leave the design unchanged is an assumption: record it in the plan and keep going.

<plan-template>

# <Feature>

## Goal

The idea in two or three sentences, and what is true once it is built.

## Context

What exists today, as `path:line` references, and the constraints that shape
the design. Link any research file beside the conclusion taken from it.

## Implementation Decisions

### <The decision, as a short statement>

- **Decision:** what will be done, naming the modules and contracts involved.
- **Why:** the reason, with its evidence.
- **Rejected:** the real alternative and what ruled it out.
- **Touches:** the paths affected.

## Implementation Phases

The design's phases in order. For each: what it makes possible, which earlier
phases it needs and why, and which phases can run in parallel with it.

## Testing Decisions

The behaviours that prove it works, including the failures most likely to hurt
a user. For each, the highest existing seam where it can be tested, and a
similar test in the repo to follow.

## Out of Scope & Assumptions

What is deliberately left out, and what was taken as true without confirmation.

</plan-template>

Write decisions in prose. Include code only when it states a decision more precisely than prose can, such as a schema, a type or a state machine, trimmed to the part that decides.
