# What to change in the roadmap when a question is answered

Each record ends with open questions and a recommendation. The rows below are the places in the roadmap that a recommendation would change. Nothing here is applied yet. When the owner answers a question, make the change in the same pull request that updates the record, and delete the row.

"Question" is the record and the number of its question. Files without a path are in `docs/roadmap/`; the annexes are in `docs/annexes/`.

| Question | Where | Change |
|---|---|---|
| 0001 Q1 | `phase-00.md` | "Own machine in the EU" → "Own hosting in the EU, not shared with Agrent (O6)" |
| 0002 Q1 | `phase-01.md` | "with no company set reads nothing" → "with no company set reads nothing except, for a signed-in person, that person's own access rows" |
| 0002 Q2 | `phase-01.md` | after "`MEMBERSHIP` and `PARTNER`." add "1.8 adds `SUPPORT`, read-only, from a live `SupportGrant`." (the name is a proposal) |
| 0003 Q1 | `phase-03.md` (against `phase-01.md`) | "The phone adds, divides and rounds nothing" → "The phone adds and divides nothing, and rounds only for display through the one formatter of `DesignKit`" |
| 0003 Q2 | `phase-02.md` | after "eurPerMwh `numeric(12,5)`" add "(a series in BGN stands apart, in a column named for its currency)" |
| 0003 Q3 | `phase-03.md` | "convert at 1.95583, keep the original" → "keep the original and calculate from it (Annex B.3, rule 12); show the terms converted at 1.95583" |
| 0003 Q4 | `phase-00.md` | "time-zone conversion or rounding" → "time-zone conversion, conversion from BGN to EUR or rounding" |
| 0004 Q1 | `phase-02.md` | "Primary key (seriesId, startsAt, version)" → "Primary key (companyId, seriesId, startsAt, version)"; point 4 of 0004 must then change too |
| 0004 Q4 | `phase-03.md` | "digest of all inputs" → "versions and digest of all inputs" |
| 0005 Q4 | `phase-00.md` | after "use after termination," add "development and closed pilot,"; same addition in `phase-02.md` |
| 0005 Q5 | `phase-02.md` | drop the sentence on `mayDisplay` and `mayRedistribute`; also adjust `phase-03.md` (twice) and `phase-04.md` |
| 0006 Q4 | `phase-02.md` (contradicts `annex-b-comparison.md`) | "use them and model only the rest of the total" → "use them and model only the rest of the total for a market value shown as an estimate; never fill such a month to reach a gap (Annex B.10)" |
| 0006 Q5 | `annex-b-comparison.md`, B.13 (against `phase-03.md`) | add to the banned list the Bulgarian forms of "error", "owe", "compensation" and "breach", for letters |
| 0007 Q1 | `phase-03.md` | "Only a row that is `IN_FORCE` and read at its source" → "Only a row that was in force on the delivery day and is read at its source" |
| 0007 Q3 | `phase-03.md` (twice), `phase-04.md` | "gazette issue" → "gazette issue or decision number" |
| 0008 Q1 | `phase-11.md` | "H9 (forecast and advice proven)" → "H9b and H9d (forecast, advice and schedules proven)"; also `phase-09.md` and `front.md` |
| 0008 Q2 | `phase-11.md` | "a role allowed to control" → "the role OWNER or ADMIN" |
| 0008 Q4 | `phase-11.md` | "a month of dry run and of automatic action" → "a month of dry run, and later the first automatic month on pilot plants," |
| 0008 Q5 | `phase-05.md` (against `phase-11.md`) | after "say so in the document and in the consent text" add ", let the product owner accept it in writing" |
| 0008 Q5 | `phase-11.md` | "A read credential that can write is a finding." → "A read credential that can write is a finding, unless the product owner accepted that vendor in writing (5.3)." |
