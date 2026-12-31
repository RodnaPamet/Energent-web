## Annex A: Bulgarian law for solar and wind producers, and for the app

This annex is the register of law points for the roadmap, with one part kept elsewhere: **the routes, the legal clocks and the guarantee of a project stand only in Annex E** (E.2, E.3 and E.6), and A.4 points there. Phases quote these two annexes; when a phase differs from them, the annex is the later reading and the difference goes to the law register of 0.5. It is a reading by engineers, not legal advice. A lawyer and a tax adviser confirm it in 0.5 before any rule reaches a producer as a statement of fact.

State of the texts: ЗЕ and ЗЕВИ consolidated to 17 November 2026, Наредби № 1, 3, 6 and 7 of КЕВР consolidated to 14 April 2026 (Наредба № 6 with ДВ, бр. 35/2026), ПТЕЕ consolidated to 3 February 2026 (ДВ, бр. 13/2026), ПИКЕЕ as last amended by ДВ, бр. 57/2021, State Gazette issues of 2026 up to бр. 118 of 31 December 2026. ЗУТ and ЗОЗЗ were read only in older consolidations (10 June and 19 August 2025).

### A.1 How to read it

| Label | Meaning | Verification in the law register, `RegulatoryValue` and `DutyRule` (ADR 0007) |
|---|---|---|
| **V** | The article itself was opened and read for this annex | `READ_AT_SOURCE` |
| **R** | The article was read by the research, not opened a second time | `READ_AT_SOURCE` only after 0.5 opens it again; until then `UNVERIFIED` |
| **S** | Known from an official guide, a press article, a summary or a search result | `UNVERIFIED`, with the address of the summary |
| **U** | (unverified): remembered, conflicting or not found | `UNVERIFIED` |
| **O** | Our interpretation of a text that was read | as the text it reads, plus a note and a question for counsel |
| **E+**, **E** | As in Annex E.1: read in an older consolidation of ЗУТ (E+, later amendments read) or of ЗОЗЗ (E, one later amendment not read) | `UNVERIFIED`: text and no date |

Only V rows may produce a deadline or an amount shown as fact. Everything else is shown as a question, with its label. `CONFIRMED_BY_ADVISER` is given only by a written answer in 0.5; no row has it yet, and the public launch asks for it (4.1, H4).

Rules for reading and for seeding:

- **Each row has an id**: `R-` regime, `T-` threshold, `S-` sale, `L-` value or levy, `M-` meter right, `D-` duty, `W-` wind, `P-` the app's own duty, `Q-` question. Use it as the key in the register, so that a later correction finds every place. Annex E.3 has its own codes `C-`, `M-`, `B-` and `L-` for project clocks. In the register they carry the prefix `PRJ-` (0.5), so `L-01` (access price) and `PRJ-L-01` (farmland opinion) never meet.
- **What a producer reads is Bulgarian.** The text of a rule is written in Bulgarian first, with the words of the act. The English here explains the rule to the builder; it is not a source for translation. A missing English text shows the Bulgarian one.
- **Fines in ЗЕ are still printed in leva**; divide by 1.95583. ЗЕВИ and the 2027 budget act print euro. The table keeps the currency of the act.
- **Boundaries matter.** "До X включително" contains X. "Над X" does not. "X и повече" contains X. "След 1 януари 2021 г." does not contain 1 January 2021 in our reading (O).
- **An act beats an ordinance.** Where Наредба № 6 or a КЕВР rule still carries an older number than the act, store the act's number and name the conflict. By-laws have six months from 17 November 2026 to follow the ЗЕВИ changes (ДВ, бр. 104/2026, ПЗР § 50) (V).
- **A dated rule keeps its dates.** Never overwrite a value; close it and open the next.
- **Non-working days.** No text we read moves a deadline to the next working day. The app warns earlier and never moves a date later.

### A.2 Which regime applies

"Commissioned" means въведен в експлоатация. If one plant has parts commissioned on different dates, decide part by part (`PlantCapacity` in 2.1).

| Id | Installed capacity | Commissioned | How the energy is sold | Regime in the app | 5% contribution | Main text |
|---|---|---|---|---|---|---|
| R-1 | up to 30 kW incl. | any date, contract under чл. 31 in force | To the final supplier at a preferential price | `PREFERENTIAL` | Yes, yearly | ЗЕВИ чл. 31; ЗЕ чл. 36е, ал. 3 (V) |
| R-2 | up to 30 kW incl. | new | New preferential purchase is closed. It stayed open only if the констативен протокол was signed before 17.11.2026 | `OWN_USE_SURPLUS` or `MARKET` | No, if after 1.1.2021 and not under чл. 31 | ДВ, бр. 104/2026, ПЗР § 52, ал. 2 (V) |
| R-3 | above 30 kW, below 500 kW | before 6.3.2015, contract running | Preferential price up to the net specific production, the excess at an exchange-based price or sold freely | `PREFERENTIAL` | Yes, monthly | ЗЕВИ чл. 31, ал. 1, 5 and 12 (V) |
| R-4 | above 30 kW, below 500 kW | after 6.3.2015 | Market. The preferential route is closed except for the objects of the former чл. 24, т. 1 and 3, which counsel must identify | `MARKET` or `OWN_USE_SURPLUS` | Only if commissioned up to 1.1.2021 incl. | ПЗР of ЗИД ЗЕ, ДВ, бр. 17/2015, § 54, printed in the consolidated ЗЕВИ (V) |
| R-5 | 500 kW and above | with a contract for compensation by premium | On the exchange, plus a premium from ФСЕС | `PREMIUM` | Yes, on revenue and on the premium | ЗЕ чл. 36е, 36и, 100, ал. 4 (V) |
| R-6 | 500 kW and above | up to 1.1.2019 incl., no premium | On the exchange, alone or through a coordinator who resells on the exchange | `MARKET` | Yes | ЗЕ чл. 100, ал. 4 to 6 (V) |
| R-7 | 500 kW and above | after 1.1.2019 | Free: exchange, trader, bilateral contract | `MARKET` | Yes if commissioned up to 1.1.2021 incl., otherwise no | ЗЕ чл. 100, ал. 5; чл. 36е, ал. 1 (V) |
| R-8 | any, on the customer's own site or by direct line | any | Own use; the rest is sold as in the rows above | `OWN_USE_SURPLUS` | On sold energy, by date as above (O) | ЗЕ чл. 92в, 119; ЗЕВИ чл. 18а, 25а (V) |

Notes for the regime questions in 2.1:

- **The premium is not open to newcomers by choice.** The app asks "do you have a contract with ФСЕС", never "would you like a premium".
- **The term of preferential purchase** is 20 years for solar and 12 for wind. It is counted from the date the plant was commissioned, from the first stage if it was commissioned in stages. For plants commissioned after 31 December 2015 it is shortened by the time between that date and commissioning (ЗЕВИ чл. 31, ал. 2 and 3) (V). One exception: the small objects of the repealed чл. 6, ал. 1, т. 1 (up to 30 kW on or beside buildings) count from the date of the purchase contract, with the same shortening (ДВ, бр. 104/2026, § 52, ал. 1) (V). Ask for the contract and its end date. A date computed from commissioning is only a check against it.
- **Leaving the final supplier.** A plant below 500 kW may sell its excess freely only after it has reached the net specific production and moved to a standard balancing group. The supplier must tell it at once. Registration takes effect within 3 working days, and the plant returns automatically on 1 January (ПТЕЕ чл. 56д, ал. 1 to 5) (V).
- **An exception in force: no "obligations to society" costs** (ЗЕ чл. 34 and 35) on some energy. It has two separate parts. By **direct line** from RES commissioned after 1 July 2019, only final customers are exempt (ЗЕ чл. 35а, ал. 2). By **bilateral deal** with RES commissioned after 1 November 2019, final customers and traders are exempt, except for plants up to 30 kW incl. on or beside buildings in urban territory; here the producer transfers the guarantees of origin to the buyer (ал. 3, last amended by ДВ, бр. 104/2026) (V). This is why a bilateral contract with a younger plant can carry a better price than an exchange sale (O). Show it as a reason, not as a number.
- **Grant-aided plants** have their own group prices (ЗЕВИ чл. 31, ал. 8) (V). Ask about grants.
- **After modernising a solar plant**, only 90% of the net specific production set for the old capacity keeps the preferential price. For other technologies it is up to the full figure of the old capacity (ЗЕВИ чл. 31, ал. 14) (V). A premium contract has the same two limits (ПЗР of the acts amending ЗЕ: ДВ, бр. 38/2018, § 68, ал. 6; бр. 41/2019, § 34, ал. 5; бр. 9/2021, § 28, ал. 6) (V). The texts speak of a reconstruction or modernisation that is commissioned under ЗУТ. Whether replacing failed equipment like for like counts is Q-21. An inverter or panel swap is therefore a money question; see D-24.

### A.3 Thresholds

| Id | Threshold | What it triggers | Source |
|---|---|---|---|
| T-01 | 10.8 kW incl., connection "различно от трифазна връзка" | Connection by written notice. After 30 days of silence the operator must connect, if it was given the building papers of ал. 18 (Annex E, C-13a) | ЗЕВИ чл. 26, ал. 15-19 (V) |
| T-02 | 30 kW incl. | General terms for access, yearly instead of quarterly report, yearly 5% contribution | ЗЕВИ чл. 30, ал. 2; чл. 53, ал. 2; ЗЕ чл. 36е, ал. 3 (V) |
| T-03 | above 50 kW | Right to ask the network operator for a remotely read meter | ЗЕ чл. 120, ал. 5 (V) |
| T-04 | above 200 kW | Real-time data to the operator and remote control of power | ЗЕВИ чл. 30, ал. 4 (V) |
| T-05 | below 200 kW, commissioned from 1.1.2026; below 400 kW earlier | Priority dispatch under EU law | Regulation (EU) 2019/943, Art. 12(2) and (5) (V) |
| T-06 | 500 kW | Below: may hold a preferential contract. At and above: premium instead, exchange duty for older plants, monthly data also to ФСЕС | ЗЕВИ чл. 31, ал. 1; ЗЕ чл. 36и, 100, ал. 4; ПТЕЕ чл. 89, ал. 10-11 (V) |
| T-07 | 500 kW to 4 MW; 4 MW and above | Indirect or direct member of a balancing group | ПТЕЕ чл. 56в, ал. 4 (V) |
| T-08 | above 1 MW | 2027 contribution | ДВ, бр. 115/2026, ПЗР § 2, ал. 1 and 3 (V) |
| T-09 | up to 1 MW on existing buildings or structures | Simplified building permit | ЗУТ чл. 147, ал. 1, т. 14, as extended by ДВ, бр. 47/2025, § 26 (the extension V, the base text E+) |
| T-10 | 5 MW, and at most twice the предоставена мощност | Ceiling of the own-use route by notice | ЗЕВИ чл. 25а (V) |
| T-11 | up to 10 MW: distribution operator; above: ЕСО | Where the connection request goes | Наредба № 6, чл. 50 (V) |
| T-12 | 10 MW, single unit or combined | Below or at: transactions reported under REMIT only on request, unless made on an organised marketplace | Implementing Regulation (EU) 2026/256, Art. 5(1)(b) (V) |
| T-13 | 20 MW incl. | No production licence up to here | ЗЕ чл. 39, ал. 4, т. 1 (V) |
| T-14 | 0.8 kW; up to 1, 50 and 75 MW; 110 kV | Generator types A, B, C and D. The figures 1, 50 and 75 are the highest limits a country may set; the Bulgarian ones were not found | Regulation (EU) 2016/631, Art. 5 (V); national values (unverified) |
| T-15 | 60,000 EUR in 2027, 70,000 in 2028, 75,000 from 2029 | Compulsory VAT registration by turnover | ЗДДС чл. 96, ал. 7 as amended by ДВ, бр. 110/2026 (V) |
| T-16 | medium-sized company | Cybersecurity duties as an energy producer | ЗКС, ДВ, бр. 17/2026 (V); who is designated (unverified) |

Limits that only choose a route or a length for a project (150 kW, +50% installed capacity, coordination with ЕСО up to 200 kW) are in Annex E.2 and E.3 and are not repeated.

### A.4 Becoming a producer

The steps of a project, whose time each one is, what it starts from and what is lost if it is missed are in **Annex E.3, the only table of project clocks**. The routes are in E.2, the guarantee in E.6. Each clock is a `DutyRule` (table of 4.1) of scope `PROJECT`, which 6.4 adds, and runs in a project as a `ProjectClock` (6.4). This section keeps only what has no clock. If a sentence here seems to state a term, Annex E decides.

| Subject | Where |
|---|---|
| Which connection route applies, `NOTICE_ONLY` to `STANDARD`; the three overlapping texts for a battery | E.2 |
| Request, становище, guarantee, preliminary and connection contract, design, tests, regular operation | E.3, C-01 to C-30 |
| One contact point at the municipality (ЗЕВИ чл. 22, 25б) and the schedule it agrees | E.3, M-01 to M-06 |
| Design approval, building permit, use permit | E.3, B-01 to B-12 |
| Farmland and detailed plan | E.3, L-01 to L-11 |
| Amount of the guarantee, who gets it back, when none is due | E.2, E.6 |
| New ground-mounted plants and wind farms, step by step | E.4.5, E.4.6; built in 10.1 |

#### Land

- **Farmland.** For RES plants the land counts as changed in use after the detailed plan is in force and a certificate is issued (ЗОЗЗ чл. 24б, ал. 1) (E). The application for the certificate needs an opinion of the energy minister or a person authorised by the minister (ал. 2) (E). The ministry's notice says where to ask for it: АУЕР up to 50 дка, the ministry above. Opinions issued in 2026 are valid only to the end of 2026 ([ministry notice](https://www.me.government.bg/news/zayavlenie-za-promyana-na-prednaznachenieto-na-zemedelska-zemya-varhu-koyato-shte-se-izgrajda-obekt-za-proizvodstvo-na-energiya-ot-vei-3391.html)) (V for the notice).
- **Land category.** Solar plants are allowed only on non-irrigated farmland of categories 7 to 10 or land that cannot be categorised, except when the energy is for own needs (ЗОЗЗ чл. 23, ал. 3) (E). ДВ, бр. 106/2023 replaced "пета" with "седма" and stopped unfinished procedures for categories five and six (V for the amendment). The paragraph names photovoltaics, not wind.
- **Panels above crops without a change of use** are not available. Constitutional Court Decision № 3 of 23 April 2025 (ДВ, бр. 37/2025) struck out the words on агрофотоволтаици in ЗОЗЗ чл. 2, ал. 4 and the words on RES sites in чл. 17а, ал. 3 (V). Whether a site must now be approved first is Q-19.
- **Proof of rights for the grid request** can be a preliminary contract with notarised signatures (Наредба № 6, чл. 49, ал. 2) (V).

#### Environment and planning

- **EIA screening** follows the annexes of ЗООС, combined with the compatibility check of ЗБР чл. 31. The capacity and area thresholds were not established (unverified). The site check (10.2) answers `ASK`.
- **Modernising a solar plant** on the same land and within the measures already set for it is outside the ЗООС and ЗБР procedures (ЗЕВИ чл. 26а, ал. 3) (V). For wind and others the assessment covers only the added impact (ал. 4) (V).
- **Silence is not consent**, with two narrow exceptions: C-13a (grid, up to 10.8 kW) and M-06 (building authority, solar up to 20 kW, ЗЕВИ чл. 25б, ал. 3) of Annex E.3 (V).
- **Priority zones** are planned for wind only (ЗЕВИ чл. 5, ал. 2 and following). Projects outside them stay possible (ал. 10) (V). We found no adopted plan (unverified).

#### Building

- **Simplified permit** without approved investment projects: up to 1 MW incl., for installations at **existing buildings and structures**, on them or on the plots that belong to them, with the connection equipment (ЗУТ чл. 147, ал. 1, т. 14) (E+). Outside urban territory no detailed plan is needed for what is mounted on the building. A small ground-mounted park needs the ordinary route. The documents are a проектно решение under чл. 147, ал. 2 as rewritten by ДВ, бр. 87/2025, § 11 (V for the amendment).
- **No building permit** for up to 20 kW at single-family and villa buildings and their plots, for own use only (ЗУТ чл. 151, ал. 1, т. 19) (E+). The notice and the declaration are B-11 and B-12.
- **Categories of construction** are in Annex E.3 (E+). For a stand-alone battery container none was found (unverified): ask the municipality.
- **Who may install and maintain.** ЗЕВИ чл. 21 requires qualified people for installing **and maintaining** photovoltaics, storage and charging points, among others. Qualifications gained before 17 November 2026 are kept (ДВ, бр. 104/2026, § 51) (V). Wind turbines are not named; see W-05.

#### Connection to the grid

- **Who pays.** The producer pays up to the ownership boundary, the grid owner beyond it (ЗЕВИ чл. 27). Reinforcement costs are shared by the added capacity each plant uses. Building work for them starts when contracts cover at least 75% of the added capacity. One producer may pay them in full and gets a part back when, within 10 years, the operator connects others to the capacity created (чл. 26, ал. 10-13) (V).
- **Free capacity.** Operators must keep public registers of requests and of free capacity per point (чл. 28, ал. 5) (V). Whether each one is usable by a machine was not tested.
- **Temporary schemes.** A producer may ask to be connected with possible limits before the grid is ready. Limits under such a scheme bring no liability of the operator (ЗЕ чл. 116, ал. 12-13; чл. 116а; чл. 117, ал. 14) (V). Record it with the access contract, because it decides the ground of a limit (A.7, 5.8).
- **An operator that breaks чл. 26** faces 5,113 to 511,292 EUR, and 15,339 to 1,533,876 on repeat (ЗЕВИ чл. 60а) (V). The owner may read this in the app. The letter to the operator cites the deadline and never the fine.
- **Two plants may share one connection** (Наредба № 6, чл. 76а and following, in force from 14 April 2026) (V). No template covers it; the app names the text and the operator.

#### Licence

No licence up to 20 MW inclusive, for own use, for civic energy communities and for active customers (ЗЕ чл. 39, ал. 4, т. 1 and 5) (V). Above it: a decision in 3 months, a term up to 35 years, a renewal request at least one year before the end (чл. 41, 42 and 56) (V). Fees: 511.29 EUR for the application, 7,669.38 at the start, 1,022.58 a year plus 0.055% of licensed revenue, due 31 March (КЕВР tariff, ДВ, бр. 7/2026) (V).

### A.5 Selling electricity

- **S-01 Free sale is the rule** (ЗЕ чл. 100, ал. 1). **Exchange duty** for plants of 500 kW and above: deals are made on the organised exchange (ал. 4), except for sites under чл. 119, RES commissioned after 1 January 2019 and storage connected after 1 February 2023 (ал. 5) (V). A coordinator may buy from such a plant but must resell the energy on the exchange (ал. 6) and reports monthly to КЕВР and ФСЕС by the 10th (ал. 7) (V).
- **S-02 Consequence for the comparison (O).** For an older plant of 500 kW or more, a contract with a trader is a contract with a coordinator who must resell on the exchange. Its natural reference is the exchange price less the coordinator's costs. For a younger plant a bilateral offer is a real alternative.
- **S-03 Long-term contracts** for RES energy are possible under ЗЕ чл. 93а, ал. 3 (V).
- **S-04 Producer or trader.** A producer needs no trading licence to sell its own energy. Buying to resell needs one (ЗЕ чл. 39, ал. 1, т. 5) (V).
- **S-05 Settlement period** is 15 minutes (ПТЕЕ, ДР) (V). A day has 96 quarter-hours, 92 in March's change and 100 in October's (exchange rules чл. 68-70) (V).
- **S-06 Negative prices.** On the day-ahead and intraday segments the seller at a negative price pays, through a chain of self-invoices for a "service" (exchange rules чл. 249) (V). What the producer owes the trader depends on their contract.
- **S-07 Changing the trader.** No statutory notice for a member that leaves a balancing group was found in ПТЕЕ. The notice comes from the private contract. The switch goes through the new supplier or coordinator, who files the request (чл. 99, ал. 3 and 4). The old one may object only for due amounts, penalties or missing collateral, within 2 working days (чл. 102, ал. 2 and 3). It takes effect on the 1st of a month for requests filed by the 10th (distribution) or 15th (ЕСО) of the month before, with listed exceptions (чл. 103, ал. 3 and 4) (V).
- **S-08 If the coordinator goes away.** Two cases. *It withdraws its own registration* (standard groups): it notifies ЕСО, the network operators and all members. The withdrawal date is the first day of the calendar month after at least 40 days have passed from the notice (ПТЕЕ чл. 66, ал. 1-5). Members may move to another registered coordinator by an application to ЕСО, which answers within 15 days and names the 1st of a month as the start (чл. 67, ал. 1-3) (V). *ЕСО removes it from the market*: a producer whose coordinator is also its supplier moves to the last-resort supplier's group (чл. 68, ал. 4); in other cases it needs a new coordinator within 2 working days (ал. 5) (V). A plant without a coordinator answers for its own imbalances or cannot trade (чл. 62, ал. 3-5) (V).
- **S-09 Own use, sharing and communities.** Active customers and communities may produce, store, share and sell, and answer for their imbalances (ЗЕ чл. 92б-92в; ПТЕЕ чл. 31г-31д) (V). Energy sharing needs remote 15-minute metering. Supported plants cannot share energy below their net specific production (V).
- **S-10 REMIT for the producer.** Selling is a wholesale transaction, so the bans on insider dealing and manipulation apply (ЗЕ чл. 224г, up to 10% of turnover) (V). Producers up to 10 MW, alone or combined, report only on request, unless the deal is made on an organised marketplace (Implementing Regulation 2026/256, Art. 5(1)(b)) (V), and need no registration on that ground (Art. 5(2)) (R). Records are kept for 5 years (Art. 5(3)) (R). New formats apply from 29 October 2027 and 29 April 2028 (Art. 17) (V).

### A.6 Support, levies and the 2027 contribution

#### Values in force

| Id | Value | Amount, without VAT | Valid | Source | Label |
|---|---|---|---|---|---|
| L-01 | Access price for solar and wind, on all energy produced | 2.72 EUR/MWh (5.32 лв.) | from 1.7.2026 | КЕВР Ц-13/2026, т. 1.3. Plants on distribution grids pay it monthly to their operator | V |
| L-02 | Access price for other producers | 2.19 EUR/MWh | from 1.7.2026 | same, т. 1.2 | V |
| L-03 | Contribution to ФСЕС | 5% of revenue and premium | in force | ЗЕ чл. 36е | V |
| L-04 | Average exchange base price used by КЕВР for the last period | 106.90 EUR/MWh | 2025 | КЕВР Ц-8 of 30.6.2026 | V |
| L-05 | Achieved price, solar and wind | 65.68 and 107.32 EUR/MWh, from КЕВР's simulation of a group of plants | 2025 | same | V |
| L-06 | Forecast base price | 114.11 EUR/MWh | 1.7.2026 to 30.6.2027 | same | V |
| L-07 | Forecast market price, solar and wind | 70.10 and 114.56 EUR/MWh | same | same | V |
| L-08 | Draft: forecast base price | 162.00 EUR/MWh | if adopted, from the day of the decision | [КЕВР draft of 14.12.2026](https://www.dker.bg/uploads/_CGCalendar/2026/pr_res_VEI_14122026.pdf) | V, `DRAFT_ACT` |
| L-09 | Draft: forecast market price, solar and wind | 99.53 and 162.63 EUR/MWh | same | same | V, `DRAFT_ACT` |
| L-10 | Example: solar with a preferential price of 248.28 | premium 178.18 now, 148.75 in the draft | | Ц-8/2026; draft | V |

One research note gave 176.25 EUR/MWh as the draft base price. In the draft 176.25 is the average of past prices and futures; the price КЕВР sets is **162.00**. We found no adopted decision by 31 December 2026 (unverified whether it exists).

#### 5% contribution (ЗЕ чл. 36е) (V)

- 5% of monthly revenue without VAT from energy sold and from the premium.
- **RES plants commissioned after 1 January 2021 do not owe it**, unless their energy is bought under ЗЕВИ чл. 31.
- Declared and paid by the 20th of the next month; plants up to 30 kW yearly by 31 March. It is a deductible expense (ал. 5). Unpaid sums are public claims and may be set off against the premium (чл. 36з). A separate fine for a missing declaration was not established (unverified).
- Whether the base is before or after a trader's fee that is netted in the statement is question Q-05.

#### Premium (ЗЕ чл. 36и) (V)

- Premium per MWh = preferential price less КЕВР's forecast price for the technology. КЕВР may change it during a year at most once in 6 months (чл. 31б, ал. 2).
- Not paid for energy sold outside the exchange, the coordinator's resale or the balancing market, or when the guarantees of origin were not transferred (ал. 3), or while the producer has debts to ФСЕС (ал. 2).
- Paid by the end of the month if the papers arrive by the 20th (ал. 4).
- Stops for the year at the net specific production, or when revenue plus premium reach the equivalent revenue (ал. 5). A better trader price may end the premium earlier.
- A monthly declaration that the company is not an undertaking in difficulty (ал. 6-7).

#### Preferential price (ЗЕВИ чл. 31) (V)

- Up to the net specific production: the preferential price.
- Above it, if the plant stays with the final supplier: the weighted monthly exchange price for the producer's profile, less administrative costs (ал. 5, т. 2). The excess may instead serve own sites or be sold freely (ал. 12).
- A supplier may claim back what was overpaid (ал. 17-18). A declaration on difficulty is needed here too (ал. 15-16).

#### Contribution for 2027 (Закон за държавния бюджет за 2027 г., ДВ, бр. 115 of 22.12.2026, ПЗР § 2) (V)

Who: producers with installations above 1 MW, for deliveries from 1 January to 31 December 2027. Wind and solar are named. The amount is computed **for each deal**. Balancing energy for ЕСО is outside.

Let `Q` be the MWh of a deal, `P` its price in EUR/MWh without VAT.

| Branch | Who | Contribution of one deal |
|---|---|---|
| **A. Ordinary producer** (ал. 1-2) | No premium contract in force on 8 October 2022 | `max(0, P − CAP) × Q`, where `CAP` is the value for the producer's type set by the Council of Ministers. **We searched issues 110 to 118 and did not find that act**: register it as `AWAITING_ACT` |
| **B1. Premium producer, current premium not 0.00** (ал. 3, т. 1) | Premium contract in force on 8 October 2022 | `max(0, P − F) × Q`, where `F` is КЕВР's forecast market price for the technology in the decision that sets the current premium |
| **B2. Premium producer, current premium 0.00** (ал. 3, т. 2) | same | `0.90 × max(0, P − PP) × Q`, where `PP` is the preferential price of the premium contract |

- Worked check for B1 with the values of L-07: solar, `P` = 95.00, `F` = 70.10, `Q` = 100: 24.90 × 100 = 2,490.00 EUR. For B2 with `PP` = 60.00 and the same deal: 0.90 × 35.00 × 100 = 3,150.00 EUR.
- `F` changes when КЕВР changes the premium. If the draft of L-08 is adopted, B1 uses the new `F` from that day.
- **Declare all revenue at free prices, not only the excess**, and pay by the 15th of the next month, on a form of the energy minister (ал. 7). First date 15 February 2027, last 15 January 2028. Advance payments are allowed (ал. 13). The expense is deductible (ал. 12). It may be set off against the premium (ал. 18).
- НАП compares the data (ал. 11). No declaration or a late one: 5,113 to 10,226 EUR (ал. 19). Not paid: 10% of the sum due (ал. 20), plus interest.
- **Traders** pay their own contribution every quarter: revenue less costs, where costs are raised by 10% for wholesale and by 15% for final customers (ал. 4). It explains why a trader may change terms in 2027; it is not a deduction the law allows from a producer's price.
- **Stand-alone storage**: 5% of a positive monthly margin, by the 15th (ал. 5 and 9). Whether a negative month may be set off is Q-27.
- Open: what one "deal" is under a monthly contract with a trader, and whether 1 MW means one installation or a company, AC or DC (Q-04).

#### Guarantees of origin (ЗЕВИ чл. 34) (V)

One per MWh, valid 12 months from production; a supplier may use it up to 18 months (ал. 1, 4). Preferential energy: to the final supplier (ал. 10). Premium energy: to ФСЕС (ал. 9). Plants with other support: to the buyer without extra payment (ал. 8). Long-term contracts: to the buyer (ал. 12). A separate transfer is possible once, to a final customer (ал. 11). Fees: 10.23 EUR per application, 0.02 per transfer, 0.03 per foreign transfer (ДВ, бр. 39/2026) (V). Filing deadlines in Наредба Е-РД-04-2/2024 were not read (S).

#### Taxes

- **VAT.** Thresholds in T-15. Today's basis for self-billing by the trader is чл. 113, ал. 11 ЗДДС and чл. 79а ППЗДДС (S). From 1 July 2028 structured e-invoices are compulsory (чл. 113, ал. 16-17). Under self-billing **the producer as supplier sends the report within 5 days** (чл. 120д, ал. 2). The address for e-invoices must be in the national register; an invoice sent elsewhere counts as not issued (чл. 120б, ал. 2-6). Companies registered on 1 January 2028 must do so by 30 June 2028 (§ 99). A test environment runs from 1 January to 30 June 2028 (§ 100). All in ДВ, бр. 110/2026 (V).
- **Makers of invoicing software** face 25,000 to 50,000 EUR on a first breach and 50,000 to 100,000 on repeat, from 1 July 2028 (чл. 192б) (V). This concerns us if 4.6 ever issues or sends invoices.
- **Natural persons with a small plant**: income tax and insurance rules come only from summaries (S). The app says "ask your accountant".
- **Excise.** A zero rate ran from 1 July 2022 to 30 June 2025; what followed was not established (unverified).
- Loss carry-forward, depreciation classes, property tax, SAF-T waves and Intrastat are (unverified) and are not modelled.

### A.7 Metering, data, balancing and curtailment

#### Rights to meter data

| Id | Right | Text | Use |
|---|---|---|---|
| M-01 | Plants above 50 kW may ask for a remotely read meter, within 30 days, at the requester's cost | ЗЕ чл. 120, ал. 5 (V) | 2.6 |
| M-02 | With a remote meter by settlement period: permanent remote access to one's own data, at intervals up to 15 minutes, free, within 30 days | ЗЕ чл. 120, ал. 9 (V) | 2.6 |
| M-03 | The meter owner gives data to the producer in one format through ЕСО's web system, with real-time access | ЗЕ чл. 120, ал. 10 (V). Whether it works in practice was not tested | 2.6 |
| M-04 | Coordinators, traders and network users have access to data | ЗЕ чл. 110, ал. 3 (V) | 2.6 |
| M-05 | Extra data for a price that covers cost without profit | ПТЕЕ чл. 89а (V) | 2.6 |
| M-06 | Meter values reach the producer directly only at 500 kW and above. Below, they go to the final supplier and the standard coordinator by the 9th | ПТЕЕ чл. 89, ал. 10-11 (V) | 2.6: the small producer must ask |
| M-07 | A meter value is disputed **through the coordinator** within 2 working days. Undisputed values count as confirmed, at the latest on the 8th | ПТЕЕ чл. 89, ал. 8-9 (V) | 3.6, 4.2 |
| M-08 | Missing data: the meter owner may use a substitute value. ЕСО writes "0" only when the owner gave none | ПТЕЕ чл. 89, ал. 5 (V) | A zero can be a missing value: flag it, do not count it as no production |
| M-09 | The owner of the metering system keeps past data for 5 years. This is a duty to store, not a right to receive | ПИКЕЕ чл. 37, ал. 1-2 (V) | 2.2: a first import may be that long. 2.6: the letter may cite it only as a storage duty |

Access by an app on behalf of the producer rests on the producer's written power of attorney (O). No text we read forbids it; no text names it.

#### Balancing

- The contract with the balancing group must contain the method for sharing imbalance among its members (ПТЕЕ чл. 11, т. 9; чл. 19, ал. 1). A coordinator publishes its general sharing principles on its website (чл. 58, ал. 1, т. 2; for special groups ал. 2, т. 2) (V). **A missing or unpublished method is a fair question to the trader**, not proof of wrong charging.
- An imbalance is the deviation between the registered schedule and the measured values, assigned to the coordinator or to the participant that answers for its own (ПТЕЕ чл. 155, ал. 1) (V).
- Producers on a distribution grid send schedules **to their coordinator**, the day before and on the day. Plants on the transmission grid, or their coordinator, send to ЕСО (чл. 77, ал. 1 and 3) (V).
- Surplus and shortage prices are always equal and may be negative (methodology, чл. 7). The price takes the most unfavourable of up to three candidates: activated energy; an intraday index moved by 25%, at least 10 лв., when more than 100 MW was traded; a price scaled when the system imbalance exceeds 50 MWh (чл. 8) (V). How ЕСО applies "10 лв." in euro is (unverified).
- ЕСО gives each **coordinator** a monthly extract by the 10th; coordinators may dispute it within 2 months (чл. 177, ал. 1 and 6). Invoices reach participants by the 10th (чл. 178, ал. 2) (V). The producer sees only what its coordinator shows.
- Members of a special group do not trade on the intraday market (чл. 56е) (V).

#### Curtailment grounds (seed of `CurtailmentGround`, 5.8)

| Code | Ground | Notice | Limit | Must the access contract provide compensation? | Text |
|---|---|---|---|---|---|
| `NET_CAPACITY` | The grid's capacity would be exceeded | At once: date, hour, scope | none stated | Yes, in the terms agreed there | ЗЕВИ чл. 30, ал. 3, 5, 6 (V) |
| `ZE73_1` | An accident, or preventing one | None beforehand | 48 hours | No | ЗЕ чл. 73, ал. 1, т. 1; ал. 3 (V) |
| `ZE73_2` | Danger to health or life | None beforehand | 48 hours | No | same, т. 2 (V) |
| `ZE73_3` | Danger to the integrity of the system | None beforehand | 48 hours | No | same, т. 3 (V) |
| `ZE73_4` | Danger of considerable material damage to the system, the grid or customers | None beforehand | 48 hours | No | same, т. 4 (V) |
| `ZE73_5` | Danger of excess pollution, on proposal of the environmental authority | None beforehand | 48 hours | No | same, т. 5 (V) |
| `ZE73_7` | The balance of the system cannot be kept, or exchange schedules deviate too far | None beforehand | 48 hours | No | same, т. 7 (V) |
| `ZE73_8` | Temporary access scheme with a risk of overload or accidents | None beforehand | not under the 48 hours | No; no liability of the operator | same, т. 8; чл. 116, ал. 13; чл. 116а, ал. 5; чл. 117, ал. 14 (V) |
| `ZE73_PLANNED` | Repairs, switching, new equipment and other planned work | Before, with time and length | as announced | No | ЗЕ чл. 73, ал. 2; ЗЕВИ чл. 30, ал. 3 (V) |
| `ZE72_REGIME` | Restrictive regime ordered by the energy minister for more than 48 hours | By order | by order | No | ЗЕ чл. 72 (V) |

- A stop asked for by the trader, or chosen by the owner because of the price, has no legal ground. It is a `cause` in 5.8 (`TRADER_REQUEST`, `OWN_PRICE_DECISION`), never a row of this table. What the trader pays for such a stop stands in the trade contract alone.
- Point 6 of чл. 73, ал. 1 concerns natural gas and is left out. "No" means that ЗЕВИ чл. 30, ал. 3 does not oblige the access contract to cover the case; a contract may still say more.
- Even where no earlier notice is due, ЗЕВИ чл. 30, ал. 6 asks the operator to inform a RES producer at once of coming limits. Record whether it did.
- The penalty payment in ЗЕ чл. 73, ал. 4 is for final customers, not producers (V). Чл. 74, ал. 2 frees energy companies from compensation unless they are at fault, but its words speak of limits on **supply**; whether it covers limits on production is part of Q-06 (O).
- **Regulation (EU) 2019/943, Art. 13(7)** asks for compensation for non-market redispatch: at least the higher of the extra cost and the lost day-ahead revenue including support, except for non-firm connections (V). How it meets чл. 72 to 74 ЗЕ is Q-06. The app records, estimates and exports; it never says that money is owed.
- Dispatch orders bind producers (ЗЕ чл. 109, ал. 2); ignoring one costs a company 10,000 to 20,000 лв., tripled on repeat (чл. 220) (V). An app command must never work against an order.

### A.8 Duties of the producer

Seed of `DutyRule`. "Label" is the state of the rule, not of the feature. "App" names the sub-phase that builds or shows the row; 4.1 seeds the rows that name it. Sanctions apply to companies unless a pair is given (person / company).

| Id | Duty | Who | Threshold | Deadline | Recipient | Basis | Sanction | App | Label |
|---|---|---|---|---|---|---|---|---|---|
| D-01 | Production data | RES producer | above 30 kW | by the 25th of the month after each quarter, and yearly by 31 January | АУЕР | ЗЕВИ чл. 53, ал. 2 | 511-1,534 / 5,113-10,226 EUR (чл. 64, ал. 2) | 4.1, 4.4 | V |
| D-02 | Production data | RES producer | up to 30 kW incl. | 31 January | АУЕР | same | same | 4.1, 4.4 | V |
| D-03 | 5% contribution | Commissioned up to 1.1.2021 incl., or sold under чл. 31 ЗЕВИ | above 30 kW | 20th of the next month | ФСЕС | ЗЕ чл. 36е, ал. 1-2 | Public claim with interest; a fine was not established | 3.3, 4.1, 4.4 | V |
| D-04 | 5% contribution, yearly | same | up to 30 kW incl. | 31 March | ФСЕС | ЗЕ чл. 36е, ал. 3 | same | 3.3, 4.1, 4.4 | V |
| D-05 | 2027 contribution: declare all revenue at free prices and pay | Producer | above 1 MW | 15th of the next month, 15.2.2027 to 15.1.2028 | ФСЕС | ДВ, бр. 115/2026, ПЗР § 2, ал. 7 | 5,113-10,226 EUR; 10% of the unpaid sum | 3.3, 4.1, 4.4 | V; cap `AWAITING_ACT` |
| D-06 | Premium papers, guarantees and declaration on difficulty | Premium contract | 500 kW and above | by the 20th for payment that month | ФСЕС | ЗЕ чл. 36и, ал. 3-7 | No premium | 4.1, 4.5 | V |
| D-07 | Declaration on difficulty | Preferential contract | below 500 kW | with the supplier's payment procedure | Final supplier | ЗЕВИ чл. 31, ал. 15-16 | No preferential price | 4.5 | V; the form and rhythm U |
| D-08 | Guarantees of origin: apply and transfer | All who are paid under чл. 31 or by premium, and sellers who promised them | none | Valid 12 months. Filing dates S | АУЕР, then supplier, ФСЕС or buyer | ЗЕВИ чл. 34 | 153-1,534 / 256-5,113 EUR for чл. 34, ал. 10; loss of premium | 4.1, 4.5 | V; filing dates S |
| D-09 | Return to the final supplier's group | Preferential plant that left after its limit | below 500 kW | 1 January, automatic | Final supplier, coordinator | ПТЕЕ чл. 56д, ал. 5 | none | 3.7, 4.1 | V |
| D-10 | Access contract | Producer | above 30 kW a contract under general terms approved by КЕВР, signed before the sale contract; up to 30 kW general terms alone | Before selling | Network operator | ЗЕВИ чл. 30, ал. 1-2 | Access may be suspended (ЗЕ чл. 118, ал. 2) | 4.3 (required row of the checklist), 6.4 (C-17) | V |
| D-11 | Real-time data and remote control | Producer | above 200 kW | Standing | Network operator | ЗЕВИ чл. 30, ал. 4 | No own penalty; residual 511-1,023 / 2,556-5,113 EUR (чл. 68) (O) | 4.1, 11.1 | V |
| D-12 | Obey dispatch orders | Producer | any | At once | ЕСО or operator | ЗЕ чл. 109, ал. 2 | 500-5,000 / 10,000-20,000 лв., tripled on repeat (чл. 220) | 5.8, 11.1 | V |
| D-13 | Report changed connection conditions | Producer | any | 14 days | Network operator | Наредба № 6, чл. 67 | Not established | 4.1, 7.1 | V |
| D-14 | Updated technical data | Producer | any | 1 month before a planned change; 3 days after a change caused by failure or repair | Network operator | Наредба № 6, чл. 76 | Not established | 4.1, 7.1 | V |
| D-15 | Keep the settings the operator ordered | Producer | any | Standing | Network operator | Наредба № 6, чл. 73 | Not established | 7.1, 11.1 | V |
| D-16 | Member of one balancing group, or answer for one's own imbalance | Every plant | any | Standing | Coordinator | ПТЕЕ чл. 62 | Cannot trade | 4.1 as a standing check | V |
| D-17 | New coordinator after removal | Producer | any | 2 working days | New coordinator | ПТЕЕ чл. 68, ал. 5 | as D-16 | 4.1, 4.2 | V |
| D-18 | Dispute a meter value | Group member, through the coordinator | any | 2 working days | Coordinator | ПТЕЕ чл. 89, ал. 8 | Value counts as confirmed | 3.6, 4.1, 4.2 | V |
| D-19 | Production schedule | On a distribution grid | any, unless the contract gives it to the trader | Day before and day of delivery | **Own coordinator** | ПТЕЕ чл. 77, ал. 3; чл. 155, ал. 1 | Imbalance cost | 9.3 | V |
| D-20 | Notice when changing trader | Producer | any | The contract's notice period; no statutory minimum found in ПТЕЕ. The new coordinator files the request by the 10th (distribution) or 15th (ЕСО) of the month before the 1st on which it takes effect | Old trader or coordinator; the request goes to the network operator | Private contract; ПТЕЕ чл. 99, 103, ал. 3-4 | As the contract says | 3.7 | V for the filing dates; the notice is a contract term |
| D-21 | Direct sale to final customers: public-obligation component and security | Seller to final customers | any | Pay by the 20th; security by the 25th (at least 20,000 лв. without a 6-month history), top-up in 7 days | ФСЕС | ЗЕ чл. 36ж | Removal from the market | 4.1 as a question | V |
| D-22 | Qualified people for installation and maintenance | Owner, contractor | solar, storage, charging points | Each job | Kept on file; АУЕР keeps the list | ЗЕВИ чл. 21 | Residual, чл. 68 (O) | 6.3 (step «Монтаж»), 7.5 | V |
| D-23 | Yearly survey of solar plants | Solar producers | set by НСИ | The 2026 window was 11 May to 12 June. The next one must be read | НСИ | ДВ, бр. 86/2026 | Not established | 4.1, 4.4 | V for 2026, U for 2027 |
| D-24 | Tell the operator about modernisation; check the effect on the preferential price or the premium first | Producer | any | Before the work | Network operator; final supplier, or ФСЕС for a premium | ЗЕВИ чл. 26а, ал. 1; чл. 31, ал. 14; for a premium the ПЗР named in A.2 | Part of the energy loses its price or premium | 6.3 (check before the order), 7.1 (notice and price warning), 3.3 (the reduced quantity) | V |
| D-25 | Separate accounts and yearly report as an "енергийно предприятие" | Text has no lower limit; practice below 20 MW not established | | yearly | КЕВР | ЗЕ чл. 37-38; ДР § 1, т. 24 | чл. 207б: 50,000-200,000 лв. for чл. 37. For чл. 38 see чл. 206 and 208 (O) | 4.1, shown only as "ask your lawyer" | Text V, scope U |
| D-26 | Licence, yearly fee, renewal, reports | Licensee | above 20 MW | 31 March for the fee; renewal 1 year before the end | КЕВР | ЗЕ чл. 39-42, 56; tariff | чл. 205: 1,000-15,000 / 20,000-150,000 лв. without a licence; чл. 206: 20,000-1,000,000 лв. | 4.1, only as "outside this app, ask your lawyer" | V |
| D-27 | VAT registration by turnover | Seller | T-15 | Per ЗДДС | НАП | ЗДДС чл. 96, ал. 7 | Not read | 4.6 | V for the thresholds |
| D-28 | E-invoice address; e-invoices; 5-day report also when the trader issues the invoice | VAT-registered seller | registered under ЗДДС | 30.6.2028 for the address; from 1.7.2028; 5 days | НАП | ЗДДС чл. 113, 120а-120д; § 98-106, ДВ, бр. 110/2026 | From 1.1.2029, чл. 182а: the VAT, at least 750 / 1,500 EUR | 4.6 | V |
| D-29 | No insider dealing or manipulation; keep records | Everyone who sells wholesale | any | Standing; 5 years (R) | КЕВР, ACER | REMIT Art. 3, 5; ЗЕ чл. 224г, 224ж | up to 10% of turnover; 10,000-100,000 лв. for other REMIT duties | 4.1 as an information card, 4.3 (records) | V |
| D-30 | Hand over old panels to a permitted collector | Owner of non-household panels | panels sold from 13.8.2012 are the makers' responsibility; older ones may be the holder's | On replacement | Collector | Наредба за ИУЕЕО, чл. 11, ал. 4, as amended by ПМС № 371/2026, ДВ, бр. 118/2026 | Not established | 6.3 (step «Отпадъкът е предаден»), 7.1 | V for the text; how it applies O |
| D-31 | Cyber incident report | Producer in scope of ЗКС | medium-sized and above, or designated | Early warning up to 24 hours and notification up to 72 hours, both from when the incident is **established**; final report within 1 month of **submitting the 72-hour notification**. If the incident is still open then, an interim report, and the final one within 1 month of dealing with it | Sector CSIRT (СЕРИКС) | ЗКС чл. 23, ал. 5 | Essential: up to 10m EUR or 2%, at least 25,000; important: up to 7m or 1.4%, at least 12,500 (чл. 29) | 7.6, 11.6 | V; designation U |
| D-32 | Battery passport | Who places it on the market; the owner keeps the link | industrial, above 2 kWh | from 18 February 2027 | Maker, importer | Regulation (EU) 2023/1542, Art. 77 | Not the owner's | 7.1, 9.6 | R |
| D-33 | Electrical safety groups, exams, instruction | Employer | staff on live equipment | Intervals conflict | Employer; ГИТ inspects | Safety rulebook | Not established | 7.5 | S |
| D-34 | Earthing, insulation and protection tests | Owner | any | Sources conflict | Protocol on file | Наредба № 9/2004, Наредба 16-116 | Not established | 7.4 (intervals), 7.5 (protocols) | U |
| D-35 | Fire safety of the plant | Owner | any | Not read | РДПБЗН | Наредба 8121з-647/2014 | Not established | 7.5 as a requirement "set by your company" | U |
| D-36 | Technical passport, permit conditions, land and construction papers | Owner | by category of construction | At commissioning | Municipality, ДНСК | ЗУТ | Not established | 4.3, 6.8, 7.7 | U |
| D-37 | New coordinator when the present one withdraws its registration | Member of a standard balancing group | any | Before the withdrawal date, which is the 1st of the month after at least 40 days from the coordinator's notice | New coordinator, ЕСО | ПТЕЕ чл. 66, ал. 1-5; чл. 67, ал. 1-3 | as D-16 | 3.7, 4.2 | V |
| D-38 | 2027 contribution of storage: declare revenue, purchases and energy in both directions, with the accounting documents, and pay 5% of the positive difference | Operator of a stand-alone unit | none | 15th of the next month, for deliveries of January to December 2027 | ФСЕС | ДВ, бр. 115/2026, ПЗР § 2, ал. 5 and 9 | 5,113-10,226 EUR (ал. 19); 10% of the unpaid sum (ал. 20) | 9.6 | V |
| D-39 | Access contract of a storage operator | Operator of storage; whether a producer's own access contract is enough for a battery behind the plant is Q-29 | none | Standing; the text names no term | Network operator | ЗЕ чл. 90б, ал. 2 | Not established | 9.6 as a standing check | V; scope Q-29 |
| D-40 | Licence if the operator trades electricity | Operator of a stand-alone unit | none | none, a question | КЕВР | ЗЕ чл. 39, ал. 4, т. 7 with ал. 1, т. 5 | as D-26 | 9.6, only as a question and "ask your lawyer" | V; where trading begins Q-29 |

A producer that hinders an АУЕР check: 1,023-2,556 / 2,556-5,113 EUR (ЗЕВИ чл. 66) (V).

**The same rule inside a project.** D-13 is C-30 of Annex E.3 and D-14 is C-28 and C-29: one article, read once for a running plant and once for a project. Correct both together. A change that is made in a project runs as its `ProjectClock` and raises no second duty for the same change.

Rows that are not a dated filing need fixed wording:

- **D-16, standing check.** «Кой е координаторът на балансиращата Ви група?» No answer is a question, not a breach.
- **D-21, question first.** «Продавате ли пряко на крайни клиенти?» Only a yes creates the two dates, together with "ask your lawyer".
- **D-24, warning before the work.** When a project of 6.3 reaches the order, or 7.1 records a planned change or a replacement on a plant with regime `PREFERENTIAL` or `PREMIUM`, it says, before the work and again at the replacement: after a commissioned reconstruction or modernisation a solar plant keeps the preferential price or the premium only up to 90% of the net specific production set for the old capacity; other technologies up to the full figure for the old capacity (ЗЕВИ чл. 31, ал. 14; for a premium the ПЗР named in A.2). It offers a question to the final supplier, or to ФСЕС for a premium, and changes no regime by itself.
- **D-26, out of range.** Above 20 MW the app says that licence duties are outside it.
- **D-29, information card** for every plant whose energy is sold wholesale: do not trade on an outage or limit that is not yet public, do not give false signals about output or price, and keep the records of the deals (5 years for producers up to 10 MW, S-10). The card has no date and is never "done".
- **D-38 to D-40, storage.** 9.6 loads them. D-38 is only for a stand-alone unit and only for deliveries in 2027. D-39 has no date. D-40 is a question first, in the words of 9.6: only a yes adds "ask your lawyer about a licence".
- **D-30, at the swap.** When a replacement recorded in 7.1 or a project of 6.3 removes panels, ask: «Кой прие старите панели? Добавете документа за предаването.» The paper is filed as a `Document`. No date, no fine and no verdict on who pays: the ordinance divides that by the day the panels were placed on the market, and how it falls on one owner is our reading (O).

**Storage** (for 6.3, 6.4, 9.4, 9.5 and 9.6):

- Storage inside a plant without more connected capacity: no new connection contract and no guarantee (V). Three texts give three ways to the additional agreement, and we do not know which one an operator applies: Annex E.2, C-15a to C-15c. Storage that raises the connected capacity: E.2 and E.6.
- Stand-alone storage needs no licence unless the operator trades (ЗЕ чл. 39, ал. 4, т. 7 with чл. 90а, ал. 2, т. 2) (V). It owes the storage branch of the 2027 contribution (ДВ, бр. 115/2026, § 2, ал. 5) (V). Its rows are D-38 to D-40.
- Open, and shown as a question without a figure: a battery behind the plant and the producer's own 2027 contribution, charging from the grid and support, a negative month, and storage at an own-use site (Q-27); the access contract of a battery behind the plant, where trading begins, and which general duties of plants bind a stand-alone operator (Q-29).
- Installation and maintenance need the qualification of D-22 (V).

### A.9 Wind only

| Id | Rule | Text | Label | App |
|---|---|---|---|---|
| W-01 | Two connection clocks are longer than for solar: C-06b and C-08 of Annex E.3 | ЗЕВИ чл. 26, ал. 3 and 6 | V | 6.4, 10.1 |
| W-02 | Priority-zone plan is for wind; projects outside it are allowed | ЗЕВИ чл. 5 | V; plan not found U | 10.2 |
| W-03 | Preferential term of 12 years, so most early contracts end soon or have ended | ЗЕВИ чл. 31, ал. 2 | V; "most" is O | 2.1, 8.4 |
| W-04 | Repowering: no connection procedure when total installed capacity does not grow; up to 50% more by the short route (Annex E.2); environmental assessment limited to the added impact (not waived, unlike solar) | ЗЕВИ чл. 26а | V | 6.3, 6.4, 8.4 |
| W-05 | The law on qualified installers does not name wind turbines. Requirements come from the maker, the contract and the safety rulebooks | ЗЕВИ чл. 21 | V for the omission | 7.4, 7.5, 8.4 |
| W-06 | Distance of at least 500 m to a settlement. A 1,000 m rule appears only as a proposal | Наредба № 14/2005, чл. 141 | S, the text could not be opened | 10.2 as a question |
| W-07 | Noise limits by zone and time of day | Наредба № 6/2006 | U; do not print figures | 8.4 as entered permit conditions |
| W-08 | Aviation marking and coordination of turbines and masts | Наредба № 14/2012 | S; the height was not found | 8.4 as a question |
| W-09 | Stops for birds and bats, monitoring reports | The plant's own ОВОС or РИОСВ decision | U in general; per plant after its decision is uploaded | 8.4: the condition comes from the document, never from us |
| W-10 | Shadow flicker, ice throw, lift and pressure-equipment checks in the tower | Not researched in the law | U | 7.4 (the checklist only records who inspected and when), 8.4 as a question to the service firm |
| W-11 | Priority dispatch and curtailment rules are the same as for solar | A.7 | V | 5.8 |

### A.10 Duties of the app and of its operator

| Id | Subject | What applies | What we do | Phase | Label |
|---|---|---|---|---|---|
| P-01 | Exchange prices | БНЕБ sells data by API or FTP under an application and contract, in two forms: internal use, and external use with the right to distribute. External use costs 3,070 EUR a year from 1 January 2027, internal 1,230 (read in the tariff by the research). The website claims copyright and database rights | Contract for external use before anybody outside the team sees a price. No scraping. ENTSO-E day-ahead prices are not on the free re-use list (S) | 0.3, 2.3 | V for the two forms, R for the fees |
| P-02 | Data from inverters and turbines | Data Act: the owner is a user (Art. 2(12)); free, machine-readable access (Art. 4(1)); sharing with a third party at the user's request (Art. 5(1)). The recipient uses the data only as agreed, deletes it after, does not pass it to a designated gatekeeper (Art. 6(2)(d)) and does not build a competing product (Art. 6(2)(e)). Products of small makers are exempt (Art. 7(1)). Design duties cover products placed on the market after 12 September 2026 (Art. 50) | Request letter signed by the owner, purpose stated, deletion on withdrawal, counsel's answer on hosting (Q-09). The act gives data, not control (O) | 0.4, 5.1, 5.4, 8.5 | V for the articles |
| P-03 | Personal data | A natural person's plant, location, production and contract, technicians' positions, and the contacts of outside people in a project are personal data. Breach notice within 72 hours (GDPR Art. 33) (R) | Company isolation, consent per purpose, no personal numbers, no owner columns from the cadastre | 1.2, 1.3, 6.7, every gate | R |
| P-04 | Cyber Resilience Act | An app with remote data processing is a product with digital elements (O). Reporting of exploited vulnerabilities applies since 11 September 2026, also to products already on the market (Art. 14, 69(3), 71): 24 hours, 72 hours, final report. The rest from 11 December 2027 (V). Small makers are not fined for missing the 24-hour notice (Art. 64(10)) (R) | Vulnerability contact and a reporting drill before the first public release; conformity file in 11.6 | 1.7, H4, 11.6 | V, R |
| P-05 | ЗКС for us | We are not a producer. Hosting or managed services for producers in scope could change that | Counsel in 11.6 | 11.6 | U |
| P-06 | AI Act | An assistant tells people that they talk to a machine (Art. 50(1)) (R). An AI part whose failure endangers safety is a safety component (Art. 6(1b), Regulation (EU) 2026/1744); high-risk duties of Annex III from 2 December 2027 (R) | The assistant is labelled. No model decides a stop, a schedule or an amount | 10.6, 11.2 | R |
| P-07 | Consumers | If natural persons conclude the contract with us online, a withdrawal function must be available throughout the withdrawal period, visible and easy to reach (ЗЗП чл. 52а, ал. 1 and 2, ДВ, бр. 87/2026, § 7, in force from 24 September 2026) | Function in the web account; Apple handles purchases made in its store (O) | 4.7 | V |
| P-08 | Platform rules | Contact point, notices, ranking criteria for a board with traders' posts; small firms are partly exempt (DSA Art. 19, 29, 30) | Criteria page, notice form | 10.3 | R |
| P-09 | Statements about traders | A wrong claim can be defamation or unfair practice (not researched; Q-02) | Only computed differences with inputs, formula and coverage. Never "cheats". The producer sends a report, not we | 3.4, 3.6 | U |
| P-10 | Invoicing | See ЗДДС чл. 192б in A.6 | Export for the accountant; issuing invoices is a separate decision | 4.6 | V |
| P-11 | Batteries and inverters from high-risk makers | The EU limits its funding for such projects (S, press) | Record the maker; draw no legal conclusion | 5.2, 7.1 | S |

### A.11 What the app may and may not do

| Function | May | May not | Reason |
|---|---|---|---|
| **Show prices** | Day-ahead and intraday prices, with source and time, under the external-use contract. Values derived from them if the contract says so | Show or redistribute prices from scraping or from an internal-use licence | P-01 |
| **Compare** the trader's payment with the market | Yes, for the producer's own plant and contract. No activity in the list of ЗЕ чл. 39, ал. 1 covers it. Use КЕВР's platform rules (чл. 38и-38к: equal treatment, open criteria, date of last update, a way to report errors, accessibility) as our standard, although they bind КЕВР's platform for small customers | Call a difference theft. Compare an older plant of 500 kW or more with sales it may not make (S-02). Present the plain daily average as a loss | ЗЕ чл. 39, 38и-38к, 100 (V); O |
| **Statement check** | Point out arithmetic, volume, price and missing-method questions, with the article | Decide who is right, or file a complaint | A.7; Q-02 |
| **Letters** to operator, trader, meter owner | Prepare them; the producer signs and sends | Send without a person's act, threaten a fine | O |
| **Filings** to АУЕР, ФСЕС, НАП | Fill, check, export, remind, store the receipt | File in the producer's name without a mandate; show a draft value as final | D-01 to D-05 |
| **Contact request to a trader** | Pass the producer's contact details, chosen field by field | Carry price, volume or term; take a commission from the trader | A person who passes on orders professionally is a "person professionally arranging transactions" with a duty to report suspicion within four weeks (REMIT Art. 2(8a), 15) (V) |
| **Offer board** | A noticeboard of standing conditions, after counsel's written answer | Let several buyers' and sellers' interests meet so that a deal may result: matching, bids, acceptance, remaining quantity | That is an organised marketplace (REMIT Art. 2(20)) (V). It could also cost producers up to 10 MW their reporting exemption (T-12). Organising an exchange needs a licence (ЗЕ чл. 39, ал. 1, т. 6) (V) |
| **Schedules** | Draft from the forecast; send to the producer's **own coordinator** under a written mandate | Send to ЕСО, or act as a coordinator, which needs a licence and registration (ЗЕ чл. 96а) | ПТЕЕ чл. 77 (V); mandate O, Q-07 |
| **Aggregation, buying energy** | No | Pool plants, take title, hold money for energy | Buying and reselling needs a trading licence; aggregation brings balancing duties (ПТЕЕ чл. 62, ал. 2) (V). Out of scope |
| **Advice on contracts** | Show results of conditions the user typed, with assumptions | Recommend futures, contracts for difference or financially settled PPAs to a person | Investment advice under MiFID II and ЗПФИ (R), Q-08 |
| **Outage and forecast data** | Use a plant's data for its owner | Sell or show one producer's unpublished outages to a trader | REMIT ban on inside information (Art. 3) (V for the ban; O for the case) |
| **Remote control** | Only after O12, with the owner's mandate, the coordinator's agreement and the operator's orders taking precedence | Override a dispatch order or the operator's settings; let a model decide | D-12, D-15, P-06 |
| **Compensation for curtailment** | Record, estimate, export evidence | Say that it is owed | Q-06 |
| **Project clocks** | Show the producer's own term and the operator's apart, with the paper each starts from; prepare a neutral reminder | Move a date because a task moved; say that the operator agreed by silence, outside C-13a and M-06; promise a connection | Annex E.1, E.3 |
| **Site check** | List findings with source and date, and whom to ask | Call a site suitable | A.4; many thresholds unverified |

### A.12 Questions for counsel and the tax adviser

Order: what blocks first comes first. "Blocks" names the sub-phase that stays behind its flag until the answer is stored in `groundwork/law/opinions/`.

| Id | Question | Our reading | Blocks |
|---|---|---|---|
| Q-01 | Does the comparison, a prepared letter or a list of offers need a licence or REMIT status? What do we answer for as publisher when our staff type in the conditions a trader signed (10.3)? | Comparison and letters: no. Board: only without any interaction of interests. Publisher: not researched | The comparison at public launch (H4), 10.3 |
| Q-02 | Which wording about a trader is safe, and may a trader be named in a report the producer forwards? | Facts, formula, inputs; the producer sends | 3.4, 3.6 |
| Q-03 | May the producer show us a contract with a confidentiality clause? | With a processor agreement and professional secrecy, likely; it depends on the clause | 3.1 |
| Q-04 | 2027 contribution: what is one deal under a monthly contract; plant or company, AC or DC; who declares when a coordinator sells; what applies before the cap is published? | Show a range; nothing final | 3.3, 4.4 |
| Q-05 | 5% contribution: is the base before or after a netted trader's fee? Is a plant commissioned on 1 January 2021 itself exempt? | Before; not exempt | 3.3, 4.4 |
| Q-06 | How does Regulation 2019/943, Art. 13(7) meet ЗЕ чл. 72-74 and ЗЕВИ чл. 30, ал. 3? Which access contracts are non-firm? | Open | 5.8 text only |
| Q-07 | May we send schedules to the coordinator, and request meter data, as the producer's agent? Which form of authorisation? | Yes, written mandate | 2.6, 9.3 |
| Q-08 | Where does decision support on fixed price, floor and PPA end and investment advice begin? | Physical delivery contracts outside; financial ones inside | 3.7, 9.2 |
| Q-09 | Data Act Art. 6(2)(d): may we host user data on a cloud of a designated gatekeeper that only processes for us? | Probably, as a processor; needs an answer in writing | 5.1 |
| Q-10 | ДВ, бр. 17/2015, § 54: which plants are the "objects under чл. 24, т. 1 and 3", now that чл. 24 is repealed? Can any plant above 30 kW commissioned after 6 March 2015 hold a preferential contract? | Follow the producer's contract, not our rule | 2.1 wording, 3.3 |
| Q-11 | Do ЗЕ чл. 37-38 apply below 20 MW in practice? | Text says yes, practice unknown | 4.1, row D-25 |
| Q-12 | Self-billing: conditions today, and the 5-day report from 1 July 2028 | See A.6 | 4.6 |
| Q-13 | Natural persons: income tax, insurance, VAT for a small roof plant | Unknown | 4.6 |
| Q-14 | Excise on own and sold solar and wind energy after 30 June 2025 | Unknown | 4.6 |
| Q-15 | Must a producer up to 10 MW that sells through a coordinator register under REMIT? | No | 3.1, text |
| Q-16 | Benchmark of prices among producers: competition law, group size | Aggregates only | 9.7 |
| Q-17 | Are we a maker under the Cyber Resilience Act for the app, the server and the gateway? | Yes | 11.6, reporting now |
| Q-18 | Wind: Наредба № 6, чл. 57 still gives 3 months to ask for the preliminary contract, ЗЕВИ чл. 26, ал. 3 gives 9. Battery with unchanged connected capacity: which text governs, ЗЕВИ чл. 26б, Наредба № 6, чл. 49б or ЗЕ чл. 116, ал. 11? Small set up to 10.8 kW: do the 20 days to use the становище and the 30 days to connect of Наредба № 6 (чл. 57 and 65) still apply, when ЗЕВИ чл. 26, ал. 15 excludes its general procedure? | Wind: the act prevails. Battery: open; the project starts with a written question to the operator. Small set: open; C-13b and C-13c stay text without a date | 6.3 and 6.4: the battery clocks, C-13b and C-13c |
| Q-19 | Wind: 500 m, noise, aviation height, bird conditions. All: ЗООС thresholds, and approval of a farmland site after Constitutional Court Decision № 3/2025. Exact texts in force | Not read | 8.4, 10.1, 10.2 |
| Q-20 | Safety rulebooks and fire-safety ordinance: test and exam intervals, what an owner must keep | Not read | 7.4, 7.5 |
| Q-21 | ЗЕВИ чл. 31, ал. 14: does replacing failed equipment like for like count as reconstruction or modernisation? | Only when the work must be commissioned under ЗУТ | 6.3 and 7.1, wording of the warning |
| Q-22 | How is a period counted: does the day of the event count, what if it ends on a holiday, from which day do the 2 years (wind 3) of the preliminary contract run, and from which day the 14 days to complete a file at the contact point (ЗЕВИ чл. 22, ал. 6-7; row M-02 of Annex E.3)? | Shown day never extended; two years from signing; for the 14 days the earlier of the date on the notice and the day it arrived | Every date of 6.4 |
| Q-23 | Do the ЗУТ periods marked E+ in Annex E.3 stand in one current text, and the ЗОЗЗ periods marked E after ДВ, бр. 95/2025? | E+: yes. E: not known | Dates of building and land clocks, 6.4 and 10.1 |
| Q-24 | Repowering: when no guarantee is due, is the становище valid for one year (Наредба № 6, чл. 57, ал. 1, т. 3)? With more connected capacity, is the guarantee on the whole or on the rise (ЗЕВИ чл. 29, ал. 1)? | One year. Guarantee: the words say the whole; both sums are shown | 6.4 (C-06c), 6.6 |
| Q-25 | May a roof up to 30 kW that sells its surplus skip the preliminary contract (ЗЕВИ чл. 29, ал. 2 against чл. 26, ал. 6)? How do the terms of the one contact point (чл. 22) run beside the operator's? | Open; both shown | 6.4 |
| Q-26 | Can a connection procedure pass to a buyer or another company? Has ДНСК a term of its own for the use permit of a plant that sells on the market? Which minimum warranties do building works carry? | Not found | 6.4 and 6.8, text only |
| Q-27 | Storage, four parts. (a) Does energy discharged by a battery behind the plant count toward the producer's own 2027 contribution (ПЗР § 2, ал. 1-3)? (b) How does charging from the grid affect the premium, the preferential price and the guarantees of origin of the plant? (c) May a stand-alone unit set a negative month off against a positive one (ал. 5 and 9)? (d) How does ЗЕ чл. 90а, ал. 2, т. 1, which leaves out sites under ЗЕВИ чл. 25а, fit with ЗЕВИ чл. 18а, ал. 2, т. 2, which lets an own-use consumer install storage? | Open. (c): the text names only the positive difference and no set-off | 9.5 and 9.6: the affected figures; the question is shown instead |
| Q-28 | Does passing a producer's enquiry to an insurer or a lender make us an intermediary, without a commission and with one? Would we need a registration? | Not researched | 10.5: insurers and lenders stay hidden; installers do not wait for it |
| Q-29 | Storage, the operator's duties. Is the producer's own access contract enough for a battery behind the plant (ЗЕ чл. 90б, ал. 2; D-39)? From where on does a stand-alone unit trade and need a licence, when чл. 90а, ал. 3, т. 1 lets every storage operator make deals (D-40)? Which general duties of plants, such as D-16 and D-29, bind its operator? | Open | 9.6: these rows stay questions, and no existing row is extended to stand-alone storage |
| Q-30 | A roof plant on a block of flats. Which consent of the other owners does it need, in which form, and does it differ when only one owner uses the energy? | Open; no act read for it | 6.3: a step of the roof template that stays a question |

Questions Q-18, Q-19, Q-21 to Q-26 and Q-30 are the project questions of Annex E.8 that a lawyer can close. None of them blocks Phases 1 to 5. Q-27 to Q-29 belong to Phases 9 and 10: until Q-27 is answered, 9.5 and 9.6 show the question in place of the figure it affects (H9); no insurer or lender is shown before the answer to Q-28 (H10c). E.8 also names what an operator, a municipality or the fire service must answer.

### A.13 Corrections made to the first research

These replaced earlier statements. If a phase still says the old version, change the phase.

1. A new route to the preferential price is closed for plants commissioned after 6 March 2015, with narrow exceptions (R-4). The research did not have this rule.
2. The access contract above 30 kW follows general terms approved by КЕВР; it is not an individually drafted contract (D-10).
3. The draft forecast base price for 2027 is 162.00 EUR/MWh, not 176.25 (L-08).
4. A zero from ЕСО stands for a missing value only when the meter owner gave no substitute (M-08).
5. ЗЕ чл. 207б punishes breaches of чл. 37, not of чл. 38 (D-25).
6. A removed coordinator has two outcomes, not one (S-08).
7. The simplified building permit up to 1 MW is only for existing buildings and structures.
8. The 2027 contribution has two formulas for premium contracts, and the full revenue is declared.
9. The penalty in ЗЕ чл. 73, ал. 4 is for final customers.
10. Added equipment has 30 days for the additional agreement (ЗЕВИ чл. 26б). The 14 days of Наредба № 6, чл. 49б are not a second length for it: they concern a battery that also takes energy from the grid and so changes the access terms. ЗЕ чл. 116, ал. 11 gives no length (Annex E.2, C-15a to C-15c).
11. The 40 days of ПТЕЕ чл. 66 bind a coordinator that withdraws, not a producer that changes trader (S-07, S-08, D-20, D-37).
12. The preferential term runs from commissioning; only the former small roof objects count from the contract (A.2).
13. The exemption from "obligations to society" costs is in force and has two parts with different beneficiaries (A.2).
14. A signed connection contract goes back in 15 days, but in 7 for repowering (Наредба № 6, чл. 59, ал. 8; Annex E.3, C-16b).
15. The 30 days to cure gaps run from the date on the notice, not from the day it arrived (Annex E.3, C-03).
16. The 40 and 60 days for a становище on land are not the 15, 20 and 40 days for roofs and urban plots. Where the distribution operator must ask ЕСО, its term starts on the day ЕСО agreed: on land (C-04e), but also for roofs and urban plots (C-04a, C-04c) and for repowering (C-04d) (Annex E.3).
17. The single contact point has its own cure period of 14 days, after which the procedure ends (ЗЕВИ чл. 22, ал. 6-7; Annex E.3, M-02).

### A.14 Sources

Every address below answered on 31 December 2026. That says the page exists, not that its content will stay the same; the watch job of 4.1 checks that.

| Source | Address |
|---|---|
| КЕВР, page of acts and ordinances | <https://www.dker.bg/bg/za-kevr/normativka-baza/zakoni-3.html> |
| Закон за енергетиката (ЗЕ), consolidated 17.11.2026 | <https://www.dker.bg/uploads/normative_docs/zakon_za_energetikata_17112026.pdf> |
| Закон за енергията от възобновяеми източници (ЗЕВИ), consolidated 17.11.2026 | <https://www.dker.bg/uploads/normative_docs/zakon_za_energiqta_vi_17112026.pdf> |
| Наредба № 1, prices | <https://www.dker.bg/uploads/normative_docs/naredbi/naredba_1_14042026.pdf> |
| Наредба № 3, licences | <https://www.dker.bg/uploads/normative_docs/naredbi/naredba_3_14042026.pdf> |
| Наредба № 6, connection | <https://www.dker.bg/uploads/normative_docs/naredbi/naredba_6_14042026.pdf> |
| Наредба № 7 | <https://www.dker.bg/uploads/normative_docs/naredbi/naredba_7_14042026.pdf> |
| КЕВР tariff of fees | <https://www.dker.bg/uploads/2026/Tarifa_ZE.pdf> |
| Правила за търговия с електрическа енергия (ПТЕЕ) | <https://www.dker.bg/uploads/normative_docs/prav_targ_el_en_022026.pdf> |
| Правила за измерване на количеството електрическа енергия (ПИКЕЕ), last amended by ДВ, бр. 57/2021 | <https://www.dker.bg/uploads/normative_docs/PIKEE_07_2021.pdf> |
| Rules of the exchange market, June 2026 | <https://www.dker.bg/uploads/normative_docs/pravila-borsov-pazar-el-en-jun2026.pdf> |
| Methodology for balancing prices, April 2024 | <https://www.dker.bg/uploads/2024/metodika-balans-el-en-apr2024.pdf> |
| КЕВР Ц-8 of 30.6.2026, premiums | <https://www.dker.bg/uploads/reshenia/2026/res-c-8-2026.pdf> |
| КЕВР Ц-13/2026, network prices | <https://www.dker.bg/uploads/reshenia/2026/res-c-13-2026.pdf> |
| КЕВР draft of 14.12.2026, premiums | <https://www.dker.bg/uploads/_CGCalendar/2026/pr_res_VEI_14122026.pdf> |
| Ministry of Energy, farmland opinions | <https://www.me.government.bg/news/zayavlenie-za-promyana-na-prednaznachenieto-na-zemedelska-zemya-varhu-koyato-shte-se-izgrajda-obekt-za-proizvodstvo-na-energiya-ot-vei-3391.html> |
| Ministry handbook on permits (2024, partly out of date) | <https://me.government.bg/uploads/manager/source/VOP/GeothermalLab/Narachnik_proceduri.pdf> |
| Закон за устройство на територията (ЗУТ), older consolidation to 10.06.2025 | <https://faolex.fao.org/docs/pdf/bul193997.pdf> |
| Закон за опазване на земеделските земи (ЗОЗЗ), older consolidation, printed 19.08.2025 | <https://faolex.fao.org/docs/pdf/bul164790.pdf> |
| ДВ, бр. 87/2025 (ЗУТ) | <https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=237771> |
| ДВ, бр. 47/2025 (ЗЕВИ, ЗУТ чл. 147) | <https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=235299> |
| ДВ, бр. 37/2025 (Constitutional Court Decision № 3) | <https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=234344> |
| ДВ, бр. 106/2023 (ЗОЗЗ чл. 23) | <https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=201801> |
| State Gazette, list of issues | <https://dv.parliament.bg/DVWeb/broeveList.faces> |
| Regulation (EU) 1227/2011 (REMIT), consolidated | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02011R1227-20240507> |
| Implementing Regulation (EU) 2026/256 | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202600256> |
| Regulation (EU) 2019/943, consolidated | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02019R0943-20240716> |
| Regulation (EU) 2016/631 | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32016R0631> |
| Regulation (EU) 2023/2854 (Data Act) | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R2854> |
| Regulation (EU) 2024/2847 (Cyber Resilience Act) | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R2847> |
| Regulation (EU) 2026/1744 (AI Act changes) | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744> |
| Regulation (EU) 2023/1542 (batteries) | <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1542> |
| БНЕБ, market data service | <https://ibex.bg/data-provision-bg/> |
| БНЕБ, tariff from 1.1.2027 | <https://ibex.bg/download/ibex-ead-tariff-in-force-from-1-1-2027/> |
| БНЕБ, copyright notice | <https://ibex.bg/legal-terms-3/> |

State Gazette issues of 2026 used here, by date: бр. 7 (tariff), бр. 13 (ПТЕЕ), бр. 17 of 13 February (ЗКС), бр. 35 of 14 April (Наредба № 6), бр. 39 of 28 April (fees for guarantees), бр. 55 of 16 June (ЗОЗЗ), бр. 70 of 4 August (ЗЕВИ, wind terms), бр. 86 of 18 September (НСИ), бр. 87 of 24 September (ЗЗП), бр. 99 of 30 October (ЗУТ), бр. 104 of 17 November (ЗЕ, ЗЕВИ), бр. 110 of 8 December (ЗДДС), бр. 115 of 22 December (2027 budget act), бр. 117 of 29 December (ЗУТ), бр. 118 of 31 December (ПМС № 371). The issues were read in full-text copies that name dv.parliament.bg as their source. In 0.5, open each one again on the official site and store its own address in the register.

Read only in an older consolidation, so no date comes from them until 0.5 opens the current text: ЗУТ and ЗОЗЗ.

Not opened, so never cite them as read: ДВ, бр. 95/2025 (its change to ЗОЗЗ), ЗООС and ЗБР in consolidated form, ЗДДФЛ, ЗКПО, ЗАДС, ППЗДДС, Наредба № 14/2005, Наредба № 6/2006, Наредба № 14/2012, Наредба № 9/2004, Наредба 16-116, Наредба 8121з-647/2014, Наредба Е-РД-04-2/2024, the general terms of the network operators, the electrical safety rulebooks, the acts on insurance and credit intermediaries (Q-28).
