# Testing standards

Write tests. Not too many. Mostly integration.

A test exists to give confidence that the software works. These rules are mandatory for every new test, in any language, with or without TDD.

## The gate

Before writing a test, name the bug it would catch: a plausible mistake in this code that produces a wrong result for a user or caller. Write the test only if types, linting and the other tests would all miss that bug.

- Code with no logic of its own gets no test: pass-through calls, plain accessors, constants, static markup, framework behavior.
- Zero new tests is a valid outcome. When a change adds none, say why in one line.
- Coverage shows where to look for untested behavior. It is never a target.

## Choosing the level

**Integration is the default.** Exercise the behavior through the public interface its real callers use, with its real collaborators running, and assert the result they observe. A helper is covered by the behavior that uses it.

Mock only what you cannot control or must not trigger: third-party APIs, payments, email, time, randomness.

**Unit is the exception.** Write one only when both hold:

1. The logic is complex in its own right: a calculation, a parser, an algorithm, a state machine.
2. Its cases are impractical to cover through integration.

Cover each behavior at one level only.

## What a valid test looks like

- **Named for the behavior**: "rejects an expired coupon", not "calls validateCoupon".
- **Independent expectation**: the expected value comes from the spec, a worked example or a known literal, never from the code under test.
- **Survives refactoring**: it fails only when behavior changes.

## Rejected tests

Do not write a test that is:

- **Tautological**: it recomputes the expected value the way the code does, or asserts what its own setup put there.
- **Implementation-coupled**: it reaches private members or asserts internal calls, their order or internal state.
- **Presence-only**: it asserts that something exists, renders or is defined, when no logic decides whether it does.
- **Redundant**: another test already fails for the same bug.
- **Coverage-driven**: its only purpose is to execute a line.
