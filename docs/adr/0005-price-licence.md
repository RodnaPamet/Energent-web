# 0005 Price licence

Status: Proposed (2026-12-31)

## Context

The price screen, the negative-price warning and the comparison all need the exchange's day-ahead prices. "Verified" here means that the research read the text on 31 December 2026. It does not mean confirmed by the exchange or a lawyer.

- The exchange (БНЕБ, IBEX) sells its data under two contracts: with the right to distribute, and for internal use only. Verified, [Annex C.10](../annexes/annex-c-open-source.md). The fees from 1 January 2027 are EUR 3,070 and EUR 1,230 a year ex VAT. The research read them once, and [Annex A](../annexes/annex-a-law.md), P-01, marks them R: unverified until 0.5 reads the tariff again.
- Contract: Art. 15 no altering; Art. 16 making available to the public is allowed; Art. 17 recipients use the data only for their own needs and may not pass it on; Art. 30 tariff changes at 7 days' notice; Art. 33 ten years; Art. 35 one month's notice. Verified, Annex C.10. The contract we receive must be compared with this.
- The website allows copying for personal, non-commercial use only. Verified, [0.3](../roadmap/phase-00.md).
- Whether figures computed from prices, push texts, widgets, exports and cached copies are allowed: unverified. 0.3 asks the exchange.
- ENTSO-E's day-ahead prices are reported as outside its free re-use list: unverified, the list could not be opened.
- `agri-saas: src/lib/market/restricted-sources.ts` keeps forbidden price hosts in code. Verified in the code. It blocks a host with all its subdomains and lets an unreadable address through.

## Options considered

| Option | Consequence |
|---|---|
| Contract with distribution right | Lawful display. A fixed yearly cost, and a contract that can end at one month's notice |
| Contract for internal use | Cheaper. No customer may see a price |
| Copy from ibex.bg | Forbidden for a commercial app |
| ENTSO-E or an aggregator | The right to show Bulgarian prices is unproved |
| Only prices the producer supplies | No licence cost, but no daily prices or warnings. Kept as the second source |

## Decision

1. **Source.** Licensed day-ahead prices come from the exchange's API under its contract with distribution right. Until it is signed the adapter is off and we use synthetic prices.
2. **Never a source.** Prices on the web pages of ibex.bg are not scraped, downloaded or retyped. ENTSO-E, Energy-Charts, Ember and other aggregators are not used for day-ahead prices. A list of refused hosts in code enforces this.
3. **Licence row.** Each external series has a `DataLicence`: owner, contract, validity, attribution text and one answer for each use. The uses have the names of `groundwork/licences/ibex/permissions.json` (0.3, 2.3). The words of 0.1 cover them so:

| Word in 0.1 | Uses |
|---|---|
| Show | display to subscribers, display to free users, widget, assistant |
| Derive | derived figures |
| Notify | push |
| Export | export |
| Pass on | public API |
| Not named in 0.1 | cached history, use after termination |

4. **Default is no.** An answer is `ALLOWED`, `FORBIDDEN`, `ASKED` or `UNCLEAR`. Only `ALLOWED` permits, and it needs a contract clause or a dated written answer.
5. **One door, one gate.** Code reads prices only through `priceAt`. Each route, job, push and export that touches a price calls `assertMayUse(series, use)`. A figure in EUR made from licensed prices needs the use "derived figures".
6. **Refusal.** An expired, missing or silent licence gives a coded refusal (`PRICE_NOT_LICENSED`), never an empty list or a zero.
7. **Unaltered.** A price is stored as received, with its own resolution. Every answer carries source, resolution, version and time of retrieval. The exchange's attribution text stands with the prices.
8. **One switch.** The deployment mode is `OFF`, `FIXTURE` or `LIVE`. `OFF` stops licensed prices in the API, push, widget, phone cache and export, and the comparison hides the figures made from them. An ended licence has the same effect within one request.
9. **Files.** No file holds exchange prices by quarter-hour or day, and raw prices have no copy, share or export button, unless the written answer allows it.
10. **The producer's own prices.** They are stored in that company's tables, with a confirmed source. They are labelled «Цени, въведени от Вас», used where the licensed series is absent, and never shown to another company.

## Consequences

- Good: when a right ends, prices disappear at once and in one place.
- Bad: EUR 3,070 a year needs 18 paying plants at EUR 15 a month, or 29 at EUR 9, before every other cost ([front section 12](../roadmap/front.md)). The comparison depends on one supplier.
- 0.3 sends the questions and writes `fallbacks.md`. 2.3 builds the licence row, the door, the gate and the switch. Every later sub-phase that uses a price or a figure made from one asks the gate, among them 2.4, 2.7, 3.2, 3.4, 3.6 to 3.8, 5.7, 9.2 to 9.5, 9.7, 10.6 and 11.4.
- 2.3 must change the host list while porting it: refuse an unreadable address, and allow `cascade.ibex.bg`, the exchange's API host. Copied as it is, an entry `ibex.bg` would block that host too.
- H2 and H4 compare each use in the app with `permissions.json`.
- Test averages come from КЕВР's acts, not from the exchange's website.

## What would change this decision

- The exchange refuses derived figures in writing: stop rule 1 of H0 applies.
- The contract we receive differs from the articles above, or the fee or term changes.
- ENTSO-E's list is read and names day-ahead prices for free re-use.

## Open questions

1. Are derived figures "data" under Art. 15 and 17 (0.3, question 3)? Recommendation: ask this first, and show none from licensed prices to anybody outside the team before a written yes.
2. May free users see prices (question 1)? The free plan of O3 needs it. Recommendation: fix no plan text before the answer.
3. What remains visible after the contract ends (question 5)? Recommendation: treat saved comparisons as refused until answered.
4. `permissions.json` has no entry for development and a closed pilot (question 12). Recommendation: add one.
5. `mayDisplay` and `mayRedistribute` (2.3) are two values for ten uses, and no text says how they are derived. Recommendation: code asks for a use by name; drop both, or define them in 2.3.
6. Does a report with derived figures need "derived figures", "export", or both? Recommendation: both.
7. May a producer give us prices received from a trader, whose own contract may forbid passing them on? Recommendation: add the question to 0.5 before 2.3 accepts such files.
8. Who may set `OFF` on a running server? Recommendation: a staff `OPERATOR`, with a reason and an audit entry.
