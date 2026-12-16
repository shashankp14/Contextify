[← Contextify Studio](../../README.md) · [Download all six files](https://raw.githubusercontent.com/shashankp14/Contextify/main/docs/examples/focus-timer.zip)

# Focus timer for students

> A focus timer for students with study streaks and breaks.

This is the actual **Download sample** export from the landing page with Claude Code selected. You can read every file here without signing in. The sample uses a fixed template. Studio uses your answers to generate a larger, custom plan.

| Decision | Where to check it |
| --- | --- |
| 25-minute sessions and a daily goal of four | [Product requirements](#prdmd) |
| Keep progress on this device | [Architecture](#architecturemd) |
| A calm interface with keyboard support | [Design](#designmd) |
| What to implement first | [Task list](#tasksmd) |
| How to give a coding assistant the plan | [Agent instructions](#agentsmd) and [Claude Code instructions](#claudemd) |

## PRD.md

```markdown
# Product requirements

A focus timer for students with study streaks and breaks.

## Audience

Students

## Target

Web

## Features

- Start, pause and reset a focus session
- Switch between focus and break periods
- Show a count of completed sessions
- 25 minutes of focus, then a short break
- A daily goal of four sessions
- Keep the streak on this device

## Assumptions to verify

- Design the first release for students.
- Keep data on one device without requiring an account.
- Defer payments and advanced settings.

## Acceptance criteria

A user can complete the main flow on web. Invalid input explains how to recover without losing progress.
```

## ARCHITECTURE.md

```markdown
# Architecture

## Stack

- Next.js App Router, TypeScript and Tailwind CSS
- IndexedDB

## Data preference

On this device

## Flow

Keep presentation, feature logic and data access separate. Validate input at the boundary and update the view only after a successful operation.

Read from device storage on launch. Handle unavailable storage and failed writes.

## Constraints

- Design the first release for students.
- Keep data on one device without requiring an account.
- Defer payments and advanced settings.
```

## DESIGN.md

```markdown
# Interface design

Direction — Calm and focused.

Audience — Students. Target — Web.

Keep secondary controls quiet and avoid unnecessary motion.

## Interaction checklist

- Label every control and preserve visible keyboard focus.
- Support reduced motion and large text.
- Design empty, loading, error and success states.
- Pair status icons with text.

## Flows to design

- Start, pause and reset a focus session
- Switch between focus and break periods
- Show a count of completed sessions
- 25 minutes of focus, then a short break
- A daily goal of four sessions
- Keep the streak on this device
```

## TASKS.md

```markdown
# Implementation checklist

- [ ] Confirm the assumptions in PRD.md.
- [ ] Set up the web project using ARCHITECTURE.md.

- [ ] Start, pause and reset a focus session
- [ ] Switch between focus and break periods
- [ ] Show a count of completed sessions
- [ ] 25 minutes of focus, then a short break
- [ ] A daily goal of four sessions
- [ ] Keep the streak on this device

- [ ] Verify data handling — On this device.
- [ ] Test keyboard navigation and small screens.
- [ ] Run lint, tests and production build.
```

## AGENTS.md

```markdown
# Project instructions

A focus timer for students with study streaks and breaks.

Read PRD.md, ARCHITECTURE.md and DESIGN.md before starting. Work through TASKS.md in order. Confirm ambiguous assumptions before changing scope. Keep changes focused and preserve existing work.

## Working agreement

- Use the project’s existing package manager.
- Add tests for each feature and its error states.
- Run the available lint, type checks and tests before marking tasks complete.
- Report any checks you could not run.
```

## CLAUDE.md

```markdown
# Claude Code instructions

Follow AGENTS.md in the project root. Read PRD.md and ARCHITECTURE.md, then implement the first unchecked item in TASKS.md using DESIGN.md.
```
