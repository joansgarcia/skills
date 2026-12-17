---
name: writing-plans
description: "Turn the idea in the current conversation into a technical plan that a fresh agent can build from."
disable-model-invocation: true
argument-hint: "What are we planning? (default: the idea in this conversation)"
---

Turn the idea discussed in this conversation into a plan that decides **how** it will be built. The conversation is the source: what the user said, agreed to and ruled out.

Write for an agent in a fresh session that never saw this conversation. It can read the code, but a decision missing from the plan is lost.

The plan covers the design and the order of work: the decisions, the steps and the checks. It does not contain the code itself.

## Process

**1. Ground the idea**

Read any prior `research*.md`, `decision-*.md` and ADRs that exist. If there are none, plan from the conversation and say so in one line; do not stop.

Then explore the area the idea touches in the code, using the project's glossary vocabulary and respecting its ADRs.

Done when you can point to the `path:line` where each affected behaviour lives today, or have confirmed that it does not exist yet.

**2. Draft the plan**

Fill the `<plan-template>` below. Omit a section that has nothing to say. Keep the headings as they are and write the body in the user's language.

Then reread the draft as the fresh agent and fix what fails:

- Everything agreed in the conversation is covered by a decision or listed as a non-goal.
- Every line decides something. "Handle errors properly" becomes which error and what happens.
- Each module, entity and term keeps one name throughout.
- No decision rests on a **gap**.

**3. Get approval**

Pick the destination, first match wins:

1. The folder where the repo already keeps plans, following its naming.
2. The project's issue tracker, if its CLI or tool is available and authenticated.
3. Ask the user where to save it, offering `docs/plans/` or `plans/` at the repo root, named `YYYY-MM-DD-<slug>.md`, created if missing.

Show the user the assumptions first, then the full plan, and name its destination, then wait for an explicit yes. Apply any changes and show the result again. Approval covers that destination only.

**4. Save or publish**

Write the file or create a single issue holding the whole plan. Reply with its path or URL and any assumption worth a second look.

## When you hit a gap

The interview is over; this skill writes down its result. A **gap** is something the design depends on that the conversation and the code leave unsettled, or where they contradict each other. Most plans have none: continue straight through. When one appears, at any step, pause there and close it:

- **A missing fact**: look in the code, then run the `research` skill if it is available.
- **A missing decision**, a contradiction or a choice expensive to reverse: ask one question through the interactive question tool, with your recommendation first.
- **Several missing decisions**: stop, list them and recommend a `grilling` session before drafting.

Then resume the step you were on. Any other doubt is an assumption: record it in Non-Goals and keep going.

<plan-template>

# Plan: <Feature>

**Status:** Draft | In Review | Approved | Implemented
**Created:** <date>

## Summary

The idea in one paragraph, and what is true once it is built.

## Motivation

Why this is needed.

## Goals

- What this achieves.

## Non-Goals

- What is deliberately left out.
- What was taken as true without confirmation, marked as an assumption.

## Technical Design

What exists today, as `path:line` references, and the constraints that shape
the design. Link any research file beside the conclusion taken from it.

### <The decision, as a short statement>

- **Decision:** what will be done, naming the modules and contracts involved.
- **Why:** the reason, with its evidence.
- **Touches:** the paths affected.

## Implementation Approach

The steps in order. For each: the key files, and what works once it is done.
Note "needs <step>" or "parallel with <step>" only where it changes something.

## Testing

List only behaviors whose failure would hurt a user. For each: the highest
existing seam that exposes it through the public interface, what that seam
misses, and a similar test in the repo to follow. The implementation picks each
test's level. Omit this section when nothing needs verifying.

## Alternatives Considered

The real alternatives to the decisions above and what ruled each one out.

</plan-template>

Write decisions in prose. Include code only when it states a decision more precisely than prose can, such as a schema, a type or a state machine, trimmed to the part that decides.
