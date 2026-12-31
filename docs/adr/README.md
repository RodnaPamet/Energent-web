# Architecture records

A record says what was decided, why, and what would change it. A coding session reads the records before it writes code, so that the same question is not decided twice in two ways. Decisions that belong to the owner, O1 to O24, are in [decisions.md](../decisions.md).

## Status

The first line after the title is the status line. It has one of three forms, and nothing else stands on it.

- `Status: Proposed (YYYY-MM-DD)`: written and waiting for the owner. The date is the day it was written.
- `Status: Accepted (YYYY-MM-DD)`: the owner has accepted it in writing on that day. Only the owner accepts a record. An agent never changes a status to Accepted by itself.
- `Status: Superseded by NNNN (YYYY-MM-DD)`: a newer accepted record replaces it. The old text stays.

## Rules

1. If a task contradicts a record, stop and ask. Do not follow one of the two in silence. The same holds when a record and the roadmap disagree.
2. The next record takes the next free number. A number is never used again and never changed.
3. The file name is `NNNN-short-title.md`, in lower case, with hyphens.
4. Add the row to the index in the same pull request. When a status changes, change it in the record and in the index together.
5. Mark each fact as verified, with its file or source, or as unverified.
6. Put no person's name, address or e-mail in a record.
7. Keep a record within two pages.

`node scripts/check-docs.mjs` fails when a record is missing from the index, when its status here differs from its own, or when a link is broken.

A recommendation that the owner accepts may also change the roadmap; [after-acceptance.md](../after-acceptance.md) lists those places.

## Index

| No. | Title | Status | Decides | Used first in |
|---|---|---|---|---|
| 0001 | [Architecture and repositories](0001-architecture-and-repositories.md) | Proposed | Two new repositories, what is copied from the four source repositories, Bulgarian as default and fallback, one list of tasks | 1.1, 1.4 |
| 0002 | [Tenancy and roles](0002-tenancy-and-roles.md) | Proposed | The company as tenant, five roles, access for outsiders, row-level security | 1.1, 1.2 |
| 0003 | [Money and time](0003-money-and-time.md) | Proposed | Units, exact decimals, rounding, intervals, calendars, amounts before 2026 | 0.6 |
| 0004 | [Interval store](0004-interval-store.md) | Proposed | How meter values, telemetry and prices are stored, versioned and deleted | 1.1 (database image), 2.2 |
| 0005 | [Price licence](0005-price-licence.md) | Proposed | Where prices come from, which uses are allowed, how they are refused | 0.3 |
| 0006 | [Comparison method and wording](0006-comparison-method-and-wording.md) | Proposed | Market value, the parts of the gap, status and coverage, banned words | 0.2 |
| 0007 | [Rules as data](0007-rules-as-data.md) | Proposed | How levies, thresholds and legal deadlines are stored, checked and shown | 0.5 |
| 0008 | [Read-only and the control ladder](0008-read-only-and-the-control-ladder.md) | Proposed | No command to a plant before Phase 11, then three rungs, each with its gate | 0.4 |
| 0009 | [Third-party licence exceptions](0009-third-party-licence-exceptions.md) | Proposed | Which packages may be used although their licence is not on the allow-list | 1.1 |

## Template

```markdown
# NNNN Title

Status: Proposed (YYYY-MM-DD)

## Context

Why a decision is needed now, and the facts it rests on. Mark each fact:
verified, with its file or source, or unverified.

## Options considered

Each option with its consequence, also the refused ones.

## Decision

Numbered points that a coding agent can follow and a reviewer can check.

## Consequences

Good and bad, and what later sub-phases must do.

## What would change this decision

Facts or answers after which this record is opened again.

## Open questions

Each question with a recommendation. "None" if there are none.
```
