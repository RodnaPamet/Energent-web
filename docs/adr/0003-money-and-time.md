# 0003 Money and time

Status: Proposed (2026-12-31)

## Context

The comparison multiplies a plant's metered energy by the price of the same quarter-hour. A shifted hour or an early rounding changes the amount and raises no error.

| Fact | State |
|---|---|
| The settlement period is 15 minutes. A day has 96 quarter-hours, 92 at the change in March, 100 in October | Verified: [Annex A](../annexes/annex-a-law.md), S-05 |
| The exchange day runs on Central European Time | [Annex B.3](../annexes/annex-b-comparison.md) cites the exchange rules, чл. 6. Annex A has no row for it: unverified |
| Sofia is always one hour ahead of Central European Time, so the exchange day starts at 01:00 in Sofia | Verified: computed from the time-zone database for each hour of 2025 to 2028 |
| Day-ahead prices were hourly before 1 October 2025 | Unverified: no source is cited. Question 6 of 0.3 asks |
| Which currency each exchange field holds before 2026 | Unverified: two examples in the specification disagree ([Annex C.10](../annexes/annex-c-open-source.md)) |
| 1.95583 BGN for one EUR | Verified as the rate Agrent converted with (`agri-saas: src/lib/exchange/currency.ts`). The plan cites no act for it: unverified as law |
| Agrent sends decimals as text on some routes and numbers on others, and its hour labels use the phone's time zone | Verified: `agrent-ios: Agrent/API/WireDecimal.swift` and `Agrent/Design/BgDate.swift` |

## Options considered

| Question | Option | Consequence |
|---|---|---|
| Numbers | Floating point | The parts of a gap would not always add up. Refused |
| | Whole cents everywhere | Right for an invoice. Rounding every quarter-hour makes sums drift. Refused for calculation |
| | **Exact decimals** | Sums and products are exact. Each division needs a rule |
| JSON | Numbers | A reader may turn them into floating point. Refused |
| | **Decimal text** | One form on every route |
| Time | Local labels | One hour repeats in October and one is absent in March. Refused |
| | **UTC start and length** | Every local day must be worked out |
| Old hourly prices | Store four copies | Claims a precision the data never had. Refused |
| | **One 60-minute row, repeated on reading** | The source stays as received |
| Money before 2026 | Convert at import, drop the original | The document can no longer be checked. Refused |
| | **Keep BGN, convert finished amounts** | Two currencies in old periods |

## Decision

1. **Currency.** Market figures are in EUR, without VAT: comparison, contract value, levies, offers. Invoices and costs keep net, VAT and gross apart (4.6, 6.6).
2. **Units.** Metered energy is in kWh, prices in EUR/MWh. The unit is part of the field name (`kwh`, `eurPerMwh`). An amount is kWh × price ÷ 1000.
3. **Numbers.** The server uses exact decimals or integers. `MeterInterval` holds `numeric(14,6)` kWh and `MarketInterval` `numeric(12,5)` EUR/MWh. Readings and forecasts may be integers in a smaller unit named in the field: W and Wh in 5.1, `p50Wh` in 9.1. No floating point.
4. **JSON.** Every decimal is text, on every route, and the OpenAPI file says so. The phone decodes it to `Decimal`. A guard refuses `Double` (1.4).
5. **Rounding.** Sums and products are never rounded. A quotient is rounded once to 12 decimals, half away from zero, or by the contract's own rule (Annex B.10). Lines are stored unrounded.
6. **Shown values.** Rounding for a person happens only where a value is shown or printed: 0.01 EUR, 0.01 EUR/MWh, 1 kWh or 0.001 MWh, half away from zero. A part is never changed to make a shown total fit.
7. **Money on paper.** `CostEntry` and the grid guarantee are in whole cents, because they record or prepare a payment (6.6, [Annex E.6](../annexes/annex-e-projects.md)).
8. **Intervals.** An interval is its UTC start and its length in minutes. A local label is never a key.
9. **Two calendars.** People see Europe/Sofia, whatever zone the phone has. The exchange day runs on Central European Time with its summer time. The default month of a comparison is the month in Sofia; a contract may name the exchange month (`settlementCalendar`). A new contract version, regime or levy starts at midnight in Sofia.
10. **Expected intervals** come from the time-zone database, never from the rows received. One module holds this, `market-time.ts` (2.2), with no clock inside.
11. **Hourly prices.** The first quarter-hour price starts at 2025-09-30T22:00Z. An earlier price is one 60-minute row. The reader gives it to the four quarters and marks them as hourly. A market value averages 15-minute prices in one case only: meter energy that arrived by the hour. That energy is spread evenly over the four quarters, the result is at most an estimate, and the range between the cheapest and the dearest quarter is shown (Annex B.3, rule 7).
12. **Before 2026.** The original BGN amount is kept. A calculation adds in BGN and converts each finished amount once at 1.95583 (Annex B.3, rule 12). The converted figure is never the only one stored.
13. **Missing.** Zero and negative are values. Missing is a state of its own.

## Consequences

- Good: the parts of a gap add up without a rounding line, and a phone abroad shows the same hours.
- Bad: shown parts may differ from a shown total by a cent, and the screen must say so. Each division and each date label needs a test.
- 1.4: `Num` and `Money` take `Decimal`; ported date code stops using the phone's zone.
- 2.2 to 2.5 test days of 92, 96 and 100 quarter-hours. A Sofia day needs prices from two exchange days (2.4).
- 3.2 passes the golden tests of Annex B on these rules (G07, G09 to G13, G32).

## What would change this decision

- The exchange answers that its data use another clock, or that hourly prices ended on another day (0.3).
- Contracts from 0.2 that settle by a rule these points cannot express.
- Another settlement period.

## Open questions

| Question | Recommendation |
|---|---|
| Who rounds for the screen? 1.5 lets the phone format numbers and switch between kWh and MWh; 3.4 says the phone rounds nothing | One formatter in `DesignKit` rounds by point 6, for display only. It never feeds a sum |
| Where does a price in BGN stand? The only column in 2.3 is `eurPerMwh` | A separate series with currency BGN and a column whose name does not say EUR. Decide in 2.3 |
| 3.1 converts a BGN contract when it is entered; Annex B adds in BGN | Calculate from the original. The converted terms are for display |
| Does conversion from BGN to EUR alter the exchange's data (contract, Art. 15)? Question 3 of 0.3 names time zones and rounding, not currency | Add it to question 3 before the letter goes out |
| Which act fixes 1.95583? | 0.5 adds it to the law register |
