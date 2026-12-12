---
name: research
description: Settle a question with primary sources or a spike, and save the cited findings. Use when the user wants a topic investigated, a task hinges on an unverified fact, or a claim needs proof by execution.
argument-hint: "What do you want to find out?"
---

A claim without **evidence** is a guess. Cite it or observe it; leave project code untouched.

## Process

**1. Frame**

Write the question and the decision hinging on it. If it reads two ways, ask the user which.

Pick a branch:

- **Read**: the code or the docs hold the answer.
- **Spike**: only execution reveals it, or the sources are silent or conflict.

**2. Delegate**

If one source won't settle it, brief a **background agent** per independent question with the question, decision, paths, versions and its branch section, then keep working.

**3. Gather**

Follow the branch until every load-bearing claim has evidence or is an open question.

**4. Capture**

Fill `<research-template>` in the user's language, keeping its headings and omitting empty sections. Save one file per question where the repo keeps such notes, else `docs/research/YYYY-MM-DD-<slug>.md`. Reply with the answer, path and open questions.

## Read

**Explore the code and the docs** before concluding: entry points, callers and tests in the repo; official references outside it.

Trace each claim to the **primary source** that owns it: official docs, spec, first-party API or source code. Everything else is a lead. Match the version in use.

## Spike

1. Write the **hypothesis** and the result that would falsify it.
2. Build the smallest experiment that could produce it, in a new temporary directory outside the repo, on test data and local or sandbox services.
3. Record command, versions and output.
4. Rule: **confirmed**, **refuted** or **inconclusive**.

<research-template>

# <Question>

## Answer

One to three sentences.

## Findings

- <Claim>. Source: <URL or `path:line`, version>
- <Hypothesis>: <verdict>. Observed: <command, versions, output>

## Recommendation

The decision, why, and alternatives ruled out.

## Open Questions

What would settle each.

</research-template>
