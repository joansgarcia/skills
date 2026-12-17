---
name: research
description: Map what is true today, or evaluate external options, with primary sources or a spike, and save the cited findings. Use when the user wants a topic investigated, a task hinges on an unverified fact, or a claim needs proof by execution.
argument-hint: "What do you want to find out?"
---

A claim without **evidence** is a guess. Cite it or observe it; leave project code untouched.

## Process

**1. Frame**

Pick the **purpose**:

- **Map**: what is true today, in the code, a library or an API. The output is facts; decisions come later, with the user.
- **Evaluate**: which external option fits. Write the decision and its criteria first.

A request about how to build something is a design question. Rewrite it as neutral questions about what exists today, show them to the user and Map those. A request with both purposes gets one file for each.

If a question reads two ways, ask the user which.

Then pick how each question gets its evidence:

- **Read**: the code or the docs hold the answer.
- **Spike**: only execution reveals it, or the sources are silent or conflict.

**2. Delegate**

Brief a fresh **background agent** per independent question with the question, paths, versions and its evidence section (Read or Spike), then keep working.

- **Map**: always delegate, so the facts are gathered blind. The brief carries the question alone; the goal behind it stays with you.
- **Evaluate**: delegate when one source won't settle it, and include the decision and criteria.

**3. Gather**

Gather until every load-bearing claim has evidence or is an open question.

**4. Capture**

For Map, keep only lines that would stay true if the goal changed. What the facts leave unsettled is an open question.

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

Group under headers that each state a fact. When the question covers code, include how it is tested today.

- <Claim>. Source: <URL or `path:line`, version>
- <Hypothesis>: <verdict>. Observed: <command, versions, output>

## Recommendation

Evaluate only. The option chosen, why, and those ruled out.

## Open Questions

What would settle each.

</research-template>
