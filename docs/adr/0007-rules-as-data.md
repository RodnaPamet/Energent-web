# 0007 Rules as data

Status: Proposed (2026-12-31)

## Context

- Verified ([Annex A.6](../annexes/annex-a-law.md), read at ЗЕ чл. 36е): the 5% contribution depends on the commissioning date and on how the energy is sold. Our first reading missed the exemption for plants commissioned after 1 January 2021 (0.5).
- Verified (Annex A.6): the act that sets the 2027 cap of ordinary producers was not found in State Gazette issues 110 to 118 of 2026. A КЕВР draft of 14 December 2026 would change the forecast prices.
- Unverified: whether that draft was adopted. No row has been confirmed by an adviser yet (Annex A.1).
- Verified (`agri-saas: src/app-layer/jobs/law-reminder.ts`): Agrent's legal reminder dates are constants in code.
- Verified (`agri-saas: src/lib/regulatory/bg-land-rules.ts`): the land rules are also code, but cite orders with title, date and address.
- Verified (`inflect-compliance: src/lib/erp/payroll/rulesets.ts`): a shipped rule set is never edited, says that no accountant reviewed it, and covers named months only.
- Unverified here: 4.1 counts seven changes of ЗЕВИ in 2025 and 2026.

## Options considered

1. **Constants in code, with their source.** Quick to write. Each change of law needs a release, and a wrong value cannot be held back without one.
2. **Dated rows, one table per feature.** Each feature is simple. The same article is stored twice and one deadline is reminded twice.
3. **Dated rows with one status.** Too little: a draft can be read at its source and still not be law, and an act in force can be unread.
4. **Dated rows with two states, from one register.** More work at import. Chosen.

## Decision

1. **Place.** Levies, premiums, caps, thresholds and legal deadlines start in `groundwork/law/register/` (`acts.json`, `values.json`, `duties.json`, 0.5). Amounts and thresholds are imported into `RegulatoryValue` (2.1, extended in 3.3), duties and clocks into `DutyRule` (4.1, extended in 6.4). None is written in code; a guard test checks it.
2. **Row.** Each row has a key, valid from and to, conditions, act, article, gazette reference and address. An amount is an exact decimal with its unit, stored as text in the register.
3. **Legal state:** `DRAFT_ACT`, `IN_FORCE`, `AWAITING_ACT`, `REPEALED`. **Verification:** `UNVERIFIED`, `READ_AT_SOURCE`, `CONFIRMED_BY_ADVISER`. They are two fields and never merged.
4. **What a row may do:**

| Row | Value (3.3) | Duty (4.1) | Project clock (6.4) |
|---|---|---|---|
| `IN_FORCE`, `READ_AT_SOURCE` or better | Enters a figure | Shown, with its date if it has one | Date, if a dated paper starts it |
| `IN_FORCE`, `UNVERIFIED` | `LEVY_NOT_VERIFIED` | A question with its status | `NOT_COMPUTED`: text, no date |
| `AWAITING_ACT` | No amount: `LEVY_NOT_VERIFIED`, or `CAP_MISSING` for the 2027 cap | None | `NOT_COMPUTED` |
| `DRAFT_ACT` | No figure. «Как е сметнато» may name the draft and its date, without an amount | None, and no question | `NOT_COMPUTED` |

5. **The bar.** `READ_AT_SOURCE` is enough for the pilot. The public launch needs `CONFIRMED_BY_ADVISER`: for duties and clocks through the setting `duties.minimumVerification`, and for every `RegulatoryValue` behind a final figure (H4).
6. **Who confirms.** A levy, premium or cap counts as `UNVERIFIED` until a second staff `OPERATOR`, never the importer, has opened the act and confirmed it (3.3). `CONFIRMED_BY_ADVISER` needs a file in `groundwork/law/opinions/`. Thresholds that only propose a regime (2.1) work before the second reading.
7. **Import refuses** an `IN_FORCE` or `REPEALED` row without act, reference or start; overlapping `IN_FORCE` rows for the same key and conditions; a `DRAFT_ACT` row without the draft's date and address; an `AWAITING_ACT` row with an amount.
8. **Nothing is overwritten.** A value is closed and the next one opened. A changed rule is a new revision. Existing duties keep theirs; a running clock keeps its own and is flagged for a person. A replaced value makes a new comparison run and the old one stays.
9. **One rule table.** Duties of a company or plant and the clocks of a project are rows of `DutyRule`, with scope `COMPANY`, `PLANT` or `PROJECT`. The first two make a `Duty`, the third a `ProjectClock`. 6.4 only adds columns and values. A project refers to D-13 and D-14 and does not copy them.
10. **Unknown is an answer.** A missing fact gives `UNKNOWN` with its name, never "no". A deadline is never moved later. When it falls on a non-working day, the legal date is shown and `actBy` is the last working day before it; otherwise `actBy` is the legal date itself (4.1, 6.4).
11. **A date from a contract, a permit or a received paper is not a rule of law.** It is marked with its source (4.2, 6.4, 8.4).

## Consequences

- Good: a change of law is a new row, old months stay explainable, every figure can show its article, and a reviewer can list what is unread or unconfirmed.
- Bad: figures and dates will be absent until somebody reads an act, and the launch waits for written opinions.
- Bad: each levy needs two staff members.
- 0.5 writes the register, its checker and the question lists. 3.3 builds the staff page and the watch of source pages; 4.1 extends that one watcher. A changed page alerts and hides nothing by itself.
- 7.6, 9.6 and 10.1 add rows and build no second rule table.
- H4 runs a trial migration that proves point 9.

## What would change this decision

- An official source that publishes these values in machine-readable form.
- An adviser's opinion that a displayed rule needs more than these two states.
- Rules that typed conditions and schedules cannot express.

## Open questions

1. **Past months under a repealed row.** 3.3 lets only `IN_FORCE` into a final figure, but an old month needs the value of its time. Recommendation: judge a row by its validity on the delivery day, and let `REPEALED` count for days before its end.
2. **Legal periods with no named table:** the 30 days of 2.6, the switching dates of 3.7 with D-37, the 48 hours beside `CurtailmentGround` (5.8) and the incident clocks of 11.6. Recommendation: all come from the register. Those that concern a company or plant are in `DutyRule` by 6.4 at the latest; `CurtailmentGround` keeps the wording of grounds and carries both states.
3. **Gazette reference.** A КЕВР decision, such as Ц-13/2026 for the access price, is cited by its number. Recommendation: accept "gazette issue or decision number" everywhere, as 2.1 does.
4. **The bar for values** has no setting of its own. Recommendation: one beside `duties.minimumVerification`, with the same levels.
