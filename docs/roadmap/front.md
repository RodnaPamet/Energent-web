# Energent: roadmap for a mobile app for solar and wind producers

Written 31 December 2026; product name and repositories set by the owner the same day. The document is in English, with law names and screen words in Bulgarian. **The product itself is Bulgarian**: Bulgarian is its default language everywhere, English is an option.

Three things shape it:

- **The lead feature compares the broker with the free market**: what the trader paid for the plant's own energy, against what that energy was worth (Phase 3).
- **Producers run their projects in it**, with Islestone's project functions turned towards energy: legal clocks, connection papers, guarantees and the handover to a running plant (Phase 6).
- **It is made in Bulgarian for the Bulgarian market.** A missing translation can never put English in front of a Bulgarian user.

## 1. How to use this document

- Phases run in order. Sub-phases inside a phase may run in parallel where section 9 says so.
- Every sub-phase has a **prompt** you can paste into a coding session. Put the **global preamble** (section 7) in front of every prompt. Sub-phase 0.1 copies this document into the server repository (`docs/roadmap/` and `docs/annexes/`) and makes the preamble its `CLAUDE.md`; 1.4 does the same for the phone repository, whose sessions read the roadmap in the server repository. From then on you paste only the sub-phase prompt.
- Every phase ends with a **hardening gate** (H0 to H11) with its own prompt. The next phase may start before the gate closes, but nothing from a phase reaches paying users until its gate is closed. Some gates close in parts, so finished work does not wait for work that has nothing to do with it: H3 in two halves (H3a lets pilot producers in), and H9, H10 and H11 by the parts named in their phases.
- Sizes are relative: S is one pull request, M is two or three, L is four or more.
- "Unverified" next to a fact means it rests on a search summary or could not be read at its source. Do not build on it before checking.
- This is research, not legal or tax advice. Sub-phase 0.5 gets the points that matter signed off by a lawyer and a tax adviser.

## 2. The plan on one page

| Phase | What a producer can do after it | Gate |
|---|---|---|
| 0 Groundwork | Nothing yet. We hold real contracts, real meter files, the price licence and a calculation proved on paper | H0 |
| 1 Platform | Sign in, set up a company, see an empty but real app from TestFlight | H1 |
| 2 Plants, meters and prices | See their plant, today's and tomorrow's prices, negative-price warnings, and their own metered energy | H2 |
| **3 Broker against the free market** | **See, in EUR and EUR/MWh, what the broker paid against what the same energy was worth, why they differ, and what to ask** | H3a, H3b |
| 4 Duties, documents and launch | Never miss a filing, keep every permit, subscribe. **Public launch** | H4 |
| 5 Monitoring | See live output and be called when an inverter stops | H5 |
| **6 Projects** | **Run a battery, a replacement, a grid connection or a new plant from the phone: what holds it up, who we wait for, which right expires.** With 6.5 to 6.8 also what it costs, outside people, and the bank report | H6 |
| 7 Maintenance and field work | Send a technician, who works offline and leaves proof | H7 |
| 8 Wind | Get turbine-level output, power curve and availability | H8 |
| 9 Forecasts, balancing and batteries | See tomorrow's output and income, and whether a battery pays | H9 |
| 10 New plants, offers and the assistant | Check a site, follow a new ground-mounted plant or wind farm, collect trader offers, ask questions | H10 |
| 11 Control, gateway and openness | Let the app limit output at negative prices, safely | H11 |

Wind producers use the app from Phase 2: plants, prices, contracts, the comparison and duties work the same for both. Phase 8 adds what only turbines need. It starts only when a wind owner has agreed to give twelve months of turbine data and the availability clause (0.2). An estimate made from a monthly total alone is weak for wind.

**Public launch** is Phases 1 to 3 plus 4.1, 4.2, 4.3 and 4.7. Filings, support schemes, VAT and the bridge from Agrent (4.4, 4.5, 4.6, 4.8) follow behind switches.

If the plan must be cut, keep Phases 0 to 4. They are a complete product. Phases 5 to 7 keep customers; 8 to 11 widen the market. In Phase 6 the first release is 6.1 to 6.4; the rest follows if the interviews show that producers have projects open.

## 3. What the research found

1. **The comparison is wanted now, and nobody neutral offers it.** Bulgarian baseload day-ahead prices rose from 111.74 EUR/MWh in July 2026 to 252.85 in November, and averaged 369.29 on 1 to 10 December ([КЕВР draft of 14.12.2026](https://www.dker.bg/uploads/_CGCalendar/2026/pr_res_VEI_14122026.pdf)). In the regulator's June 2026 proceedings producers said quarterly contracts got them about 45 EUR/MWh. That is their claim, not a finding. We found monitoring tools, price apps and trader portals, but no neutral check of a producer's contract. Our searches do not prove there is none.
2. **The comparison is easy to get wrong.** In the regulator's simulation of a group of large plants, solar would have earned 65.68 EUR/MWh in 2025 against a baseload average of 106.90; wind 107.32. Compared with the average, every solar trader looks like a thief. The fair figure multiplies the plant's own metered energy by the price of the same quarter-hour.
3. **The price data can be bought legally and cheaply.** The exchange sells market data by API with the right to show it to customers for EUR 3,070 a year from 1 January 2027 ([IBEX tariff](https://ibex.bg/download/ibex-ead-tariff-in-force-from-1-1-2027/)). Copying it from the website for a commercial app is forbidden ([terms](https://ibex.bg/legal-terms-3/)).
4. **The meter data is the producer's by right.** Under ЗЕ чл. 120, ал. 9 a producer with a remotely read meter gets permanent 15-minute access, free, within 30 days of asking ([ЗЕ, consolidated 17.11.2026](https://www.dker.bg/uploads/normative_docs/zakon_za_energetikata_17112026.pdf)). The app writes the request.
5. **The rules differ by plant.** Capacity (30, 50, 200 and 500 kW; 1, 10 and 20 MW), commissioning date and support type decide what a producer owes, may sell and must file. So rules are dated data with a citation, never code.
6. **2027 brings a new monthly duty.** Producers above 1 MW declare and pay a contribution on revenue above a cap by the 15th of each month (2027 budget act, ДВ 115/2026). We did not find the act that sets the cap.
7. **Agrent already has the hard parts of the shell**: native sign-in, offline work, push, charts, documents, scanning, tasks, weather, price screens and a delivery pipeline. None of the four repositories contains anything about live solar or wind production or electricity prices.
8. **Islestone has the project engine, and its maintained copy already speaks Bulgarian.** Tasks, stages, templates, waiting on others, dates that explain a delay, guests, files, checklists and a library of electrical checks exist. The copy inside `inflect-compliance` has later fixes and all 6,856 texts in Bulgarian; Islestone itself is English only. It lacks what an energy project lives by: rights that end on a legal date, money, and the handover to a running plant. Phase 6 adds those.
9. **Open source covers the engineering, not the money.** pvlib, windpowerlib and OpenOA can be used. Several popular projects cannot: ThingsBoard now has a limited licence, and the best-known Huawei, IEC-104 and IEC 61850 libraries are AGPL or GPL. We found no open-source tool that checks a trader's settlement.

## 4. Product principles

1. **Neutral.** The app takes no trader's side and, at launch, no trader's money. It shows the months a fixed price won as well as the months it lost.
2. **Every figure explains itself.** Source, time, period, coverage and status are one tap away. A figure we cannot support is refused with a reason, never guessed.
3. **Estimate, preliminary and final never look alike.**
4. **The meter decides, not the inverter.** Inverter energy is for alarms and early figures. Money uses the commercial meter.
5. **Rules are data.** Every threshold, levy, premium and deadline has a date range, an act and a verification status.
6. **Bulgarian first, made for a phone in the sun**, with gloves, weak signal and large text.
7. **Look before touch.** The app reads plants until Phase 11, and control may never be built.
8. **The producer's data stays the producer's.** Contracts and prices are never shown to a trader or another producer without consent.
9. **Prepare, don't pretend.** The app prepares filings and letters. The person checks, signs and sends.

## 5. From Agrent to energy

| Agrent does this for a farmer | The energy app does this for a producer | Phase |
|---|---|---|
| Стопанство, blocks and parcels on a map | Company, plants and metering points on a map | 2.1 |
| «Тенденции»: one trustworthy price per crop | Day-ahead prices today and tomorrow, negative-price warnings | 2.4 |
| Contract compared with the market price | Broker compared with the free market, by quarter-hour | 3 |
| Calculator and costs | Income, levies and cash flow per plant | 3.3, 9.4 |
| Invoice scan, table import | Trader statement and meter file import | 2.5, 3.5 |
| Дневник (spray diary) with PDF | Operations log, curtailment log, monthly report | 3.8, 5.8, 7.2 |
| Support-scheme and law reminders | Duty engine and filings | 4.1, 4.4 |
| ЕПОРД notices: app prepares, person submits | АУЕР and ФСЕС filings prepared the same way | 4.4 |
| Machines with telematics | Inverters, turbines and loggers | 5, 7 |
| Vegetation index: which field is behind | Expected against actual output: which inverter is behind | 5.7 |
| Tasks and the mechanisator's one-screen app | Work orders and the technician's app | 7.2, 7.3 |
| Cost entries and invoice scan | Project budget and costs | 6.6 |
| Inventory and lots | Equipment register and spare parts | 7.1 |
| Weather | Sun, wind at hub height, expected output | 5.7, 9.1 |
| Борса listings and messages | Trader offer board and messages | 10.3, 10.4 |
| Insurance enquiry | Installer, insurance and finance enquiries | 10.5 |
| Assistant | Assistant with energy tools | 10.6 |
| Cadastre | Site check for a new plant | 10.2 |

**From Islestone to energy projects**

| Islestone does this for any team | The energy app does this for a producer | Where |
|---|---|---|
| Projects and work items | «Проекти» and «Задачи»: battery, replacement, connection, own-use roof, new plant | 6.1, 6.2 |
| Project and item templates | Ready-made energy projects with stages, roles and required papers | 6.3, Annex E |
| Due dates, milestones | Stages, and legal clocks that show which right ends and when | 6.4 |
| "Waiting on", dependencies, why-late | «Чакаме», «Какво ни държи», an expected finish that explains itself | 6.1, 6.5 |
| Project guests and firms | Installer, designer, supervisor and bank, each seeing only what is shared | 6.7 |
| Status reports | «Доклад за проекта» as a PDF for a bank or partner | 6.8 |
| Checklists with evidence and sign-off | Commissioning, inspection and maintenance checklists | 7.4 |
| Electrical design library, equipment, IEC 62446-1 pack | As-built tables, checks and documentation of the plant | 7.7 |
| Timeline and drawing canvas | An optional project desk on the web | 6.9 |
| Cycles, points, goals, workload, timesheets, wiki pages, Jira import | Left out. They serve software teams | 6, leave-out list |

## 6. Architecture

- **Two new repositories.** `energent-web` (Next.js, Prisma, Postgres, BullMQ) is started from an allow-list of Agrent's platform files. `energent-ios` (SwiftUI) is started from Agrent iOS's neutral folders, kept in local Swift packages.
- **Why not inside Agrent.** Its tenant is a farm, its tab bar is full, and plant telemetry would load the live farm database. **Why not on top of Islestone.** It has no phone app or phone sign-in and carries much that a plant owner never needs. We take its project engine, reduced and reshaped for energy (Phase 6), its checklists (7.4) and its electrical library (7.7), all from the maintained copy in `inflect-compliance`. **Why not a fork.** Most of the code would be deleted, and Agrent has paid that price once already.
- **The server calculates, the phone shows.** Money and energy use exact numbers on the server. The phone never recomputes a figure.
- **A separate machine in the EU.** The present Agrent server is shared with another product and is too small for telemetry.
- **A small Python service** from Phase 5 for solar and wind models. It has no database access and no internet access.
- **One list of tasks.** Project steps and maintenance jobs are the same kind of record, so a person has one place to look.
- **iPhone only at first.** Android users can manage people and company data in a browser and receive e-mails. They have no producer screens until O13 is decided; the interviews of 0.2 ask who uses which phone.

## 7. Global preamble

Put this in front of every prompt.

> You are building **Energent**, a Bulgarian iPhone app and its server for owners of solar and wind plants. Repositories: `energent-web` (Next.js, TypeScript, Prisma, Postgres, Valkey, BullMQ) and `energent-ios` (SwiftUI, iOS 17, Swift 6). Reference repositories, read only: `agri-saas`, `agrent-ios`, `islestone`, `inflect-compliance`.
>
> **Before you write code**, read this roadmap's sub-phase, `docs/adr/`, the `docs/hardening/` files of earlier phases and the code you will touch. If the task contradicts an ADR, a law note or what you find in the code, stop and say so. Do not guess a legal rule, a price, a file format or a vendor's API: read its source, or ask.
>
> **Rules that always hold**
> 1. *Tenancy.* Every company-owned table has `companyId`, row-level security that the app role cannot bypass, a `companyId`-leading index and a two-company test. A record of another company is a 404.
> 2. *Layers.* Route: parse and call. Usecase: rules. Policy: who may. Repository: queries. Each privileged route names its permission literally; a refusal is audited.
> 3. *Numbers.* Money, prices and energy are exact decimals or integers, never floating point. Units are in the name (`kwh`, `eurPerMwh`). Round for a person only where a figure is shown or printed (ADR 0003), and test the rounding.
> 4. *Time.* Store UTC interval starts with their length. Show Europe/Sofia. The exchange day is Central European Time. Test days with 92, 96 and 100 quarter-hours.
> 5. *Missing is not zero.* Zero and negative prices are real values. A missing value is stored as missing, lowers coverage and is shown.
> 6. *Status.* A result is an estimate, preliminary or final, and says so. A new input makes a new version; the old one is kept.
> 7. *Rules as data.* Levies, premiums, caps, thresholds and deadlines are dated rows with an act, a gazette reference and a verification status. None is written in code. An unverified rule is never shown as fact.
> 8. *Data licences.* Each external series carries its licence and whether it may be shown or passed on. The API refuses what the licence does not allow. Never scrape ibex.bg.
> 9. *Open source.* Inside our code and images, only licences on the allow-list of Annex C.11; an exception needs an accepted ADR. Never GPL or AGPL, with two exceptions that run unmodified in their own containers: PostGIS and ClamAV. Versions pinned, licence gate green, a `PROVENANCE.md` row for each file ported from another repository.
> 10. *Read only.* Nothing sends a command to a plant before Phase 11.
> 11. *Secrets.* Vendor, meter-portal and account credentials are encrypted per company, never logged, never in a URL we control, never on the phone.
> 12. *Privacy.* No names, addresses, plant locations or contract terms in logs, analytics, crash reports or push text. A push carries an id; the phone may add a label the owner chose. Test fixtures are synthetic.
> 13. *Messages to others.* Code that writes to a trader, an authority, a vendor or a customer ships switched off. The owner makes the first real send.
> 14. *Language.* Bulgarian is the default and the fallback in the app, on the server, on signed-out pages, in e-mails, notifications, errors, PDFs and exports. English is a complete second language the user may choose. Write the Bulgarian text first. A missing Bulgarian string fails the build. Use the roadmap's vocabulary. Never say or suggest that a trader cheats or owes money because of a market comparison.
> 15. *Phone.* Every screen handles loading, empty, stale, offline, refused and error states, works at the largest text size and with VoiceOver, and shows how old its data is. Every request goes through the shared client with its contract version.
> 16. *Contract between the repositories.* The server's OpenAPI file is the contract. A new or changed route is documented, listed in the route inventory and checked for breaking changes in the same pull request.
> 17. *Tests.* Ship tests that fail when the behaviour breaks. Do not skip, weaken or delete a failing test; find the cause.
> 18. *People's work.* Never report a trial, interview, call or measurement on a real phone or plant that you did not perform. Prepare the script and an empty form, and list it as open.
> 19. *One list of tasks.* Project steps and work orders are both `WorkItem`. Never build a second task, comment or cost table.
> 20. *Small pull requests.* For a sub-phase of size M or L, first propose how you will split it into pull requests, each of which works and is tested alone. Wait for the answer, build the first one and stop.
> 21. *Plans.* A feature that only paying customers get adds its row to the plan table of 4.7 and asks `entitlementsOf`, never the plan's name.
>
> **When you finish**, report: what was built, what was not, tests run with their results, facts you could not verify, decisions you made that the owner should confirm, and new follow-up issues. Update the docs that your change made wrong.

## 8. Dates that drive the plan

| Date | What | Where | Can the app serve it? |
|---|---|---|---|
| 1 Jan 2027 | New IBEX tariff; VAT threshold EUR 60,000; possible new КЕВР premiums (adoption not confirmed) | 0.3, 4.6, 3.3 | No. Known before the first contract with the exchange |
| 1 Jan 2027 | According to a notice of the Energy Ministry (not an act, so unverified), land opinions issued in 2026 are valid only to 31 December 2026, and pending farmland conversions may need new ones | 6.4, 10.2 | No. Tell producers you know now to ask the ministry or АУЕР (Annex E, L-01) |
| 15 Feb 2027, then monthly | First declaration of the 2027 contribution for producers above 1 MW (January sales) | 3.3, 4.4 | Not the first ones. If a pilot above 1 MW needs it, prepare the figures by hand with the program of 0.6 and the pilot's tax adviser. The last month is declared by 15 January 2028 |
| 18 Feb 2027 | Battery passport for new industrial batteries above 2 kWh | 7.1, 9.6 | Later, as a document field |
| About May 2027 | By-laws should be aligned with the November 2026 changes to ЗЕВИ | 4.1, 6.4 | A review of the rule table |
| 1 Jul each year | Regulator's new prices and premiums | 3.3 | Yes, as new dated values |
| 1 Jul 2027 | НАП ordinance on e-invoicing due | 4.6 | Watch |
| 11 Dec 2027 | Cyber Resilience Act applies in full; incident and vulnerability reporting already applies | H4, 11.6 | 11.6 starts right after H4 |
| 30 Jun 2028 | E-invoice receiving address declared by those registered on 1 Jan 2028 | 4.6 | Yes |
| 1 Jul 2028 | Structured e-invoices; self-billed producers report to НАП within 5 days | 4.6 | Yes |

## 9. Order and parallel work

- **Start on day one, in parallel:** 0.2 (interviews and samples), 0.3 (price licence) and 0.4 (vendor paperwork). They wait on other people, and everything later waits on them.
- **Phase 1:** 1.1 and 1.4 side by side; 1.7 can start with 1.1. The server half of 1.2 follows 1.1. The server parts of 1.3 follow 1.1, its phone parts follow 1.4. 1.5 follows 1.4. The phone half of 1.2 follows 1.3 and 1.5. 1.6 needs 1.3, the server half of 1.2 and, for the phone, 1.5. 1.8 comes after 1.5 and 1.6.
- **2.2 comes before 2.3, 2.5 and 2.7.** 2.4 follows 2.3. 2.6 depends only on 2.1.
- **Phase 3 is a chain:** 3.1, 3.2, 3.3, then 3.4 and H3a. 3.5 can run beside 3.2. 3.6 needs 3.2 and 3.5. 3.7 and 3.8 come last.
- **The day counter of 3.7 is a step of its own.** Whichever of 3.7 and 4.1 starts earlier builds it, in the place 3.7 names. The other one uses it.
- **Phase 4:** 4.1 to 4.3 can run beside Phase 3. 4.4 to 4.6 need 3.3 and 4.1. 4.8 waits for O1 and a release of Agrent.
- **Phase 6** starts after H4 and can run beside Phase 5. Inside it: 6.1, then 6.2 beside 6.3, then 6.4. The paper templates (6.3a) need no code and can start as soon as you have the reviewers. 6.5 needs 6.3 and reads the clocks of 6.4; 6.6 needs 6.1 and 3.5; 6.7 comes after 6.2 and 6.6; 6.8 after 6.4 and 6.6.
- **Phase 7** needs 6.1 to 6.4. Alarms as work orders need 5.6, and lost-energy estimates need 5.7; until then both are entered by hand or left out.
- **Phase 8** needs 5.1, 5.6, 5.7, 5.8, 7.1 and 7.2, and a wind owner with data.
- **Phase 9** needs 5.7; wind forecasts also need 8.2. **9.5 (does a battery pay) may come first**, right after 5.7 and 6.3, with its own part of the gate, H9a. 9.7 is built only when enough comparable plants exist.
- **Phase 10** needs Phase 3 and 4.3. First come 10.6 (assistant), 10.2 (site check) and 10.5 for installers and service firms. 10.1 also needs 6.3, 6.4, 6.8 and the lawyer's reading of the building, land and environment laws. 10.4 (messages) is built only if the offer board is used.
- **Phase 11:** 11.1 and 11.2 need H5, H9 and O12. 11.3 needs H5. 11.4 needs H4. 11.5 follows 0.2 and H4. 11.6 starts after H4 and ends before 11 December 2027.
- **Shortest path to the comparison in a producer's hands:** 0.2, 0.3, the levy and access-price rows of 0.5, 0.6, H0, Phase 1, H1, then 2.1, 2.2, 2.3, 2.5 and 2.7 with their H2 checks, 3.1 to 3.4, and H3a. That is a TestFlight pilot, not a public release.

## 10. What only the owner can decide

Defaults are proposals. "Before" names the first step that is blocked without an answer.

| No | Decision | Proposed default | Before |
|---|---|---|---|
| O1 | Name and brand, app identifier, domain | **Name decided: Energent.** Still open: the web domain, the app identifier (`bg.energent.app` proposed) and a trade mark search. A Canadian energy company holds ENERGENT in the United States for software among other things; we have not checked the Bulgarian and EU registers | First TestFlight upload (1.4) |
| O2 | The "free market, net" reference route | A standard coordinator whose fee the user can edit; direct membership of the exchange as a second route | 3.2 |
| O3 | Prices and plans | Free plan with prices, one plant and one full month compared; paid plan EUR 9 to 15 per plant per month, sold in the App Store as steps of 1, 2, 3, 5 and 10 plants, larger portfolios by invoice. A proposal, not a market fact | 4.7 |
| O4 | No money from traders at launch | Yes, to stay neutral | 4.7 |
| O5 | Sign-in | Apple, Google, passkeys, and an e-mail link | 1.3 |
| O6 | Hosting provider and size, in the EU | A separate machine or managed Postgres | 1.7 |
| O7 | Who are the 10 to 15 interviewed producers and the 3 pilots | One pilot with wind, one above 1 MW, one with a project open | 0.2 |
| O8 | Lawyer and tax adviser | None proposed | 0.5 |
| O9 | Commercial weather plan | Annex C compares them | 5.7 |
| O10 | Whether Agrent iOS later moves to the shared packages | Later | after 1.4 |
| O11 | Order of the second wave of inverter makers | After the interviews | 5.4 |
| O12 | Whether control of plants is ever built | Decide after H9 | 11.1 |
| O13 | Native Android | Decide with the interview answers, and again at 11.5 | 7.3 at the latest |
| O14 | Smallest group for the benchmark | 10 plants from at least 5 companies | 9.7 |
| O15 | SMS and voice provider for alarms | None proposed | 5.6 |
| O16 | May a company have a project and no plant? | Yes | 6.1 |
| O17 | Three web pages for outside people, although the web is otherwise small | Yes | 6.7 |
| O18 | Which project templates ship first | Battery, replacement and repowering, own-use roof, grid connection, a plain new plant | 6.3 |
| O19 | Projects in the paid plan, outside people free; a company with projects and no plant pays for one place | Yes to all three | 6.2 |
| O20 | Who sees project money | Owner, administrator, accountant. Never a viewer, technician or guest | 6.6 |
| O21 | Installers who run projects for many clients as customers | Not now; they are guests or partners | after 6.7 |
| O22 | The web project desk with timeline and drawing editor, whose drawing tool shows its maker's watermark | After the interviews | 6.9 |
| O23 | Provider that delivers our e-mail (sign-in links, invitations, alarms, partner mail) | None proposed. It must process in the EU, under signed data terms | 1.3 |
| O24 | Provider of the AI model that reads statements and invoices and answers questions | None proposed. Same conditions, plus no training on our customers' data; without it statements are typed by hand | 3.5 |

## 11. Words

The screen word is Bulgarian. The code name is English. Use no others for these things. A word that is missing here is added here first, then used.

**How the app speaks.** Buttons and menu actions use the short form: «Добави централа», «Започни проект». Whole sentences to the person use «Вие»: «Добавете договора, за да обясним остатъка.» One action has one verb everywhere.

| Screen | Code | Meaning |
|---|---|---|
| Дружество | `Company` | The customer: one legal entity or natural person |
| Централа | `Plant` | One solar or wind plant, or a stand-alone battery (9.6) |
| Точка на измерване | `MeteringPoint` | Where the commercial meter sits |
| Търговец | `Trader` | The licensed trader the user calls "broker"; usually also the balancing coordinator |
| Договор, Оферта | `TradeContract`, `TradeOffer` | What is signed, what is offered |
| Отчет от търговеца | `TraderStatement` | The trader's monthly settlement. «Отчет» is used for nothing else |
| Пазарна стойност | market value | The plant's own energy times the price of each quarter-hour |
| Получено | received | What the trader's statement pays |
| По договор | contract value | What the contract formula gives |
| Свободен пазар, нето | free market, net | Market value less the realistic cost of getting there |
| Разлика, необяснено | gap, unexplained | Market value less received, and the part no cause explains |
| Несъответствие в отчета | statement difference | Contract value less received. Only this may lead to a question to the trader |
| Оценка, Предварително, Окончателно | `ESTIMATE`, `PRELIMINARY`, `FINAL` | How far a figure can be trusted |
| Задължение | `Duty` | Something the law asks of the plant's owner |
| Срок по закон | `ProjectClock` | A term set by law inside a project, ours or the operator's |
| Проект, Етап | `Project`, `ProjectStage` | A piece of work with an end, and its parts |
| Задача | `WorkItem` | Every task, in a project or on a plant. A maintenance job adds a `WorkOrder` |
| Чакаме, Какво ни държи | waiting on, cause of delay | Who we wait for, and what holds the finish |
| Външен участник, Фирма | `ProjectGuest`, `Firm` | A person let into one project; an entry in the address book |
| Доклад за проекта | `ProjectReport` | The PDF for a bank or partner |
| Аларма, Ограничение | `Alarm`, `CurtailmentEvent` | A fault that needs a person; output limited on purpose |
| Месечна справка | `MonthlyReport` | Our own monthly summary for the owner. Never «отчет» |
| Сравнение | the comparison | The tab with broker against free market |
| Срокове | deadlines | Every date from duties, documents, contracts, projects and work, in one list |
| Документи | `Document` | Permits, contracts and papers, each once |
| Връзки | connections | Links to inverter makers, loggers and meters |
| След вноските | after levies | The same comparison after statutory contributions |
| Частично | coverage below 98% | Part of the period has no data. Only the covered part is shown, and no gap |
| Непроизведена енергия | unproduced energy | What the plant did not make, by cause. Never «загуби» |
| Данни за модела | `PlantModel` | Tilt, direction and equipment, used to estimate expected output |
| Дневник на дейностите | work history | Finished work on a plant, for the monthly summary and for export |
| Премия и гаранции за произход | premium and guarantees of origin | Support income, kept apart from the market comparison |
| Инвестиционен проект | technical design | The designer's papers for a building permit. «Проект» alone is always our `Project` |
| Изисква внимание | needs attention | The first block of «Начало» |
| Силна светлина | high-contrast theme | For reading outdoors. Not «Слънце», which would read as weather |

Never on a screen: «работен елемент», "critical path", "the trader owes", "the trader cheats", or the name of a source repository.

## 12. Money and stop rules

The one yearly cost we know exactly is the exchange licence with the right to show data: EUR 3,070 without VAT. At EUR 15 per plant per month it takes 18 paying plants to cover it, at EUR 9 it takes 29, before Apple's share, VAT and everything else. Quotes are still needed for hosting, the weather plan, the lawyer and tax adviser, SMS, e-mail delivery, the AI model, and an outside security test. 0.2 also asks АУЕР and the three grid operators how many plants there are by size, because we did not find it.

Stop, or change the plan, if any of these is true at H0:

1. The exchange refuses in writing to let figures derived from its prices be shown to customers.
2. Fewer than five of the interviewed producers would pay the lowest price (the number is a proposal; set yours before the interviews).
3. Fewer than three producers give a usable meter file, a contract and a statement.
