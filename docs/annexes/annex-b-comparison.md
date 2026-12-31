## Annex B: The comparison method

This annex is the specification that 0.6 proves and Phase 3 builds. If code and annex disagree, one of them is wrong and the owner decides which. Method version: `B/1`. Every stored result names the version it was made with.

| Part | Used by |
|---|---|
| B.1 to B.4 inputs, notation, intervals, market value | 0.6, 2.2, 2.3, 2.5, 3.2 |
| B.5 contract value | 3.1, 3.2, 9.3 |
| B.6 received | 3.2, 3.5 |
| B.7 free market, net | 3.2, 3.7 |
| B.8 levies, premium and regime branches | 3.3, 4.4, 4.5 |
| B.9 the gap and its parts | 3.2, 3.4 |
| B.10 status, coverage, rounding, refusals | 2.7, 3.1, 3.2, 3.4, 3.8 |
| B.11 statement check | 0.6, 3.2 (steps), 3.6 (probes, outcome) |
| B.12 offers | 3.7 |
| B.13 wording | 3.4, 3.6, 3.7, 3.8 |
| B.14 and B.15 worked examples | 0.6, 3.2, 3.3, 3.6, 9.3 |
| B.16 golden tests | 0.6, 3.2 to 3.7, H3a, H3b |

### B.1 Inputs

| Input | Model | What it must carry |
|---|---|---|
| Metered energy | `MeterInterval` | UTC start, length, kWh with 6 decimals, quality, version; direction `EXPORT` |
| Day-ahead price | `MarketInterval` or the company's `SuppliedPriceInterval` | UTC start, length 15 or 60, EUR/MWh with 5 decimals (or the original BGN), version, licence |
| Imbalance price | `ImbalanceInterval` | UTC start, EUR/MWh, estimate or final |
| Schedule | `ScheduleInterval` | UTC start, kWh, version |
| Contract | `TradeContractVersion` | the fields of B.5, valid from and to, confirmed by a person |
| Statement | `TraderStatement`, `TraderStatementLine` | lines as printed, each classified (B.6), confirmed by a person |
| Plant facts | `Plant`, `PlantRegime` | technology, installed kW, commissioning date, regime, support contract, premium contract in force on 8 October 2022 (yes, no, unknown); after a commissioned reconstruction or modernisation, the installed kW before the works and the day the works were commissioned |
| Levies, premiums, tariffs, assumptions | `RegulatoryValue`, `RouteAssumption` (new) | value, unit, valid from and to, act or source, verification |

The result is a `ComparisonRun` (company, plant, period, calendar, method version, engine version, a digest of every input version, status, both coverage figures) with one `ComparisonLine` for each figure (code, side, energy, amount, unit price, status, basis, reason). The **basis** is `COMPUTED`, `STATED` (taken from the statement, not checked by us) or `ASSUMED`. A run is never changed. A new input makes a new run and the old one stays readable.

### B.2 Notation

One period, one plant, export only. All amounts are EUR without VAT. Energy is stored in kWh and prices are per MWh, so an amount is `kWh × price ÷ 1000`, which is exact in decimals.

| Sign | Meaning |
|---|---|
| `t` | one quarter-hour |
| `E` | metered energy to the grid, kWh |
| `S` | scheduled energy, kWh |
| `P` | day-ahead price. It may be zero or negative |
| `I` | imbalance price. Shortage and surplus prices are equal (methodology, ДВ 37/2024, чл. 7), so there is one |
| `K`, `α`, `lo`, `hi` | fixed price, share of the index, floor, cap |
| `f`, `F` | fee per MWh, fee per month |
| `Σ` | sum over all quarter-hours of the period |
| `MV`, `EA`, `CV`, `R` | market value, energy amount under the price rule before fees, contract value, received |

A cost to the producer is a positive number. A benefit is negative.

### B.3 Interval rules

1. **Key.** An interval is its UTC start and its length. Local labels are never a key.
2. **Period.** The default period is the calendar month in Europe/Sofia, because meter data and statements use it. January 2027 starts at 2026-12-31T22:00Z. For an unfinished month the expected quarter-hours end with the last complete day, and it is never set beside a full month.
3. **Exchange day.** Exchange days run on Central European Time (exchange rules, чл. 6). Period 1 of a delivery day starts at 01:00 Sofia time. A Sofia month therefore needs its first hour from the exchange day before it.
4. **Contract calendar.** `settlementCalendar` is `SOFIA` or `EXCHANGE`. With `EXCHANGE`, market value and contract value both use the exchange month, so that the two sides cover the same energy. Unknown: assume `SOFIA`, say so, and let the statement check test the other one.
5. **Expected set.** Build the expected intervals from the time-zone database, never from the rows received. Days have 92, 96 or 100 quarter-hours. Sofia and Central European Time change on the same instant, so they are always one hour apart.
6. **Hourly prices.** Deliveries before the exchange day of 1 October 2025 have hourly prices. Each hour's price applies to its four quarters and the line is marked `RES_60`. The first quarter-hour price starts at 2025-09-30T22:00Z, which is 01:00 Sofia time: the first hour of 1 October in Sofia is still hourly.
7. **Hourly energy with quarter-hour prices.** The energy cannot be placed. The result is at most an estimate: spread it evenly over the four quarters, and show the range between the cheapest and the dearest quarter of each hour. Market value averages quarter-hour prices nowhere else. A contract may do so by its own terms (B.5). The stored row is not split.
8. **Zero and missing.** Zero energy, zero price and negative price are values. `MISSING` or no row is not a value: it lowers coverage and is never filled with zero.
9. **Official zero.** When data are missing and no substitute is given, the transmission operator applies zero (ПТЕЕ чл. 89, ал. 5). Such a zero stays zero and counts as covered. While a finding about a suspicious zero (2.5) is open, the line cannot be final. A person closes the finding with a reason; closing changes no value.
10. **Substituted values** count like approved ones. Their share of the energy is shown.
11. **Changes inside a period.** A new contract version, regime or levy row starts at its local midnight in Sofia. Calculate each piece alone and add them. A monthly average is cut at the change unless the contract says otherwise. A monthly fee is charged once unless the contract divides it by days; in an unfinished month it is counted by days elapsed, and the screen says so.
12. **Money before 2026.** Prices for 2025 and earlier are in BGN. Convert the contract's EUR terms to BGN (multiplying by 1.95583 is exact), add in BGN, and convert each finished amount once.

Counts and boundaries from the check script:

| Sofia month | First interval starts | Ends | Quarter-hours |
|---|---|---|---|
| 2025-10 | 2025-09-30T21:00Z | 2025-10-31T22:00Z | 2980 |
| 2026-03 | 2026-02-28T22:00Z | 2026-03-31T21:00Z | 2972 |
| 2026-10 | 2026-09-30T21:00Z | 2026-10-31T22:00Z | 2980 |
| 2027-01 | 2026-12-31T22:00Z | 2027-01-31T22:00Z | 2976 |

### B.4 Market value «Пазарна стойност»

`MV = Σ E·P`, over quarter-hours that have both a meter value and a price.

- **Market unit price** = `MV ÷ ΣE`. With no energy there is no unit price (`NO_ENERGY`).
- **Baseload average** = the plain average of `P` over the same period. It is context, in grey, with its own sentence (B.13). It never enters a gap.
- **Capture rate** = market unit price ÷ baseload average, context only. Refuse it when the average is zero or negative. Never carry a rate from one month to another: in КЕВР's simulation of a group of large solar plants the 2025 capture rate was 61.4% (65.68 against 106.90, from simulated hourly schedules, not metered output). In winter it can turn round: the exchange's own report for November 2026 shows a peak average above the baseload average.
- Market value is a reference. Nobody receives it without the costs of B.7.
- Intraday prices are never used for a "you could have had" figure.

### B.5 Contract value «По договор»

`CV = EA − trader fee − balancing`. The price rule gives `EA`; fees and balancing are separate clauses.

First apply the **negative-price rule**, which gives `P*`:

| Rule | Meaning |
|---|---|
| `PASS_THROUGH` | `P* = P`. The producer pays at negative prices. Exchange rules, чл. 249, say the seller is then invoiced the absolute value |
| `ZERO` | `P* = max(P, 0)` |
| `UNKNOWN` | the contract is silent. If energy was exported at negative prices, calculate both ways, show the range and mark the line `ESTIMATE` |

Then the price form:

| `priceForm` | `EA` | Trader fee |
|---|---|---|
| `INDEX_MINUS` | `Σ E·P*` | `f·ΣE + F` |
| `INDEX_PERCENT` | `Σ E·P*` | `(1 − α)·Σ E·P*`, plus `f·ΣE + F` if any. When `α` does not apply to negative prices, use `(1 − α)·Σ E·max(P*, 0)` |
| `FIXED` (also reset each quarter) | `Σ E·K` | only fees the contract lists beside the price |
| `COLLAR` applied to the index | `Σ E·min(max(P, lo), hi)` | `f·ΣE + F` |
| `COLLAR` applied after the fee | `Σ E·(min(max(P − f, lo), hi) + f)` | `f·ΣE + F` |
| `MONTHLY_AVERAGE` | `ΣE·A`, where `A = Σ w·P ÷ Σ w` | `f·ΣE + F` |
| `BLOCK` (baseload or profile) | `Σ Q·K + Σ (E − Q)·P*` | `f·Σ(E − Q) + F`, or as written |
| `SHARED_UPSIDE` | `Σ E·(K + β·max(P − K, 0))` | as written |
| `MIX` | shares of the energy that add up to exactly 1, each with its own form | sum of the parts |

- `COLLAR` may have a floor, a cap or both. Where it has no floor, use `P*` in place of `P`, so that the negative-price rule still applies.
- **Index resolution.** If the contract settles on hourly prices after 1 October 2025, its `P` is the average of the hour's four quarters, rounded as the contract says. Market value stays on quarter-hours, the effect is price form, and `HOURLY_PRICE` (B.11) is then no error.
- `MONTHLY_AVERAGE` must name its weights `w`: the plant's own energy, the group's energy, or time. It must also name the rounding of `A`. Weights that are not given to us make `A` a stated figure, marked "not checkable".
- A fixed price with everything included has no separable fee. Do not invent one: the whole effect is price form.
- The contract also records: index and segment, who pays the access price, who pays each levy, whether the fee is netted or invoiced apart, the statement's rounding, and who keeps the guarantees of origin.
- A clause outside this table is stored as text and the contract value is refused (`CONTRACT_NOT_EXPRESSIBLE`), never approximated.
- A field that changes money and is marked «не знам» also refuses the contract value: `CONTRACT_FIELD_UNKNOWN`, with the name of the field and the question to ask. There are two exceptions. An unknown negative-price rule gives a range, and an unknown settlement calendar is taken as `SOFIA` and said so.
- A trader's right to stop the plant is not a price rule, because stopped hours export nothing. It is a field of its own (3.1), and payment for such hours is `STOPPED_ENERGY` (B.6).

**Balancing clause:**

| `balancing` | Amount (positive is a cost) |
|---|---|
| `INCLUDED` | 0, part of the price |
| `FIXED` | `b·ΣE`, or an amount per month |
| `PASS_THROUGH_OWN` | `Σ (E − S)·(P − I)` |
| `SHARED` | `β ×` the amount above |
| `CAPPED` | the smaller of the amount above and `c·ΣE`. The contract says whether a gain is passed on |
| `GROUP_ALLOCATION` | as stated by the trader, marked `NOT_CHECKABLE` until the allocation statement is loaded. Without a trader's statement the contract value is refused: `STATEMENT_MISSING` |

**Without a schedule** (always before 9.3), `PASS_THROUGH_OWN`, `SHARED` and `CAPPED` take the amount the statement gives: basis `STATED`, marked `NOT_CHECKABLE` with reason `SCHEDULE_MISSING`. Without a statement as well, the contract value is refused with the same reason. 9.3 recalculates these runs.

`Σ (E − S)·(P − I)` is the difference between energy paid at `P` and the settlement `Σ S·P + Σ (E − S)·I`. Both ways of writing it give the same total. It can be a gain. The function returns it for each quarter-hour as well as in total. A statement that pays `Σ E·P` and also settles `(E − S)·I` in full counts the deviation twice, and the check looks for that. ЕСО's public imbalance prices are estimates, so a line that uses them is an estimate.

### B.6 Received «Получено»

Received is what the statement pays for the energy before VAT and before levies. It is not the bank transfer; late or partial payment is a different finding. Each statement line gets one class:

| Class | In `R`? | Examples |
|---|---|---|
| `ENERGY` | yes | energy by interval, tariff or total |
| `TRADER_FEE` | yes, as a deduction | management, service, administration |
| `BALANCING` | yes | fixed fee, imbalance cost or income |
| `OTHER_TRADER` | yes | penalty, bonus, «корекция» for this period |
| `ACCESS`, `LEVY` | no: taken out and shown under B.8 | access price collected by the trader, ФСЕС withheld |
| `PREMIUM`, `GUARANTEE`, `VAT` | no: own lines | |
| `STOPPED_ENERGY` | no: own line under «Непроизведена енергия», and outside every EUR/MWh figure | payment for hours in which the trader stopped the plant. That energy was not delivered, so the payment must not improve the price of the energy that was |
| `OTHER_PERIOD` | no: moves to its own month and makes a new run there | correction for an earlier month |

The same fee gives the same `R` whether it is netted or invoiced apart. A line that nobody classified blocks `R` (`STATEMENT_LINE_UNCLASSIFIED`). A credit note replaces or reduces the line it names and is never counted twice. The class is suggested by the app and confirmed by a person.

### B.7 Free market, net «Свободен пазар, нето»

`Free market, net = MV − route costs`. The route is always named beside the figure. The figure is always `ESTIMATE`, because balancing is an assumption.

| Route | Costs | Notes |
|---|---|---|
| `COORDINATOR` (default, O2) | coordinator fee `c·ΣE`, monthly fee, balancing `b·ΣE` | The user can edit `c` and `b`. We found no reliable published market level for either. The starting values are a dated `RouteAssumption` set by the owner after 0.2 and labelled «Наше допускане». Without a row the route is refused |
| `DIRECT_EXCHANGE` | exchange tariff and balancing `b·ΣE` | second route, never the default for a small plant |
| `FINAL_SUPPLIER` | administrative costs of the final supplier | only for energy above the yearly limit of a preferential plant (B.8.4). The amount was not found: it comes from the producer's statement |
| `OFFER` | the terms of a recorded offer | B.12 |

Exchange tariff from 1 January 2027, EUR ex VAT:

| Item | Tariff I | Tariff II |
|---|---|---|
| Joining, once | 6,135 | 6,135 |
| Day-ahead, per year | 12,270 | 0 |
| Day-ahead turnover, per MWh | 0.072 | 0.164 |
| Settlement, per MWh | 0.010 | 0.010 |
| Minimum collateral, day-ahead and intraday | 25,500 | 25,500 |

- Monthly cost = yearly fee ÷ 12 + (turnover + settlement) × MWh. Pick the cheaper tariff for the plant's last 12 months.
- The joining fee and the collateral are shown beside the figure, never spread into it. The cost of tied-up money appears only if the user gives an interest rate.
- The tariff is a dated row. For deliveries before 2027 we hold no row, so the route is refused.

| MWh a year | Tariff I, EUR a year | Tariff II, EUR a year | Tariff II, EUR/MWh | Cheaper |
|---|---|---|---|---|
| 669.5 | 12324.90 | 116.49 | 0.174 | II |
| 5000.0 | 12680.00 | 870.00 | 0.174 | II |
| 150000.0 | 24570.00 | 26100.00 | 0.174 | I |

Break-even is at 133,369.6 MWh a year, so Tariff II is right for every plant this app is made for. The exchange's own fee is small; the joining fee, the collateral and the balancing are what make direct membership unsuitable.

**Is the route open to this plant?** Check before showing it, otherwise `ROUTE_NOT_ALLOWED`:
- 500 kW and above, commissioned on or before 1 January 2019: sale only on the exchange, directly or through a coordinator (ЗЕ чл. 100, ал. 4 to 6). A bilateral offer outside that is not a route.
- Below 500 kW on a preferential contract: free sale only after reaching the net specific production and moving to a standard group (ПТЕЕ чл. 56д, ал. 1).

### B.8 Levies, premium and regime branches

Levies come after the gap. They are calculated by one function for every side (received, contract value, free market net, each offer), each on its own revenue. So a levy never hides in the trader's part.

`After levies = amount − ФСЕС contribution − access price − 2027 contribution`

Premium, guarantees of origin and VAT are separate lines and enter neither the gap nor this sum.

#### B.8.1 ФСЕС contribution (ЗЕ чл. 36е)

`rate = f(source, commissioning date, how the energy is sold, delivery date)`. The rate itself is a dated `RegulatoryValue` row.

| Case, checked in this order | Rate |
|---|---|
| Commissioning date or regime unknown | refuse the line: `PLANT_FACT_MISSING` |
| Energy bought under чл. 31 ЗЕВИ (preferential), any commissioning date | 5% |
| Renewable plant commissioned after 1 January 2021 | 0%, with the sentence «Не се дължи» and the article |
| All others, 1 January 2021 itself included | 5% |

- Base: revenue from electricity sold, ex VAT, and premium income for those who receive it.
- Open for the tax adviser (0.5, question Q-05 of Annex A.12): whether the base is the price before or after a netted trader's fee. Our reading there is "before", but it is only a reading. Until answered calculate both and show the range as an estimate. A fee invoiced apart is taken not to reduce the base. The tables of B.14 and B.15 use the base after the fee: under contract W1 that gives 3.69050 EUR, against 3.82450 EUR on the base before the fee.
- Open: a month with negative revenue. Until answered the contribution is zero and flagged.
- Open: a plant commissioned after 1 January 2021 that sells partly under чл. 31 and partly freely. Until answered apply the rate to the чл. 31 part only and flag it.
- Paid by the 20th of the next month; up to 30 kW yearly by 31 March (ал. 2 and 3).

#### B.8.2 Access price

2.72 EUR/MWh for solar and wind from 1 July 2026, due "за цялото произведено количество" (КЕВР Ц-13/2026, т. I.1.3). Multiply by energy produced, not by energy exported. For `OWN_USE_SURPLUS` the two differ: without a production meter value the line is refused (our reading for own use, to confirm in 0.5). If the contract makes the trader pay it, the received side carries zero and the free-market side carries the full amount.

#### B.8.3 2027 contribution, plants above 1 MW (2027 budget act, ДВ 115/2026, ПЗР § 2)

Built only behind the flag `levies.contribution-2027` of 3.3, off by default. While it is off, a plant above 1 MW gets the comparison before the contribution, and the screen says so.

For deliveries from 1 January to 31 December 2027, installed capacity strictly above 1 MW, for each deal, ex VAT, without balancing deals:

| Branch | Amount for each deal |
|---|---|
| Ordinary producer (ал. 1, 2) | `max(0, revenue − cap × energy)`. The cap is set by the Council of Ministers. We did not find the act: refuse with `CAP_MISSING` and show «Таванът още не е определен» |
| Premium contract in force on 8 October 2022, current premium not 0.00 (ал. 3, т. 1) | `max(0, revenue − forecast price × energy)`, with КЕВР's forecast price from the decision that set the current premium |
| Same, current premium 0.00 (ал. 3, т. 2) | `0.9 × max(0, revenue − preferential price × energy)` |

- Declared and paid by the 15th of the next month (ал. 7). A loss on one deal is never set against a gain on another. What one deal is when a trader settles by month is a question for the lawyer (Q-04 of Annex A.12). Until it is answered, calculate both readings (each quarter-hour, each settlement month) and show the range as an estimate:

| Above 1 MW, 2 MWh sold at 200 and 40 EUR/MWh (revenue 240.00) | Each quarter is a deal, EUR | The month is one deal, EUR |
|---|---|---|
| Ordinary producer, invented cap 100 | 100.00 | 40.00 |
| Premium above zero, invented forecast price 70 | 130.00 | 100.00 |
| Premium 0.00, invented preferential price 110 | 81.00 | 18.00 |

- Revenue uses the same base as B.8.1. We found no rule that takes one contribution off the base of the other: calculate both on the full base and flag it.
- The trader pays its own margin contribution (ал. 4). It is not a producer's cost and gets no line.

#### B.8.4 Regime branches

| Regime | What is compared | What is not |
|---|---|---|
| `MARKET` | everything in this annex | |
| `PREMIUM` | the same, plus the premium as its own line | The premium does not depend on the trader and is outside the gap |
| `PREFERENTIAL` | only energy above the yearly limit | Energy within the limit: show «Преференциална цена» as received and market value as context, no gap, code `NOT_COMPARABLE_PREFERENTIAL` |
| `OWN_USE_SURPLUS` | exported energy only | Energy used on site and the purchase it saved |

**Premium line** = premium in force × eligible energy. It is conditional on the rules of ЗЕ чл. 36и: an allowed route (ал. 3, т. 1), transferred guarantees or certificates (ал. 3, т. 2), no debts to the fund (ал. 2), the yearly end at the net specific production or its revenue equivalent (ал. 5; after commissioned works the quantity follows the old capacity, as in the split below), and no undertaking in difficulty (ал. 6). An offer whose route would lose the premium is marked `PREMIUM_LOST_BY_ROUTE`, and that warning stands before any figure of the offer. КЕВР's draft of 14 December 2026 would change premiums and forecast prices; its adoption is not confirmed, so it stays `DRAFT_ACT` and is used in no figure.

**Preferential split** (ЗЕВИ чл. 31, ал. 5). `limit = net specific production (kWh per kW) × installed kW` for the calendar year, with the net specific production of the КЕВР decision that applies to the plant. After a reconstruction or modernisation that needed commissioning under ЗУТ (ал. 14) the capacity is the one **before** the works, never today's:

| Plant | Yearly limit | Invented: 1,200 kWh per kW, 100 kW before, 150 kW after |
|---|---|---|
| No such works | net specific production × installed kW | |
| Solar, after the works | net specific production × installed kW before the works × 0.90 | 108,000 kWh |
| Other technology, after the works | net specific production × installed kW before the works × 1.00 | 120,000 kWh |

With today's 150 kW the solar limit would come out as 162,000 kWh, and 54,000 kWh would wrongly get the preferential price. `PlantRegime` keeps the installed kW before the works and the day of their commissioning, confirmed by a person from the paper; they must agree with the `PlantCapacity` row of the day before, if there is one. The share is a dated `RegulatoryValue`. If the works are recorded and the old capacity is not, refuse with `YEAR_LIMIT_UNKNOWN`. Whether a like-for-like swap counts as such works is Q-21.

Walk the quarter-hours in order: `inside = min(E, max(0, limit − energy so far this year))`, the rest is above. The quarter that crosses the limit is split. Energy above it is worth either:
- with the final supplier: the monthly weighted exchange price for the producer's profile less administrative costs (ал. 5, т. 2). We read "for the profile" as `Σ E·P ÷ ΣE` over the energy above the limit (our reading, unverified); or
- with a trader: the contract of B.5.

The free route opens only at the registration in a standard group, not at the crossing, and the plant returns to the special group each 1 January (ПТЕЕ чл. 56д, ал. 4 and 5). How the limit applies to a first, partial year, and to the year in which such works were commissioned, is unverified: refuse with `YEAR_LIMIT_UNKNOWN`.

Example on the solar plant of B.14, preferential price 130, administrative costs 5 and 1,950 kWh used of a limit of 2,000, all invented:

| Below 500 kW, preferential price, limit reached inside the month | kWh | EUR |
|---|---|---|
| Up to the limit, invented price 130 | 50 | 6.50000 |
| Above the limit, final supplier: weighted price less invented administrative costs of 5 | 446 | 10.58300 |
| Above the limit, trader contract S1 | 446 | 8.79900 |

The crossing quarter has 38 kWh inside and 7 kWh above; the weighted price above the limit is 28.73 EUR/MWh. Because the purchase is under чл. 31, ФСЕС is 5% here even if the plant is newer than 1 January 2021.

### B.9 The gap and its parts

`Gap = MV − R`. The parts are:

| Part | Definition | Where from |
|---|---|---|
| Price form | `MV − EA` | contract, on our energy and price |
| Trader fee | fee clause of B.5 | contract, whether netted or invoiced apart |
| Balancing | balancing clause of B.5 | contract; the stated amount when `NOT_CHECKABLE` |
| Other named items | the proved steps of the statement check (B.11) | statement against contract |
| Unexplained «необяснено» | `(CV − R) −` other named items | closing remainder |

**Why it always adds up.** The first three parts add up to `MV − CV`, because `CV = EA − fee − balancing`. The last two add up to `CV − R`, because unexplained is always calculated by subtraction and never estimated. So the five parts equal `MV − R` exactly, for any input. A test proves it on random inputs. There is no rounding line, and nobody may "fix" a part to make a total look better.

- `Statement difference = CV − R` = other named items + unexplained. Only this may lead to a question to the trader.
- A negative price form means that the fixed price, floor or average paid more than the market. It is shown with the same weight as a positive one.
- Unexplained is always shown, also when it is zero.

What can be shown depends on what we have:

| We have | Shown |
|---|---|
| Contract and statement | all five parts |
| Contract only | «Очаквана разлика» = `MV − CV` with three parts; no received, no statement difference |
| Statement only | `MV − R`, the fees and balancing the statement itself names, and the rest as unexplained, with the note that a contract is needed |
| Neither | market value and free market net |

### B.10 Status, coverage, rounding and refusals

**Status belongs to each line.** A line takes the weakest status of its inputs. The run shows the weakest status among market value, received, contract value and gap. Free market net and the levies carry their own mark, so an assumed fee does not turn a final gap into an estimate.

| Status | When |
|---|---|
| `ESTIMATE` «Оценка» | any energy from an inverter or a model; an amount added for missing energy; hourly energy at quarter-hour prices; an unknown negative-price rule; an assumption; an estimated imbalance price; a levy row that is not verified or whose base is open |
| `PRELIMINARY` «Предварително» | real meter values that are not all approved; an open data finding; a contract or statement not yet confirmed by a person; prices supplied by the producer («Цени, въведени от Вас») |
| `FINAL` «Окончателно» | every expected quarter-hour present, all values approved or officially substituted, prices published, contract and statement confirmed, no open finding |

`NOT_CHECKABLE` is a mark, not a status. A stated balancing amount from a confirmed statement does not make a run an estimate; the screen says «по отчета, непроверено» beside it.

Values become approved by the 8th of the next month (ПТЕЕ чл. 89, ал. 9), but a date alone never makes a line final: approved values must have been loaded. A final line can still be replaced by a later correction; the app then says what changed.

**Coverage** has two figures and both are stored:
- *by intervals* = quarter-hours with a meter value and a price ÷ expected quarter-hours;
- *by energy* = energy of those quarter-hours ÷ reference energy.

The reference energy is named: `METER` when only prices are missing (all energy is known), `STATEMENT` or `REGISTER` when meter values are missing and an independent month total exists, otherwise `NONE`. With `NONE` the share by energy is not shown, because the missing energy is unknown. For a solar plant, quarter-hours missing at night are listed apart and do not lower the headline rule; a final line still needs them.

| Coverage by energy | What is shown |
|---|---|
| 100% and all expected quarter-hours present | everything |
| 98% to below 100% | everything, as `ESTIMATE`. The missing energy is added as its own line `UNCOVERED_ENERGY`: market value, `EA` and every per-MWh clause are each scaled by reference energy ÷ covered energy, monthly fees are not. All sides are scaled alike, so the gap still adds up. If the reference is the statement, volume is `NOT_CHECKABLE` |
| below 98% | unit price and amount of the covered part only, marked «Частично». No gap: `COVERAGE_TOO_LOW` |
| reference `NONE` with missing energy | covered part only. No gap: `MISSING_ENERGY_UNKNOWN` |

**A month modelled from its total** (2.7) is a separate case, not a covered month. It is used only when the month has no meter value at all. Its coverage of metered energy is 0% and is shown, but the 98% limit does not apply, because nothing is scaled up from a part. Then:
- solar: market value, contract value and the gap are shown with the range of 2.7;
- wind: market value only. The model of 2.7 has an even profile, which is the baseload average under another name, and that average never enters a gap (B.4). The gap is refused with `COVERAGE_TOO_LOW`;
- every line is `ESTIMATE`, with «Оценка по модел, не по електромер» and the model's version;
- volume is `NOT_CHECKABLE`, no probe runs and no letter is offered;
- the month does not count towards the 12 full months of B.12;
- for `OWN_USE_SURPLUS` it is refused, as in 2.7.

As soon as one meter value exists for the month, the table above decides. A partly covered month is then never filled from the model to reach a gap.

The 98% limit is a proposal to test in the pilot. It belongs to the method version. The example shows why a low coverage may not be scaled up:

| Solar plant with quarter 7 missing | Value |
|---|---|
| Covered energy, kWh | 436 |
| Reference energy (statement), kWh | 496 |
| Coverage by energy | 87.9% |
| Coverage by intervals | 87.5% |
| Market value of the covered energy, EUR | 13.60300 |
| Unit price of the covered energy, EUR/MWh | 31.20 |
| Amount that would be added for the missing 60 kWh, EUR | 1.87197 |
| True value of the missing quarter, EUR | 4.50000 |

Scaling would have added 1.87 EUR for a quarter-hour that was worth 4.50.

**Rounding.**
- Sums and products are exact. Division happens only for averages, unit prices, shares and currency. Each quotient is rounded once to 12 decimals, half away from zero, or to the contract's own rounding where it has one.
- Store lines unrounded. Round only what is shown: amounts to 0.01 EUR, prices to 0.01 EUR/MWh, energy to 1 kWh or 0.001 MWh, always half away from zero.
- Shown parts may differ from the shown total by a cent. Write «Възможна е разлика от 0,01 поради закръгляване». Never change a part. The CSV carries the unrounded values.

**Refusal codes.** A refused figure is absent, never zero, and says what to do.

| Code | When | Text on the phone |
|---|---|---|
| `NO_ENERGY` | no exported energy | «Няма измерена енергия за този период.» |
| `COVERAGE_TOO_LOW` | below the limit | «Имаме данни за {x}% от енергията. Разлика показваме от 98% нагоре.» |
| `MISSING_ENERGY_UNKNOWN` | missing values, no month total | «Липсват стойности от електромера и не знаем колко енергия липсва.» |
| `ENERGY_TOTAL_CONFLICT` | the month total is below the energy already covered | «Общото количество е по-малко от измереното. Проверете документа.» |
| `PRICE_NOT_LICENSED` | licence ended or use not allowed | «Борсовите цени не са достъпни в момента.» |
| `INDEX_SERIES_MISSING` | the contract's index is not one we hold | «Нямаме цените, по които е изчислен договорът.» |
| `CONTRACT_MISSING`, `STATEMENT_MISSING` | not entered | «Добавете договора, за да видите от какво идва разликата.» / «Добавете отчета, за да видите какво сте получили.» |
| `CONTRACT_NOT_EXPRESSIBLE` | a clause outside B.5 | «Договорът има условие, което още не изчисляваме.» |
| `CONTRACT_FIELD_UNKNOWN` | a field that changes money is marked «не знам» | «Липсва условие от договора: {поле}. Ето какво да попитате търговеца.» |
| `STATEMENT_LINE_UNCLASSIFIED` | a line without a class | «Изберете за какво е този ред от отчета.» |
| `PERIOD_MISMATCH` | the statement covers other days | «Отчетът е за друг период.» |
| `SCHEDULE_MISSING` | own balancing without a schedule | «Без графика не можем да проверим балансирането.» |
| `ROUTE_COST_MISSING`, `ROUTE_NOT_ALLOWED` | B.7 | «Въведете такса и балансиране.» / «Този начин на продажба не е възможен за Вашата централа.» |
| `PLANT_FACT_MISSING` | commissioning date, regime or capacity unknown | «Попълнете датата на въвеждане в експлоатация.» |
| `CAP_MISSING` | 2027 cap not entered | «Таванът още не е определен.» |
| `LEVY_NOT_VERIFIED` | row `UNVERIFIED` or `AWAITING_ACT` | «Правилото още не е потвърдено.» |
| `NOT_COMPARABLE_PREFERENTIAL` | energy within the yearly limit | «Тази енергия се изкупува по преференциална цена и не се сравнява с пазара.» |
| `YEAR_LIMIT_UNKNOWN` | limit or energy so far this year unknown | «Не знаем колко остава до годишния лимит.» |
| `HISTORY_TOO_SHORT` | a yearly result for an offer with fewer than 12 full months | «Имаме {n} пълни месеца. Сума за година показваме от 12 нагоре.» |

### B.11 The statement check «Несъответствие в отчета»

Input: a confirmed contract, a confirmed statement and approved meter values. With unapproved values the check runs but no letter is offered. The market comparison is not an input: a large gap to market value alone can never lead to a letter.

**Steps, in this fixed order.** Each step replaces one input of the contract value by the statement's own and records the change. The steps form a chain, so they add up without a gap or a double count.

| Step | Amount | Named when |
|---|---|---|
| 1 `VOLUME` | contract value with our energy − contract value with the statement's energy. By interval if the statement gives intervals; otherwise `EA` is scaled by total energy | the energy differs |
| 2 `PRICE` | `EA` on the statement's energy − stated energy amount | only when a probe below matches; otherwise it stays in unexplained |
| 3 `FEE` | charged fee − contract fee on the statement's energy | above the line's tolerance |
| 4 `BALANCING` | charged − contract | above tolerance and checkable |
| 5 `OTHER_STATED` | every other trader line | always. "Named" means we know the line, not that it is justified |
| 6 `UNEXPLAINED` | the statement difference less steps 1 to 5 | closing remainder |

**Tolerance.** Each stated amount rounded to a cent allows 0.005 EUR. A stated unit price rounded to `n` decimals allows half of its last digit × the energy. A step within its own tolerance is not named and stays in the remainder. The total tolerance is the sum over the lines.

**Probes.** A step says how much differs on a line. A probe says why. Each changes one thing, recalculates one stated line and has a code. 0.6 and 3.6 use this list and no other.

| Probe | Line | Recalculate with |
|---|---|---|
| `HOURLY_PRICE` | energy | hourly averages of price and hourly energy, for deliveries from 1 October 2025. Not run when the contract itself settles by the hour |
| `SIMPLE_AVERAGE` | energy | plain average price × total energy |
| `SHIFT_HOUR`, `SHIFT_QUARTER` | energy | prices moved by 60 or 15 minutes, both ways |
| `NEGATIVE_AS_ZERO`, `NEGATIVE_ABSOLUTE` | energy | negative prices as zero, or without their sign |
| `FLOOR_IGNORED` | energy | the contract's floor, or its zero rule for negative prices, left out |
| `OTHER_CALENDAR` | energy, kWh and EUR | the exchange month in place of the Sofia month, or the reverse |
| `MISSING_AS_ZERO` | energy, kWh and EUR | the meter version of an earlier date, or missing values as zero |
| `CLOCK_HOUR` | energy, kWh and EUR | the hour of a clock change left out or counted twice |
| `OLD_VERSION` | energy, fee or balancing | the terms of the contract version before this one |
| `FEE_TWICE` | fee or energy | the fee charged twice on its own lines, or already taken off the energy line and charged again |
| `BALANCING_TWICE` | balancing | energy paid at `Σ E·P` and the deviation settled in full at `Σ (E − S)·I`. Needs the schedule |
| `WRONG_CURRENCY` | any amount | the factor 1.95583 once too often or left out |
| `VAT_INSIDE` | any amount | VAT left in an amount that should be net, or taken out of one that already was. The rate is a dated row |
| `LEVY_NOT_OWED`, `LEVY_TWICE` | levy | a contribution withheld when the rate is 0%, or charged by both trader and fund. This line is outside `R` and never enters the statement difference |

**One rule of acceptance.**
1. A probe matches only when what is left of its line after the change is within that line's tolerance. A probe marked "kWh and EUR" must reproduce the stated energy and the stated amount, both.
2. Two causes on two lines are both found. Two causes on one line are not: one change does not close that line, so the rest stays unexplained and the app says that it found no cause.
3. Several probes that match the same line are all listed. The app does not choose.
4. A match on the energy line names the `PRICE` step. A match of a "kWh and EUR" probe gives one cause to `VOLUME` and `PRICE` together. The step keeps its amount; the probe never changes it.
5. A probe is run on the statement's quarter-hours where it gives them, otherwise on ours.

Averaging does not always harm the producer: for a solar plant it usually pays more, because output is high when prices are low. A probe that finds money in the producer's favour is reported in the same words.

**Outcome:** `MATCH` «Съвпада» (statement difference within tolerance), `EXPLAINED` «Обяснено» (unexplained within tolerance, at least one named step), `QUERY` «За изясняване» (unexplained above tolerance), `NOT_CHECKABLE` «Не може да се провери» (a needed paper is missing, and which one). `EXPLAINED` and `QUERY` offer the letter, written as questions with interval examples. Nothing is sent by the app.

A meter value can be disputed only through the coordinator, within two working days of receipt (ПТЕЕ чл. 89, ал. 8). A volume step found later leads to a question, not to a promise of correction.

### B.12 Comparing offers «Оферти»

The app replays offers on the producer's own past. It does not rank them, and it recommends nobody.

1. An offer is a `TradeOffer` with the same fields as a contract, plus date received, valid until, who gave it, and its source document. An offer that is missing the balancing clause or the negative-price rule is shown as incomplete, with what to ask, and has no yearly sum.
2. Apply every offer, the present contract and free market net to the **same** energy and prices: the plant's last 12 full Sofia months with coverage of at least 98%. A quarter-hour that one of them cannot use is left out for all and counted.
3. Make them alike first. Each side includes fees and balancing. An offer that passes balancing through uses the same `b` as the coordinator route, or the plant's own schedule history, and says so.
4. **Order.** Show each offer's amount before and after levies. The default order is the date on which the person entered it. The person may sort by a column, also by the amount after levies; an incomplete offer then stays below, unsorted. No offer gets a badge, a star, a place number or the word «най-добра».
5. Show for each: total, unit price, best month, worst month, in how many of the twelve months it beat the present contract, and the range over every full 12-month window in the history, with low and high balancing where the offer passes it through. When two ranges overlap, say «Разликата е в рамките на неточността».
6. A fixed price also buys certainty, so the spread of the monthly results stands beside the total. 2026 shows why one month is not enough: the monthly baseload averages in КЕВР's draft of 14 December 2026 run from 111.74 (July) to 252.85 EUR/MWh (November).
7. Fewer than 12 full months: show the months and how many there are, no yearly sum (`HISTORY_TOO_SHORT`).
8. This looks back. It is not a forecast. A scenario for the future (for example "prices 30% lower") is a separate, labelled calculation with the user's own number. Never recommend futures.
9. Check the route (B.7), the premium (B.8.4), notice period, penalties and the switching calendar before any amount is shown. What the check finds stands above the amount.
10. The date of the data and any payment from a trader are shown. At launch there is none (O4).

### B.13 Wording in Bulgarian

Bulgarian is the default and the fallback language of the app, the letters, the PDFs and the exports, and these texts are the source. English is translated from them, is shown only to a person who chose it, and obeys the same bans.

Numbers: decimal comma, a space for thousands, unit always present (`1 234,56 EUR`, `36,50 EUR/MWh`). A gap always shows its direction in words, not only a sign.

| Place | Text |
|---|---|
| Headline, market higher, all in EUR/MWh | «Търговецът плати {R} EUR за MWh. Същият ток на пазара струваше {MV} EUR за MWh. {MV − CV} EUR за MWh от разликата идват от условията на договора. Останалите {CV − R} EUR за MWh идват от това, че отчетът не съвпада с договора.» The third sentence needs a confirmed contract, the fourth a statement difference above the tolerance |
| Headline, received higher | «За {месец} сте получили с {gap} EUR повече от пазарната стойност.» |
| Under every market value | «Пазарната стойност е ориентир, не оферта. До нея не се стига без разходи за посредник и балансиране.» |
| Free market, net | «Свободен пазар, нето: {x} EUR чрез координатор, при такса {c} и балансиране {b} EUR/MWh. Можете да промените допусканията.» |
| Baseload average | «Средна борсова цена, за ориентир» and under it «Не е сравнима: централата не произвежда еднакво през цялото денонощие.» For wind: «Вятърът духа по различно време, затова сравняваме по часовете на Вашето производство.» |
| Parts | «Такса на търговеца», «Балансиране», «Условия за цената», «Други суми», «Необяснено» |
| Under «Условия за цената» | «Колко повече или по-малко носи договорената цена спрямо пазарната, преди таксата и балансирането.» |
| Balancing, a cost or a gain | «Балансиране: {x} EUR разход» / «Балансиране: {x} EUR приход». The amount has no sign |
| Payment for stopped hours | «Плащане за спрени часове: {x} EUR. Отделно от цената на продадената енергия.» |
| Price form, negative | «Този месец договорената цена донесе с {x} EUR повече от пазарната.» |
| Unexplained | «Необяснено: {x} EUR. Не намерихме причината в документите, които имаме.» |
| Statement difference | «Отчетът се различава от договора с {d} EUR. Ето какво да попитате търговеца.» |
| No difference | «Отчетът съответства на договора.» |
| Levy not owed | «Вноската от 5% към ФСЕС не се дължи за Вашата централа (ЗЕ, чл. 36е, ал. 1, т. 1).» |
| Estimate | «Оценка. Ще се промени, когато {какво липсва}.» |
| Offers | «С тази оферта щяхте да получите {x} EUR за последните 12 месеца. Това не е прогноза.» |
| Order of offers | «Подредени по датата, на която сте ги въвели.» |
| Offer without the premium | «При тази оферта не се изплаща премия (ЗЕ, чл. 36и, ал. 3).» |

Where one rule of the contract makes the whole effect, the screen may name that rule in place of «Условия за цената», as 3.4 does with «Минимална цена».

**Never**, in any screen, push, letter, report or store text:
- an accusation: «търговецът Ви дължи», «измама», «краде», «лъже», «ощетява», «надвзел», «откраднати», «загубихте», «пропуснахте», or any other form of these words. «Дължи се» is allowed only for a levy;
- «неизплатена сума» for anything but an unpaid, issued document;
- «гарантирана», «сигурна печалба», «най-добрият търговец», «най-добра оферта», «препоръчваме Ви търговец»;
- a gap in red with an exclamation mark, or a gap without its status;
- a trader's name in a push text or in a shared picture;
- the baseload average in the same chart scale as a loss.

The letter to the trader asks: «Моля, посочете по какви цени и количества е изчислено …». It gives dates, quarter-hours and both figures, and claims nothing.

**The guard.** A test scans every text of the app, and every letter, push and PDF made from the synthetic examples, for the list above. Bulgarian inflects, so accusations are found by stem, in upper and lower case:

| Stem at the start of a word | Planted example that must fail |
|---|---|
| «измам» | «Измамен сте от търговеца.» |
| «крад», «окрад», «открад», «кражб» | «Търговецът открадна от енергията Ви.» |
| «лъж», «лъг», «излъг» | «Излъгали са Ви в отчета.» |
| «ощет» | «Вие сте ощетен.» |
| «надвз» | «Надвзета такса.» |
| «дълж», but not «дължин» (length) | «Дължат Ви 65,60 EUR.» |
| «губ», «загуб» | «Загубили сте 65,60 EUR.» |
| «пропусн» | «Пропуснати приходи: 65,60 EUR.» |

- The stem counts only at the start of a word, so «задължение», «продължава» and «удължава» pass, and so does «дължина на кабела». A test holds these four too.
- An exception is one whole text by its key, with its place and a reason, in one short file. It starts with two kinds: «Дължи се» and «Не се дължи» for a levy, and the warning for a deadline of the owner in Annex E («Ако пропуснете този ден, процедурата се прекратява»). «Дължи се» anywhere else fails.
- For a cause write «идва от», not «се дължи на».
- The other banned phrases are searched as phrases, in every gender and number. The English words with the same meaning stand beside them in the same file.
- Quoted text of an act, names, and what a person typed are not scanned.

### B.14 Worked example: a solar plant without the ФСЕС contribution

400 kW, commissioned in 2023, regime `MARKET`, so the rate is 0%. Eight quarter-hours stand for the whole month so that everything can be checked by hand. Prices, energy and terms are invented; only the access price of 2.72 is real. The examples show five decimals. All worked figures of this annex were computed by a script with exact decimals that stops on any inexact step.

| Quarter-hour | Day-ahead price, EUR/MWh | Metered, kWh | Price × energy, EUR |
|---|---|---|---|
| 1 | 140.00 | 12 | 1.68000 |
| 2 | 95.00 | 45 | 4.27500 |
| 3 | 60.00 | 80 | 4.80000 |
| 4 | 20.00 | 95 | 1.90000 |
| 5 | 0.00 | 98 | 0.00000 |
| 6 | −12.00 | 96 | −1.15200 |
| 7 | 75.00 | 60 | 4.50000 |
| 8 | 210.00 | 10 | 2.10000 |
| **Total** | average 73.50 | 496 | **18.10300** |

Market unit price 36.50 EUR/MWh against a plain average of 73.50: capture rate 49.7%. Compared with the average, every contract below would seem to pay about half of what it should.

| Contract (synthetic) | Contract value, EUR | EUR/MWh | Market value − contract value | Price form | Trader fee | Balancing |
|---|---|---|---|---|---|---|
| S1 Index − 6, balancing fixed at 3 | 13.63900 | 27.50 | 4.46400 | 0.00000 | 2.97600 | 1.48800 |
| S2 As S1, price floor 0 on the index | 14.79100 | 29.82 | 3.31200 | −1.15200 | 2.97600 | 1.48800 |
| S3 90% of index, also when negative | 16.29270 | 32.85 | 1.81030 | 0.00000 | 1.81030 | 0.00000 |
| S4 Fixed 38, everything included | 18.84800 | 38.00 | −0.74500 | −0.74500 | 0.00000 | 0.00000 |
| S5 Monthly average weighted by the group's volumes − 5 | 19.35455 | 39.02 | −1.25155 | −3.73155 | 2.48000 | 0.00000 |

- S1, S2 and S3 lose to the market by their fee and balancing. The floor in S2 gives back 1.152 EUR, the cost of the one negative quarter.
- S4 beats the market: a negative gap is a good result and must be shown as one.
- S5 uses the group's volumes. The average is 44.021277 EUR/MWh, above this plant's own 36.50, so the group's shape helps this plant. For another plant it would hurt.

**The same month with a statement** under contract S1. The statement has zero energy for quarter 7, charges a fee of 7 in place of 6, and has a line «корекция» of 0.25 EUR:

| Step | EUR |
|---|---|
| Market value | 18.10300 |
| Price form | 0.00000 |
| Trader fee under the contract | 2.97600 |
| Balancing under the contract | 1.48800 |
| **Contract value** | **13.63900** |
| Volume: the statement has zero for quarter 7, the approved meter file has 60 kWh | 3.96000 |
| Fee: charged 7 per MWh, contract 6 | 0.43400 |
| Other line on the statement, «корекция», no basis in the contract | 0.25000 |
| Unexplained (closing remainder) | 0.00500 |
| **Statement difference** | **4.64900** |
| **Received** = 13.60 − 3.05 − 1.31 − 0.25 | **8.99000** |
| **Gap** = market value − received | **9.11300** |

The energy amount was rounded from 13.603 to 13.60 and balancing from 1.308 to 1.31. Both are within 0.005, so they are not named and stay in the remainder of 0.005 EUR, below the tolerance of 0.02 for four lines. Outcome: `EXPLAINED`. Of the gap of 9.113 EUR, 4.464 is what the contract costs and 4.649 is what to ask about.

**After levies**, with an assumed coordinator fee of 4 and balancing of 4 EUR/MWh:

| Solar plant, ФСЕС rate 0% | Before levies, EUR | ФСЕС | Access 2.72 | After levies, EUR | EUR/MWh |
|---|---|---|---|---|---|
| Market value (reference, not reachable without costs) | 18.10300 | 0.00000 | 1.34912 | 16.75388 | 33.78 |
| Free market, net: coordinator 4 + balancing 4 | 14.13500 | 0.00000 | 1.34912 | 12.78588 | 25.78 |
| Contract S1 | 13.63900 | 0.00000 | 1.34912 | 12.28988 | 24.78 |
| Contract S4, fixed | 18.84800 | 0.00000 | 1.34912 | 17.49888 | 35.28 |
| Received | 8.99000 | 0.00000 | 1.34912 | 7.64088 | 15.41 |

S1 costs 9 EUR/MWh against 8 on the assumed route, so it is 0.496 EUR worse than free market, net. That, not the 4.464 EUR to the reference, is what changing the trader could bring under this assumption.

**Vectors for the probes**, on the energy amount of T1:

| How the energy amount was computed from T1 | EUR |
|---|---|
| Correct: each quarter-hour at its own price | 18.10300 |
| Hourly average price × hourly energy | 36.28800 |
| Simple average price × total energy | 36.45600 |
| Prices one quarter too early (the price before quarter 1 is 150) | 23.39000 |
| Prices one quarter too late (the price after quarter 8 is 190) | 25.96400 |
| Quarter 7 counted as zero energy | 13.60300 |
| Negative price as zero | 19.25500 |
| Negative price without its sign | 20.40700 |
| Quarters 5 to 8, taken as the hour of a clock change, left out (232 kWh) | 12.65500 |
| The same hour counted twice (760 kWh) | 23.55100 |
| Multiplied by 1.95583; divided by it | 35.40639; 9.25592 |
| VAT left inside; taken out of a net amount (20% as an example) | 21.72360; 15.08583 |

On other lines: contract S2 with its floor left out has an energy amount of 18.10300 in place of 19.25500; the fee of S1 charged twice is 5.95200 in place of 2.97600; with last version's fee of 5 (invented) it is 2.48000. On the wind plant of B.15, `BALANCING_TWICE` gives a cost of 1.14000 EUR in place of 3.39000: there the mistake pays the producer 2.25 EUR too much.

### B.15 Worked example: a wind plant with the ФСЕС contribution

450 kW, commissioned in 2012, support period over, regime `MARKET`. Commissioned before 1 January 2021, so the rate is 5%. Invented prices again.

| Quarter-hour | Day-ahead price | Scheduled, kWh | Metered, kWh | Imbalance price | Price × energy, EUR | Balancing (E − S)(P − I), EUR |
|---|---|---|---|---|---|---|
| 1 | 180.00 | 80 | 88 | 150.00 | 15.84000 | 0.24000 |
| 2 | 150.00 | 90 | 96 | 160.00 | 14.40000 | −0.06000 |
| 3 | 110.00 | 80 | 70 | 190.00 | 7.70000 | 0.80000 |
| 4 | 90.00 | 50 | 40 | 140.00 | 3.60000 | 0.50000 |
| 5 | −8.00 | 90 | 100 | −60.00 | −0.80000 | 0.52000 |
| 6 | 45.00 | 90 | 104 | 20.00 | 4.68000 | 0.35000 |
| 7 | 130.00 | 70 | 62 | 210.00 | 8.06000 | 0.64000 |
| 8 | 240.00 | 100 | 110 | 200.00 | 26.40000 | 0.40000 |
| **Total** | average 117.13 | 650 | 670 |  | **79.88000** | **3.39000** |

The own-balancing amount equals the settlement written the other way, `Σ S·P + Σ (E − S)·I`, to the last decimal. In quarter 2 the plant earned from its deviation. Market unit price 119.22 EUR/MWh, plain average 117.13, capture rate 101.8%: for wind the two are close, which is why a rule made for wind must not be used for solar.

| Contract (synthetic) | Contract value, EUR | EUR/MWh | Market value − contract value | Price form | Trader fee | Balancing |
|---|---|---|---|---|---|---|
| W1 Index − 4, balancing passed through | 73.81000 | 110.16 | 6.07000 | 0.00000 | 2.68000 | 3.39000 |
| W2 Index − 4, own balancing capped at 1 EUR/MWh | 76.53000 | 114.22 | 3.35000 | 0.00000 | 2.68000 | 0.67000 |
| W3 Fixed 118, everything included | 79.06000 | 118.00 | 0.82000 | 0.82000 | 0.00000 | 0.00000 |
| W4 93% of index, zero when the price is negative | 75.03240 | 111.99 | 4.84760 | −0.80000 | 5.64760 | 0.00000 |
| W5 Index between 40 and 160, − 3 | 72.11000 | 107.63 | 7.77000 | 5.76000 | 2.01000 | 0.00000 |
| W6 60 kWh in each quarter at 112, the rest at index − 4 | 76.66000 | 114.42 | 3.22000 | 2.46000 | 0.76000 | 0.00000 |

- W2: the cap of 1 EUR/MWh limits balancing to 0.67.
- W4: 93% on positive prices only. The zero rule gives back 0.80 and the share costs 5.6476.
- W5: the floor of 40 helps in one quarter and the cap of 160 costs more in two.
- W6: the block is priced at 112. In quarter 4 the plant made only 40 kWh, so 20 kWh were bought back at the index.

| Wind plant, ФСЕС rate 5% | Before levies, EUR | ФСЕС 5% | Access 2.72 | After levies, EUR | EUR/MWh |
|---|---|---|---|---|---|
| Market value (reference) | 79.88000 | 3.99400 | 1.82240 | 74.06360 | 110.54 |
| Free market, net: coordinator 4 + balancing 4 | 74.52000 | 3.72600 | 1.82240 | 68.97160 | 102.94 |
| Contract W1 | 73.81000 | 3.69050 | 1.82240 | 68.29710 | 101.94 |
| Contract W2 | 76.53000 | 3.82650 | 1.82240 | 70.88110 | 105.79 |
| Contract W3 | 79.06000 | 3.95300 | 1.82240 | 73.28460 | 109.38 |
| Contract W4 | 75.03240 | 3.75162 | 1.82240 | 69.45838 | 103.67 |
| Contract W5 | 72.11000 | 3.60550 | 1.82240 | 66.68210 | 99.53 |
| Contract W6 | 76.66000 | 3.83300 | 1.82240 | 71.00460 | 105.98 |

The contribution is taken from each side's own revenue, after a netted fee (see the open question in B.8.1). It lowers every side but does not change their order. The fixed price W3 beats the assumed free-market route here and W1 does not, although both are below market value.

### B.16 Golden tests

Each sub-phase closes when its own tests pass, in TypeScript and, where the program of 0.6 can express them, in its independent second implementation.

| Where | Tests |
|---|---|
| 3.2 | G01 to G03 (without the outcome word of G03), G05 to G21, G30 to G32, G37 |
| 3.3 | G22 to G29 |
| 3.5 | G33, and the line classes of G34 |
| 3.6 | G04, G35, the outcome word of G03, the probe parts of G12 and G34 |
| 3.7 | G36 |
| H3a | those of 3.2 and 3.3, and G38 over the texts that exist by then |
| H3b | all 38 |

G26 and G27 are left out only if the owner decided not to build the 2027 branches (3.3). Expected values are stored as decimal text. Changing one needs a new method version and a written reason.

| Id | Input | Must hold |
|---|---|---|
| G01 | the four quarter-hours of 0.6, and the twelve contracts that Phase 3 puts on them | 6.610; 5.614; 5.964; 5.949; 8.632; 5.282 EUR, and every row of the Phase 3 table |
| G02 | B.14, contracts S1 to S5 | every figure of the table, unrounded |
| G03 | B.14 with its statement | steps 3.96, 0.434, 0.25, remainder 0.005, gap 9.113, outcome `EXPLAINED` |
| G04 | one seeded statement for each probe code of B.11, on the vectors of B.14 and B.15; two causes on two lines; two causes on one line | each is found by its own probe and by no other; both; none, and the rest stays unexplained; no probe fires on a correct statement |
| G05 | B.15, contracts W1 to W6 | every figure of the table |
| G06 | pass-through balancing written both ways, random inputs | identical |
| G07 | random contracts, energy, prices and statements | five parts add up to the gap exactly; no rounding line exists |
| G08 | constant price | market unit price equals it for any energy; price form of an index contract is zero |
| G09 | shuffled input, server set to another time zone | identical bytes |
| G10 | 29 March and 25 October 2026, 28 March 2027 | 92, 100, 92 quarter-hours in both calendars; months of 2,972 and 2,980 |
| G11 | delivery around 2025-09-30T22:00Z | hourly before, quarter-hour from that instant; the first Sofia hour of 1 October is hourly |
| G12 | Sofia month against exchange month | different energy sets; `OTHER_CALENDAR` finds a swapped one |
| G13 | zero price, zero energy, missing price, missing energy in one day | four different treatments; missing never becomes zero |
| G14 | official zero in daylight | amount zero, covered, status not final, finding shown |
| G15 | coverage 100%, 99%, 98%, 97.9%, and no reference energy | full; two estimates with their own added line; two refusals with the right code |
| G16 | solar plant, missing night values | headline shown, not final |
| G17 | inverter values for one hour of an approved month; a solar and a wind month modelled from the total; the solar month after one meter value arrives | whole line `ESTIMATE`; a gap as a range with metered coverage 0% and no letter; market value without a gap; `COVERAGE_TOO_LOW` |
| G18 | negative prices with `PASS_THROUGH`, `ZERO`, `UNKNOWN`; percentage with and without them; a contract whose balancing clause is unknown | amounts by B.5; a range for `UNKNOWN`; `CONTRACT_FIELD_UNKNOWN` with the field's name |
| G19 | floor before and after the fee | `max(P − f, lo) = max(P, lo + f) − f` in every quarter |
| G20 | mix 50% fixed, 50% index | equals the average of the two contracts; shares that do not add up to 1 are refused |
| G21 | contract version changes on the 16th | the pieces add up; the monthly fee is charged once |
| G22 | commissioned 31 December 2020, 1 January 2021, 2 January 2021 | 5%, 5%, 0% |
| G23 | commissioned 2024, sold under чл. 31 ЗЕВИ | 5% |
| G24 | the levy row changes on 1 July | each side of midnight in Sofia uses its own row |
| G25 | own use: produced 100, exported 60 kWh | market value on 60, access price on 100 |
| G26 | 1,000 kW and 1,001 kW in January 2027 | no 2027 contribution; contribution branch |
| G27 | the three branches of B.8.3 | the six amounts of its table; without a cap no figure for an ordinary producer |
| G28 | premium present or absent, same sale | the gap is identical |
| G29 | the yearly limit crossed inside a quarter-hour; commissioned works, 100 kW before and 150 kW after, 1,200 kWh per kW, solar and another technology; the same with no old capacity recorded | 38 and 7 kWh, and the count starts again on 1 January; 108,000 kWh (not 162,000) and 120,000 kWh; `YEAR_LIMIT_UNKNOWN` |
| G30 | plant of 600 kW commissioned in 2018 with a bilateral offer | `ROUTE_NOT_ALLOWED` |
| G31 | direct exchange route, 669.5 MWh a year | Tariff II, 116.49 EUR a year, joining fee and collateral beside it |
| G32 | December 2025 in BGN, contract in EUR | adds in BGN, converts once, original kept |
| G33 | credit note, correction for an earlier month | counted once; the earlier month gets a new run |
| G34 | access price, contribution and payment for stopped hours inside a trader's statement | all taken out of received; the first two shown once under levies, the third as `STOPPED_ENERGY`, with received and its EUR/MWh the same as without it; a 0% plant raises `LEVY_NOT_OWED` |
| G35 | group allocation without its statement | balancing as stated, `NOT_CHECKABLE`; the letter asks for the allocation and does not call the amount wrong |
| G36 | offers with 11 and with 12 full months; three offers entered on different days | no yearly sum; a yearly sum; order by date of entry until the person sorts, and no badge or "best" |
| G37 | an earlier run repeated after a price and a meter correction | same result from stored versions; the new run differs and names the cause |
| G38 | every text of the app, both languages; the planted examples and the allowed words of B.13; an account without a language setting | no forbidden stem or phrase; each planted example is caught and no allowed word is; every gap has a status; Bulgarian |

**Files to learn from:** `inflect-compliance: src/lib/erp/quantity.ts` (decimal text as scaled integers), `agri-saas: src/lib/market/contract-benchmark.ts` (refuse with a named reason), `islestone: tests/helpers/schedule-under-tz.ts` (the same input under several time zones).

**Open points that change numbers.** Each is a dated setting or a refusal, never a silent choice: the base of the ФСЕС contribution (Q-05); what one deal is under § 2 (Q-04); the 2027 cap; КЕВР's premiums from 1 January 2027; the final supplier's method and administrative costs; the limit in a first partial year and in the year of commissioned works; starting values for the coordinator route; the 98% limit; whether figures derived from licensed prices may be shown under the exchange's contract (0.3).
