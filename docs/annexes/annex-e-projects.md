## Annex E: Project templates and legal clocks

The content source for 6.3 (templates), 6.4 (legal clocks and papers that lapse), 6.6 (money) and 6.8 (handover). Read on 31.12.2026. It is not legal advice: a Bulgarian lawyer and a person who files connection requests for a living read E.2 to E.4 before H6, and again before H10 for 10.1.

### E.1 How to read it

**Whose time.** «Вашият срок» is a deadline of the owner (`US`). «Срокът на оператора» (`OPERATOR`, ЕСО included) and «срокът на органа» (`AUTHORITY`) are deadlines of somebody else. The app never shows the two alike. A row marked "Both" is seeded as `OPERATOR`. Rows of neighbours or insurers (B-03, B-07, L-03) are text for the owner to check.

**If missed**

| Mark | `DutyRule` value (6.4) | Meaning for the owner | Example of the screen text |
|---|---|---|---|
| **ENDS** | `RIGHT_ENDS` | A right or the whole procedure ends | «Ако пропуснете този ден, процедурата се прекратява» |
| **MONEY** | `MONEY_AT_RISK` | Costs money, nothing ends | «Плаща се отново» |
| **LONGER** | `INFO` | Everything after it moves | «Проучването се удължава» |
| **ASK** | `MAY_COMPLAIN` | The other side is late. The owner may ask in writing | «Операторът просрочи. Подгответе писмо» |
| **SILENCE** | `TACIT_CONSENT` | One of the few cases in which silence helps the owner | «Ако операторът не отговори в срока, той е длъжен да присъедини централата, щом е получил документите за строежа.» (C-13a, ЗЕВИ чл. 26, ал. 18-19) |
| **INFO** | `INFO` | A fact to know | |

Clocks marked ENDS come first in every list, by days left. Outside the two SILENCE rows (C-13a, M-06) the app says «мълчанието не е съгласие».

**Status of the text, and what the app may do with it**

| Status | Meaning | App |
|---|---|---|
| **V** (`READ_AT_SOURCE`) | Read by us in the current text: ЗЕВИ and ЗЕ as of 17.11.2026, Наредба № 6 as of 14.04.2026 | Calculates a date, where the setting `duties.minimumVerification` of 4.1 allows it: for pilots now, for the public only after the adviser confirms the row |
| **E+** (`UNVERIFIED`) | Read in a consolidated ЗУТ of 10.06.2025. The later amendments are ДВ 87/2025, 99/2026 and 117/2026, by the list in ДВ 117/2026. We read all three; none changes the deadline | Text and no date, until the lawyer confirms it. Then V |
| **E** (`UNVERIFIED`) | Read in a consolidated ЗОЗЗ of 19.08.2025. ДВ 95/2025 amended the act and we could not read it | Text and no date |
| **U** (`UNVERIFIED`) | Not verified | The question and whom to ask. No date, no verdict |

**Counting.** Calendar days and months, from what the row names: the date **on** a document or the day it was **received**, never from "I sent it". A row that says "counted back" ends before a planned day or before the end of another clock (C-25, C-28, B-11). Months run to the same day, or to the month's last day. A notice of gaps pauses the other side's clock and starts the owner's. Two things we did not find (U, Q-22): whether the day of the event itself counts, and what happens when a period ends on a holiday. So show the calculated day, advise the last working day before it (`actBy`) and never extend it. A rule changed in mid-project stays on the running clock and is flagged for a person.

**Codes.** `C-` grid, `M-` one contact point («център за административно обслужване» of the municipality), `B-` building, `L-` land and planning. C-27 is not used. Annex A has other rows that begin with `L-` and `M-`; in the register the codes of this annex carry the prefix `PRJ-` (0.5). Each row is a `DutyRule` (table of 4.1) of scope `PROJECT`, which 6.4 adds; a running one is a `ProjectClock` (6.4). Rules on environment, site approval, wind distance, noise, birds and aviation have no code yet: 10.1 adds them to E.3 once a text is read.

**Templates** are versioned data files. Each step has a key, a Bulgarian title, a role (never a person), what it waits for, required papers and, only where the owner or a supplier gives one, a length. **No length is written below, because we have no source for one.** The shape follows `inflect-compliance: src/app-layer/domain/pm/plan.ts` (keys, "waits for", lengths, no dates).

### E.2 The two questions that choose the route

Most mistakes come from mixing two numbers. Ask both, in this order, and show the current values beside them. The answer is stored as `Project.connectionRoute`; the names in the table are its values, and it is `UNKNOWN` while something is not answered. Exactly 50% more still belongs to the fast route: the text says «не повече от 50 на сто».

1. **«Променя ли се инсталираната мощност?»** The sum of the equipment. No / up to 50% more / over 50% more / «не знам».
2. **«Променя ли се присъединената мощност?»** What the connection contract allows into the grid. No / yes / «не знам».

| Installed | Connected | What it is | Route | Guarantee | Clocks | Text (all V) |
|---|---|---|---|---|---|---|
| No | No | Replacement, modernisation | `NOTICE_ONLY`: tell the operator the new technical data. No connection procedure | No | C-28 | ЗЕВИ чл. 26а, ал. 1 |
| Up to +50% | No | Modernisation | `REPOWERING`: priority, становище, straight to a connection contract | **No** | C-02, C-03, C-19 to C-22, C-04d, C-06c, C-16a to c | ЗЕВИ чл. 26а, ал. 2; чл. 29, ал. 5 |
| Up to +50% | Yes | Modernisation | The same fast route | **Yes** | the same, with C-05a and C-06a in place of C-06c | same |
| Any rise | No | New panels, turbines or a battery **added** beside the old, with a signed connection contract | `ADDED_WITHOUT_CAPACITY`: an additional agreement. No 50% limit | No | C-15a | ЗЕВИ чл. 26б; Наредба № 6, чл. 49, ал. 3, чл. 59, ал. 12 |
| Over +50% | No | Modernisation | Neither fast rule fits by its words, unless the equipment is *added*. **Ask in writing**; expect `STANDARD` | Ask | none until answered | Наредба № 6, чл. 49, ал. 1, т. 3-4 |
| Over +50% | Yes | Extension | `STANDARD` | Yes | C-02 to C-11, C-19 to C-25 | ЗЕВИ чл. 26, 29 |
| No (battery only) | No | Battery on an existing plant | `ADDED_WITHOUT_CAPACITY`, by one of three overlapping texts, see below | No | C-15a, b or c | ЗЕ чл. 116, ал. 10-11 and others |
| No (battery only) | Yes | Battery that raises the connection | `STANDARD`, with the storage guarantee | Yes, on the **rise** only | C-02 to C-11 with C-05b in place of C-05a, C-19 to C-25 | Наредба № 6, чл. 49, ал. 1, т. 6; чл. 57а |
| No | Yes | More connection for the same plant, no battery | We found no rule that names this case. **Ask in writing** | Ask | none until answered | |
| New plant | | Ground, or a producer's roof | `STANDARD`; on roofs, facades and adjoining **urban** plots up to 1 MW the shorter становище `BUILDING_UP_TO_1MW` | Yes | C-02 to C-11, C-19 to C-25 | ЗЕВИ чл. 26 |
| New, own use only | | Roof, facade, adjoining urban plot; up to 2 × granted power and 5 MW | `OWN_USE` | No | C-14 | ЗЕВИ чл. 25а |
| New, up to 10.8 kW, not three-phase | | Small household set | `SMALL_NOTICE` | No | C-12, C-13a; C-13b and C-13c as text without a date | ЗЕВИ чл. 26, ал. 15-19; чл. 29, ал. 5 |

**Three texts for a battery with no rise in connected capacity.** ЗЕ чл. 116, ал. 11: notice, additional agreement, no length given. Наредба № 6, чл. 49б: notice when the battery will also **charge from the grid** and that changes the access terms; agreement in 14 days. ЗЕВИ чл. 26б: request, agreement in 30 days. They overlap, and we do not know which one an operator applies (U, Q-18). So the first grid step is always a letter: «Коя процедура прилагате за нашия случай?» Store the answer; it selects the clock. Until then show all three texts and no date.

**Rules**
- «Не знам» is a full answer. It opens the step «Писмен въпрос до оператора» and starts no clock.
- The route is a proposal. The owner confirms it, and changing it later keeps the history.
- Operator: over 10 MW installed the request goes to ЕСО, at 10 MW or less to the distribution or closed distribution operator (Наредба № 6, чл. 50) (V).
- **Before any order for replaced panels or inverters**, ask the third question: «Продавате ли по преференциална цена или с премия?» After a reconstruction or modernisation that needs commissioning, a solar plant keeps that price only for 90% of the net specific production of the **old** capacity (ЗЕВИ чл. 31, ал. 14) (V). A premium contract carries the same 90% (ПЗР of the acts amending ЗЕ: ДВ 38/2018, § 68, ал. 6; ДВ 41/2019, § 34, ал. 5; ДВ 9/2021, § 28, ал. 6) (V). So the question asks about a price **or a premium**. Whether a given inverter swap "needs commissioning" is U (Q-21). The answer blocks the step «Поръчка» with a warning the owner may accept, never silently.
- Two owners sharing one connection have a section of their own (Наредба № 6, чл. 76а and following, in force 14.04.2026) (V). Not a template; the app names the text and the operator.

### E.3 The legal clocks

#### Grid

| Code | In plain words | Whose | Starts from | Length | If missed | Text | St. |
|---|---|---|---|---|---|---|---|
| C-01 | The operator says that another operator should connect you; the two then agree | Operator | Filing date; then the notice to the other operator | 15 days; then 15 days | LONGER, ASK | Наредба № 6, чл. 50, ал. 2-4 | V |
| C-02 | The operator tells you what is missing | Operator | Filing date, stamped | 7 days | ASK | Наредба № 6, чл. 51, ал. 5 | V |
| **C-03** | **You complete the file** | **Yours** | Date **on** the notice, not of its arrival | 30 days | **ENDS** the procedure | Наредба № 6, чл. 51, ал. 6-7 | V |
| C-19 | The operator may ask for more data | Operator | Filing date | 14 days | INFO | Наредба № 6, чл. 51, ал. 3 | V |
| C-20 | You send the extra data | Yours | The day you received the request for data | 14 days | LONGER | Наредба № 6, чл. 51, ал. 4 | V |
| C-21 | The distribution operator asks ЕСО. Not for up to 200 kW or low voltage | Operator | Filing date | 14 days | LONGER, ASK | Наредба № 6, чл. 52, ал. 2 and 9 | V |
| C-22 | ЕСО answers | ЕСО | The operator's request to ЕСО | 14 days | LONGER, ASK | Наредба № 6, чл. 52, ал. 4 | V |
| C-04a | Становище, roof or urban plot, installed not above the granted power | Operator | Complete file **and** the date ЕСО agreed (C-22), where it applies | 15 days | ASK | ЗЕВИ чл. 26, ал. 4, т. 1; Наредба № 6, чл. 56, ал. 1, 2, 4 | V |
| C-04b | The same, up to 30 kW | Operator | Complete file | 20 days | ASK | чл. 26, ал. 4, т. 2 | V |
| C-04c | The same, 30 kW to 1 MW | Operator | Complete file **and** the date ЕСО agreed (C-22), where it applies | 40 days | ASK | чл. 26, ал. 4, т. 3; Наредба № 6, чл. 56, ал. 1, 2, 4 | V |
| C-04d | Становище for repowering up to +50% | Operator | Complete file **and** the date ЕСО agreed (C-22), where it applies | 1 month | ASK | ЗЕВИ чл. 26а, ал. 2, т. 2; Наредба № 6, чл. 56, ал. 1, 2, 4 | V |
| C-04e | Становище on land, distribution operator | Operator | Complete file **and** the date ЕСО agreed (C-22), where it applies | 40 days | ASK | Наредба № 6, чл. 56 | V |
| C-04f | Становище from ЕСО | ЕСО | Complete file | 60 days | ASK | Наредба № 6, чл. 56 | V |
| **C-05a** | **You give the guarantee: 25,565 EUR per MW of connected capacity** | **Yours** | The day you **received** the становище | 3 months | **ENDS**: становище invalid | ЗЕВИ чл. 29, ал. 1 | V |
| **C-05b** | **Guarantee for a battery that raises connected capacity: 25,564.59 EUR per MW of the rise** | **Yours** | The day you received the становище | 3 months | **ENDS**: становище invalid | Наредба № 6, чл. 57а, ал. 1 | V |
| **C-06a** | **You ask for the preliminary contract** (repowering with a guarantee: for the connection contract) | **Yours** | Guarantee receipt | 3 months | **ENDS** the procedure | ЗЕВИ чл. 26, ал. 3, 6, 8; Наредба № 6, чл. 57 (battery: ал. 1, т. 1 with чл. 57а) | V |
| **C-06b** | **The same, wind** | **Yours** | Guarantee receipt | 9 months | **ENDS** | ЗЕВИ чл. 26, ал. 3. The ordinance still says 3 for all; the act wins | V |
| **C-06c** | **Repowering without a guarantee: you ask for the connection contract** | **Yours** | Date of the становище | 1 year. **Our reading**: т. 1 excepts this case, т. 3 gives a year to "all others". No date until the operator or the lawyer confirms (Q-24) | **ENDS** | Наредба № 6, чл. 57, ал. 1-2 | U |
| C-07 | Draft of the preliminary contract | Operator | Your request | 15 days | ASK | ЗЕВИ чл. 26, ал. 6 | V |
| **C-10a** | **You return the preliminary contract signed** | **Yours** | The day you received the draft | 15 days | **ENDS** the procedure | ЗЕВИ чл. 26, ал. 8; Наредба № 6, чл. 58, ал. 8 | V |
| **C-08** | **You ask for the connection contract**, with a permit in force and an agreed design | **Yours** | Day the preliminary contract was signed. The texts do not name the first day: our reading, for the lawyer | 2 years, wind 3 | **ENDS** the procedure | ЗЕВИ чл. 26, ал. 6-8 | V |
| C-23 | The operator agrees the design | Operator | Design handed in | 14 days | ASK | Наредба № 6, чл. 59, ал. 3 | V |
| C-24 | The operator returns the design with remarks | Operator | Design handed in | 7 days | ASK | чл. 59, ал. 4 | V |
| **C-25** | **You hand in the corrected design** | **Yours** | End of the preliminary contract, counted back | at least 30 days before it | **ENDS** in practice: C-08 cannot be met | чл. 59, ал. 5 | V |
| C-09 | Draft of the connection contract | Operator | Your request | 15 days | ASK | ЗЕВИ чл. 26, ал. 7 | V |
| **C-10b** | **You return the connection contract signed** | **Yours** | The day you received the draft | 15 days | **ENDS** the procedure | ЗЕВИ чл. 26, ал. 8; чл. 59, ал. 7 | V |
| C-16a | Repowering: the operator prepares the contract | Operator | Your request | 7 days | ASK | Наредба № 6, чл. 59, ал. 8 | V |
| **C-16b** | **Repowering: you return the contract signed** | **Yours** | The day you received the draft | **7 days**, not 15 | **ENDS** the procedure | чл. 59, ал. 8 | V |
| C-16c | Repowering: contract concluded | Both | Your request | 15 days | ASK | ЗЕВИ чл. 26а, ал. 2, т. 3 | V |
| C-11 | Everything from request to connection contract. Leaves out design and building of the connection and grid works; you may lengthen it | Operator | Filing date | 6 months | ASK, never "the operator is guilty" by itself | ЗЕВИ чл. 26, ал. 20 | V |
| C-12 | Small set: the operator refuses with reasons or offers another point | Operator | Your notice received | 15 days | INFO | ЗЕВИ чл. 26, ал. 19 | V |
| C-13a | Small set: positive становище. After it, or silence, the operator must connect, **if it has your building papers** | Operator | Your notice received | 30 days | **SILENCE** | чл. 26, ал. 18-19 | V |
| C-13b | Small set: you use the становище. Text only, see below | Yours | Date of the становище | The ordinance says 20 days. **No date** (Q-18) | INFO: the act names no end | Наредба № 6, чл. 57, ал. 1, т. 2 and ал. 2, against ЗЕВИ чл. 26, ал. 15 | U |
| C-13c | Small set: connection. Text only, see below | Operator | Date of the становище | The ordinance says 30 days. **No date** (Q-18) | INFO | Наредба № 6, чл. 65, ал. 3, against ЗЕВИ чл. 26, ал. 15 | U |
| C-14 | Own use: additional agreement, **signed before the building permit** | Operator | Your notice received | 14 days | ASK | ЗЕВИ чл. 25а, ал. 3-4 | V |
| C-15a | Added equipment: additional agreement | Operator | Your request | 30 days | ASK | ЗЕВИ чл. 26б | V |
| C-15b | Battery that charges from the grid: additional agreement | Operator | Your notice received | 14 days | ASK | Наредба № 6, чл. 49б, ал. 3 | V |
| C-15c | Battery, no rise: agreement before the building permit where one is needed | Operator | Your notice | none given | INFO | ЗЕ чл. 116, ал. 11 | V |
| C-17 | Papers and contracts before switching in for the 72-hour test | Yours | | none given | LONGER: no test | Наредба № 6, чл. 66 | V |
| C-26 | Plants outside the building-act commissioning: date of the inspection agreed; inspection held | Operator | Your request on the form | 7 days; 14 days | ASK | Наредба № 6, чл. 65, ал. 2 | V |
| C-18 | Plant in regular parallel work | Operator | Commissioning of the plant **and** of the connection | 14 days | ASK | ЗЕВИ чл. 26, ал. 14 | V |
| C-28 | You send new technical data before a planned change | Yours | Planned day of the change, counted back | 1 month before | INFO: a duty; consequence not read | Наредба № 6, чл. 76, т. 1 | V |
| C-29 | The same after a failure or a repair | Yours | Day of the change | 3 days after | INFO | чл. 76, т. 2 | V |
| C-30 | You report changed connection conditions (such as a new owner; the ordinance gives no list) | Yours | Day of the change | 14 days | INFO | чл. 67 | V |

**When the clock of a становище starts (C-04a, c, d, e).** Where the distribution operator must ask ЕСО (C-21), its term runs from the day ЕСО agreed (Наредба № 6, чл. 56, ал. 4), and after a notice of gaps never before the day they were filled (ал. 2) (V). While the date of the agreement is not known, the app shows no end and no overrun, and offers a question to the operator. Check: a roof of 500 kW on medium voltage, complete on the day of filing, ЕСО agrees on day 20. The 40 days end on day 60, so on day 41 nothing is late.

**The small set (C-13b, C-13c).** The ordinance gives 20 days to use the становище and up to 30 days to connect. ЗЕВИ чл. 26, ал. 15, last sentence, in force since 10.06.2025, says that the general procedure of that ordinance does not apply to these sets, and ал. 19 obliges the operator to connect without naming an end for the становище or a day for the connection (V). So the app counts nothing here and never says that the procedure ends. Text for the owner: «Наредбата още посочва 20 дни за използване на становището и 30 дни за присъединяване, но законът изключва общия ѝ ред за такива малки централи. Действайте скоро и попитайте оператора писмено.»

**Three rows also bind a running plant.** C-28 and C-29 are D-14 of Annex A.8, C-30 is D-13. 4.1 seeds them once; 6.4 refers to those rows and adds no second rule, so one date gives one line in «Срокове». A correction is made here and in A.8 together.

#### One contact point at the municipality

Requests for the building acts of plants, batteries and repowering are filed there (ЗЕВИ чл. 22, ал. 4). It coordinates the authorities and the grid operator and agrees a schedule «график», which binds them **and the owner** (ал. 9 and 12) (V). Whether each municipality runs one in practice is U. Each date in a received «график» is read by a person and becomes a clock with that paper as its source. Its length then comes from the paper and not from the rule.

| Code | In plain words | Whose | Starts from | Length | If missed | Text | St. |
|---|---|---|---|---|---|---|---|
| M-01 | The centre tells you what is missing | Authority | Filing date | 7 days | ASK | ЗЕВИ чл. 22, ал. 6 | V |
| **M-02** | **You complete the file** | **Yours** | The date on the notice. The text does not say whether that day or the day of receipt counts, so the app takes the earlier one (Q-22) | 14 days | **ENDS** the procedure | чл. 22, ал. 6-7 | V |
| M-03 | All permits **including the use permit**: land, wind, other | Authority | Filing or cure date (ал. 8) | up to 2 years; in a priority zone 1; offshore wind 3 | ASK | чл. 22, ал. 10 | V |
| M-04 | All permits: modernisation, new plant below 150 kW, battery | Authority | same | up to 1 year; in a priority zone 6 months | ASK | чл. 22, ал. 10 | V |
| M-05 | Solar on buildings and other artificial structures, with a battery beside it | Authority | same | 3 months | ASK | ЗЕВИ чл. 25б, ал. 1 | V |
| M-06 | The same, up to 20 kW. Silence of the **building** authority counts as consent only if installed is not above the granted power | Authority | same | 1 month | **SILENCE**, building acts only | чл. 25б, ал. 2-3 | V |

M-03 and M-04 leave out construction, grid works, disputes and your own time, may be longer when you asked for that in the request, and may be extended by up to 6 months (M-03) or 3 (M-04) in exceptional cases (чл. 22, ал. 11 and 13) (V).

#### Building

| Code | In plain words | Whose | Starts from | Length | If missed | Text (ЗУТ) | St. |
|---|---|---|---|---|---|---|---|
| B-01 | The design is approved | Authority | Complete file | 14 days with the supervisor's report, 1 month without | ASK | чл. 144, ал. 3 | E+ |
| **B-02** | **You ask for the permit on an approved design** | **Yours** | Approval date | 1 year | **ENDS**: the design loses force | чл. 145, ал. 4 | E+ |
| B-03 | Neighbours and others may appeal the permit | Others | The day **each** party was notified | 14 days | INFO: ask for the stamp «влязло в сила», never add 14 days yourself | чл. 149, 215, ал. 4 | E+ |
| **B-04** | **Construction starts** | **Yours** | Permit in force | 3 years | **ENDS**: the permit loses force | чл. 153, ал. 2, т. 1 | E+ |
| **B-05** | **Rough works finished** | **Yours** | Start of construction | 5 years; 10 for grid infrastructure and for categories 1 and 2 | **ENDS** | чл. 153, ал. 2, т. 2-3 | E+ |
| **B-06** | **You ask to renew a lapsed permit**: once only, half the fee, answer in 14 days | **Yours** | The day it lapsed | 3 months | **ENDS**: the approved design falls too | чл. 153, ал. 4, 5, 8, 10 | E+ |
| B-07 | Insurance of designer, builder and supervisor | Theirs; you ask for the copy | Policy date | renewed each year | MONEY | чл. 171-172 | E+ |
| B-08 | Certificate of commissioning, categories 4 and 5 | Authority | Complete application | 7 days | ASK | чл. 177, ал. 3 | E+ |
| B-09 | Use permit of ДНСК, categories 1 to 3. **Most ground-mounted plants** | Authority | Complete application | none found in ЗУТ; use the date in the «график» (M-03) | INFO, no date of our own | чл. 177, ал. 2; ЗЕВИ чл. 22, ал. 10 | U |
| B-10 | The same, only for a plant with a **preferential-price contract** | Authority | Complete application with the 72-hour test papers | 30 days | ASK | ЗЕВИ чл. 31, ал. 10 | V |
| B-11 | House or villa, own use up to 20 kW, no permit needed: tell the chief architect | Yours | Planned start, counted back | at the latest 14 days before | INFO: consequence not read | чл. 151, ал. 1, т. 19 and ал. 11 | E+ |
| B-12 | The same: declaration to the chief architect **and** the operator | Yours | End of mounting | 14 days | INFO | чл. 151, ал. 11 | E+ |

Category of a power plant: over 100 MW first, 25 to 100 second, up to 25 third; up to 1 MW added to existing buildings and own use up to 5 MW under чл. 25а are sixth (чл. 137 and 147, т. 14 and 14а) (E+). The sixth is not commissioned under ЗУТ (чл. 178, ал. 2) (E+), so its start date is the operator's констативен протокол. **We found no category for a stand-alone battery container (U).**

#### Land and planning (used by the outlines, and in full by 10.1)

| Code | In plain words | Whose | Starts from | Length | If missed | Text | St. |
|---|---|---|---|---|---|---|---|
| **L-01** | **The energy minister's opinion on farmland is used** | **Yours** | Its date | to 31 December of the same year (seen for 2026 opinions) | **ENDS**: a new one | ministry's notice, not an act | U |
| L-02 | Permission to prepare the plan (ПУП) | Municipality | Request | 1 month | ASK | ЗУТ чл. 124б | E+ |
| L-03 | Objections to the draft plan | Others | Announcement | 1 month in the gazette, 14 days otherwise | INFO | чл. 128 | E+ |
| L-04 | The plan is approved | Municipality | Decision of the expert council | 14 days by the mayor, 1 month by the council | ASK | чл. 129 | E+ |
| L-05 | The land authority tells you what is missing | Authority | Application | 10 days | ASK | ЗОЗЗ чл. 24б, ал. 3 | E |
| L-06 | You complete it | Yours | The day you received the notice | 14 days | LONGER; the end is not stated | чл. 24б, ал. 3 | E |
| L-07 | The fee is set | Authority | Complete file | 10 days | ASK | чл. 24б, ал. 4 | E |
| **L-08** | **You pay the fee and say so** | **Yours** | The day you received the notice of the fee | 30 days | **ENDS** the procedure | чл. 24б, ал. 5 | E |
| L-09 | The certificate of changed use | Authority | The day the authority received your notice of payment | 14 days | ASK | чл. 24б, ал. 6 | E |
| **L-10** | **You ask for the building permit** | **Yours** | The day the certificate was delivered | 3 years | **ENDS**: the change of use falls | чл. 24б, ал. 7 with чл. 24, ал. 5, т. 2 | E |
| **L-11** | **Construction starts** | **Yours** | same | 6 years | **ENDS** | same, т. 3 | E |

**«Какво може да изтече»** (6.4) shows every clock marked ENDS that runs, then MONEY, then the clocks of the other side in other words and another colour. Beside them stand the papers that lapse: становище, preliminary contract, approved design, building permit, minister's opinion, change of use, insurance, and any paper with a `validUntil` typed by the owner. A rule marked E+, E or U appears with its text and «проверете датата с адвокат», without a counted day. An end date printed on the paper itself counts as the paper's date.

**When an operator is late (ASK).** The app prepares a neutral reminder with the article and the start document. A breach of ЗЕВИ чл. 26 can cost an operator 5,113 to 511,292 EUR (чл. 60а) (V). The owner sees this; the letter does not mention it. Nothing is sent by the app.

### E.4 The templates

Common rules. The key after each title is the project kind of 6.1. At most six questions before a project opens, each with «не знам». The current stage is open, the others are folded; about ten steps are visible. A stage closes on its paper, not on a tick. "Waits for" gives step numbers. Qualified people only for mounting and maintaining panels and batteries (ЗЕВИ чл. 21) (V): the step «Монтаж» asks for the firm's certificate. A step that depends on U text is titled as a question to an authority. Every request for a building act goes through the contact point: the template adds «Искане до центъра за административно обслужване на общината» and «График получен» (M-01 to M-06) before the permit step. The first line of that step is «Общината събира документите и Ви дава график за решенията.» On these screens «Проект» means the whole undertaking and nothing else: the technical design is «Инвестиционен проект», and the draft of a contract is «текстът на договора». Checklists come with 7.4; until then their points are the step's description. What the plant record already holds is shown to confirm and not asked (6.3).

`EXTENSION` (new panels or turbines beside the old) has no template of its own in the first release. It starts from E.4.2 on route C, or on `STANDARD` when the connected capacity grows, without the steps about old equipment (1.1, 1.2, the removed equipment in 6.3, 6.4). `OTHER` starts from «Празен проект».

#### E.4.1 «Батерия към съществуваща централа» (`STORAGE`)

**Questions:** plant; battery kWh and kW; will it charge from the grid; does connected capacity rise; is there a coordinator contract; is there a bank or a grant. The battery simulator (9.5) may open them with proposed answers; the person confirms each, and nothing is created before the preview is accepted (6.3).

| Stage | Main steps | Who | Waits for | Papers |
|---|---|---|---|---|
| 1 «Цел и размер» | 1.1 «За какво е батерията» (moving own energy, avoiding low prices, balancing); 1.2 «Размер и ориентировъчна оферта» (by hand until 9.5 is built; then the entry «Сметни размера» opens the simulator); 1.3 «Какво позволява договорът с търговеца и кой ще управлява батерията» | Owner, trader | | Trade contract; quarter-hour data; the attached simulator result, if there is one |
| 2 «Процедура при мрежовия оператор» | 2.1 «Писмен въпрос: коя процедура се прилага» (E.2); 2.2 «Отговор на оператора»; 2.3 «Уведомление или искане» (C-15a, b or c; a rise opens E.4.4 inside this project); 2.4 «Подписано допълнително споразумение» | Owner, installer; operator | 2.1: 1.2; then in order | The letter and the answer; battery data sheet; single-line diagram; **additional agreement** |
| 3 «Инвестиционен проект и разрешение» | 3.1 «Въпрос до общината: категория и разрешение» (U); 3.2 «Въпрос за пожарните изисквания и отстоянията» (U); 3.3 «Инвестиционен проект»; 3.4 «Разрешение за строеж, ако е нужно» (B-01 to B-04); 3.5 «Застрахователят е уведомен» | Designer, municipality, fire service, insurer | 3.3: 3.1, 3.2; 3.4: 3.3 **and 2.4** | Written answers; design; permit with the stamp «влязло в сила»; insurer's reply |
| 4 «Поръчка» | 4.1 «Сравнени оферти»; 4.2 «Договор: гарантиран капацитет, срок, плащане по етапи»; 4.3 «Поръчка»; 4.4 «Нови технически данни до оператора, месец преди монтажа» (C-28) | Owner, supplier, installer | 4.3: 2.4, 3.4 | Offers; contract; warranty terms |
| 5 «Монтаж» | 5.1 «Основа и кабели»; 5.2 «Доставка: серийни номера и вносител»; 5.3 «Монтаж от правоспособна фирма»; 5.4 «Настройки на защитите, преди и след» | Installer | 4.3, 4.4; in order | Delivery note; certificate of the firm; settings |
| 6 «Изпитване и пускане» | 6.1 «Измерен капацитет спрямо договора»; 6.2 «Връзка с инвертора, координатора и телемеханиката»; 6.3 «Проверка от оператора»; 6.4 «Документ за пускане» | Installer, operator | 6.1: 5.4; 6.4: 6.3 | Test report; **констативен протокол** or ЗУТ document |
| 7 «Предаване» | 7.1 «Обучение и план при авария»; 7.2 «Приемане и забележки»; 7.3 «Завършване на проекта» (E.5) | Owner, installer | 6.4 | Manuals; warranty; emergency contacts; battery passport where it applies (from 18.02.2027 for new industrial batteries above 2 kWh; whether this unit is caught is U) |

**Warning to show at 4.3:** ordering before 2.4 means buying before the operator has agreed.

#### E.4.2 «Подмяна и модернизация» (`REPLACEMENT`)

**Questions:** what is replaced; installed kW before and after; does connected capacity change; preferential price or premium; because of a failure or planned; is there a bank or a grant.

| Stage | Main steps | Who | Waits for | Papers |
|---|---|---|---|---|
| 1 «Какво сменяме и защо» | 1.1 «Находки и снимки»; 1.2 «Опис на старото: тип, брой, серийни номера»; 1.3 «Нова мощност: инсталирана и присъединена» | Owner, installer | | Photos; list; measurements |
| 2 «Цена, гаранции и пари» | 2.1 «Проверка на преференциалната цена или премията, преди поръчка» (90% rule, E.2); 2.2 «Гаранция на производителя и застраховка»; 2.3 «Съгласие от банка или програма, ако договорът го иска» | Owner, lawyer, accountant | 1.3 | Price or premium contract; warranty claim; grant or loan contract |
| 3 «Процедура при мрежовия оператор» | Route by E.2. **A** 3.1 «Уведомление с новите технически данни» (C-28). **B** 3.2 «Искане за становище» (C-02, C-03, C-21, C-22, C-04d); 3.3 «Гаранция, само ако расте присъединената мощност» (C-05a); 3.4 «Искане за договор за присъединяване» (C-06a or c); 3.5 «**Подписан договор върнат до 7 дни**» (C-16b). **C** 3.6 «Допълнително споразумение» (C-15a) | Owner, operator | 1.3; 3.4: 4.2 where a permit is needed | Notice, or становище; guarantee receipt; contract |
| 4 «Разрешение, ако е нужно» | 4.1 «Въпрос до общината: нужно ли е разрешение» (U); 4.2 «Инвестиционен проект и разрешение» | Designer, municipality | 4.1: 1.3 | Written answer; permit |
| 5 «Оферти и поръчка» | 5.1 «Сравнени оферти»; 5.2 «Договор»; 5.3 «Поръчка»; 5.4 on routes B and C «Нови технически данни до оператора, месец преди подмяната» (C-28) | Owner | 5.3: 2.1; A: 3.1, B: 3.5, C: 3.6; 4.1, and 4.2 where a permit is needed | Offers; contract |
| 6 «Спиране и подмяна» | 6.1 «План за спиране по стрингове»; 6.2 «Координаторът е уведомен» (day from the trade contract); 6.3 «Демонтирано и монтирано оборудване: серийни номера»; 6.4 «Отпадъкът е предаден» | Installer, owner | 5.3; in order | Schedule; notice; waste transfer papers |
| 7 «Изпитване и пускане» | 7.1 «Измервания и защити»; 7.2 «Мониторингът е прехвърлен»; 7.3 «Документ за пускане, ако се изисква» | Installer, operator | 6.3 | Test reports; settings; commissioning paper where due |
| 8 «Предаване» | 8.1 «Забележки»; 8.2 «Завършване на проекта» (E.5) | Owner | 7 | Warranty; as-built drawings |

On route B stages 3 and 4 run together: the contract is asked for with the permit in force, where one is needed.

**After a failure** the order is different: replace like for like first, send the data within 3 days (C-29), then open a project for anything bigger. The solar environmental waiver holds only without new land and within the existing measures (ЗЕВИ чл. 26а, ал. 3) (V); wind keeps an assessment of the added impact (ал. 4) (V).

#### E.4.3 «Покривна централа за собствено потребление» (`ROOF_OWN_USE`)

**Questions:** kW; one-phase or three-phase; own use only, or selling a surplus; granted power «предоставена мощност»; building (house or villa, block, business building); is the plot in an urban territory.

| Answer | Branch |
|---|---|
| Up to 10.8 kW, not three-phase | **Small** `SMALL_NOTICE`: notice, C-12, C-13a, no guarantee. The operator must connect only when it holds the building papers (ЗЕВИ чл. 26, ал. 18-19) (V), so handing them in is a step of its own. C-13b and C-13c are text without a date |
| Own use only, installed up to 2 × granted power and 5 MW | **Own** `OWN_USE`: notice, agreement (C-14), no становище, no guarantee. **No export** (ЗЕВИ чл. 25а, ал. 5) (V) |
| Selling a surplus | **Sell** `BUILDING_UP_TO_1MW`: становище C-04a to c (above 200 kW on medium voltage also C-21 and C-22), guarantee C-05a, then E.4.4 from its stage 4. Above 1 MW `STANDARD`. A plant on branch Own that wants to sell later goes through Sell |

A set of up to 10.8 kW that is not three-phase and serves own use only fits both first rows. We found no text that chooses. Show both and ask the operator.

Whether branch Sell up to 30 kW skips the preliminary contract is not clear: чл. 29, ал. 2 speaks of asking straight for the connection contract in the cases of чл. 26, ал. 4, т. 1 and 2, while чл. 26, ал. 6 makes no exception. Ask the operator; show both (Q-25).

| Stage | Main steps | Who | Waits for | Papers |
|---|---|---|---|---|
| 1 «Покрив и сметки» | 1.1 «Сметки за 12 месеца и предоставена мощност»; 1.2 «Собственост и съгласия» (in a block the rule for owners' consent is U); 1.3 «Оглед: конструкция, сенки, табло, път на кабела» | Owner, installer | | Bills; title deed; photos |
| 2 «Оферта и фирма» | 2.1 «Оферти»; 2.2 «Договор с фирмата» (who files the papers, warranty, payment by stage) | Owner | 1.3 | Offers; certificate of the firm; contract |
| 3 «Процедура при мрежовия оператор» | Small: «Уведомление» and, once they exist, «Документите за строежа са предадени на оператора» (C-13a). Own: «Уведомление» and «Подписано допълнително споразумение». Sell: «Искане», «Становище», «Гаранция» | Owner, installer; operator | 1.2 | Title; the notice; **agreement** or становище |
| 4 «Общината» | House or villa, own use, up to 20 kW: «Уведомление до главния архитект» with design decisions for structure and electrical part (B-11), no permit. Otherwise «Разрешение за строеж по облекчения ред», with the papers by branch, see below; first «Въпрос до главния архитект: кои проектни решения са нужни». Above 1 MW on branch Sell: the ordinary design and permit. M-05, M-06 | Installer, designers, municipality | Own: 3 | Design decisions; permit with its stamp |
| 5 «Монтаж» | 5.1 «Доставка и серийни номера»; 5.2 «Монтаж»; 5.3 «Снимки и измервания по стрингове»; 5.4 «Защита и заземяване» | Installer | 4; Own: agreement | Delivery note; measurements |
| 6 «Проверка и пускане» | 6.1 «Декларация до архитекта и оператора» (B-12, where B-11 applied); 6.2 «Проверка от оператора» (Sell: C-26; Own: as the agreement says; Small: ask the operator); 6.3 «Документ за пускане» | Installer, operator | 5.4 | Declaration; **констативен протокол** or the operator's written yes |
| 7 «Предаване» | 7.1 «Обучение, застраховка, гаранции»; 7.2 «Завършване на проекта» (E.5) | Owner | 6.3 | Manuals; policy; warranties |

**Papers for the lighter permit** (ЗУТ чл. 147). They differ by branch, and the app does not mix them.
- **Sell, up to 1 MW added to an existing building** (ал. 1, т. 14): design decisions of an architect, a structural and an electrical engineer, and the connection data (ал. 2, т. 5, after ДВ 87/2025) (E+).
- **Own use, up to 5 MW** (ал. 1, т. 14а): design decisions of a structural and/or an electrical engineer, and the signed additional agreement; no architect is named (ал. 2 in the consolidation of 10.06.2025). ДВ 87/2025 moved the list to т. 6; our notes of that issue do not settle whether it now names an architect, so that point is U.
- An own-use roof up to 1 MW on an existing building may fit both points. So the step is a question to the chief architect, and no paper of the list is marked as missing before the answer.

U: fire rules for solar on roofs; tax on a household's surplus (accountant).

#### E.4.4 «Само присъединяване» (`CONNECTION`, built in 6.4)

For a landowner or designer who has not decided to build. **It can start at any stage:** the owner enters the papers already held, with their dates, and the clocks begin there. The other templates open it as a block.

**Questions:** technology; installed kW; connected kW; place (building or urban plot, land); which paper is the latest you hold; its date of receipt.

| Stage | Main steps | Who | Waits for | Papers |
|---|---|---|---|---|
| 1 «Имот и права» | 1.1 «Право да се строи, или предварителен договор с нотариална заверка на подписите» (Наредба № 6, чл. 49, ал. 2); 1.2 «Актуална скица»; 1.3 «Към кой оператор» (over 10 MW: ЕСО) | Owner, notary | | Title or contract; sketch |
| 2 «Искане за проучване» | 2.1 «Месечен график на производството по етапи»; 2.2 «Искане, с входящ номер»; 2.3 «Пропуски отстранени» (**C-03**); 2.4 «Допълнителни данни» (C-20) | Owner, designer | 1 | Stamped request; notice and cure |
| 3 «Становище» | 3.1 «Съгласуване с ЕСО» (C-21, C-22); 3.2 «Становище получено» (C-04) (**write the day of receipt**); 3.3 «Прочетени: цена, място, дял за усилване на мрежата, срок» | Operator, owner | 2.3 | **Становище** |
| 4 «Гаранция» | 4.1 «Сума и вид: депозит или банкова»; 4.2 «Гаранцията е дадена» (**C-05a or b**) | Owner, bank | 3.2 | Receipt or bank guarantee |
| 5 «Предварителен договор» | 5.1 «Искане» (**C-06a or b**); 5.2 «Получен е текстът на предварителния договор» (C-07); 5.3 «Върнат подписан» (**C-10a**) | Owner, operator | 4.2 | **Preliminary contract**, both signatures |
| 6 «Съгласуван инвестиционен проект и разрешение» | 6.1 «Инвестиционният проект е подаден за съгласуване» (C-23, C-24); 6.2 «Поправен инвестиционен проект» (**C-25**); 6.3 «Разрешение за строеж в сила» | Designer, operator, municipality | 5.3 | Agreed design; permit |
| 7 «Договор за присъединяване» | 7.1 «Искане» (**C-08**); 7.2 «Получен е текстът на договора за присъединяване» (C-09); 7.3 «Върнат подписан» (**C-10b**) | Owner, operator | 6.1, 6.3 | **Connection contract** |
| 8 «Край или продължение» | «Спиране» (what comes back, E.6) or «Продължаване като строеж», which adds stages and keeps the project, papers and clocks | Owner | any | Letter for the guarantee |

U (Q-26): whether a procedure can pass to a buyer or to another company.

#### E.4.5 Outline «Нова наземна фотоволтаична централа» (`NEW_BUILD`, ground, legal steps in 10.1)

Until 10.1 only the clocks marked V count days; planning, land, environment and building steps show text. First question: **is it up to 1 MW beside an existing building?** Then the lighter permit of ЗУТ чл. 147, ал. 1, т. 14 may apply (E+).

| Stage | Main steps | Who | Waits for | Papers |
|---|---|---|---|---|
| 1 «Място и идея» | Land category and irrigation (solar only on non-irrigated land of category 7 to 10 or uncategorised, except for own needs, ЗОЗЗ чл. 23, ал. 3) (E); first look at the grid; site check (10.2) | Owner, designer | | Sketch; land category certificate |
| 2 «Права върху имота» | Purchase, building right or notarised preliminary contract | Owner, notary | 1 | Deed or contract |
| 3 «Присъединяване: становище и гаранция» | E.4.4 stages 2 to 5 | Owner, operator | 2 | Становище; guarantee; preliminary contract |
| 4 «План, земя и околна среда» | «Въпрос до РИОСВ» (ЗООС thresholds and terms U); permission, draft and approval of the plan (L-02 to L-04); minister's opinion (L-01); «Въпрос: нужна ли е площадка след Решение № 3/2025 на Конституционния съд» (U); change of use (L-05 to L-09) | Designer, municipality, РИОСВ, minister, «Земеделие» | 2; advice: do not pay for the plan before the становище | Environmental act; **plan in force**; opinion; **certificate** |
| 5 «Инвестиционен проект и разрешение» | Visa; design; fire opinion (categories 1 to 3); supervisor's report; design agreed with the operator (C-23 to C-25); on farmland the humus layer taken off and kept or used, which ЗОЗЗ чл. 26 asks for **before** the permit is issued (E; «Въпрос до общината: как се доказва»); permit (B-01 to B-03) | Designer, supervisor, fire service, municipality | 4; 3 | Approved design; **permit in force** |
| 6 «Договори и поръчки» | Connection contract (**C-08**, **C-10b**); builder and supervisor with written contracts and valid insurance (B-07); equipment | Owner | 5 | Contracts; policies |
| 7 «Строителство» | Opening of the site; structure, cables, inverters, transformer; connection built by the operator or, by agreement, by the owner (Наредба № 6, чл. 62) (V); protocols (their numbers U); as-built drawings | Builder, supervisor, operator | 6 | Protocols; delivery notes; as-built set |
| 8 «Изпитвания» | Connection energised; own switchgear; access, transmission and balancing contracts; **switched in parallel for the 72-hour test**; test held; report | Installer, operator, trader | 7 | Чл. 66 pack; signed test protocol |
| 9 «Въвеждане в експлоатация» | Supervisor's final report; technical passport; use permit (B-09, no date; B-10 only on a preferential contract); regular parallel work (C-18) | Supervisor, ДНСК, operator | 8 | **Use permit** |
| 10 «Предаване» | E.5; first paid month | Owner | 9 | |

**The race to show:** stages 4 and 5 must end inside the two years of C-08, and the corrected design is due 30 days earlier (C-25). An interrupted 72-hour test is not marked as passed; whether it starts again is the operator's answer (U). «Първи kWh» is a nice day, never the commissioning date.

#### E.4.6 Outline «Вятърен парк» (`NEW_BUILD`, wind, legal steps in 10.1)

As E.4.5, with these changes.

| Stage | Difference | Who | Papers | Status |
|---|---|---|---|---|
| 1 | «Измерване на вятъра» before design; distance to houses on a map, **no verdict** (500 m and noise limits not read) | Owner, wind consultant | Measurement report | Practice; law U |
| 3 | Становище holds **9 months** from the guarantee (C-06b); preliminary contract **3 years** (C-08). Priority zones are for wind; projects outside them are allowed (ЗЕВИ чл. 5) | Operator | as E.4.4 | V |
| 4 | Birds and bats study; aviation and defence opinions; the farmland limit by category in чл. 23, ал. 3 names solar | Consultants, authorities | Studies; opinions | U |
| 5 | Turbine type and foundation design; road and crane route | Designer, maker | Design; route permits | U |
| 7 | Foundations and curing; tower, nacelle, blades; lifting only below the maker's wind limit | Builder, crane firm, maker | Concrete reports; lifting plan; bolt protocols | Practice |
| 8 | The maker's own commissioning before the 72-hour test | Maker | Maker's certificate | Practice |
| 10 | Turbines as `Equipment` (8.1), maker's service contract, aviation lights | Owner | Service contract | |

### E.5 From project to plant

«Завърши проекта» and «Прекрати проекта» exist since 6.1: a preview, then one transaction. 6.4 adds the legal clocks and the task for the guarantee. 6.8 adds the handover to the plant, kept in `ProjectHandover`, to the same «Завърши проекта»; a second press returns the first result. Equipment, warranties by serial number and maintenance plans join as further parts of the same action in 7.1 and 7.4, or in 6.8 if those were built first.

| Project | Result | Paper needed |
|---|---|---|
| New plant, or a roof that has no `Plant` yet | A new `Plant` | Commissioning paper. **Refused without it.** For an own-use roof the owner names the paper, because which one counts is U |
| Battery, replacement, extension | New dated rows on the existing plant. **Never a second plant** | The paper of the route; where none is due (`NOTICE_ONLY`), the owner writes the reason for the date, and the plant keeps its old commissioning date |
| Grid connection alone | No plant. A later project can start from it | Signed contract or agreement |
| Given up, «Прекрати проекта» | No plant. Clocks that wait, run or are paused are closed as `NOT_NEEDED` with the person's reason (6.4) | A reason and a day; open tasks are cancelled, except «Да се поиска гаранцията» while a guarantee is still held |

**Four dates, never merged**

| Date | Field of `Project` | From which paper | Used for |
|---|---|---|---|
| «Под напрежение за изпитвания» | `energisedForTestsOn` | Operator's act or letter | Start of test energy |
| «Край на 72-часовата проба» | `test72EndedOn` | Signed test protocol | Installer's payment stage, if the contract says so |
| **«Въвеждане в експлоатация»** | `commissionedOn` | Use permit or certificate (ЗУТ); outside that route the operator's **констативен протокол**; own use without export: the paper named in the additional agreement (which one is U) | `Plant.commissionedOn`, regime, levies, warranties of works |
| «Редовна експлоатация» | `regularOperationOn` | Operator's confirmation (C-18) | Expected output, first full month |

| What is made | From | If it is missing |
|---|---|---|
| `Plant`, or new `PlantCapacity` rows | Project answers, connection contract | Installed and connected kW are typed and confirmed |
| `PlantRegime`, dated | Commissioning date, kW, price contract; for commissioned works also `installedKwBefore` and `worksCommissionedOn` (2.1, 6.8) | Regime «неизвестен»; rates that need it are not calculated |
| `MeteringPoint` | Access or connection contract | Made without its code, with a task to find it: no comparison and no meter data until then |
| `StorageUnit`; `Equipment` (joins in 7.1): old closed, new opened, history kept | Delivery steps: serial, maker, importer, day placed on the market (waste duty) | Listed as «без сериен номер», not blocked |
| Warranties | Works: from commissioning (ЗУТ чл. 160) (E+), minimum lengths U. Products: the date and length in their own contract | Row «срокът не е въведен» |
| `Duty` rows | 4.1, by regime, kW and technology | Unverified rules: text, no date |
| Trade contracts as drafts; reminders for access, trade, balancing, service, insurance, land | End, last day for notice, price change | Contract listed as «без въведена крайна дата» |
| `MaintenancePlan` (7.4) | Maker's manual or contract, with its source | None invented |
| `Document` links | By reference, never copied; as-built set goes to 7.7 | Missing required papers listed before confirming |
| Open defects | The same `WorkItem` gets the plant, leaves the project and its stage, and keeps number, history and `originProjectId`; it can become a work order in 7.2 | Counted in the preview |
| Legal clocks | Met or ended with a paper. After «Завърши проекта» the others go on in «Срокове», unless a person closes one as «вече не е нужен» (`NOT_NEEDED`) with a reason | A running ENDS clock is named first in the preview |
| Guarantee | State «Предстои да се внесе», «Дадена», «Прихваната», «Освободена», «Върната», with the day | Stays open as a task «Да се поиска гаранцията» |
| Costs | Stay with the project; totals go to the plant as investment | |

After it the project is read-only, except that a running clock can be met, a guarantee recorded as set off, released or returned, and the day of regular operation filled in. The preview names the outside people whose access ends.

### E.6 The guarantee, with arithmetic

Rate `R1` = 25,565 EUR per MW (ЗЕВИ чл. 29, ал. 1); `R2` = 25,564.59 (Наредба № 6, чл. 57а). Both are dated `RegulatoryValue` rows. Calculate in kW and whole cents, half a cent up (our rule; the texts give none). Costs and prices marked * are invented for the example.

| # | Case | Calculation | Guarantee, EUR |
|---|---|---|---|
| 1 | New plant, connected 800 kW | 0.8 × 25,565 | **20,452.00** |
| 2 | New plant, connected 1 MW, installed 1.3 MW | 1.0 × 25,565. **Connected counts**; 33,234.50 would be wrong | **25,565.00** |
| 3 | Connected 2.5 MW | 2.5 × 25,565 | **63,912.50** |
| 4 | Repowering: installed 1,000 to 1,400 kW (+40%), connected stays 1,000 | чл. 29, ал. 5 | **0** |
| 5 | Repowering: the same, connected 1,000 to 1,300 kW | The act says "connected capacity of the future plant": 1.3 × 25,565 = **33,234.50**. If only the rise counted: 0.3 × 25,565 = 7,669.50 | Show both, **ask the operator** |
| 6 | Battery, connected 1,000 to 1,500 kW | 0.5 × 25,564.59 = 12,782.295 | **12,782.30**, on the rise by the text itself |
| 7 | Battery or added panels, connected unchanged | ЗЕВИ чл. 26б; ЗЕ чл. 116, ал. 11 | **0** |
| 8 | Own use; notice up to 10.8 kW | ЗЕВИ чл. 25а; чл. 29, ал. 5 | **0** |

**What happens to it** (case 1, 20,452.00 given)

| Event | Rule | Result |
|---|---|---|
| Procedure ends, no agreed costs | Returned (чл. 29, ал. 2) | 20,452.00 back |
| Procedure ends, costs of 1,200.00* agreed **in writing** and unpaid | Less those costs | 19,252.00 back |
| Connected, connection price 14,300.00* unpaid | The operator **may** set off, up to the smaller | 14,300.00 set off, 6,152.00 released, 0 to pay |
| Connected, connection price 31,000.00* unpaid | same | 20,452.00 set off, 10,548.00 to pay |

So agree no cost in writing without reading what it does to the guarantee: the step «Гаранция» says this.

For a battery the operator may agree to release part of the guarantee already when the connection contract is signed, if the sum is plainly out of proportion to the expected connection price (Наредба № 6, чл. 57а, ал. 4) (V). The app offers it as a question to the operator and promises nothing.

**Days.** Становище received 13.03.2027: C-05a gives 13.06.2027, a Sunday. The screen shows «до 13.06.2027 (неделя). Направете го до петък, 11.06.2027». Guarantee given 10.05.2027: C-06a gives 10.08.2027, wind (C-06b) 10.02.2028.

**In the money of the project.** A deposit is a `CostEntry` of kind `DEPOSIT`, and its return is `DEPOSIT_RETURN`. It appears in the block «Гаранции» (6.6) as «Внесена гаранция», never inside the cost of the plant. A bank guarantee stands there as «Банкова гаранция» and blocks no cash; its fee is a cost. When part is set off, that part becomes payment of the connection price, once. VAT on the connection price is for the accountant.

### E.7 Standard budget lines

Order on the screen. `B` battery (`STORAGE`), `R` replacement, `O` roof, `G` grid only (`CONNECTION`), `N` new ground plant, `W` wind (both `NEW_BUILD`). `EXTENSION` takes the lines of R, `OTHER` starts with none. Each line is a `BudgetLine` with a first plan, a current plan and an agreed sum, all typed; invoiced, paid and expected final are calculated (6.6). **No line carries a typical amount: we have no source for one.**

| Key | Line | Used in | Note |
|---|---|---|---|
| `LAND` | «Земя или право на строеж» | G N W | Rent after start is a cost of the plant |
| `SURVEY` | «Проучвания и измервания» | all | Wind measurement, geology, roof structure |
| `PLAN_ENV` | «ПУП и околна среда» | N W | |
| `LAND_FEE` | «Такса за промяна на предназначението» | N W | Set by the authority (L-07) |
| `DESIGN` | «Проектиране» | B R O G N W | |
| `FEES` | «Държавни и общински такси» | all | Renewed permit: half the fee (B-06) |
| `SUPERVISION` | «Строителен надзор» | B R N W | |
| `GUARANTEE` | «Гаранция за присъединяване» | B R O G N W | **Not a cost and not a `BudgetLine`**: the guarantee block of 6.6, shown in this place, E.6 |
| `GRID_PRICE` | «Цена за присъединяване» | B R O G N W | Forecast in the становище, final in the contract |
| `GRID_SHARE` | «Дял за усилване на мрежата» | G N W | By the ratio in the становище; paid in full in advance, part may come back within 10 years (Наредба № 6, чл. 55, ал. 3) (V) |
| `MODULES` | «Панели» / «Турбини» | R O N W | |
| `INVERTERS` | «Инвертори» | B R O N | |
| `STORAGE` | «Батерия и преобразувател» | B | Capacity guarantee in the contract |
| `STRUCTURE` | «Конструкция и основи» | B R O N W | |
| `SUBSTATION` | «Трансформатор и уредби» | B R N W | |
| `CABLES` | «Кабели и табла» | B R O N W | |
| `CIVIL` | «Изкопи, пътища, ограда» | B N W | |
| `LABOUR` | «Монтаж» | all but G | |
| `TRANSPORT` | «Транспорт и кран» | B R N W | |
| `TELEMETRY` | «Телемеханика и дистанционно управление» | B R N W | Duty above 200 kW (ЗЕВИ чл. 30, ал. 4) (V) |
| `SECURITY` | «Охрана и камери» | N W | |
| `FIRE` | «Пожарна безопасност» | B O N W | Requirements U |
| `TESTS` | «Изпитвания и въвеждане» | all but G | |
| `INSURANCE` | «Застраховки» | all | |
| `WASTE` | «Демонтаж и отпадъци» | B R O | Scrap sold: credit note |
| `ADVICE` | «Адвокат, счетоводител, нотариус, банка» | all | Includes the fee of a bank guarantee |
| `RESERVE` | «Резерв» | all | Percent typed by the owner, no default |
| `REFUND` | «Очаквани възстановени суми» | R | A typed expectation, shown apart. It never lowers the expected final cost. Money back from a supplier becomes a `CREDIT_NOTE` on the line it concerns; how an insurer's payment is recorded is for the accountant |

Lost production during a stop is an **estimate beside the budget**, marked «Оценка», never a `CostEntry`. Household prices with VAT and company prices without are never added together: the project has one VAT setting and each entry keeps net, VAT and gross.

### E.8 Open, with the person who can close it

Where Annex A.12 holds the question for the lawyer, its number is given. The questions to operators are in the letter of 0.4, the questions to the lawyer in the project table of 0.5.

| Question | Whom to ask | Until then |
|---|---|---|
| Which of the three battery texts an operator applies (Q-18) | Each distribution operator, in writing; lawyer | All three texts, no date |
| Wind: 9 months in the act against 3 in the ordinance (Q-18) | Lawyer | The act, with a note |
| Small set up to 10.8 kW: do the 20 days to use the становище and the 30 days to connect of the ordinance (чл. 57 and 65) still apply, when ЗЕВИ чл. 26, ал. 15 excludes its general procedure (Q-18) | Lawyer; each distribution operator | C-13b and C-13c as text, no date |
| Guarantee base for repowering with more connected capacity (Q-24) | Operator, lawyer | Both sums |
| C-06c: one year for repowering without a guarantee (Q-24) | Operator, lawyer | Text only; advise asking at once |
| Installed over +50% with unchanged connected; more connected with the same installed | Operator | «Писмен въпрос» |
| Roof up to 30 kW that sells a surplus: is there a preliminary contract (Q-25) | Operator, lawyer | Both ways shown |
| Own-use set up to 10.8 kW, not three-phase: notice of чл. 26, ал. 15 or agreement of чл. 25а | Operator | Both ways shown |
| How the terms of the contact point run beside the operator's (Q-25); which municipalities run one | Lawyer; each municipality | Both sets shown; dates of the «график» count |
| When an inverter swap needs commissioning, for the 90% rule (Q-21) | Lawyer | Warning before ordering |
| Does the day of the event count; from which day the 14 days of M-02 run; periods that end on a holiday; first day of the preliminary contract's 2 or 3 years (Q-22) | Lawyer | Day shown, never extended; years from signing |
| ЗУТ in one current consolidated text; ЗОЗЗ after ДВ 95/2025 (Q-23) | Lawyer | E+ and E: no date |
| Humus taken off before the permit is issued: what proves it | Municipality | A question step |
| Category, permit and fire distances of a battery; fire rules for a roof | Municipality, fire service | Steps are questions |
| Which design decisions the lighter permit asks for on an own-use roof, after ДВ 87/2025 (ЗУТ чл. 147, ал. 2, т. 5 and 6) | Chief architect; lawyer | A question step |
| Consent of the other owners for a roof on a block (Q-30) | Lawyer | A question step |
| Which paper proves the start of an own-use roof | Operator | The owner names the paper |
| ЗООС thresholds; site approval after Decision 3/2025; wind distance, noise, aviation, birds (Q-19) | РИОСВ, lawyer, before 10.1 | Text only |
| ДНСК's own term for market plants; minimum warranties of works (Q-26); protocol numbers | Supervisor, lawyer | No date, no length |
| Transfer of a procedure to a buyer (Q-26); interrupted 72-hour test | Operator, lawyer | Text only |

**Sources read:** ЗЕВИ (17.11.2026), ЗЕ (17.11.2026), Наредба № 6 (14.04.2026), ЗУТ (consolidated 10.06.2025, with ДВ 87/2025, 99/2026, 117/2026), ЗОЗЗ (consolidated 19.08.2025, with ДВ 55/2026), the energy ministry's notice on чл. 24б.
