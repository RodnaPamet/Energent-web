## Phase 9: Forecasts, balancing and batteries

**Goal.** A producer sees how much the plant will probably make tomorrow and this week, always as a range, with a score that shows how good the forecast has been. They see which hours are worth little, what their schedule errors cost, how much cash to expect over the next twelve months, and whether a battery could pay at that connection point. Once enough producers agree to take part, they can also see how their prices compare with a group of similar plants that names nobody.

**Depends on.** 5.7 (expected output, the stored `WeatherRun` history and the Python service), Phase 3 (contract formulas, comparison engine, levies), 2.2 and 2.3 (intervals and prices), 4.2 and 4.3 (deadlines, documents), 5.8 (curtailment log). Wind forecasts also need 8.2. Two links to Phase 6 are used when they exist: 9.4 reads the payments and deposits of 6.6, and 9.5 can start a battery project through 6.3. Without Phase 6 both still work and say what is missing. 4.4 to 4.6 ship after launch in any order, so 9.4 uses what is built of them. 9.6 uses 4.4, 6.8 and 7.1 when they are built and says what is missing. The paid plan comes from the plan table of 4.7. 11.1 and 11.2 may not start before H9 is closed.

**Order.** 9.5 may be built first, directly after 5.7 and 6.3, because an owner with an open battery project needs its answer before the order, not after it. It uses 3.2, 3.3 and a year of meter data, and nothing from 9.1 to 9.4. It then passes its own part of the gate, H9a, and reaches customers without waiting for the rest. 9.7 is built only when its condition is met.

**First release.** 9.5, then 9.1 with 9.2. None of them waits for a mandate, for a coordinator or for ЕСО.

**The gate in parts.** H9 closes in six parts, each with its own section in `docs/hardening/H9.md` and its own flag, off in production until the part is closed. Closing one part releases only that part. Where another phase names H9 without a letter, it means H9a to H9e; H9f is run only if 9.7 is built.

| Part | Releases | Needs from outside first | Checks of Hardening H9, besides the common ones |
|---|---|---|---|
| H9a | 9.5 | Nothing. Until Q-27 is answered, the figures it affects stay a question | Battery result, Battery to project, Money check (battery), Python service |
| H9b | 9.1, 9.2 | The weather plan (O9); for 9.2 the lawyer's answer on advice (Q-08) | No leakage, Skill is real, Signs and time (price days), Python service |
| H9c | 9.4 | The exchange's answer on derived figures (0.3) | Money check (cash flow), One count of project money |
| H9d | 9.3 | For sending, the lawyer's answer on the mandate (Q-07); for prices, ЕСО's written yes or the producer's own statement | Mandate, Signs and time, Money check (imbalance) |
| H9e | 9.6 | Nothing. Until Q-27 and Q-29 are answered, what they affect stays a question | Stand-alone battery, Money check (monthly account) |
| H9f | 9.7, if built | The owner's note that the condition is met; the lawyer's answer (Q-16) | Benchmark attack |

Common to every part, for what it releases: No commands, Bulgarian by default, Regulated advice, Law register, Data licences, Information barrier, Plans, Load and phone. The consent question of 9.7 and its staff count need only these and may go out with any part.

**Language.** Every text of this phase is written in Bulgarian first: screens, pushes, e-mails to a coordinator, refusals, PDFs and export headings. Bulgarian is the default and the fallback, also where a person never chose a language. English is the second language (front section 7, rule 14).

**Not in this phase.** No command to an inverter, turbine or battery. No trading, no aggregation, no filing of schedules to ЕСО, no bids. No advice on futures or other financial instruments. No income promise.

**Words used here.** A forecast has three values per interval. `p10`: a 10% chance that the true value is at or below it. `p50`: the middle. `p90`: a 90% chance that it is at or below. On screens they are «слабо», «очаквано» and «силно», because banks use "P90" for the opposite end (the yield exceeded in 90% of years) and the two must not be mixed.

#### 9.1 Production forecast (L)
- **Why:** Schedules, cash flow and day-ahead advice all rest on tomorrow's kWh. A forecast without a score cannot be trusted, and a simple rule ("like the last known day") is often hard to beat, so it is the yardstick from the first day.
- **Source:**
  - The service `services/energy-models`, the weather feed, the stored `WeatherRun` rows and the expected-output model with its `PlantModel`, all built in 5.7. `agri-saas: src/app-layer/jobs/weather-pull.ts` (pattern: pull per location, store, never call the weather host from the phone).
  - `islestone: src/app-layer/domain/forecast/backtest.ts` and `docs/analytics.md` (pattern: score a forecast only against what was known when it was made).
  - pvlib (BSD-3), windpowerlib (MIT), LightGBM (MIT), statsforecast (Apache-2.0). Solar Forecast Arbiter (MIT, last release 2022): read its metric definitions, do not install it.
  - Not used: quartz-solar-forecast (UK-trained; importing its data module replaces Python's default HTTPS context with an unverified one), TabPFN 2.5 to 3.5 and TimesFM 3.0 (weights are non-commercial).
- **Build:**
  - Models: `ForecastRun` (plant, model name and version, the `WeatherRun` it used, issue time, horizon, status), `ForecastInterval` (15 minutes, `p10Wh`, `p50Wh`, `p90Wh` as integers), `ForecastScore` (plant, model, horizon, window, metrics, sample size, coverage). `WeatherRun` is not defined here: 5.7 has stored every weather forecast as received since its first day, and 9.1 is its first reader.
  - Ladder of models: persistence, physical (pvlib or windpowerlib on forecast weather), then a LightGBM correction once about 60 to 90 days of clean site data exist (an engineering estimate, kept in configuration). LightGBM and statsforecast are installed here, in the same service and with pandas below 3 (Annex C.9).
  - For solar the physical model reads the `PlantModel` of 5.7. While a needed field of it is unknown or empty, the plant gets only the persistence forecast, and the screen names the reason and offers «Въведи данни за модела», as in 5.7. For wind it reads the power curve of 8.2.
  - Jobs `forecast-issue` (after each weather run) and `forecast-score` (daily).
  - Routes: plant forecast, forecast quality. Screens: a band chart on the plant page, a quality sheet.
  - **Plan row** in the table of 4.7, "Production forecast, with the advice, schedules and cash flow of 9.2 to 9.4": free no; paid yes, for each plant that holds a place; lapsed: nothing new is calculated or sent, and what is stored can be read.
- **Law:** none for showing a forecast. Weather data from the chosen provider needs its commercial plan and visible attribution (Open-Meteo data is CC BY 4.0; the free tier is non-commercial).
- **Prompt:** "Build the production forecast in `energent-web`, its Python service and `energent-ios`. Read the code and notes from sub-phases 5.7 and 5.8 first, and 8.2 if it has been built, then Annex C. Without 8.2 build solar only: a wind plant then gets no forecast and a stated reason.

  Read the weather only from the `WeatherRun` rows that 5.7 stores; do not define the table again. What was known at issue time is decided by when a row was received. Never score against, or train on, weather observed afterwards. Issue `ForecastRun` rows with 15-minute `p10Wh`, `p50Wh`, `p90Wh` for at least 48 hours, and daily totals up to seven days.

  Implement three models behind one interface: persistence, physical, corrected. For solar the physical one reads the `PlantModel` of 5.7; without its needed fields give only persistence, with the reason and the button 'Въведи данни за модела'. Persistence uses the latest complete day available when the forecast is issued, not yesterday if yesterday's meter values have not arrived. For solar scale it by clear-sky output, from the location alone when the plant model is incomplete. Train the correction only on intervals that are not curtailed, not an outage and not missing. Quantiles must not cross, must not be negative, and must not exceed the plant's possible output. Known outages (5.8) and the stop window of an open work order (7.2, if built) reduce the forecast. Do not add up `p10` values of several plants; compute a portfolio band from joint errors, or show only `p50`.

  Score daily against the best meter value available, and again when it is approved: MAE and bias in % of installed kW, skill against persistence, quantile loss, and the share of actual values inside the 10 to 90 band. Leave night hours out for solar. The model shown is the one with the best score over a configurable recent window, so persistence itself is shown when nothing beats it. Say so on screen.

  Add the plan row of 9.1 to the table of 4.7 and ask `entitlementsOf` before issuing and showing.

  Tests: leakage (altering any value dated after issue time changes nothing), clock-change days, a partial plant model, a company with the plan, without it and lapsed, a plant with no history, a missing weather run, a stale forecast, two companies. Do not send weather calls from the phone, do not use a pretrained model without a recorded weight licence, and never call a forecast guaranteed. Report the skill table per pilot plant."
- **Done when:**
  - Each pilot solar plant, and each pilot wind plant once 8.2 is built, shows a band for tomorrow with issue time, model name and weather attribution.
  - The quality sheet shows skill against persistence with the number of days behind it.
  - The leakage test fails when a future value is let in.
  - A plant where no model beats persistence shows the persistence forecast and says why.
  - A solar plant with a partial `PlantModel` shows only the persistence forecast and names the reason.
  - A company without the plan gets no forecast; a lapsed one reads the stored ones and gets no new one.
  - A back-test runs over the `WeatherRun` history from before 9.1 was built.
  - A forecast older than its limit is marked stale and is not used by 9.2 to 9.4.

#### 9.2 Day-ahead advice (S)
- **Why:** When tomorrow's prices are out, an owner can still act: plan maintenance for cheap hours, agree a stop with the trader, or do nothing. КЕВР itself notes that plants stopped in 2025 because of zero prices (Решение Ц-8/2026). But stopping is wrong for many contracts, so the advice must start from the producer's own contract and regime.
- **Source:** price alerts from 2.4; contract formulas, the negative-price rule and the stop clause from 3.1; levies from 3.3; `notifyPeople` of 1.6 (`agri-saas: src/app-layer/jobs/push-send.ts`, as ported there); `agrent-ios: Agrent/Dashboard/DashboardBlock.swift` (pattern: independent blocks that fail alone).
- **Build:** a pure module `domain/advice/dayAhead.ts`; table `DayAheadAdvice` (plant, delivery day, forecast run, price set, contract version, items with money at stake as low, typical and high, reason codes); route; a card «Утре» on the plant page and, on «Начало», inside the price block of 2.4, not as a second price; one push a day at most, off by default. The card with money is for OWNER, ADMIN, ACCOUNTANT and VIEWER; a TECHNICIAN sees only the hours for planned work.
- **Law:** advice on physical sales is not a licensed activity under ЗЕ чл. 39, ал. 1 (legal reading, question Q-08, to be confirmed by 0.5). Recommendations on financial electricity instruments can be investment advice under ЗПФИ, so there are none.
- **Prompt:** "Build day-ahead advice in `energent-web` and `energent-ios`. Read sub-phases 2.4, 3.1, 3.3 and 9.1 and their code first.

  When tomorrow's day-ahead prices and a fresh forecast both exist, compute for each quarter-hour what one more MWh brings the producer: the price under the current contract version, plus the premium if it applies and has not been used up this year, less the ФСЕС contribution if owed, the access price and the variable cost the user entered. Levies come from the functions of 3.3 with their refusals, `CAP_MISSING` included; do not write a second calculation. Every value comes from a dated `RegulatoryValue` row or the contract, never from code. When the contract's negative-price rule is `UNKNOWN`, calculate both readings and show the range.

  Produce at most four kinds of item: hours with little value, hours where the net value is below zero, the best window for planned work (state its length and the income at risk), and nothing to do. Show money as low, typical and high from the forecast band. A producer with a fixed price, a preferential price or a price floor may earn in a negative-price hour: never tell them to stop. For the rest, say that stopping may be worth discussing with the trader, that a stop missing from the schedule creates an imbalance whose price is not known in advance, and what the contract's stop clause says, or that it is not known.

  Do not present intraday or balancing prices as income the user lost. Do not send commands, and do not write 'stop' as an instruction. Write the texts in Bulgarian first. The push goes through `notifyPeople` and respects quiet hours. If the forecast is stale, the price day is incomplete or the contract version is missing, return a refusal with its reason.

  Tests: one per contract form in 3.1, an unknown negative-price rule, premium that turned zero, net production cap reached, zero price, negative price, a price day of 92 and of 100 quarter-hours, exchange day against Sofia day. Report any contract clause you could not model."
- **Done when:**
  - The same negative-price day gives different advice for a fixed-price and an index contract, both correct against a hand calculation.
  - Each item opens the numbers behind it.
  - Missing inputs give a stated refusal, not empty advice.
  - Push is off until the user turns it on, and its text contains no plant name, amount or contract terms.

#### 9.3 Schedules and imbalance (M)
- **Why:** The balancing cost is the least understood line in a trader's statement. A producer can only judge it with three things side by side: the schedule, the metered energy and the imbalance price. Producers pay for imbalance only where the registered schedule and actual production differ, and when a producer sends no schedule the coordinator prepares one in their name (ПТЕЕ чл. 155, ал. 9).
- **Source:**
  - `inflect-compliance: src/lib/crm/accounting/issue.ts` (pattern: an attempt is recorded before anything is sent; a lost answer is "unknown" and is never repeated blindly).
  - `inflect-compliance: src/app-layer/usecases/erp/hr/benefits/mandates.ts` (pattern: dated mandate with evidence and revocation).
  - КЕВР's methodology for balancing energy prices (ДВ 37/2024, in force 1.5.2024). ENTSO-E and ЕСО as possible sources of imbalance prices, subject to 0.3 and 0.4. Until ЕСО agrees in writing (Annex C.10), the price may come from the producer's own statement.
- **Build:**
  - Models: `ScheduleMandate` (plant, coordinator, signed document, scope, valid from and to, revoked at, address and channel), `ScheduleInterval` (versioned: `DRAFT`, `CONFIRMED`, `SENT`, `ACKNOWLEDGED`, `COORDINATOR_MADE`), `ScheduleDispatch` (attempt, hash, state, receipt), `ImbalanceInterval` (source, estimate or final), and the balancing clause that 3.1 already keeps in `TradeContractVersion` (no second rule model).
  - A template per coordinator, a review screen and an imbalance screen. The coordinator's cut-off hour for a schedule not yet sent is a `DeadlineSource` for the reminder job of 4.2, an item with an hour and the steps 3 hours and 1 hour before. It is not a job of its own.
  - Months of the comparison that 3.2 marked `NOT_CHECKABLE` with `SCHEDULE_MISSING` are calculated again once the schedule and the imbalance prices are stored. A new run replaces the old one and the old one stays readable.
- **Law:**
  - ПТЕЕ чл. 77, ал. 3 (verified in the text consolidated to ДВ 13/2026): producers and storage operators connected to a distribution network send production schedules **to their coordinator**, on the day before delivery and on the day, in the form the coordinator has approved. Under чл. 77, ал. 1 plants on the transmission network, or their coordinator, send to ЕСО; the app does not.
  - ПТЕЕ чл. 19, ал. 1: the balancing-group contract must contain the method for sharing the group's imbalance among members. Чл. 58, ал. 1, т. 2: a coordinator publishes its general sharing principles on its website.
  - ПТЕЕ чл. 177, ал. 6: coordinators may dispute settlement extracts within two months. Чл. 178, ал. 2: invoices reach participants by the 10th of the next month.
  - Methodology чл. 7: the surplus and shortage prices are always equal and may be negative. Чл. 8: the final price is the lowest (system long) or highest (system short) of up to three candidates: the price of activated energy; an intraday index moved by the larger of 10 лв and 25%, only if more than 100 MW was traded; and a scaled price, only when the system imbalance is beyond ±50 MWh. How ЕСО applies the 10 лв amount in euro is unverified.
  - Acting for the producer under a written mandate, toward the producer's own coordinator, is our legal reading (question Q-07) and must be confirmed in 0.5.
- **Prompt:** "Build schedules and imbalance in `energent-web` and `energent-ios`. Read sub-phase 9.3, Annex A and Annex B (B.2 and B.5) first, then 3.1, 3.2, 9.1 and the contract code.

  Part one, schedules. Draft a schedule from the `p50` forecast less known outages; the user may edit it. Send it only when a `ScheduleMandate` is in force for that plant and that coordinator, the signed document is stored, and a person with the right confirmed this version. Send only to the address in the mandate, in that coordinator's template and in Bulgarian. Never offer ЕСО as a recipient. Record the attempt before sending. If no answer comes, mark it unknown; a person decides. A newer version says that it replaces the older. If the trader does the forecasting under the contract, only compare. Sending ships switched off. While a schedule is not sent, register the coordinator's cut-off with 4.2 as an item with an hour, 3 hours and 1 hour before; build no reminder job.

  Part two, imbalance. Call the balancing function of 3.2 in `src/lib/comparison/`; do not write a second formula. For metered E, scheduled S, day-ahead price P and imbalance price I it gives (E − S) × (P − I) per quarter-hour and in total, positive when it costs the producer. Storage and the API keep that sign; the screen shows no sign and says «разход» (cost) or «приход» (income). Label it «Ако централата Ви беше сама в балансиращата група»: the real charge follows the group's sharing rule. Take that charge from the same function with the contract's balancing clause; if it is unknown, say what to ask the coordinator. Split the error into forecast, outage and curtailment.

  Then recalculate the comparison months marked `SCHEDULE_MISSING`, as a new run beside the old.

  Import imbalance prices only from a source whose licence record allows it, or from the user's statement. Published ЕСО figures are estimates; its table has an extra last row of the next day, repeats hours in autumn, and is in BGN before 2026.

  Tests: surplus and shortage with positive and negative imbalance prices, sign and word; the wind example of Annex B; clock changes; revoked and expired mandates; a wrong coordinator after a trader change; double tap; a cut-off at 10:00 with a schedule sent and not sent; a recalculated month. Never suggest a false schedule. Report what each coordinator's template needed."
- **Done when:**
  - A schedule cannot leave the system without a mandate in force, a stored document and a confirmation, proved by tests at the usecase and the database.
  - A schedule not yet sent is reminded 3 hours and 1 hour before the cut-off by the job of 4.2, and a sent one is not.
  - After a change of coordinator the old mandate stops working on the effective date.
  - One real month from a pilot producer reproduces the balancing line of the trader's statement, or names what is missing.
  - The imbalance amount equals the balancing part of the 3.2 engine for the same inputs, sign included. The screen shows gains as well as costs, in words, and «оценка» (estimate) or «окончателна» (final) on every price.
  - A month refused for `SCHEDULE_MISSING` gets a new run when its data arrives, and the first run is still there.

#### 9.4 Cash-flow forecast (M)
- **Why:** Producers told КЕВР that uncertain income makes lenders wary (submissions in Ц-8/2026). The answer depends on the regime, the calendar and the levies, not only on kWh. A high-price year can even end a premium early. And an owner who is changing inverters or adding a battery pays a few large sums that no energy forecast shows, sometimes with a guarantee locked beside them.
- **Source:**
  - `inflect-compliance: src/lib/erp/cash-forecast.ts` and `src/app-layer/usecases/erp/cash-forecast.ts` (adapt the rule that actual, promised and expected money are never mixed and each amount counts once).
  - The payments of 6.6: `CostEntry` (cost, credit note, deposit, returned deposit, `invoicedOn`, `dueOn`, `paidOn`) and `BudgetLine` with the month typed for the part not yet invoiced and the sums 6.6 works out from both (invoiced, paid, still to pay, expected). Read only.
  - `agri-saas: src/lib/grain/uncertainty.ts` (port the idea: one vocabulary for "at least", "at most" and "cannot say").
  - `agrent-ios: Agrent/Calculator/CostCharts.swift`, `Agrent/Design/RefusalText.swift` (adapt).
- **Build:** `CashFlowScenario` and `CashFlowLine` (month, due day, kind, low, typical, high, certainty `ACTUAL`, `PROMISED` or `EXPECTED`, source); `PlantLoan` (schedule entered by the user); price paths from the plant's own history and dated regulator forecasts; twelve-month table and chart; CSV and PDF export for a bank or accountant, in Bulgarian, with the writers of 3.8 and without quarter-hour exchange prices.
  - Costs and project payments, from the one cost table. No second cost table and no copied amounts: a line keeps the id of its source and takes the gross amount, because that is what leaves the bank.
    - A paid entry is `ACTUAL` on `paidOn`. An invoiced, unpaid entry is `PROMISED`. What 6.6 still expects beyond the invoices is `EXPECTED`.
    - A `DEPOSIT` is money out and a `DEPOSIT_RETURN` money in, shown with the states of the guarantee block of 6.6 («Дадена», «Върната») and never as a cost. A part set off against the connection price brings no money back. An expected return is shown only in the month a person names, because the return depends on somebody else's act.
    - A person names the month of an unpaid or expected amount: `dueOn` on the entry, the typed month on the `BudgetLine`, both kept in 6.6. Until then it stands under «Без дата» beside the table, with its total, and is never placed by a guess.
    - Project money is seen by OWNER, ADMIN and ACCOUNTANT (O20). For anybody else the project lines are absent and the table says that project payments are not included.
- **Law:**
  - Preferential price (ЗЕВИ чл. 31, ал. 5): the preferential price up to the net specific production, then the monthly weighted exchange price for the producer's profile less administrative costs, if the producer stays with the final supplier.
  - Premium (ЗЕ чл. 36и, ал. 4 and 5): paid by the end of the month in which the documents and guarantees of origin arrive by the 20th. For the calendar year it covers production until the net specific production is reached, **or** until sales plus premiums reach the value calculated from that production and the preferential price.
  - ФСЕС 5% (ЗЕ чл. 36е): only for liable plants, due by the 20th of the next month, yearly by 31 March for plants under ЗЕВИ чл. 30, ал. 2.
  - 2027 contribution above 1 MW (2027 budget act, ДВ 115/2026, ПЗР § 2, ал. 1 to 3 and 7): per deal, by the 15th. The cap for ordinary producers comes from an act that was not found.
- **Prompt:** "Build the cash-flow forecast in `energent-web` and `energent-ios`. Read 9.4, 3.1, 3.3 and 9.1 with their code, 4.4, 4.5, 4.6 and 6.6 as far as they are built, and Annex A. Take premium, yearly limits and contributions from the functions of 3.3. Name each missing one of 4.4 to 4.6 in the report and go on.

  Forecast twelve months per plant, company and portfolio. Energy: monthly low, typical and high from the plant's own approved history, otherwise from the yearly yield model, marked as an estimate. Prices: named, dated scenarios: the plant's own market value over the last twelve months, a low and a high case from its history, and the regulator's forecast in force with its decision number. Never extend the latest month forward or show a futures price as advice.

  Branch by regime. PREFERENTIAL: preferential price until the yearly net specific production is reached, then the route the user chose, and reset on 1 January. PREMIUM: contract income plus premium, ending at whichever yearly limit comes first, with the premium taken from the row in force on each date and zero allowed. MARKET: the contract version, including its end date. After a contract ends show the months as uncovered, not as the same price. OWN_USE_SURPLUS: only the sold surplus is cash; avoided purchases stand apart.

  Place each amount on the day it is due: trader payments, contributions from 3.3, premium, loan, rent, insurance, service. For the 2027 contribution, when the cap value is missing, show «Още не може да се изчисли» and the income it applies to, never zero. VAT is a separate cash line.

  Read costs, project payments and deposits from `CostEntry` and `BudgetLine` of 6.6 and store none again; without 6.6, say so and go on. Follow Build for paid, invoiced, expected and undated amounts, deposits, and who sees project money. A typed yearly cost and an entry for the same thing are asked about, never added.

  Keep actual, promised and expected apart and count each amount once. Portfolio lows are not sums of plant lows. Tests: each regime, both premium limits, a premium change in the middle of the year, a contract ending, the missing cap, a leap year, a part payment, a returned deposit, an undated invoice, a VIEWER's answer. Report each assumption the user has to supply."
- **Done when:**
  - A project's advance, final payment, guarantee and returned guarantee each appear once, in the right month, and the total agrees with 6.6. The guarantee changes the cash and not the costs.
  - Amounts without a month are listed with their total and are in no month.
  - Four synthetic companies, one per regime, match a hand-made spreadsheet to the cent.
  - A premium plant in a high-price scenario stops receiving premium in the correct month.
  - A plant above 1 MW without a known cap shows the gap instead of a figure.
  - The PDF states its scenarios, dates, sources and that it is not a promise of income.

#### 9.5 Battery simulator (M)
- **Why:** By December 2026 КЕВР counted almost 6 GW of batteries with close to 19 GWh in the country, and expects storage to narrow price differences. Sellers show the best past days. The producer needs a sober figure for their own connection, and must know it is a ceiling.
- **Source:**
  - HiGHS through `highspy` (MIT), run in the Python service. No modelling library beside it, and not `highspy-extras` (Annex C.5). FlexMeasures and EMHASS: read for ideas only.
  - Not used: energy-py-linear and glpk.js (GPL-3.0), Predbat (personal, non-commercial licence).
  - The comparison engine (3.2) and levies (3.3) for every euro shown.
  - The battery template of 6.3 and Annex E.4.1, and its preview and create calls.
- **Build:** `BatteryScenario` (mode `BEHIND_PLANT` or `STANDALONE`, power, usable energy, efficiency, wear cost, cycle limit, connection limit, grid charging yes or no, price, yearly cost, loan) and `BatteryScenarioResult`; endpoint in the service that returns interval charge and discharge in integer Wh; an exact replay in TypeScript that checks the limits and calculates money; a form and a result screen.
  - **Two entries.** «Сметни с батерия» on the plant page, and «Сметни размера» at step 1.2 of an open battery project (6.3, Annex E.4.1), with the project's kW, kWh and answers filled in.
  - **A result as evidence.** A person can attach one or more frozen results to step 1.2 of a project that is already open, also one started before 9.5 existed, and mark the one the size was based on. The link is kept on `BatteryScenarioResult` (project, task, marked by, day), so no task table changes. The project's `storageKw` and `storageKwh` change only when the person confirms it. Prices, income and payback of an attached result follow O20; a technician sees the size and no euro.
  - **Plan row** in the table of 4.7, "Battery simulator": free no; paid yes, for each plant that holds a place; lapsed: finished results can be read.
  - If 9.6 is not built yet, only `BEHIND_PLANT` is offered. `STANDALONE` opens when the network and contribution rows of 9.6 are in `RegulatoryValue`; without them it is refused with that reason.
  - A result for a plant carries the button «Започни проект за батерия». It opens the question flow of 6.3 for the kind `STORAGE` with plant, kW, kWh, charging from the grid and a rise of the connected capacity filled in as proposed answers that the person confirms. The preview and the creation are those of 6.3.
    - Nothing is created before that preview is accepted. The project links to the frozen result, so step 1.2 «Размер и ориентировъчна оферта» shows what the size was based on.
    - The simulated price and income never become budget lines. Only a stored offer can.
    - If the plant already has an open battery project, the button offers to attach the result to it and does not start a second one unasked.
    - The button is for OWNER and ADMIN under the rules of 6.3 (paid plan, O19). It is missing, without an error, when Phase 6 is not built. A `STANDALONE` scenario has no plant to change, so it gets the sentence that the template covers a battery at a plant.
- **Law:** see 9.6 for what a stand-alone battery owes. Read in the texts named:
  - Storage at an existing plant without more connected capacity needs a notice to the network operator and an additional agreement, not a new connection contract (ЗЕ чл. 116, ал. 10 and 11).
  - Two texts name a length and they are not the same case. ЗЕВИ чл. 26б: 30 days. Наредба № 6, чл. 49б: 14 days, for a battery that will also draw from the grid. Which one an operator applies is asked in writing in the first step of the project (Annex E.4.1); the simulator shows no term.
  - More connected capacity means the ordinary connection procedure, with its guarantee (Annex E.2 and E.6).
  - ЗЕ чл. 90а, ал. 2, т. 1 leaves out sites under ЗЕВИ чл. 25а (own use), while ЗЕВИ чл. 18а, ал. 2 lets an own-use consumer install storage with its own generation. How the two fit is a question for the lawyer (Q-27). For such a plant the result says so.
  - Also open under Q-27: whether energy from the battery counts toward the producer's own 2027 contribution, and how charging from the grid affects the premium, the preferential price and the guarantees of origin. Until it is answered the result shows the question in place of the figure it affects.
- **Prompt:** "Build the battery simulator in `energent-web`, its Python service and `energent-ios`. Read 9.5, 3.2, 3.3, 5.7, 6.3, 9.6 and Annexes A, C and E.4.1. 9.1 to 9.4 and 9.6 may not exist yet: need nothing from their code, and offer `STANDALONE` only when the rates of 9.6 are stored.

  Input: the plant's own 15-minute export, day-ahead prices, the contract, and the battery's data typed by the user or taken from a stored offer. Run at least twelve full months and show each; with fewer, refuse and name the missing months.

  Always give two results. First, the ceiling: the best schedule with all prices known in advance, solved with HiGHS. Second, a simple rule that uses only prices known when it would have decided, such as the average shape of the preceding days. The headline is the simple rule. The ceiling is labelled 'най-много, при предварително известни цени'.

  Constraints: power, usable energy, losses in both directions, wear cost per MWh, cycle limit, connection limit for plant plus battery, energy balance from first to last interval, charging from the grid only if allowed. Forbid charging and discharging together with a binary variable; with negative prices a linear model burns energy for profit. The service returns only energy. Replay it on the server with exact numbers, reject any broken limit, and calculate income under the producer's contract. With a fixed price, moving energy earns nothing: say it.

  Subtract network charges, contributions, wear, yearly cost and loan. Show payback as a range over a good and a weak year, and again with the daily price difference cut by a quarter and by half. Name income from balancing services as not included. Do not assume midday is cheapest.

  As described under Build, add 'Сметни с батерия' on the plant page, 'Започни проект за батерия' on a result, and 'Сметни размера' at step 1.2 of an open project, where a person attaches frozen results and marks one. The project button hands proposed answers to the preview of 6.3; write no second way to create a project. Add the plan row of 9.5 to the table of 4.7 and ask `entitlementsOf`.

  With a premium or preferential price show the market part only. For the effect on support, the 2027 contribution on energy from the battery, and an own-use site, show the open question (Q-27), not a figure. Tests: a company with the plan, without it and lapsed, an analytic two-price day, negative prices, a full battery, clock changes, a tampered schedule, a double tap giving one project, a plant with an open battery project, a result attached to an older project, a VIEWER without the button, a technician without amounts. Report run time for one year."
- **Done when:**
  - The analytic test cases match, and the ceiling is never below the simple rule.
  - No result appears without both figures, the period, the assumptions and the narrower-spread cases.
  - A company without the plan cannot start a calculation; a lapsed one still opens its finished results.
  - Where Q-27 is open, the result shows the question and no figure for that part.
  - A fixed-price contract yields zero gain from shifting, with the reason.
  - A tampered or impossible schedule from the service is rejected by the replay.
  - From a result, one confirmed preview creates one battery project of 6.3 with the size filled in and the result linked. Leaving the preview creates nothing.
  - In a battery project started before 9.5 was built, the owner calculates from step 1.2, attaches two results and marks one. The project's size changes only after confirmation.

#### 9.6 The battery as an asset (M)
- **Why:** Once installed, a battery is a device to watch, a set of papers and sometimes a separate payer of charges. A battery behind the plant and a stand-alone one follow different rules, and confusing them produces wrong bills and missed declarations.
- **Source:** 2.1 (`StorageUnit` with power, energy and date), 6.8 (the finish of a battery project adds the unit to the existing plant), 5.1 to 5.5 (adapters, live view), 7.1 (equipment register), 4.1 and 4.2 (duties, reminders); `agrent-ios: Agrent/Machines/MachinesView.swift` (pattern: one list, each device with its source and age).
- **Build:**
  - **What a battery belongs to.** Every `StorageUnit` belongs to one `Plant`, so its meter, contract, duties, alarms, tasks and access rights work as they do for any plant.
    - Behind the plant: the unit is a part of the solar or wind `Plant`, as since 2.1.
    - Stand-alone: a `Plant` whose technology is `STORAGE`, a value this sub-phase adds, made by `createPlant` like every other. It holds only batteries, has no generating kW, no `PlantRegime` and no expected output, and has its own `MeteringPoint` with both directions. On screen it stands under «Централи» as «Самостоятелна батерия».
    - Rules and calculations written for producers do not reach it by accident. Each duty, levy, comparison, forecast, loss and benchmark names the technologies it is for, and `STORAGE` is in none of them until a row or a module names it. The comparison and `proposeRegime` refuse with that reason. An existing row of Annex A.8, such as D-16 or D-29, is extended to it only after the lawyer's answer.
    - The mode follows from the plant and is dated. A change of mode is a new dated placement: the unit leaves one `Plant` and enters another from a day. The database refuses a stand-alone unit on a solar or wind plant, and the reverse.
  - Complete the same `StorageUnit`, never a second one, whether a person typed it or a project created it (mode, power, usable energy, chemistry, commissioning date, own metering yes or no, grid charging yes or no, passport link). Telemetry series for state of charge, charge, discharge, temperature and faults; measured efficiency, cycles and availability; a battery card and alarms; `RegulatoryValue` rows for storage; a monthly account for stand-alone units (sales, purchases, charges, contribution), and the contribution as a new kind of filing draft in 4.4, once 4.4 is built.
  - Duty rules. Three new rows, under their ids in Annex A.8. They go through the register of 0.5 and the bar of 4.1 like every other row. All three are read in the text and none is confirmed by an adviser yet.

| Id | Rule | Who | When | Basis |
|---|---|---|---|---|
| D-38 | Declare revenue, purchases and energy in both directions to ФСЕС, with the accounting documents, and pay the 5% | operator of a stand-alone unit | by the 15th for the previous month, deliveries of January to December 2027 | 2027 budget act, ДВ 115/2026, ПЗР § 2, ал. 5 and 9; sanctions in ал. 19 and 20 |
| D-39 | Access contract with the network operator | operator of storage; whether a producer's own access contract is enough for a battery behind the plant is a question for the lawyer | a standing check; the text names no term | ЗЕ чл. 90б, ал. 2 |
| D-40 | «Освен че зареждате батерията и продавате от нея, търгувате ли с друга електрическа енергия?» A yes says "ask your lawyer about a licence" | operator of a stand-alone unit | a question, no date | ЗЕ чл. 39, ал. 4, т. 7 with ал. 1, т. 5 |

  - No second row for what exists: the notice to the network operator is D-14 on a running plant and C-15a to C-15c inside a project, the passport is D-32, the warranty date is the one of 7.1.
- **Law (read in the texts named):**
  - ЗЕ чл. 90а, ал. 2: storage is built at a production or consumption site, except sites under ЗЕВИ чл. 25а, or as a stand-alone facility.
  - Stand-alone: network prices and the public-obligations price (ЗЕ чл. 30, ал. 1, т. 17) are owed only on the difference between electricity bought and electricity returned to the grid (ЗЕ чл. 90б, ал. 3; ПТЕЕ чл. 27, ал. 2). Under the same ал. 2 an access price may also be owed on the contracted capacity for own needs, so the user enters what the access contract says.
  - Stand-alone in 2027: 5% of the positive difference between revenue, including balancing and ancillary services, and the cost of purchased electricity, declared and paid to ФСЕС by the 15th for the previous month (2027 budget act, ДВ 115/2026, ПЗР § 2, ал. 5 and 9). A late or missing declaration costs EUR 5,113 to 10,226 (ал. 19), and an unpaid contribution 10% of the sum (ал. 20). The paragraph names only stand-alone facilities.
  - Behind the plant without separate measurement: the producer's network prices apply to the positive difference between energy delivered and energy taken, and an access price may be on the granted capacity (ПТЕЕ чл. 27, ал. 3).
  - Licence: storage needs none, except a stand-alone operator that trades electricity (ЗЕ чл. 39, ал. 4, т. 7). The same act lets every storage operator make deals in electricity (чл. 90а, ал. 3, т. 1), so where trading begins is a question for the lawyer. Operators need access contracts (ЗЕ чл. 90б, ал. 2).
  - Battery passport for industrial batteries above 2 kWh placed on the market from 18.2.2027 (Regulation (EU) 2023/1542, Art. 77).
  - Open for the lawyer under Q-27: whether energy discharged behind the plant counts toward the producer's own 2027 contribution, how grid-charged energy affects premiums and guarantees of origin, whether a stand-alone unit may offset a negative month, and storage at an own-use site (9.5). Open under Q-29: which general duties of plants (D-16, D-29 and others) bind a stand-alone operator, and the two questions in D-39 and D-40.
- **Prompt:** "Complete batteries in `energent-web` and `energent-ios`. Read 9.6, 2.1, 4.1, 4.2, 5.1, 5.5 and 9.5 with their code, 4.4, 6.8 and 7.1 as far as they are built, and D-14, D-32, D-38, D-39 and D-40 of Annex A.8. If a row is missing from the register, stop and ask.

  A stand-alone battery is a `Plant` of technology `STORAGE`, made by `createPlant`, with its own metering point in both directions, no regime and no generating kW. First list every rule and module that reads a plant and make each name its technologies; `STORAGE` belongs to none by default. Extend `StorageUnit` with a mode that cannot be changed silently: a change is a dated placement under another plant, because charges and duties depend on it. Add telemetry through the existing adapter interface, read only. Calculate measured round-trip efficiency, equivalent full cycles, availability and time at the limits from telemetry. Show each with its period and coverage. Do not calculate efficiency across a period where the state of charge is missing at either end.

  Energy at the grid meter of a plant with a battery is not the plant's production. Keep three quantities apart: produced, stored or released, and exported. The comparison of Phase 3 uses exported energy at the commercial meter and must not change. «Какво добави батерията» needs separate measurement; without it show an estimate or refuse.

  For stand-alone units build a monthly account: sales, purchases, network charges and public-obligations price on the difference only, and the 2027 contribution, also as a new kind of filing draft in 4.4. If 4.4 is not built, show the amount in the monthly account beside D-38, make no draft and say so. Every rate is a dated row with its act and verification status. For batteries behind a plant do not apply the stand-alone contribution. Where the law is open (Q-27, Q-29), show the question, not a figure.

  Add D-38, D-39 and D-40 to `DutyRule` under those ids, reminded by 4.2, below the required verification shown as questions. Use the existing D-14, D-32 and warranty dates; do not copy them. Temperature and fault alarms use the 5.6 escalation, and their text never tells a person to open or handle a battery.

  Tests: both modes, a stand-alone plant that gets no duty, levy, comparison, forecast or benchmark of a producer, a unit of the wrong mode on a plant, mode change in the middle of a month, a negative month, missing meter, two companies. No charge or discharge command exists. Report which vendor fields were absent."
- **Done when:**
  - One stand-alone and one behind-the-plant unit give different, correct charges for the same month.
  - The Phase 3 comparison of a plant is identical before and after a battery record is added.
  - A stand-alone battery added from the phone has its own meter, contract and duties, and none of D-01 to D-06.
  - D-38 appears only for stand-alone units and only for 2027 deliveries. Its amount is in the monthly account, with or without 4.4.
  - A battery that came from a finished project (6.8, when built) and one typed by hand are the same kind of record, one per battery.
  - Open legal points show as open.

#### 9.7 Anonymous benchmark (M)
- **Build only if:** at least one fixed cell could be published today: the O14 minimum (default 10 plants from at least 5 companies, linked companies as one) of one technology, size band and region, with `FINAL` results, consent, and no company above the share limit. The owner confirms this in `docs/decisions.md`. With three pilots, and for some time after launch, no cell will pass.
  - Until then only the consent question is built, with a count for staff: consenting companies and plants per cell, no prices and no names. The question says plainly that there is no comparison yet and that nothing is compared until enough plants take part.
  - If the condition is never met, the rest is not built, and that is a complete answer.
- **Why:** "Is my price normal?" cannot be answered from public sources: only a few Bulgarian traders publish what they pay. Producers can answer it for each other, if nobody can be recognised. The market is small, so naive averages leak.
- **Source:**
  - `inflect-compliance: src/app-layer/usecases/erp/hr/payroll/run-records.ts` (`paysTooFew`) and `shared-totals.ts` (pattern: withhold a total of too few people everywhere it could be read or worked out).
  - `agri-saas: src/lib/legal/ai-consent.ts` (pattern: versioned consent that fails closed and is asked again when the text changes).
  - `islestone: src/app-layer/domain/analytics/percentiles.ts` (port: the one definition of a percentile).
- **Build:** `BenchmarkConsent` (company, text version, given, withdrawn), `BenchmarkRelease` (month, method version, frozen), `BenchmarkCell` (technology, size band, region, metric, count band, lower quartile, median, upper quartile, or withheld with reason); monthly job; consent screen; a card on the comparison screen, «Вашата централа и подобните на нея» (your plant and similar plants).
- **Law:** contract terms may be confidential between the parties, and data on a natural person's plant is personal data (GDPR). Whether sharing aggregated prices among producers raises a competition question was not researched: question Q-16, asked in 0.5 before release. The price data contract must allow figures derived from exchange prices (0.3).
- **Prompt:** "Build the anonymous benchmark in `energent-web` and `energent-ios`. Read 3.2, 3.4, 4.7 and owner decision O14, and the privacy records of earlier gates. Look in `docs/decisions.md` for the owner's note that the 'Build only if' condition is met. Without it build only `BenchmarkConsent`, its screen and the staff count per cell, then stop.

  Take part only by an explicit, separate consent by the company owner, written in Bulgarian first, versioned, refused by default and unrelated to the subscription. Metrics: received price, market value, received as a share of market value, and unexplained gap, all from FINAL results with sufficient coverage.

  Once a month build one frozen release of fixed cells: technology, size band and a wide region. No free filters, no live queries, no single-plant or trader names. Publish a cell only when it holds at least the O14 minimum (default 10 plants from at least 5 companies, counting linked companies as one) and no company supplies more than a configured share of its plants or energy (propose 40%, an owner decision). Otherwise merge to a wider cell by a fixed order, or withhold it.

  Protect against subtraction: if one withheld cell could be worked out from published totals, withhold a second. Do not publish exact counts, minimum or maximum. Round prices to whole EUR/MWh. A release is not rebuilt after it is published; a withdrawal takes effect from the next release and deletes the company's stored contributions.

  Compute in a job with its own database role that can write only cells. The application role can read cells, never contributions. No export by API. Even after the condition is met most cells will be withheld, wind cells above all, so design the empty state first.

  Show the user their own figure beside the range, the month and the method, and say that it is not advice and that contracts differ. Tests: an attacker who owns 9 of 10 plants, two releases that differ by one company, linked companies, a withdrawn consent, a dominated cell. Report the cells the pilot data would publish."
- **Done when:**
  - Before the condition is met there is a consent, a count for staff and no price of anybody in any answer.
  - Nothing is published below the minimum, including through merged or total cells.
  - The attack tests cannot recover a company's price from one release or from two in a row.
  - Withdrawal removes the company from the next release and its stored contributions.
  - With too few participants the screen explains why there is no figure yet.

**Hardening H9.** Closed in the parts listed at the top of this phase. A part answers its own checks and the common ones, for what it releases.
- **No leakage.** For each forecast model a test alters all data dated after the issue time and gets the same forecast. Weather used for back-tests is the stored `WeatherRun`.
- **Skill is real.** For every pilot plant that has a forecast: at least 60 scored days (proposed minimum), skill against persistence, bias, and the share of values inside the 10 to 90 band. A share far from 80% (outside 70 to 90 as a proposed limit) blocks the band until it is recalibrated.
- **Money check.** Imbalance, cash flow and battery accounts are recalculated by an independent spreadsheet for one real month per regime, agreeing to 0.01 EUR.
- **One count of project money.** The payments and deposits in 9.4 equal a separate sum over `CostEntry`: each once, deposits never as cost, amounts without a month in no month. VIEWER, TECHNICIAN and guests find no project amount in any answer, chart, export or error.
- **Battery to project.** The hand-over from 9.5 creates nothing before the preview of 6.3 is accepted, creates one project on a double tap, and puts no simulated amount in a budget. A result attached to an open project changes no size without confirmation and shows no amount to a role outside O20.
- **Stand-alone battery.** A generated `STORAGE` plant is run through every duty rule, levy, comparison, forecast, loss and benchmark. Only what names storage answers; the rest refuses.
- **Signs and time.** All four combinations of surplus, shortage, positive and negative imbalance price; days with 92, 96 and 100 quarter-hours; exchange day against Sofia day.
- **Mandate.** Attempts to send a schedule with no mandate, an expired, revoked or foreign one, to another address, twice, or as a role without the right all fail and are audited. No code path can address ЕСО. The live switch is off in production until the owner makes the first real send.
- **No commands.** A search of the build finds no write call to any vendor, gateway or battery.
- **Bulgarian by default.** With no language chosen, and with an English phone and an unknown language code, every screen, push, e-mail, refusal, PDF and export heading of this phase is in Bulgarian. No text exists only in English.
- **Regulated advice.** Screens, push texts and PDFs contain no recommendation on futures or other financial instruments, no promised income, and no "you lost" for intraday, balancing or perfect-foresight figures.
- **Battery result.** The ceiling is never shown alone, and the replay rejects schedules that break any limit, tested with generated cases.
- **Law register.** Each storage, premium and contribution row has act, gazette number, dates and verification status. The missing 2027 cap, the КЕВР premiums from 1.1.2027 and the open storage questions are rechecked at source, and the result is recorded. Until the lawyer has answered Q-27 and Q-29, no screen, PDF or export of 9.5 and 9.6 shows a figure for the parts it covers.
- **Benchmark attack.** If 9.7 was built: dominance, subtraction, two-release difference, linked companies and withdrawal, run by someone who did not write the feature.
- **Python service.** No database credentials, no outbound network, size and time limits, malformed input refused, versions pinned, licence scan covering code and model weights. Quartz, GPL solvers and non-commercial weights are absent.
- **Data licences.** Weather attribution is visible; a series without the right is refused by the API; imbalance prices have a written permission or are user-supplied; the exchange's written answer on derived figures covers forecasts of income and the benchmark.
- **Information barrier.** One customer's forecasts, outages and schedules are never used for another, never sold and never in analytics, because outage information can be inside information under REMIT.
- **Plans.** Each plan row of this phase is tested in the table of 4.7: a company with the plan, without it and lapsed.
- **Load and phone.** A year of battery simulation and a full portfolio forecast stay within agreed time and queue limits and do not delay alarms. Band charts work at the largest text size, with VoiceOver reading low, expected and high, and do not rely on colour.

- **Prompt H9:** "Run hardening gate H9 for `energent-web`, its Python service and `energent-ios`. Read Phase 9 of the roadmap, the code of 9.1 to 9.7 as far as built, earlier files in `docs/hardening/` and Annexes A and C. Do not add features. State at the top which parts you run (H9a to H9f). Only those are released, and the flags of the others stay off; prove that they are off on the phone and refused by the server.

  For every bullet of Hardening H9 that the table at the top of Phase 9 names for your parts, and the common ones, write or strengthen a test that fails when the property is broken, prove it by breaking the property once, and record both runs. Work in this order; a paragraph applies when its part is run.

  First correctness: forecast leakage, scores and band coverage per pilot plant, imbalance signs, regime branches of the cash flow, project payments and deposits counted once, battery replay, the hand-over to a project. Recalculate one real month per regime in a spreadsheet kept outside the repository, and record only differences.

  Second, attacks. Try to send a schedule without a valid mandate through the route, the usecase, the job queue and a direct insert as the application database role. If 9.7 was built, try to recover one company's price from the benchmark with ten synthetic participants of which nine are yours, then with two consecutive releases. Send the Python service hostile input, and try to reach the network and the database from inside it.

  Third, words. Read every string, push, e-mail, PDF and export in Bulgarian first, then in English. With no language chosen everything must be Bulgarian. Remove income promises, commands, blame of traders, and advice on financial instruments.

  Fourth, sources. Reopen each act, regulator decision, data licence and model-weight licence used here and note its date and status. Check that everything Q-27 and Q-29 leave open is shown as a question. Mark what you could not open as unverified and make the product refuse to rely on it.

  Fifth, speed and accessibility: measure the longest simulation, a portfolio forecast during a burst of alarms, and the charts at the largest text size with VoiceOver.

  Write `docs/hardening/H9.md`, one section for each part: each check with evidence, commit, result and open items. Real producer data and contract terms never enter the file. A part does not close with an open item unless the owner accepts it there in writing, with a reason and a date to look at it again. Report failures first, then fixes, then questions for the owner and the lawyer."
