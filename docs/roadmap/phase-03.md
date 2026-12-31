## Phase 3: Broker against the free market

**Goal.** After this phase a producer opens a month and sees what the trader paid, what the same electricity was worth on the free market in the quarter-hours in which it was produced, what of that they could realistically have kept, and why the figures differ. If the trader's own arithmetic does not match the contract, the app shows where and prepares a question. The producer can test another offer on their own history and knows the last day to switch. It works for solar and wind.

**Depends on.** 0.2 (real contracts and statements), 0.3 (price licence), 0.6 (the method proved on paper), 2.1 to 2.7. The pilot half (3.1 to 3.4, H3a) needs only 2.1, 2.2, 2.3, 2.5 and 2.7 with their H2 checks; 2.7 is there because 3.2 takes its `MonthlyEnergyTotal` and its modelled month. Annex B holds the full method; this phase builds it. Price forms, balancing clauses, statement line classes, statuses, probes and refusal codes are Annex B's, by name. Where this text and Annex B disagree, stop and ask. Reading photos and PDFs in 3.5 waits for owner decision O24.

**Not in this phase.** Ranking traders, publishing offers or contacting a trader (10.3). Sending any letter. Filing a declaration (4.4). Schedules sent to a coordinator (9.3). Forecasts of future prices. Advice on futures or other financial products.

**Order.** 3.1, 3.2, 3.3, 3.4, then gate H3a: pilot producers may use the comparison in TestFlight, with contracts and statement totals typed by hand. Then 3.5, 3.6, 3.7, 3.8 and gate H3b. 3.5 may start beside 3.2, 3.6 needs 3.2 and 3.5. The day counter of 3.7 is a step of its own and may be built first, because 4.1 needs it and may run beside this phase.

**Language.** Every sentence, error, push, letter, PDF, CSV heading and example is written in Bulgarian first. Bulgarian is the default and the fallback; English appears only for a person who chose it.

### The arithmetic in one place

Everything is ex VAT, in EUR and EUR/MWh, for one plant and one period. `E` is metered energy, `S` the final schedule, `P` the day-ahead price and `I` the imbalance price of the same quarter-hour.

| Figure | How it is made |
|---|---|
| **Market value** «Пазарна стойност» | Σ `E·P` |
| **Received** «Получено» | What the statement pays for the energy, less the fees and balancing the same trader charges for the same period, whether netted or invoiced separately. Without VAT, premium, contribution, access price and corrections of other months |
| **Contract value** «По договор» | The contract formula recomputed from the same quarter-hours |
| **Gap** «Разлика» | Market value − received |
| Trader fee | Fee per MWh, monthly fee, or the percentage the contract keeps |
| Balancing | Included, fixed, passed through, shared, capped, or the trader's share of the group's cost. A passed-through cost is market value − (Σ `S·P` + Σ `(E − S)·I`), which equals Σ `(E − S)·(P − I)` |
| Price form | Market value − the energy amount under the contract's price rule before fees (`EA` in Annex B.5): the effect of a fixed price, floor, cap, average or block. **It is negative when the contract paid more than the market** |
| Other named items | What the statement check can name between contract value and received (Annex B.11): other energy, another fee, other balancing, an extra line |
| **Unexplained** «необяснено» | Statement difference − other named items. Always found by subtraction |
| **Statement difference** «Несъответствие в отчета» | Contract value − received |
| **Free market, net** «Свободен пазар, нето» | Market value less the costs of a named route to the market |

Two rules follow, and they shape every screen.

1. **With a confirmed contract, other named items plus unexplained equal the statement difference.** Trader fee, balancing and price form are computed from the contract and add up to market value less contract value. Only the other two may lead to a question. Unexplained equals the whole difference only when nothing else is named: in Annex B.14 the difference is 4.649 EUR and unexplained is 0.005. Without a contract the parts come from the statement's own lines, unexplained means only that no contract is entered, and the app asks for the contract, not for the trader.
2. **Each part says where it comes from:** «изчислено» (computed), «по отчета, непроверено» (taken from the statement because only the trader can size it, such as a share of the group's imbalance) or «допускане» (an assumption).

**A mistake to avoid.** Paying Σ `E·P` on metered energy and also settling Σ `(E − S)·I` in full counts the deviation twice. Energy paid on the schedule plus the deviation at the imbalance price is the same contract as energy paid on the meter less Σ `(E − S)·(P − I)`. Store it once, as `PASS_THROUGH_OWN`.

### Test vectors (synthetic)

Four quarter-hours: `P` = 120, 40, −5, 180 EUR/MWh; `S` = 20, 60, 80, 10 kWh; `E` = 18, 66, 70, 12 kWh; `I` = 150, 10, 60, 300 EUR/MWh. Metered total 166 kWh, market value 6.610 EUR or 39.82 EUR/MWh. The simple average price is 83.75.

| Contract | Contract value, EUR | EUR/MWh | Trader fee | Balancing | Price form |
|---|---|---|---|---|---|
| Index − 6 | 5.614 | 33.82 | 0.996 | 0 | 0 |
| 90% of index, negative prices passed on | 5.949 | 35.84 | 0.661 | 0 | 0 |
| Index − 6, floor 0 before the fee | 5.964 | 35.93 | 0.996 | 0 | −0.350 |
| Index − 6, cap 100 before the fee | 4.294 | 25.87 | 0.996 | 0 | 1.320 |
| Fixed 52, all included | 8.632 | 52.00 | in price | in price | −2.022 |
| Average weighted by time − 6 | 12.9065 | 77.75 | 0.996 | 0 | −7.2925 |
| Block of 15 kWh per quarter-hour at 70, rest at `P` | 5.785 | 34.85 | 0 | 0 | 0.825 |
| Index − 6, imbalance passed through | 4.964 | 29.90 | 0.996 | 0.650 | 0 |
| Index − 6, imbalance shared 50/50 | 5.289 | 31.86 | 0.996 | 0.325 | 0 |
| Index − 6, own imbalance capped at 2 EUR/MWh | 5.282 | 31.82 | 0.996 | 0.332 | 0 |
| 50 plus half of the index above 50, no fee | 9.710 | 58.49 | 0 | 0 | −3.100 |
| Half at fixed 52, half at index − 6 | 7.123 | 42.91 | 0.498 | 0 | −1.011 |

In every row the parts add up to 6.610 minus the contract value. If the first contract does not say what happens at negative prices, its value is a range, 5.614 to 5.964, and an estimate. The fixed price of 52 is 38% below the simple average and 31% above the market value of this plant's energy. That is why the simple average is never the headline.

#### 3.1 Contracts as formulas (M)

- **Why:** Bulgarian traders offer at least five shapes of producer contract (index minus a fee, percentage, fixed quarterly price, fixed or passed-through imbalance), known to us only from search summaries (unverified). The comparison is wrong if the shape is wrong. Percentage, floor, average and block contracts are supported although we found no public Bulgarian offer with parameters for floors and averages.
- **Source:**
  - `agri-saas: src/app-layer/usecases/contract.ts` and `prisma/schema/grain.prisma` (adapt: status life cycle; tonnes and crops go).
  - `agri-saas: src/lib/regulatory/bg-land-rules.ts` (pattern: every number with its source).
  - `inflect-compliance: src/lib/crm/quote-pricing.ts` (pattern: decimal text in, integer arithmetic, one named rounding rule).
  - `agrent-ios: Agrent/Design/FormSection.swift`, `FormChrome.swift`, `ChoiceRow.swift` (in `DesignKit` since 1.4).
- **Build:**
  - `Trader` exists since 2.1. It holds the traders met in 0.2, each checked against ЕСО's register. The whole register is loaded only after ЕСО's written answer (0.4). Here it gains a coordinator flag and country of establishment. A user may type a missing trader; only their company sees it until a staff `OPERATOR` has checked it against the register, on a page this sub-phase adds under `/staff` (1.8): confirm, merge with a listed trader, or leave private. The page shows the typed name, never the contract. A listed trader does not necessarily buy from small plants, and the screen says so.
  - `TradeContract` (plant or several plants, trader, contract file as a `FileRecord` that 4.3 later makes a `Document`, status DRAFT, CONFIRMED, ENDED) and `TradeContractVersion` (validity to the day, formula, confirmed by and when). Versions never overlap and are never edited after confirmation.
  - Price forms, exactly those of Annex B.5: `INDEX_MINUS`, `INDEX_PERCENT`, `FIXED`, `COLLAR` (floor, cap or both, on the index or after the fee), `MONTHLY_AVERAGE`, `BLOCK`, `SHARED_UPSIDE`, `MIX`.
  - A contract with the final supplier has no price form. Its preferential price is in `PlantRegime` (2.1), and energy above the yearly limit uses the route `FINAL_SUPPLIER` (Annex B.7). Store the contract with its papers only.
  - Fees (management, service, forecast, monthly), each netted or invoiced separately.
  - Balancing, from Annex B.5: `INCLUDED`, `FIXED`, `PASS_THROUGH_OWN`, `SHARED`, `CAPPED`, `GROUP_ALLOCATION` (as stated by the trader).
  - Negative-price rule, from Annex B.5: `PASS_THROUGH`, `ZERO`, `UNKNOWN`. Other unknown fields block the contract value with `CONTRACT_FIELD_UNKNOWN`; `UNKNOWN` here does not: the value is calculated both ways and shown as a range, marked «Оценка». A trader's right to stop the plant is not a price rule, because stopped hours export nothing; it has its own field below. The warning of 2.4 reads both: it is suggested when the rule is `PASS_THROUGH`, or when somebody may stop the plant at a negative price. For `UNKNOWN` it points the person to the contract.
  - Index resolution (15 or 60 minutes), `settlementCalendar` (`SOFIA`, `EXCHANGE`), average weighting (own energy, group energy, time) with its rounding. An average whose weights nobody gives us is a stated figure, marked as not checkable.
  - Who pays the access price, who keeps the guarantees of origin, who may stop the plant and what is then paid, payment day, term, notice, automatic renewal, confidentiality clause, self-billing.
  - Rights as in 1.2: OWNER and ADMIN enter and confirm a version. An ACCOUNTANT may file the signed contract but gets 403 on the formula. A VIEWER reads. For a TECHNICIAN contracts do not exist.
  - A plant without a confirmed contract fills the block for missing input on «Начало» (1.5).
- **Law:** The balancing-group contract must contain the method for sharing the group's imbalance (ПТЕЕ чл. 19, ал. 1). A coordinator must have published general principles for it (ПТЕЕ чл. 58, ал. 1, т. 2). The form asks for both documents. No rule on negative prices was found in ЗЕ or ЗЕВИ, so the contract decides.
- **Prompt:** "Build trader contracts as versioned formulas in both repositories. Read Annex B.5, the section 'The arithmetic in one place' of this phase, the contracts collected in 0.2, and `agri-saas: src/app-layer/usecases/contract.ts` for the life cycle. Server: models `TradeContract` and `TradeContractVersion`; extend `Trader` from 2.1 as listed under Build, keep its import, and load nothing from ЕСО's register. Add the staff page for trader names typed by users, as described under Build. The formula is one strict discriminated schema with the fields under Build; take names and formulas from Annex B.5 and add none. Store it encrypted per company. Validity is by day, with a database constraint against overlap. A confirmed version is never changed; a change is a new version. Every field that changes money is required or explicitly 'not known'. 'Not known' blocks the contract value with `CONTRACT_FIELD_UNKNOWN` and names the field and the question to ask, except that an unknown negative-price rule gives a range and an unknown settlement calendar is taken as `SOFIA`, which the screen says. A clause outside Annex B.5, for example a floor on the monthly average, is saved as text and refused with `CONTRACT_NOT_EXPRESSIBLE`; never bend it into the nearest form. Accept BGN amounts from before 2026, convert at 1.95583, keep the original. Write a pure function that returns the price of one MWh at a given market price. iOS: a card per contract shape in plain Bulgarian, only the fields that shape needs, then a preview: what you get for 1 MWh at market prices of −20, 40 and 150. The person confirms the preview, not the formula. Link the file as a `FileRecord` through the upload path of 2.5; do not read it with AI. Tests: every price form at the preview prices, a floor before and after the fee, a percentage at a negative price under each rule, a mix whose shares do not add up to 1 refused, overlap refused, a typed trader invisible to a second company until a staff `OPERATOR` confirms it, a company ADMIN refused on that page, two companies, an ACCOUNTANT and a VIEWER refused, a TECHNICIAN sees nothing. Do not compute months or rank contracts. Report which contracts from 0.2 could not be expressed and why."
- **Done when:**
  1. Every contract collected in 0.2 is either expressed exactly or refused with a named reason.
  2. The preview matches a hand calculation for all price forms.
  3. Two versions of one contract cannot overlap, by database constraint.
  4. A field marked «не знам» produces a question for the trader, never a silent default.

#### 3.2 Comparison engine (L)

- **Why:** In КЕВР's simulation for 2025 (Ц-8/2026) solar reached 65.68 EUR/MWh and wind 107.32, when the plain average was 106.90. Only the plant's own quarter-hours give a fair figure, and only a named remainder keeps it honest.
- **Source:**
  - `agri-saas: src/lib/market/contract-benchmark.ts` (adapt: refusal statuses instead of guesses) and `src/lib/market/price-choice.ts` (pattern: one module that every screen uses).
  - `inflect-compliance: src/lib/erp/bank-reconcile.ts` (pattern: two totals, named differences, an unexplained remainder that is never folded into another line, and «nothing» never counted as reconciled).
  - `islestone: src/app-layer/domain/analytics/zone.ts` (pattern: cutting days in a zone).
- **Build:**
  - Pure module `src/lib/comparison/` with no database and no clock: resolve contract version per interval, price forms, parts, coverage, status.
  - `ComparisonRun` (plant, period, status, both coverage figures, digest of all inputs, method version of Annex B, engine version, supersedes) and `ComparisonLine` (kind, energy, EUR, EUR/MWh, status, basis COMPUTED, STATED or ASSUMED, reason code).
  - A first `TraderStatement`: the month's energy, typed totals by class (energy, trader fee, balancing, other), status DRAFT, CONFIRMED, REPLACED and a link to what it corrects, so «Получено» exists before 3.5.
  - `monthReferenceEnergy` of 2.7 learns to read statements. The energy of a confirmed `TraderStatement` replaces the typed `STATEMENT` total, which is kept and no longer read. If the two differ, the answer says so. A corrected statement gives a new run, a draft changes nothing, and `REGISTER` totals stay as they are.
  - The steps `VOLUME`, `FEE`, `BALANCING` and `OTHER_STATED` of Annex B.11, which make «Други суми». 3.6 adds the `PRICE` step, because it needs the probes.
  - `RouteAssumption`: dated route costs. `COORDINATOR`, the default of O2: a standard coordinator with a fee and a balancing allowance per MWh, which the user can edit. `DIRECT_EXCHANGE`, for information: direct exchange membership from the IBEX tariff in force from 1.1.2027 (6,135 EUR once; day-ahead 12,270 EUR a year and 0.072 EUR/MWh, or no annual fee and 0.164 EUR/MWh; settlement 0.010 EUR/MWh; collateral of at least 25,500 EUR), plus the producer's own balancing. The entry fee and the collateral stand beside the figure and are never spread into it. We hold no exchange tariff for deliveries before 2027, so the second route is refused for them. Annex B.7 says which plants may use a route.
  - **Balancing until 9.3.** Schedules and imbalance prices are first stored in 9.3. Until then a month under `PASS_THROUGH_OWN`, `SHARED` or `CAPPED` takes the balancing amount as the statement gives it and marks it `NOT_CHECKABLE` with reason `SCHEDULE_MISSING`; without a statement the contract value is refused with the same reason. The pure function is built now, tested on the vectors only. It returns the amount for each quarter-hour as well as the total, positive when it costs the producer, because 9.3 calls it. 9.3 recalculates the runs that carry this mark.
  - Jobs: provisional run each morning, month run after new meter values, prices, contract or statement. Routes: comparison for a period, its days, and one day's quarter-hours.
- **Coverage and status**

| Situation | What the engine does |
|---|---|
| Price missing | Excluded, coverage falls. All energy is known, so the reference energy is the meter's (`METER`). Zero and negative prices are used |
| Meter value missing, an independent month total exists | Excluded. Coverage by energy is the covered energy ÷ that total. The reference is named: `STATEMENT` or `REGISTER` (the meter's own register), both read only through `monthReferenceEnergy` of 2.7 |
| Meter value missing, no month total | Reference `NONE`. Unit price and amount of the covered part only, no gap: `MISSING_ENERGY_UNKNOWN`. Missing energy is never guessed from other days |
| Coverage by energy from 98% to below 100% | Everything is shown as «Оценка». The missing energy is its own line `UNCOVERED_ENERGY`, scaled alike on all sides by the rule of B.10 |
| Coverage by energy below 98% | Covered part only, marked «Частично», no gap: `COVERAGE_TOO_LOW`, with the missing hours listed. The limit belongs to the method version |
| Meter value 0 | A real zero, counted as covered. A run of zeros in daylight at a solar plant, or while neighbouring data shows output, is flagged as a possible service zero, and the line cannot be final while that finding is open |
| Hourly prices before 1 October 2025 | The hourly price applies to its four quarters, marked as hourly |
| Only monthly totals (`MonthlyEnergyTotal`, 2.7), no meter value at all | Profile from 2.7, every line «Оценка», the 98% limit does not apply. Solar: market value, contract value and gap as a range. Wind: market value only, no gap (`COVERAGE_TOO_LOW`), because the profile is even. No probe runs and no letter is offered (Annex B.10) |
| A contract field that changes money is «не знам» | No contract value: `CONTRACT_FIELD_UNKNOWN` with the field's name. Exceptions as in 3.1 |
| Unfinished month | Expected quarter-hours end with the last complete day. Monthly fees are counted by days elapsed, and the screen says so |
| Contract changes during the month | Each quarter-hour uses the version valid at its start. A monthly average is cut at the change unless the annex says otherwise. A monthly fee is charged once unless the contract divides it by days |
| Anything changes after a final run | A new run. The old one stays, and the screen says what changed and by how much |

Status, from Annex B.10. A line takes the weakest status of its inputs. The run shows the weakest among market value, received, contract value and gap.

| Status | When |
|---|---|
| «Оценка» | Energy from an inverter or a model; `UNCOVERED_ENERGY`; hourly energy at quarter-hour prices; an unknown negative-price rule; an estimated imbalance price |
| «Предварително» | Real meter values not all approved; an open data finding; a contract or statement not yet confirmed; prices typed by the producer |
| «Окончателно» | Every expected quarter-hour present, all values approved or officially substituted, prices published, contract and statement confirmed, no open finding |

Free market net and the levies of 3.3 carry their own mark and never change the status of the run. Free market net is always «Оценка».

**Golden tests.** Annex B.16 lists them. 3.2 passes G01 to G03 (the outcome word of G03 comes with 3.6), G05 to G21, G30 to G32 and G37; 3.3 passes G22 to G29; 3.5 passes G33 and the classes of G34; 3.6 passes G04, G35, the outcome word of G03 and the probe parts of G12 and G34; 3.7 passes G36. H3a runs those of 3.2 and 3.3, and G38 over the texts that exist by then. H3b runs all 38.

- **Law:** Meter values are treated as confirmed no later than the 8th day of the next month (ПТЕЕ чл. 89, ал. 9). ЕСО applies a service value of 0 where the meter owner gives no replacement (чл. 89, ал. 5).
- **Prompt:** "Build the comparison engine in `energent-web`. Read Annex B, this phase's arithmetic table and test vectors, the paper calculations of 0.6, `agri-saas: src/lib/market/contract-benchmark.ts` and `inflect-compliance: src/lib/erp/bank-reconcile.ts`. Write a pure module `src/lib/comparison/` with exact decimals, no database, no clock and no floating point. Inputs: metered intervals with quality, day-ahead prices with resolution, optional schedules and imbalance prices, contract versions, one statement, route assumptions. Output: market value, received, contract value, gap with its parts, free market net per route, statement difference, baseload average marked as context, coverage, status and a reason for every figure it refuses. Give every part a basis: computed, stated or assumed. Follow the coverage and status tables exactly, with the refusal codes of Annex B.10. Until 9.3, treat own, shared and capped balancing as this sub-phase says. Persist `ComparisonRun` and `ComparisonLine` with a digest of all input revisions and the engine version: the same digest returns the same run, a new digest supersedes the old and keeps it. Add typed-total `TraderStatement`, `RouteAssumption`, the daily and month jobs and the read routes. Extend `monthReferenceEnergy` of 2.7 with confirmed statements, as Build says; nothing else reads a month's total. With no route assumption entered, free market net is absent with `ROUTE_COST_MISSING`, not zero. Tests: all twelve test vectors; the golden tests assigned to 3.2; with a confirmed contract, other named items plus unexplained equal contract value less received; an assumed route cost leaves a final run final; the five parts always sum to the gap, as a property over random data; months with 92-, 96- and 100-quarter days; the exchange day against the Sofia day at both month ends; missing against zero; negative prices; contract change on the 15th; correction after final; a confirmed, then a corrected statement replacing the typed total, and a draft that changes nothing; a wind month from its total without a gap; an unknown contract field; a second SQL calculation of market value that must agree to the last digit; two companies. Do not round before the document level, do not add imbalance to an energy line paid on metered volumes, and never present the baseload average as a loss. Report the largest difference from the 0.6 paper results and explain it."
- **Done when:**
  1. All test vectors, the golden tests assigned to 3.2 and all 0.6 paper cases match exactly.
  2. The parts sum to the gap for every run in the test database.
  3. Re-running with unchanged inputs creates no new run.
  4. A month with a passed-through balancing clause and no stored schedule shows the stated amount as not checkable, never as computed.
  5. A corrected meter value after «Окончателно» creates a new version and names the change.
  6. A year of one plant (35,040 intervals) is recomputed within a budget that is written down and tested in CI.
  7. A confirmed statement's energy replaces the typed total, and a wind month known only by its total shows no gap.

#### 3.3 Levies, premiums and regime branches (L)

- **Why:** Two plants with the same trader price can keep different amounts. Above a price cap in 2027, a better trader price may bring some producers almost nothing. The trader comparison must stay clean, and the pocket figure must be true.
- **Source:** `agri-saas: src/app-layer/jobs/source-document-watch.ts` (adapt: watch the КЕВР decision and State Gazette pages for changes); `agri-saas: src/lib/regulatory/bg-land-rules.ts` (pattern). Values live in `RegulatoryValue`, built in 2.1.
- **Build:**
  - New `RegulatoryValue` rows for levies, premiums and caps, with the two states of ADR 0007. Only a row that is `IN_FORCE` and read at its source enters a final figure. An `UNVERIFIED` or `AWAITING_ACT` row gives `LEVY_NOT_VERIFIED`, or `CAP_MISSING` for the 2027 cap. A `DRAFT_ACT` row enters no figure; «Как е сметнато» may name the draft and its date, without an amount. `READ_AT_SOURCE` is enough for the pilot, and the view then says «Още не е потвърдено от данъчен консултант». The public launch asks for `CONFIRMED_BY_ADVISER` (H4).
  - Second view «След вноските»: the same rules applied to market value, received and free market net, side by side.
  - Regime branches:

| Plant | What is compared | What is added |
|---|---|---|
| `MARKET`, up to 1 MW | Trader against market | Access price; 5% contribution only if owed |
| `MARKET`, above 1 MW, deliveries in 2027 | The same | 2027 contribution with the cap set by the Council of Ministers. We did not find that act. Until it is entered, and while the flag below is off, the app shows the comparison before the contribution and says what is missing |
| `PREMIUM` (500 kW and above) | The same; the premium is a separate line and does not hide a poor trader | Premium per MWh in force that day; 5% on sales and premium if owed; above 1 MW the 2027 branch for premium contracts |
| `PREFERENTIAL` (below 500 kW) | Energy up to the net specific production: the preferential price beside market value, no trader and no gap (`NOT_COMPARABLE_PREFERENTIAL`). Energy above it: the final supplier's monthly weighted exchange price less administrative costs, against an offer from a trader | 5% contribution. After commissioned works the yearly limit uses the kW before the works, kept in `PlantRegime` (Annex B.8.4) |
| `OWN_USE_SURPLUS` | Only energy exported to the grid | As its sale route requires |

  - **The 2027 contribution has its own flag, `levies.contribution-2027`, off by default.** It concerns plants above 1 MW only, so it must not hold back the pilot or the launch for the smaller plants this app is made for. It is switched on when the tax adviser has signed the worked cases; for ordinary producers the cap must be entered too. While question Q-04 (what one deal is) stays open, the figure is the range of Annex B.8.3, as an estimate. Before building the branches, compare the expected release with the delivery months left: the contribution covers deliveries to 31 December 2027 and the last declaration is due on 15 January 2028. If few months are left, ask the owner whether to build them at all.
  - Guarantees of origin: MWh produced, who holds them, and a value only if the user enters a price. Never added to market value.
  - Curtailed energy stays outside the gap. «Непроизведена енергия» lists it by cause (grid operator, trader, own decision, not known) with an estimate. Payment for stopped hours is its own line (`STOPPED_ENERGY`, 3.5) and is left out of received and of the EUR/MWh figure.
  - Staff page «Нормативни стойности» under `/staff` (1.8): each imported `RegulatoryValue` with its act, validity and who brought it in. A second staff `OPERATOR` confirms it after opening the act; the person who imported it cannot. Until then a levy, premium or cap counts as `UNVERIFIED`. The thresholds imported in 2.1 are listed there too and keep working meanwhile, because they only propose a regime.
  - `CurtailmentEvent`, its first form: plant, from, to, cause (`GRID_OPERATOR`, `TRADER_REQUEST`, `OWN_PRICE_DECISION`, `UNKNOWN`), estimated energy (typed, may stay empty), who entered it. Routes to create, edit, delete and list, and on the phone a short form on the plant page. OWNER and ADMIN enter; everyone who sees the plant's output reads. Entries are made by hand here. 5.8 extends this same model and keeps them.
- **Law:**
  - 5% contribution: ЗЕ чл. 36е, ал. 1, т. 1. RES plants commissioned after 1 January 2021 do not owe it unless their energy is bought under ЗЕВИ чл. 31. Monthly by the 20th; plants up to 30 kW yearly by 31 March (ал. 2 and 3).
  - Access price 2.72 EUR/MWh on all energy produced by solar and wind, paid by producers on the distribution grids to the distribution operator (КЕВР Ц-13/2026, т. I.1.3).
  - 2027 contribution (ДВ 115/2026, ПЗР § 2): installed capacity above 1 MW, computed **for each deal**, balancing energy excluded. Ал. 1 and 2: excess over the government's cap. Ал. 3, for premium contracts in force on 8 October 2022: 100% of the excess over КЕВР's forecast price when the current premium is not zero; 90% of the excess over the preferential price when it is 0.00.
  - Premium: preferential price minus КЕВР's forecast price for the technology (§ 28, ал. 3, ДВ 9/2021, quoted in КЕВР's draft of 14.12.2026). Not due for energy sold outside the exchange or the balancing market, or without transferred guarantees of origin (ЗЕ чл. 36и, ал. 3). It stops for the year at the net specific production (after commissioned works, that of the capacity before them, for solar 90% of it; Annex A.2 and B.8.4), or when sales plus premium reach the equivalent revenue (ал. 5), so a higher trader price can end the premium earlier.
  - Preferential purchase: ЗЕВИ чл. 31, ал. 1 and 5. After reconstruction of a solar plant the limit is 90% of the net specific production for the capacity before the works, and for other technologies the whole of it (ал. 14). How it applies to a first, partial year, and to the year of the works, is unverified: `YEAR_LIMIT_UNKNOWN`. After the limit the producer may move to a standard balancing group, and returns to the final supplier each 1 January (ПТЕЕ чл. 56д).
  - Open, for the opinions of 0.5: what one deal is when energy goes to a trader under a monthly contract; whether 1 MW is per plant or per company, AC or DC; whether the 5% base is before or after a netted fee; whether «профила на производителя» means the plant's own profile.
- **What a capped plant sees (synthetic).** 300 MWh, premium not zero, forecast price 100, every deal above it. The market was worth 39,000 EUR and the trader paid 36,450: a gap of 2,550 EUR. After the contribution both leave 30,000 EUR. A change of trader would bring nothing that month, and the app says so.
- **Prompt:** "Build levies, premiums and regime branches in `energent-web`, and one short form in `energent-ios`. The levy rules are pure functions fed by dated `RegulatoryValue` rows. Read Annex A, Annex B.8, this sub-phase, the opinions from 0.5, and the texts themselves: ЗЕ чл. 36е and 36и, ЗЕВИ чл. 31, ПТЕЕ чл. 56д, and ДВ 115/2026 ПЗР § 2. Keep the trader comparison of 3.2 unchanged. Add a second view 'after levies' that applies identical rules to market value, received and free market net. Contribution of 5%: decide by commissioning date and by purchase under чл. 31 ЗЕВИ. 2027 contribution: first ask the owner whether the delivery months left in 2027 justify it. If yes, build the three branches of Annex B.8.3 behind the flag `levies.contribution-2027`, off by default; calculate both readings of a deal (each quarter-hour, each settlement month) and return a range until counsel answers. With the flag off, show the comparison before the contribution and say so. Without an entered cap return `CAP_MISSING`; let the user try an own value, labelled as an assumption, never final. Premium: value in force on the day, both yearly stops, and a separate line. Preferential plants: accumulate energy from 1 January and split the quarter-hour that crosses the limit; after commissioned works take the kW before the works from `PlantRegime` (Annex B.8.4). The yearly end of a premium uses the same limit. Guarantees of origin and unproduced energy are separate lines and never enter the gap. Build `CurtailmentEvent` with its routes and short phone form, as listed under Build. An empty estimate reads as not known, never zero. A stop creates no new `ComparisonRun`. Import regulatory values only with act, gazette issue and validity. No figure uses one until a second staff `OPERATOR`, never the one who imported it, confirms it on a new page under `/staff` (1.8). Tests, all synthetic: plant commissioned on 31.12.2020, 1.1.2021 and 2.1.2021; premium 80 and 0.00; the capped example above; the limit crossed inside a day; the return on 1 January; a rule replaced in the middle of a month; a `DRAFT_ACT` value kept out of every figure; the yearly limit after works (G29), also for a premium plant; a value confirmed by its importer refused; a first partial year refused; the flag off and on; a stop over midnight and over a clock change; a stop entered, edited and deleted with every run unchanged; a second company and an ACCOUNTANT refused on the stop form; golden tests G22 to G29. Do not write any rate, cap or date in code, do not file anything, and do not promise compensation for curtailment. Report every open legal question that changed a figure."
- **Done when:**
  1. No rate, cap or threshold is found in the code by the guard test.
  2. With the 2027 flag off, plants up to 1 MW are complete, and a plant above 1 MW sees the comparison before the contribution with the reason. Worked cases signed by the tax adviser are a condition for switching the flag on, not for closing 3.3, H3a, H3b or H4.
  3. A missing cap or an unverified rule makes the figure absent with a reason.
  4. The same levy rules run on both sides of the comparison, proved by a test.
  5. A plant commissioned after 1 January 2021 and selling to a trader shows no 5% contribution.
  6. A stop entered by hand on the phone appears under «Непроизведена енергия» with its cause, and changes neither the gap nor the EUR/MWh.
  7. A levy, premium or cap that only its importer has seen enters no figure, by test.

#### 3.4 Comparison screens (L)

- **Why:** This is the screen people install the app for. It must be understood in ten seconds outdoors, and survive an hour with an accountant.
- **Source:** `agrent-ios: Agrent/Calculator/FarmFigures.swift` (pattern: a figure names what it leaves out), `Agrent/Calculator/CostCharts.swift` and `CostBreakdown.swift` (adapt), `Agrent/Design/ChartScrub.swift`, `ChartAxis.swift`, `StateViews.swift`, `RefusalText.swift`, `Stamp.swift`, `InfoToggle.swift` (in `DesignKit` since 1.4 and 1.5), `Agrent/Weather/SlidingChart.swift` (in `DesignKit` since 2.4; port it here if 2.4 is not built yet), `DESIGN.md` (rules), `Agrent/Trends/TrendsView.swift` (pattern only: its line is smoothed; interval prices need steps). From this product: `FigureView`, `GapBar`, `QuarterHourChart` and `RefusedFigure` of 1.5, with the step-line price style that 2.4 gives the chart; add no second version of any of them. If 2.4 is not built yet, that style is added here in `DesignKit` and 2.4 uses it.
- **Build: the main screen «Търговец и пазар».** One plant, one month. From top to bottom:
  1. Period and status. Status is a word and a shape, never colour alone.
  2. The result in at most four short sentences in plain Bulgarian, chosen by the server from a fixed list. VoiceOver reads them first.
  3. Three amounts with bars on one scale: market value, free market net, received. Total in EUR and EUR/MWh.
  4. «Защо има разлика»: the parts from market value down to received. What the statement check can name stands on its own line, and only the rest is «Необяснено». They add up on the screen. A part that helped the producer has a plus. Each opens its own explanation: rule, days, quarter-hours.
  5. If the statement does not match the contract, one separate card. It is the only card with an action toward the trader. Until 3.6 exists it shows the difference, the named items and «Виж часовете»; the likely cause and «Подготви въпрос» come with 3.6.
  6. Context: the plain market average, small, with a line saying why it is not comparable.
  7. «Как е сметнато»: sources, revisions, coverage, contract version, legal values, date.

```
┌───────────────────────────────────────────────────┐
│ ‹ ФЕЦ Пример 1          [Месец] Година   ‹ май ›  │
│ ● Окончателно · Имаме данни за 100% от енергията  │
│                                                   │
│ Търговецът плати 120,09 EUR за MWh.               │
│ Същият ток на пазара струваше 130,00 EUR за MWh.  │
│ 8,85 EUR за MWh от разликата идват от условията   │
│ на договора.                                      │
│ Останалите 1,06 EUR за MWh идват от това, че      │
│ отчетът не съвпада с договора.                    │
│                                                   │
│ Продадена енергия            62,000 MWh           │
│                              EUR       EUR/MWh    │
│ Пазарна стойност          8 060,00      130,00    │
│ ██████████████████████████████                    │
│ Свободен пазар, нето ⓘ    7 595,00      122,50    │
│ ████████████████████████████         (оценка)     │
│ Получено от търговеца     7 445,50      120,09    │
│ ████████████████████████████                      │
│                                                   │
│ Защо има разлика                                  │
│ Пазарна стойност          8 060,00                │
│  − Такса по договора        397,00    изчислено › │
│  − Балансиране              186,00    по отчета › │
│  + Минимална цена            34,10    изчислено › │
│  = По договор             7 511,10                │
│  − Такса над договора        62,00    изчислено › │
│  − Необяснено                 3,60              › │
│  = Получено               7 445,50                │
│                                                   │
│ ┌─────────────────────────────────────────────┐   │
│ │ Отчетът се различава от договора: 65,60 EUR │   │
│ │ Таксата е 7,00 вместо 6,00 EUR за MWh.      │   │
│ │ [ Виж часовете ]     [ Подготви въпрос ]    │   │
│ └─────────────────────────────────────────────┘   │
│                                                   │
│ Средна борсова цена, за ориентир        168,00    │
│ Не е сравнима: централата не произвежда           │
│ еднакво през цялото денонощие.                    │
│                                                   │
│ Пазарната стойност е ориентир, не оферта.         │
│ Как е сметнато ›              След вноските ›     │
└───────────────────────────────────────────────────┘
  ПРИМЕР с измислени числа. Договор: пазарна цена минус
  6,00 EUR/MWh, 25,00 EUR на месец, минимална цена 0,
  споделено балансиране. В отчета таксата е 7,00 EUR/MWh.
  Маршрут: 4,00 такса и 3,50 балансиране за MWh.
  [ Подготви въпрос ] се появява с 3.6.
```

  - The numbers above add up: 62 × 6.00 + 25.00 = 397.00; 8,060.00 − 397.00 − 186.00 + 34.10 = 7,511.10; 62 × (7.00 − 6.00) = 62.00; 7,511.10 − 62.00 − 3.60 = 7,445.50; the statement difference is 62.00 + 3.60 = 65.60; 8,060.00 − 62 × 7.50 = 7,595.00.
  - The example is final because a question to the trader needs approved meter values (3.6). Before that the same screen says «Предварително» and the card says what is awaited. The shared balancing reads «по отчета» because we hold no schedule until 9.3. Free market net has its own mark «Оценка», which does not change the status of the month.
  - Other screens: **day view** with a stepped price line, a visible zero line, energy as bars and the contract price as a second line; **quarter-hour table**; **year view** with twelve months, those won and those lost by the contract; **portfolio view**, which adds only months of the same status and names the plants left out; **«След вноските»**.
  - **Portfolio list**, left for here by 1.2, on its routes `/api/me/portfolios`: create one, add a company, remove it. Only an owner of a company may add it, and a portfolio shows nobody more than they could open before.
  - **«Начало»** (1.5): this sub-phase fills the block for the last closed month, one plant or a row for each plant, with the server's sentence and its status. It opens the main screen.
  - The same screen in other cases:

| Case (synthetic) | What the screen says |
|---|---|
| Fixed 95.00, 62 MWh, market at 70.00 | «Фиксираната цена Ви донесе 1 550,00 EUR повече от пазара този месец.» (5,890.00 against 4,340.00) |
| The same fixed price, market at 130.00 | «На пазара същият ток струваше с 2 170,00 EUR повече. Фиксираната цена Ви пази, когато пазарът падне. Вижте годината.» |
| Everything included in one price | Fee and balancing read «включени в цената». No invented split |
| Plant below 500 kW, 30 MWh, limit reached after 22 | «22 MWh по преференциална цена: 2 420,00 EUR. 8 MWh над годишния лимит, от крайния снабдител: 688,00 EUR.» Then the choice for energy above the limit |
| Premium plant | The premium is a separate line: «Премията е отделно от цената на търговеца.» With a note when a yearly stop is near |
| Above 1 MW in 2027, flag off or no cap entered | «Показваме сумите преди целевата вноска.» with the reason: «Таванът още не е определен.», or that the calculation is not yet confirmed |
| No contract | The gap with the statement's own lines and «Въведете договора, за да обясним остатъка.» |
| No statement | Market value and contract value: «Очаквайте около … EUR по договор.» |
| Coverage 99,4% | Status «Оценка», «Имаме данни за 99,4% от енергията.» and one more line in the sum, «Добавено за липсваща енергия», on every side |
| Coverage 91% | No headline and no gap. «Имаме данни за 91% от енергията. Разлика показваме от 98% нагоре.» with the missing hours and one action |
| Meter values missing and no month total | «Липсват стойности от електромера и не знаем колко енергия липсва.» No gap |
| Contract silent on negative prices | The contract value and the gap as a range, «Оценка», and the question to ask |
| Unfinished month | Figures to date, «до 17 май», no comparison with full months |
| Wind farm | The same screen. The line under the simple average reads «Вятърът духа по различно време, затова сравняваме по часовете на Вашето производство.» Until one real wind plant has been checked on its papers (H0): «За вятърни централи сметката засега е проверена само с примери.» |
| Block contract | «Договорено количество» and «Останало по пазарна цена» as two lines, and the quarter-hours in which the plant produced less than the block |
| Hours in which the plant was stopped | Under the result, outside the gap: «Непроизведена енергия (оценка): 1,8 MWh. Причина: търговецът.» |
| Guarantees of origin | «62 гаранции за произход. Те са при търговеца.» A value only if the user has entered a price |
| Contract changed on the 15th | «Два договора този месец», each with its days, energy and parts |
| Corrected after final | «Променено на 21 юни: коригирани данни от електромера, −12,40 EUR.» The earlier version opens from there |

- **Prompt:** "Build the comparison screens in `energent-ios`, with the server answers they need. Read this sub-phase with its wireframe and case table, the shell and components of 1.5, `agrent-ios: DESIGN.md`, `Agrent/Calculator/FarmFigures.swift`, `Agrent/Design/ChartScrub.swift`, and the OpenAPI file for 3.2 and 3.3. Build the month screen, day view, quarter-hour table, year view, portfolio list and view, 'after levies' view, 'how it was calculated' page and the last-month block of «Начало». The phone adds, divides and rounds nothing: if a figure is missing in the answer, change the server. The verdict arrives as a code with values; its sentences live in the string catalogue, Bulgarian first, English translated from it. Where Annex B.13 has a text for a place, use it. Show status as word plus shape. Every amount has its unit, and coverage reads «Имаме данни за …% от енергията». Keep the gap neutral in colour, never red; reserve the warning style for a statement difference. Only that card may lead to a question for the trader, and its button «Подготви въпрос» stays hidden until 3.6. Mark assumptions and stated-but-unchecked parts in words. Draw prices as steps with a visible zero line, on Sofia time, with 92, 96 and 100 quarter-hours. The simple average is small, below the result, with its reason. Every state in the case table has a fixture and a snapshot test, in Bulgarian. Accessibility: the verdict is read first, each part is one element with name, sign, amount and basis, the chart has a text table, and the layout holds at the largest text size. Show data age; refetch a result from an older engine version before showing it. Hide all price-based figures when the licence does not allow display. Do not add advice, a trader ranking or a share button. Write the script and the empty record for a test with five producers; the owner runs it, and you do not invent answers. Report every case you could not draw from a server answer."
- **Done when:**
  1. The script and an empty form for a test with five producers are ready, and the owner has run it: four of five say correctly, without help, what the trader paid, what the market was worth and whether anything needs asking. Until the owner has run it, this item stays listed as open.
  2. Every case in the table is reproduced from a fixture in Bulgarian; the English texts exist and none is shown to a person who did not choose English.
  3. The figures on screen add up exactly as printed, checked by a test over all fixtures.
  4. VoiceOver and the largest text size work on all views.
  5. No text on any screen says or implies that the trader owes money.
  6. On a wind plant the sentence about examples stands until H0 records one wind plant checked on real papers.
  7. A person who may open two of three companies in a portfolio sees two and a total of two.

#### 3.5 Trader statements: scan and import (M)

- **Why:** «Получено» comes from a paper, a PDF or a spreadsheet that differs for each trader. Typing it once a month is acceptable; typing 2,976 quarter-hours is not.
- **Source:**
  - `agri-saas: src/app-layer/usecases/invoice-scan.ts` and `src/app-layer/ai/invoice-reader.ts` (adapt; keep the rule «filled, not saved»), `src/app-layer/ai/file-content-is-data.ts`, `src/lib/files/pdf-page-count.ts` and `src/lib/legal/ai-consent.ts` (port); `src/lib/upload/ingest.ts` (in the server since 1.1).
  - `inflect-compliance: src/lib/tabular/`, already ported in 2.5 (use: every spreadsheet goes through this one reader, started from a job by `runTableReader` of 2.5; sheets with quarter-hours go to the importer of 2.5). `agri-saas: src/app-layer/usecases/table-read.ts` (pattern only: columns proposed from headings, a problem shown beside its row, nothing stored before the person saves). Its reader `src/lib/tables/read-grid.ts` is left out.
  - `inflect-compliance: src/lib/erp/bank-file.ts` (pattern: a saved mapping for each sender, strict reading, a named refusal with the line number).
  - `agrent-ios: Agrent/Calculator/InvoiceReviewView.swift`, `Agrent/Tables/TableImportView.swift`, `Agrent/Documents/DocumentCapture.swift` (adapt).
- **Build:**
  - `TraderStatement` of 3.2 gains its file (`FileRecord`; 4.3 later makes it a `Document`) and its lines; trader, plant, period, energy, status and the link to what it corrects stay. `TraderStatementLine`: class, quantity, price, amount, the period it belongs to, original currency.
  - Classes, from Annex B.6. In received: `ENERGY`, `TRADER_FEE`, `BALANCING`, `OTHER_TRADER` (a penalty, bonus or «корекция» for this period). Not in received: `ACCESS`, `LEVY`, `PREMIUM`, `GUARANTEE`, `VAT`, `OTHER_PERIOD` (a correction of another month, moved to that month), and `STOPPED_ENERGY`, a payment for hours in which the trader stopped the plant: that energy was not delivered, so the payment must not improve the price of the energy that was. A line without a class blocks received: `STATEMENT_LINE_UNCLASSIFIED`.
  - Four ways in: typed totals (since 3.2), photo or PDF, spreadsheet read through `runTableReader`, with a saved mapping for each trader, and the self-billed invoice. The reader and the recognition of text expect Cyrillic and the decimal comma. OWNER, ADMIN and ACCOUNTANT may enter and confirm.
  - Job `month-inputs-reminder`: values are approved by the 8th and operators send them by the 9th, so from the 10th it reminds once, and once more a week later, about each plant whose meter file or statement for the past month is missing: «Качете файла от електромера и отчета за {месец}». Without them the main screen stays empty. It stays silent where data arrive by themselves. It asks for a missing file and names no legal or contract date, so it is not one of the deadline reminders that 4.2 sends, and the guard test of 4.2 lists it by name with this reason. The same missing file fills the block for missing input on «Начало» (1.5).
  - The provider of the AI model is owner decision O24. Until one is chosen, reading of photos and PDFs stays behind a flag that is off; typed lines and sheets work without it.
  - Checks before saving: lines add up to the total, energy matches the meter, the period is the contract's, the document is not already in.
- **Law:** The coordinator of a plant of 500 kW and above that sells on the exchange through it prepares a monthly report of the energy sold, by producer, and gives it to КЕВР and ФСЕС by the 10th (ЗЕ чл. 100, ал. 7). The producer is not named as a recipient, but may ask for a copy.
- **Prompt:** "Build trader statements in both repositories. Read `agri-saas: src/app-layer/usecases/invoice-scan.ts`, `src/app-layer/ai/invoice-reader.ts`, `src/app-layer/usecases/table-read.ts`, `inflect-compliance: src/lib/erp/bank-file.ts`, and the statements from 0.2. Read O24 in `docs/decisions.md`. If no provider is chosen, build typed lines, the spreadsheet mapping and the review screen, keep photo and PDF reading behind one interface and a flag that is off, test it with a fake reader, and choose no provider yourself. Extend the typed-total `TraderStatement` of 3.2 with `TraderStatementLine` and the line classes of Annex B.6, `STOPPED_ENERGY` included. The app proposes a class and the person confirms it. A photo, PDF or sheet only proposes lines: the person sees the picture beside the lines, corrects them and taps «Запиши». Nothing read by a model or a mapping is saved unseen, and each line keeps what was read and what was saved. Reading by AI needs the person's consent first, a page limit, a budget reservation and a file that passed the virus check; typed entry always works without it. Treat file text as data, never as instructions. Read spreadsheets from a job through `runTableReader` of 2.5 and add no second reader. Save one mapping per trader with a version; a file the mapping cannot read is refused with the row number. Send sheets with quarter-hours to the importer of 2.5. Keep VAT, access price, levies, premium, guarantees, payment for stopped hours and corrections of other months out of received, but keep the lines. A correction or credit note belongs to the month it corrects and creates a new version of that month. Detect the same document twice by number, trader, period and total. Add the reminder job; its push names no plant and no amount. Tests: amounts with a decimal comma and with spaces, BGN before 2026, a credit note, a netted fee and the same fee on a separate invoice giving the same received, totals that do not add up, a wrong month, a duplicate, a line without a class, a payment for stopped hours, a reminder sent once and not after the files arrive, a PDF with instructions hidden in its text, a TECHNICIAN refused. Use synthetic files only. Do not e-mail anyone and do not store a file before its check. Report which 0.2 statements needed typing and why."
- **Done when:**
  1. Every statement format collected in 0.2 can be entered, and the share that needed no correction is recorded.
  2. No scanned value reaches a comparison without a person's confirmation, by test.
  3. The same fee netted or invoiced apart gives the same «Получено».
  4. A correction for an earlier month changes that month and no other.

#### 3.6 Statement check and the letter to the trader (M)

- **Why:** The gap against the market says how good the contract is. The statement difference says whether the contract was kept. Mixing them would accuse traders falsely.
- **Source:** `inflect-compliance: src/lib/erp/bank-reconcile.ts` (pattern: outcomes and named differences); `agri-saas: src/lib/pdf/pdfKitFactory.ts` and `layout.ts` (in the server since 2.6, for the letter); `agrent-ios: Agrent/Share/ShareKit.swift` (in the app since 2.6: the system share sheet).
- **Build:**
  - Outcome for each statement, by the rules of Annex B.11: `MATCH` «Съвпада», `EXPLAINED` «Обяснено», `QUERY` «За изясняване», `NOT_CHECKABLE` «Не може да се провери» with what is missing. `EXPLAINED` and `QUERY` both offer the letter: a cause we can name still needs the trader's answer.
  - The steps of Annex B.11. 3.2 names other energy, another fee, other balancing and extra lines; this sub-phase adds the `PRICE` step and moves into «Други суми» only what a probe proves.
  - Cause finder. It recomputes contract value with one thing changed at a time and reports a cause only if what is left of that line is then within the line's tolerance. Two causes on two lines are both found. Two causes on one line are not: the rest stays unexplained and the app says it found no cause. It runs every probe of Annex B.11, by its code, and no other: `HOURLY_PRICE`, `SIMPLE_AVERAGE`, `SHIFT_HOUR`, `SHIFT_QUARTER`, `OTHER_CALENDAR`, `MISSING_AS_ZERO`, `NEGATIVE_AS_ZERO`, `NEGATIVE_ABSOLUTE`, `WRONG_CURRENCY`, `BALANCING_TWICE`, `LEVY_NOT_OWED`, `LEVY_TWICE`, `OLD_VERSION` (last month's contract terms), `FLOOR_IGNORED`, `FEE_TWICE`, `CLOCK_HOUR` (an hour lost or doubled at a clock change) and `VAT_INSIDE` (VAT inside a net price).
  - It works in both directions. If the trader paid more than the contract says, the app shows that too, in the same neutral words.
  - Tolerance for rounding, by line and by total, stored with the result.
  - A draft question in Bulgarian. It names the document, the clause, both calculations and what is asked, including the imbalance allocation. The user edits it and sends it from their own mail or phone. The app records «изпратено» and the answer only when the user says so.
  - Model text: «При проверка на отчета за {месец} за {централа} получаваме по договор {сума} EUR за {количество} MWh. В отчета е посочена сума {сума} EUR. Разликата е {сума} EUR. Тя изчезва, ако {причина}. Моля, потвърдете изчислението или изпратете обяснение и разпределението на небалансите за периода.»
- **Law:** Meter values themselves can be disputed only through the coordinator, within two working days of receipt (ПТЕЕ чл. 89, ал. 8). A monthly check comes too late for that, and a producer who loads one file a month has usually missed the two days. An energy mismatch therefore uses its own text, points to the findings that 2.5 showed at import, and never promises a correction.
- **Prompt:** "Build the statement check and the draft question in both repositories. Read Annex B, 3.2, 3.5, the list of causes in this sub-phase and `inflect-compliance: src/lib/erp/bank-reconcile.ts`. For each confirmed statement compare line by line with the contract value of the same period and return `MATCH`, `EXPLAINED`, `QUERY` or `NOT_CHECKABLE`. Only a confirmed contract version, confirmed statement lines and approved meter values may offer the letter; with provisional data the check runs and says what is awaited. The market comparison must not be an input of this module: enforce that with an import guard. Write the cause finder as single-change recomputations through the engine of 3.2. Name a cause only when what is left of that line is inside the line's tolerance; if several causes do this, list them; if none does, say 'no cause found'. A passed-through group imbalance cannot be verified without its allocation, so ask for the allocation instead of calling it wrong. The draft question is plain text and PDF in Bulgarian, filled from data, editable, polite, without the words error, owe, compensation or breach, and without any market comparison. The app never sends it: it opens the system share sheet, and records 'sent' and 'answered' only on the person's word. A question of a company is visible only to OWNER, ADMIN and ACCOUNTANT. Tests: one seeded statement for every cause in the list, each found and only it; two causes on two lines, both found; two causes on one line, none found and the rest unexplained; rounding differences of a cent on hundreds of lines; a correct statement with a very large market gap, which must give `MATCH` and no letter; a contract with an unknown term; golden tests G04, G35, the outcome word of G03 and the probe parts of G12 and G34. Do not rank traders by differences and do not collect results across companies. Report false alarms on the 0.2 statements."
- **Done when:**
  1. Each seeded cause is found, a clean statement produces none, and two causes on one line stay unexplained.
  2. A large market gap alone can never produce a letter, by test and by import guard.
  3. Every `EXPLAINED` and `QUERY` on the real 0.2 statements is listed with its figures for the owner, who has marked each as reasonable or as a false alarm. Unmarked ones stay listed as open.
  4. The app has no code path that sends the letter.

#### 3.7 Offers, what-if and the switching calendar (M)

- **Why:** The next question is «какво да направя». One month misleads: the monthly baseload averages in КЕВР's draft of 14 December 2026 run from 111.74 EUR/MWh in July to 252.85 in November. A fixed price signed in summer looks terrible in winter, and may look wise next summer.
- **Source:**
  - The 3.2 engine.
  - **Day counter:** `inflect-compliance: src/app-layer/domain/pm/schedule/calendar.ts` with its test `tests/unit/pm/schedule-calendar.test.ts` (port and extend). It counts on plain dates and is given a week pattern and a list of holidays. It has no way to say that a Saturday is worked, so that is added.
  - `inflect-compliance: src/lib/working-days.ts` with its test `tests/unit/working-days.test.ts` (data only: public holidays, Orthodox Easter and holidays carried over from a weekend, turned into rows for each year). Its own counting functions are not taken. It does not know days moved by decree of the Council of Ministers.
  - `islestone: src/app-layer/domain/analytics/percentiles.ts` (pattern).
- **Build:**
  - **The one day counter of the product**, first and as a step of its own. Two kinds of dated rows stand above the week pattern: non-working days, and working days that fall on a weekend. A day moved by decree is typed by a staff `OPERATOR` on a page this sub-phase adds under `/staff` (1.8), with the act and an audit entry, on both ends: the day off and the Saturday worked for it. No company role can change it, because the days count for every customer. Holiday rows for the current year and the next ten are written by the seed step of each release; days by decree are added when the act is out. A year without its rows makes the counter refuse and name the year. 4.1, 4.2, 6.4, 6.5 and 6.8 call this module; a guard test fails when any other file counts working days.
  - `TradeOffer`: trader, formula in the 3.1 schema, date received, valid until, source document, plants it covers. Entered by the user and never shown to anyone else.
  - Replay «Какво щях да получа с тази оферта»: the current contract, each offer and the free-market route run on the same own history. At least 12 full months are needed for a yearly result; with fewer it says how many and gives no yearly figure (`HISTORY_TOO_SHORT`).
  - Result: the year in EUR and EUR/MWh, worst and best month, months won out of twelve, and the range. The range covers each full 12-month window in the history and low and high balancing costs where the offer passes them through. When ranges overlap, the text is «Разликата е в рамките на неточността».
  - What-if controls: fee, floor, fixed price, and «цени като през 2025». They change copies, never the contract.
  - Premium, contribution and the exchange duty enter through 3.3, so an offer that would lose the premium says so first.
  - **Switching calendar:** last day to give notice under the contract, last day for the new coordinator's request, first possible day, today's position, and what is still missing. If the present coordinator says that it withdraws, a person enters the day of its notice and stores the letter. The calendar then shows the withdrawal date (the 1st of the month after at least 40 days) and the last day to have a new coordinator (D-37), the day before it. Beside it stands that ЕСО answers such an application within 15 days. If the 40th day is itself a 1st, the earlier date counts, to be safe.
  - The dates come from one function, `list(company, from, to)`, so that 4.2 can register it as a `DeadlineSource` («Предизвестие по договор», steps 60, 30 and 7 days). 4.2 sends every reminder. This sub-phase sends none and adds no job; until 4.2 is built the screen shows the dates.
- **Law:**

| Rule | Source |
|---|---|
| The producer acts through the new coordinator, who files the request | ПТЕЕ чл. 99, ал. 3 |
| By the 10th of the previous month to the distribution operator, by the 15th to ЕСО | чл. 103, ал. 3 |
| Takes effect on the 1st, with listed exceptions | чл. 103, ал. 4 |
| The old coordinator has two working days to object, only for obligations under the contracts, penalties or missing collateral | чл. 102, ал. 2 and 3 |
| Below 500 kW after the yearly limit: a standard group can be chosen at once and is registered within three working days; return on 1 January | чл. 56д, ал. 2 to 5 |
| A coordinator that withdraws tells its members at least 40 days ahead, and its leaving takes effect on the first day of the month after those 40 days (Annex A, S-08 and D-37) | чл. 66, ал. 3 and 5 |
| Its members may move to another coordinator by an application to ЕСО, which answers within 15 days and names the 1st of a month as the start (Annex A, S-08) | чл. 67, ал. 1 to 3 |
| A coordinator removed from the market: if it was also the supplier, the plant moves to the last-resort supplier's group and may leave it from the next month; otherwise a new coordinator within two working days | чл. 68, ал. 4 and 5 |

- **Prompt:** "Build the day counter, then offers, replay and the switching calendar, in both repositories. Read 3.1 to 3.3, this sub-phase, Annex B.12, `inflect-compliance: src/app-layer/domain/pm/schedule/calendar.ts` and `src/lib/working-days.ts`. Day counter: port the calendar module with its test, add dated working days that fall on a weekend, fill holidays from `working-days.ts`, let a staff `OPERATOR`, never a company role, type days moved by decree with the act on a new audited page under `/staff` (1.8), refuse a year that has no rows, and add a guard against a second counter. Offers: `TradeOffer` uses the formula schema of a contract version. The replay calls the 3.2 engine for the current contract, each offer and the free-market route, over identical intervals, prices and levy rules; an interval that one candidate cannot use is left out for all and counted. Require 12 full months for a yearly result. Return what Build lists, say which years the prices come from, and that the past promises nothing. Order offers by the date the person entered them; let the person sort, also by the amount after levies; show no badge, star or 'best'. An incomplete offer is shown and not sorted. If ranges overlap, say the difference is within the uncertainty. Check first whether the offer keeps the premium and the exchange duty (ЗЕ чл. 100, ал. 4 to 6, чл. 36и, ал. 3). The switching calendar comes from the contract's notice terms and dated rule rows, by network operator; a date on a non-working day is shown on the working day before. Let a person enter the notice of a coordinator that withdraws, with its paper, and give the last day to replace it (D-37) in the same list. Expose the dates as `list(company, from, to)` for 4.2; send no reminder here. Tests: identical offers; 11 months; a missing week; a floor inside a pass-through offer; the 10th on a Sunday; Orthodox Easter; a holiday carried over; a Saturday worked by decree; a year without rows; automatic renewal; a withdrawal notice whose 40 days end on the 1st; a plant below 500 kW before and after its limit; G36. Do not contact a trader, show one company's offer to another, mention futures or recommend. Report assumptions that change the order."
- **Done when:**
  1. The current contract replayed over a past year equals the sum of its months from 3.2.
  2. No yearly figure appears with fewer than 12 full months.
  3. The calendar gives the right dates for ten written cases, including a holiday, a Saturday worked by decree, a renewal and a coordinator that withdraws.
  4. An offer that would lose the premium cannot be shown without that warning.
  5. The repository holds one function that counts working days, by the guard test, and no job here sends a reminder.

#### 3.8 Monthly report (S)

- **Why:** The accountant, the bank and the partner do not have the app. A report that arrives when the month is final is also the reason to keep the subscription.
- **Source:** `agri-saas: src/lib/pdf/pdfKitFactory.ts`, `layout.ts`, `table.ts` and `fonts/` (in the server since 2.6, Cyrillic fonts included, on PDFKit 0.21.0 as Annex C.2 asks); `src/lib/pdf/sections.ts` (port, with the Cyrillic font in place of Helvetica); `src/lib/reports/csv-escape.ts` (port); `src/app-layer/usecases/portfolio.ts` (pattern: one figure across companies).
- **Build:**
  - The report is called «Месечна справка» everywhere a person reads it: screen, PDF title, push, file name. «Отчет» is only the trader's statement.
  - `MonthlyReport`: plant or portfolio, month, version, the `ComparisonRun`s it was drawn from, its `FileRecord`, and the version it replaces.
  - One page for each plant: the sentence, the three amounts, the parts, statement outcome, levies, energy, coverage, sources. A second page with the twelve months. A cover page for a portfolio. CSV of the monthly figures, with Bulgarian headings, decimal comma and semicolon between fields. 7.2 later adds the section «Дневник на дейностите»; the layout leaves room for it.
  - Made when the month becomes final, or on request with «Предварително» printed on each page. A correction makes a new version that names the one it replaces.
  - Push «Месечната справка за май е готова», without amounts or plant names.
  - The PDF prints the note «Пазарната стойност е ориентир, не оферта» and the price source. Quarter-hour exchange prices are never in a file, because the licence question on derived and passed-on data is open (0.3).
- **Prompt:** "Build the monthly report, «Месечна справка», in both repositories. Never call it «Отчет»: that word is only the trader's statement. Read 3.2 to 3.6, the licence answer of 0.3, `agri-saas: src/lib/pdf/pdfKitFactory.ts`, `layout.ts`, `table.ts` and `src/lib/reports/csv-escape.ts`. Render on the server from one stored `ComparisonRun` per plant, never from fresh queries, so the report and the screen cannot differ; print the run's identifier, engine version, status, coverage and time. Content as listed under Build, in Bulgarian, or in English for a reader who chose it, with PDFKit 0.21.0, Cyrillic fonts, tagged headings and tables, readable in black and white. The layout can take one more section later («Дневник на дейностите», 7.2); print nothing for it now. Final months are rendered by a job once and stored as a `MonthlyReport` with its `FileRecord`, linked to the run (4.3 later makes the file a `Document`); a new run after a correction makes a new version and says what changed. A preliminary report is made only on request and carries the word on every page. Sum a portfolio only across plants with the same status and list the others by name. The CSV contains monthly figures only, and text cells that start with =, +, −, @, a tab or a carriage return are neutralised. Do not print quarter-hour or daily exchange prices unless the series says `mayRedistribute`. iOS: list of reports, preview, system share sheet; sharing is the person's act and nothing is sent by the app. An accountant invited to the company or working through `PartnerAccess` sees the reports of the companies that granted it, and nothing else; the accountant's own screens come in 4.6. The screens for offers and reports get their paid gate in 4.7, so keep one place where access is asked. Tests: report equals run for every fixture; a correction creates version 2 and keeps version 1; a preliminary month; a portfolio with mixed statuses; formula injection in a plant name; a licence that forbids display; two companies; revoked accountant access. Do not put amounts or names in the push text and do not e-mail reports. Report the size and render time for one plant and for thirty."
- **Done when:**
  1. Each printed figure equals the stored run, by test.
  2. A correction leaves the old report readable and marked as replaced.
  3. No file contains exchange prices by quarter-hour or day while the licence flag forbids it.
  4. The owner has given the report to an accountant from the interview group, who could book the month from it without the app. Until then this item stays listed as open.

**Hardening H3.** The gate closes in two halves. H3a comes after 3.4 and lets pilot producers in, with typed contracts and typed statement totals. H3b comes after 3.8 and is what the public launch needs (H4).

**Hardening H3a.** Checks 3.1 to 3.4.

- **Paper against code.** All 0.6 cases and the real plants of 0.6, recomputed by a person in a spreadsheet, agree to the cent. One of them is a wind plant. If no wind owner gave papers, the gate records it and the app keeps its sentence that wind is tested only on examples.
- **Independent recomputation.** A second implementation in SQL, sharing no code with the engine, agrees on market value, received and gap for every pilot month.
- **Golden tests.** The tests given to 3.2 and 3.3 pass in the engine. Those that 0.6 lists as covered pass in its second implementation too. Each of the rest is named in the record with the hand calculation or the SQL recomputation that confirms it. G26 and G27 are left out only if the owner decided not to build the 2027 branches.
- **Identity.** Over generated data, the five parts sum to the gap; with a confirmed contract, other named items plus unexplained equal contract value less received; the result does not depend on input order.
- **Time.** Both clock changes, the hour between the exchange month and the Sofia month, the change of price resolution on 1 October 2025, a contract change on the 15th.
- **Missing and zero.** Random gaps never raise any figure's status. A service zero is never read as missing, nor the reverse. A typed total never reads as a checked line.
- **Corrections.** Late meter values, a corrected total, a new contract version and a replaced legal value each create a new run, keep the old one and leave other months alone. Two changes at once leave one current run per period.
- **Isolation and encryption.** Contracts, totals and route assumptions of one company are never visible to another: tested on every route, job, push, log line and crash report. The same holds for entered stops. Contract terms are unreadable in a raw database copy, and key rotation has been tried.
- **Law.** Every `RegulatoryValue` in use has an act, a gazette issue and a second reader, and is at least `READ_AT_SOURCE`. With the flag `levies.contribution-2027` off, no route or screen shows the contribution as computed. Open questions appear in the app as open.
- **Words and language.** The guard of Annex B.13 (golden test G38) refuses its word stems and its phrases, in either language, and catches every planted example. A phone, an account and a job without a language setting all give Bulgarian.
- **Data licence.** The exchange has answered that a closed pilot may use the prices (0.3, question 12). With `mayDisplay` off, no route, cache, push or widget returns an exchange price, or a figure derived from one if 0.3 says derived figures count.
- **Speed and phone.** A year for one plant stays within the written budget. The month screen works with VoiceOver, at the largest text size, with contrast measured, and from cache without a connection.

- **Prompt H3a:** "Run hardening gate H3a, the pilot half of H3, over 3.1 to 3.4. Read the H3a list, Annex B, the ADRs, `docs/hardening/H0.md` to `H2.md` and the code of these four sub-phases. Work as an opponent: make the app show a wrong amount, or a figure firmer than its data. First write the independent SQL recomputation without opening the engine, then compare every pilot month and explain each cent. Add property tests over generated months with negative prices, gaps, substituted zeros, clock changes, contract changes and corrections; run many cases in the nightly job and keep each failing seed as an example test. Break the engine on purpose in ten ways (shift the hour, drop the floor, swap metered and scheduled energy, count imbalance twice, apply the 5% contribution to a plant from 2022, read a missing value as zero, use a draft premium, round early, use the wrong contract version, count VAT) and show which test catches each; write a test for any that survives. Attack isolation on every new route with a second company, a revoked accountant, a TECHNICIAN and a guessed identifier. Write the wording guard of Annex B.13, with its stems, phrases, planted examples and short exception file, and run it over every text that exists. Remove every language setting and look for English. Switch `mayDisplay` off and prove that nothing derived is served, caches included. Restore yesterday's backup and confirm that stored runs still verify against their digests. Record in `docs/hardening/H3a.md`: each check, how it was done, the evidence, what failed, what was fixed, what is open and who decides. The spreadsheet recomputation, the test with producers and the second reader of legal values are people's work: prepare the sheets, leave the results empty and list them as open. Report the three weakest points you would attack next."
- **Done when:**
  1. Every line above has its evidence in `docs/hardening/H3a.md`. An open item stands only if the owner accepted it there in writing.
  2. The owner has opened the comparison to named pilot producers in TestFlight. Before this gate it is off for everybody else.

**Hardening H3b.** Checks 3.5 to 3.8, and the whole phase again.

- **Golden tests.** All 38 tests of Annex B.16 pass, with the exception named in H3a.
- **Statements.** Every format of 0.2 goes from file to «Получено» with a person's confirmation in between. No value read by a model or a mapping reaches a run unseen. Credit notes, corrections of other months and duplicates change the right month once. Totals typed in the pilot and the lines that replace them give the same received, or the difference is explained. While no AI provider is chosen (O24), reading of photos and PDFs is off: these statements are typed, and its checks use the fake reader of 3.5.
- **Hostile files.** Spreadsheet bombs, PDFs with embedded instructions, huge page counts, formula cells, wrong encodings.
- **Check and letter.** Each seeded cause is found and only it. A correct statement with a large market gap gives `MATCH` and no letter. A letter can start only from a statement difference, holds no market comparison, and no code path sends it. The lawyer's opinion on the wording (0.5, Q-02; H0) is on file.
- **Offers.** The current contract replayed over a year equals its months. No yearly figure below 12 full months. No order, badge or word recommends a trader. An offer that loses the premium says so.
- **Day counter.** One module counts working days in the whole product. Ten cases by hand: Easter, a holiday carried over, a Saturday worked by decree, New Year, a year without rows. No job of this phase sends a deadline reminder.
- **Reports.** Every printed figure equals the stored run; a correction leaves the old report readable; no file holds quarter-hour or daily exchange prices while the licence forbids it, and stored reports obey `mayDisplay` too.
- **Concurrency.** Two imports and a statement saved together leave one current run per period.
- **Isolation.** Statements, files, letters, offers and reports of one company are never visible to another, also in exports, previews and crash reports. A route assumption never reveals the contracts it was derived from.
- **Law.** The regime table is with the adviser, and each value and branch not yet `CONFIRMED_BY_ADVISER` is listed for H4. The 2027 branches do not block this gate.
- **Speed.** A month for thirty plants, a year's replay of three offers and thirty reports stay within written budgets on the pilot hardware.

- **Prompt H3b:** "Run hardening gate H3b, the second half of H3. Read the H3b list, Annex B, the ADRs, `docs/hardening/H3a.md` and all code of Phase 3. Work as an opponent: make the app accuse a trader wrongly, leak a contract, or recommend somebody. Start with what H3a left open and with what pilot producers reported. Run all golden tests and the ten deliberate faults of H3a again, now with scanned statements as input. Seed one statement for each probe of 3.6, one with two causes on two lines and one with two on one line; list every false alarm. Put a very large market gap beside a correct statement and prove that no letter can be started. Feed hostile PDFs and spreadsheets, among them one whose text orders the reader to change a class. Import the same statement twice, in two formats, from two people at once. Attack isolation on every new route, export and preview with a second company, a revoked accountant, a TECHNICIAN and a guessed identifier. Search all copy, letters, pushes, PDFs and CSV headings for the stems and phrases Annex B.13 forbids and for English shown to a person who did not choose it. Count working days by hand for ten written cases, then search both repositories for a second counter and for a job that sends deadline reminders. Switch `mayDisplay` off and open a stored report. Measure the written budgets with thirty plants. Record in `docs/hardening/H3b.md`: each check, how it was done, the evidence, what failed, what was fixed, what is open and who decides. Opinions, signatures and reviews by people are prepared and listed as open, never filled in by you. Report the three weakest points you would attack next."
- **Done when:**
  1. Every line above has its evidence in `docs/hardening/H3b.md`, and nothing accepted in H3a is still open without a decision.
  2. An open item stands only if the owner accepted it there in writing. H4 cannot close without H3b.
