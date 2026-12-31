## Phase 0: Groundwork

**Goal.** Nothing for a producer yet. At the end we hold signed architecture decisions, real contracts, statements and meter files from pilot producers, a price licence with written answers about derived figures, vendor and operator paperwork under way, a law register checked by advisers, a calculation that reproduces real statements, and enough answers from producers to decide whether to go on. **Depends on.** Nothing. 0.2, 0.3 and 0.4 start on day one because they wait on other people; 0.1 and 0.5 start beside them. **Not in this phase.** No app, no database, no server code, no live price feed. No letter, form or enquiry is sent by an agent: agents draft, the owner reads, signs and sends. Everything a producer, a trader or an authority will read is written in Bulgarian first.

**Where the work lives.** Sub-phase 0.1 creates the repository `energent-web` with documents only: `docs/adr/`, `docs/decisions.md`, `docs/hardening/`, `docs/roadmap/`, `docs/annexes/` and `groundwork/`. Sub-phase 1.1 adds the code to the same repository. Real contracts, statements and meter files never enter Git. They sit in the **pilot vault**: an encrypted folder in the EU, held by the owner, with an access list. The repository holds only pseudonyms (`P01`, `P02`), file hashes and column descriptions.

**What only the owner can do:** accept the ADRs and the O-decisions (0.1); recruit producers and hold the interviews (0.2); sign with the exchange (0.3); open vendor accounts and send letters (0.4); engage the lawyer and the tax adviser (0.5); accept the proof (0.6); decide after the three stop rules whether to go on (H0). One more record, on third-party licence exceptions, is written and accepted in 1.1, because it needs the first install.

#### 0.1 Decisions and architecture records (S)

- **Why:** every later prompt says "read `docs/adr/`". Until the records exist, each coding session decides the same things again and differently. Islestone's repository shows the format working: 22 numbered records with one index and a status line.
- **Source:**
  - `islestone: docs/adr/README.md` (pattern: index, status rules, template)
  - `islestone: docs/adr/0006-vocabulary.md` (pattern: a vocabulary table with banned words)
  - `islestone: PROVENANCE.md` (pattern: source repository, path and commit for each ported file)
  - `agri-saas: docs/adr/0001-product-identity.md` (read: why a wholesale fork was paid for twice)
  - `agri-saas: docs/runbooks/db-runtime-role.md` (read: why the running app must not use a database superuser)
- **Build:** the repository skeleton, this roadmap itself (its front part and every phase copied to `docs/roadmap/`, the five annexes to `docs/annexes/`), a `CLAUDE.md` that names those paths, `docs/decisions.md` with the owner decisions O1 to O24 (front section 10), `docs/vocabulary.md` with the word table (front section 11), and eight records. Later prompts say "read sub-phase 6.3" or "Annex B.5", so that text must be in the repository. From then on the copy in the repository is the one that is corrected, by pull request:

| No. | Title | Decision |
|---|---|---|
| 0001 | Architecture and repositories | Two new repositories, `energent-web` and `energent-ios`. The server starts from an allow-list of agri-saas platform files with a fresh squashed migration; the iOS app from the neutral folders of agrent-ios in local Swift packages. Not a module of Agrent, not built on a running Islestone, not a fork. Islestone's project functions are taken as reduced, energy-shaped code from the `pm` module of `inflect-compliance`, with its Bulgarian texts (Phase 6); project steps and maintenance jobs are one list of tasks. **Bulgarian is the default and the fallback language** of the app, the server, signed-out pages, e-mails, notifications, errors, PDFs, exports and the store page; English is a choice. The Dub-derived web UI files and Nucleo icons stay out, and so does tldraw, except in the web drawing editor of 6.9 if O22 allows it. A Python service for models from Phase 5, without database or internet access. Own machine in the EU |
| 0002 | Tenancy and roles | The tenant is a `Company` (one legal entity or person). A `Portfolio` groups companies. Roles OWNER, ADMIN, ACCOUNTANT, TECHNICIAN, VIEWER; `PartnerAccess` for an outside accountant or service firm; `ProjectGuest` (6.7) for a person let into one project only. Row-level security on every company-owned table, a runtime database role that cannot bypass it, a two-company test for each table |
| 0003 | Money and time | Market figures in EUR, ex VAT; invoices and costs keep net, VAT and gross apart. Exact decimals on the server, decimal text in JSON, never floating point. Energy in kWh, prices in EUR/MWh. UTC interval start plus length; Europe/Sofia on screen; the exchange day in Central European Time. A price from before 1 October 2025 is hourly, applied to its four quarters and marked as 60-minute. Amounts from before 2026 converted at 1.95583, original kept. Sums and products are never rounded; a quotient is rounded once (Annex B.10); amounts are rounded for a person only where they are shown or printed |
| 0004 | Interval store | Postgres 16, native partitions managed by pg_partman, monthly for intervals and weekly for raw telemetry, none for market prices, no TimescaleDB. Integer series key plus UTC start as the key. Meter values are versioned and carry a quality; the raw file stays. Licensed prices and figures derived from them live in separate tables. Raw telemetry has limited retention, 15-minute values are kept |
| 0005 | Price licence | Prices come from the exchange under its contract with redistribution right. Each series carries its licence and which uses are allowed (show, derive, notify, export, pass on), and the API refuses the rest. One server switch hides all licensed prices. No scraping of ibex.bg. ENTSO-E is not used for day-ahead prices |
| 0006 | Comparison method and wording | Market value uses the plant's own metered volumes, interval by interval. The gap splits into trader fee, balancing, price form, other named items and unexplained. Only contract value less received may lead to a question to the trader. Baseload average is context. Every result has a status and a coverage. The banned sentences are listed. Default route for "free market, net" is a coordinator with an editable fee (O2) |
| 0007 | Rules as data | Levies, premiums, caps, thresholds and deadlines are dated rows with act, article, gazette reference, legal state (`DRAFT_ACT`, `IN_FORCE`, `AWAITING_ACT`, `REPEALED`) and verification (`UNVERIFIED`, `READ_AT_SOURCE`, `CONFIRMED_BY_ADVISER`). A row that is `UNVERIFIED`, `AWAITING_ACT` or `DRAFT_ACT` never produces a figure or a deadline shown as fact. Duties of a company or plant and the legal clocks of a project share one rule table |
| 0008 | Read-only and the control ladder | Read only until Phase 11. Then three rungs: advise, assisted (a person confirms each command), automatic (an owner's rule with limits). Each rung needs its own gate. No command from a widget, Siri, a notification button or the assistant. A network operator's limit always wins. Control may never be built (O12) |

- **Prompt:** "Create the repository `energent-web` with documents only and write its first eight architecture records. Read this roadmap's front sections 3 to 12, sub-phase 0.1, `islestone: docs/adr/README.md`, `docs/adr/0006-vocabulary.md` and `PROVENANCE.md`, `agri-saas: docs/adr/0001-product-identity.md` and `docs/runbooks/db-runtime-role.md`. Create `docs/adr/README.md` (index, status rules, template) and `docs/adr/0001` to `0008` with the titles and decisions of the table in 0.1. Create `docs/decisions.md` from front section 10: O1 to O24 with default, status, date and the step each one blocks, then the proposed numbers the owner must confirm (the lowest price of stop rule 2 in front section 12, the starting numbers of 10.4). Create `docs/vocabulary.md` from front section 11: Bulgarian screen word, English code name, meaning, and the banned words with those of Annex B.13. Copy this roadmap unchanged: the front part and every phase to `docs/roadmap/`, one file each, split at the phase headings if it came as one text, and Annex A to E to `docs/annexes/`. Write `docs/roadmap/README.md`, which says in which file each sub-phase, gate and annex stands. Add an empty `PROVENANCE.md` with its instructions, `groundwork/README.md`, and `CLAUDE.md` made from the global preamble (front section 7) with one paragraph on top: a sub-phase, gate or front section named in a prompt is read in `docs/roadmap/`, an annex in `docs/annexes/`, a decision in `docs/adr/` and `docs/decisions.md`, a word in `docs/vocabulary.md`. Each record has: context with facts marked verified or unverified and their source; the options considered; the decision; consequences; what would change it. At most two pages per record. Every status is 'Proposed' until the owner accepts it in writing. Add `scripts/check-docs.mjs`, which fails when a record or a roadmap file is missing from its index, a status is not Proposed, Accepted or Superseded, a relative link is broken, or an O-number is used that `docs/decisions.md` does not list; add tests that break each rule and see the failure. Do not create application code, a server package, a database schema or a deployment file: 1.1 does that. Do not add decisions of your own; where the roadmap is silent, write an open question with a recommendation. Put no person's name, address or e-mail in the repository. Report the files written, every open question, every point where a record and the roadmap disagree, and the O-decisions that block 0.2, 0.5, 1.3, 1.4 and 1.7."
- **Done when:**
  - The owner has accepted all eight records and each says so with a date.
  - `docs/decisions.md` lists O1 to O24 with a default, a status and what each blocks, and the word table of front section 11 is in `docs/vocabulary.md` without a changed word.
  - The records say that Bulgarian is the default and fallback language, and that projects and maintenance share one list of tasks.
  - `docs/roadmap/` holds the front part and Phases 0 to 11, `docs/annexes/` Annex A to E, and `CLAUDE.md` names both paths. A new session that is given only the prompt of 1.1 finds sub-phase 1.1 and Annex D.
  - `scripts/check-docs.mjs` passes, and fails on each planted error.
  - The repository contains no application code and no personal data.

#### 0.2 Producer interviews, real contracts and statements (M)

- **Why:** no trader publishes its full terms and no meter export from the three distribution operators was seen. The formulas, the file layouts and the willingness to pay are guesses until real papers arrive. The research also found no 2026 evidence of traders refusing small plants or paying late; only producers can say. Three later choices also rest on these talks: how much of Phase 6 (projects) to build first, which phones the app must run on (O13), and whether Phase 8 (wind) can start.
- **Source:**
  - Annex B (the comparison method, so the interviewer knows what each paper is for) and Annex E.4 (the project templates, so the interviewer knows which steps to ask about)
  - `agri-saas: docs/compliance/records-of-processing.md` and `agri-saas: docs/compliance/dpia-social-features.md` (pattern for describing the processing of personal data)
- **Build:**
  - `groundwork/interviews/guide.bg.md`: a 45-minute guide, one page for the interviewer and one for the producer. Core questions:
    - «Как разбирате дали търговецът Ви плати правилно миналия месец?»
    - «Покажете ми последния отчет. Кое число гледате първо и кое не разбирате?»
    - «Как е определена цената в договора: фиксирана, борсова минус такса, процент от борсовата, с минимум?»
    - «Какво става при отрицателни цени? Кой спира централата и кой решава?»
    - «Кога изтича договорът и с какво предизвестие се прекратява?»
    - «Случвало ли се е търговец да откаже централата Ви или да закъснее с плащане?»
    - «Коя работа по централата е отворена сега: батерия, подмяна, присъединяване, покрив, нова централа? Какво я държи и кого чакате?»
    - «Кой подава документите, Вие или фирмата? Къде пазите разрешенията и договорите и кой документ сте търсили последно?»
    - «С какъв телефон работите Вие, счетоводителят и техникът?»
    - Last, about money: «Колко плащате днес за счетоводство, мониторинг и съвети за централата?» and then one concrete figure, the lowest price in O3: «Тази проверка струва 9 EUR на месец за централа. Бихте ли я взели от следващия месец и кой във фирмата решава?» The owner fixes the figure before the first interview. These answers are counted for stop rule 2 (H0).
  - Follow-ups that later sub-phases need: inverter and turbine makes and the portal used (5.2 to 5.4), who gets up at night when a plant stops (5.6), how photos and drawings reach the installer (6.7), who keeps the plan of a project and in what, and which tool the designer draws with (6.5, 6.9), whether an installer would type anything into a client's app (6.7), which reports a bank asks for (6.8).
  - `groundwork/interviews/consent.bg.md`: consent for the interview, and a separate one for documents.
  - `groundwork/interviews/recruitment.md`: 10 to 15 producers and 3 pilots (O7): one with a wind plant if one can be found, one above 1 MW, one with a project open. The mix must include plants of the lead group (200 kW to 1 MW), farmers who use Agrent, at least one plant in each distribution area (ЕРМ Запад, Електроразпределение Юг, Електроразпределение Север), one at or above 500 kW, one with a premium contract, one selling to the final supplier under the preferential regime, one wind owner, one accountant, one service firm and one installer. At least four different traders. Channels: Agrent's own customers, then accountants and installers, then the solar association БФА.
  - **People for the project templates (6.3).** Two owners with a battery or a replacement in preparation who agree to read the paper templates, and one practitioner for each template of O18: battery, replacement and repowering, own-use roof, grid connection, plain new plant. For the grid connection it is somebody who files such requests for a living. One practitioner may cover several. 0.2 finds them and records their agreement; 6.3 sends them the paper versions.
  - **For the wind owner:** also ask for twelve months of turbine data, the availability clause of the service contract, and a person who can answer questions. Without these Phase 8 does not start.
  - `groundwork/interviews/market.md`: the number of plants by technology and size band, asked of АУЕР and the three distribution operators in the letters of 0.4. We did not find it, and without it nobody can say how many customers there are.
  - `groundwork/samples/manifest.schema.json` and `manifest.json`: for each file a pseudonym, kind, period, operator or trader code, SHA-256, columns, time label, units, consent reference and deletion date.
  - The papers to ask for, per plant: contract with all annexes and general terms; the last 12 monthly statements and invoices, with at least one month that has negative prices and one with a clock change (March or October 2026); the operator's meter export for the same months; submitted schedules; the coordinator's imbalance allocation; levy declarations; inverter make and portal. Where a project is open: its budget table, one offer, and the operator's letters (6.4, 6.6).
  - `groundwork/samples/formats/`: one description per operator and per trader, plus a synthetic file with the same columns and invented values.
  - `groundwork/interviews/findings.md`: what changed in the plan, by O-number and sub-phase; the count of producers with a project open; the phones, as totals without names.
- **Law:** the coordinator must publish its general principles for sharing imbalances (ПТЕЕ чл. 58, ал. 1, т. 2) and the balancing contract must contain the method for sharing the group's imbalance (ПТЕЕ чл. 19, ал. 1): collect both. Verified. Whether a trader contract's confidentiality clause lets the producer show it to us is a question for the lawyer (0.5). The data-protection texts were not read in the research, so the lawyer approves the consent before the first file is taken.
- **Prompt:** "Prepare the producer interviews for Energent in the repository `energent-web`, folder `groundwork/`. Read sub-phase 0.2, Annex B, Annex E.4, the vocabulary page and ADR 0006. Write in plain Bulgarian for an owner of a 200 kW to 1 MW plant: `interviews/guide.bg.md` with the core questions and follow-ups of 0.2, about past behaviour rather than opinions. The only question about the future is the last one, on price, with the figure the owner has fixed. Keep it to 45 minutes and mark what may be skipped. Write `interviews/consent.bg.md` with two separate agreements, interview and documents: who receives the data, for what, where it is stored, that traders and other producers never see it, that names and meter codes become a pseudonym, whether an outside AI service may read a redacted copy (a separate tick, default no), how to withdraw, and a deletion date. Mark it 'за одобрение от адвокат'. Write `interviews/recruitment.md` with the required mix, the people for the project templates, an invitation text and a tracking table using pseudonyms only, and empty forms for `findings.md` and `market.md`. Define `samples/manifest.schema.json` and a validator that rejects a row without a consent reference or deletion date, and rejects free text that looks like an ЕИК, ЕГН, IBAN, e-mail, phone number or metering-point code; test each rejection. For each sample format the owner describes, write a page in `samples/formats/` (delimiter, encoding, header rows, time label at the start or the end of the interval, clock-change rows, units, sign, zero against missing) and a synthetic file. Do not open files from the pilot vault unless the owner gives you a redacted copy and the consent allows it. Commit no real value. Send no message, and never write up an interview that you did not receive. Report what is written, what the lawyer must approve, which formats are still unknown and which open questions of the roadmap the interviews can answer."
- **Done when:**
  - The consent text is approved by the lawyer before the first document is accepted.
  - At least 10 interviews are held and written up under pseudonyms.
  - At least 10 contracts, statements from at least 4 traders and one real meter export per distribution operator are in the vault, each with a manifest row.
  - 3 pilot producers have given 12 months of statements and matching meter data, or the shortfall is written down. One of the 3 has a wind plant, or it is recorded that no wind owner gave papers.
  - `findings.md` gives a proposal for O2 (the fees seen in real contracts), O3, O11, O13, O15, O18 and O22, the number of producers with a project open, the number who would pay the lowest price, and every contract form the model does not cover.
  - Two owners and one practitioner for each project template have agreed to read it, or the missing ones are named.
  - Nothing in the write-ups comes from an interview that no person held.

#### 0.3 The exchange's market-data contract (S)

- **Why:** the app cannot show an exchange price without it, and the price of the comparison itself depends on whether derived figures count as passing the data on. The exchange (БНЕБ) lists API access with redistribution right at EUR 3,070 a year ex VAT from 1 January 2027, without an initial fee; internal use costs EUR 1,230. Its website terms allow copying for personal, non-commercial use only.
- **Source:**
  - [service page](https://ibex.bg/data-provision-bg/), [tariff from 1.1.2027](https://ibex.bg/download/ibex-ead-tariff-in-force-from-1-1-2027/), [website terms](https://ibex.bg/legal-terms-3/)
  - `agri-saas: src/lib/market/restricted-sources.ts` (pattern: a commercial restriction held in code, not in a comment)
- **Build:** `groundwork/licences/ibex/` with the enquiry in Bulgarian, the contract's terms summarised clause by clause, `answers.md` (question, exact answer, date, who answered by role) and `permissions.json`, which 2.3 turns into its `DataLicence`. The questions:

| No. | Question | What it decides |
|---|---|---|
| 1 | May paying users, and free users, see every 15-minute day-ahead price in the app, the web app and a home-screen widget? | 2.4, the free tier |
| 2 | May a push message contain a price or name the hours with negative prices? | 2.4 alerts |
| 3 | Are figures computed from the prices (market value of a plant's energy, monthly average for its profile, gap in EUR) "data" under the contract? Does the ban on altering the data (Art. 15) touch hourly averages, time-zone conversion or rounding? | 3.2, 3.4, 9.7 |
| 4 | Art. 17 says recipients use the data only for their own needs. May a producer export a report with prices as PDF or CSV and give it to an accountant, a bank or the trader? | 3.6, 3.8 |
| 5 | May we keep history on our server and cache it on the phone? What happens to stored prices and to saved comparisons after termination? | ADR 0004, 2.3 |
| 6 | How far back can history be delivered, for day-ahead, intraday auctions and continuous intraday averages, and in which resolution before 1 October 2025? Which endpoint gives quarter-hours? The public specification shows hourly examples only (Annex C.10) | 2.3, 3.7 |
| 7 | Do market-data customers get the interface of the [public specification](https://ibex.bg/cascade-api/docs/)? Which clock do its time stamps use, how do days with 92 and 100 quarter-hours look, and is `priceEur` always in euro? Request limits, publication time, corrections, test environment, outage notice | 2.3 |
| 8 | Required attribution text and use of the exchange's name or logo | 2.4 |
| 9 | May the public API of 11.4 and the assistant of 10.6 quote prices? | 10.6, 11.4 |
| 10 | Which legal entity signs, and does the contract cover a second app of the same owner? | O1 |
| 11 | The 10-year term, one month's notice, price changes and payment for part of a year | the owner's decision |
| 12 | May the data be used during development and a closed pilot, before the public release? | 0.6, H3a |
| 13 | May we keep and quote the monthly averages published on the exchange's website, as test values and in help texts? Until a yes we use only averages printed in КЕВР's acts | H2, Annex C.10 |

- **Law:** the exchange claims the rights of a database maker and allows other extraction only with its express consent (its copyright notice, verified). ENTSO-E's day-ahead prices are reported not to be on its free re-use list (unverified: second-party quotations only), so they are not a fallback.
- **Prompt:** "Prepare the exchange's market-data licence file in `energent-web`, folder `groundwork/licences/ibex/`. Read sub-phase 0.3, ADR 0005, ADR 0006 and the three exchange pages linked in 0.3; if a page or PDF cannot be opened, say so and use only what is quoted in this roadmap. Write `enquiry.bg.md`, a one-page letter to the exchange that describes the product in four sentences (an app in which a producer compares what the trader paid with the day-ahead value of the producer's own energy), asks for the contract with redistribution right, and attaches the thirteen questions of 0.3 as a numbered Bulgarian table with an empty answer column. Give two concrete examples with invented numbers: a push text and a monthly report line. Write `contract-notes.md` with a row per clause of the contract text when the owner supplies it: clause, what it requires, which sub-phase must obey it, open point. Read by us in the contract text linked from the exchange's service page (see Annex C); to be compared with the contract the owner receives and confirmed by the exchange in writing: Art. 15 no editing or altering of the data; Art. 16 making it available to the public is allowed; Art. 17 recipients use it only for their own needs and may not pass it on, edit or disclose it; Art. 30 tariff changes at 7 days' notice; Art. 33 a ten-year term; Art. 35 one month's notice. Write `answers.md` and a schema for `permissions.json` with one entry per use: display to subscribers, display to free users, widget, push, derived figures, export, cached history, use after termination, attribution text, public API, assistant. Values are `ALLOWED`, `FORBIDDEN`, `ASKED` or `UNCLEAR`, each with the answer's date. Add a check that treats everything except `ALLOWED` as not allowed. Write `fallbacks.md`: what the product does if derived figures, push or export are refused. Do not send the letter, do not call or download any exchange interface, do not copy prices from the website. Report the unanswered questions and which sub-phases each one blocks."
- **Done when:**
  - The contract is signed by the right legal entity, or the owner has written down why not and what is blocked.
  - Questions 1 to 5 and 12 have written answers.
  - `permissions.json` validates and has no use marked `ALLOWED` without a dated answer or clause.
  - The attribution text is recorded.

#### 0.4 Vendor and network-operator paperwork (S)

- **Why:** accounts, approvals and data-access requests have waiting times outside our control, and Phases 2 and 5 stop without them. A producer's request for meter access alone may take 30 days.
- **Source:**
  - Annex A (metering rights) and Annex C (vendor interfaces and which open-source clients may only be read)
  - `agri-saas: src/lib/regulatory/epord-notice.ts` (pattern: the app prepares a text, the person submits it)
  - `inflect-compliance: docs/sub-processors.md` (pattern: a register of outside services)
- **Build:** `groundwork/letters/` and `groundwork/vendors/`:
  - **Meter access for each pilot producer** (signed by the producer): permanent remote access at 15 minutes or finer; plus history. Where the meter is not remotely read and the plant is above 50 kW, the paid meter replacement.
  - **Our own letter to the three distribution operators:** export layout, whether the time label marks the start or the end of the interval, clock-change days, units, corrections, how a missing value is shown, whether an authorised third party may collect the data, whether an interface exists. The same letter, or a second one, asks the project questions only an operator can answer (Annex E.8), and how many solar and wind plants it has connected by size band (0.2; the same count is asked of АУЕР):
    - Which text do you apply to a battery behind an unchanged connected capacity: ЗЕВИ чл. 26б, Наредба № 6 чл. 49б, or ЗЕ чл. 116, ал. 11? Which form and which term?
    - Repowering with more connected capacity: is the guarantee due on the whole capacity or on the rise? Without a guarantee, until when may the connection contract be asked for?
    - Installed capacity up by more than half with unchanged connected capacity, and more connected capacity with the same installed: which procedure?
    - A roof up to 30 kW that sells its surplus: is there a preliminary contract?
    - An own-use set up to 10.8 kW that is not three-phase: the notice of ЗЕВИ чл. 26, ал. 15 or the agreement of чл. 25а? Do the 20 days to use the становище and the 30 days to connect of Наредба № 6 (чл. 57 and 65) still apply to such a set?
    - An own-use roof: which paper proves that it has started to work?
    - Does an interrupted 72-hour test start again? Can a procedure pass to a buyer?
  - **Letter to ЕСО:** whether the single web system of ЗЕ чл. 120, ал. 10 works for producers on the distribution grid, the same project questions, and the current access form. It also asks for written permission to reuse data from ЕСО's website, for which we found no terms (Annex C.10), with one answer for each set:
    - the public register of coordinators: may we store it whole, show name, ЕИК and status in the app, and how often may we refresh it (2.1, 3.1)?
    - the published imbalance prices: may we store them, compute with them and show them to paying users (9.3)?
    - generation by type: the same question. No sub-phase needs it yet, so nothing waits for this answer.
    - which source line should stand beside the data?

    The answers go to `groundwork/licences/eso/answers.md`: set, exact answer, date, who answered by role. Until a yes, 2.1 holds only the traders met in 0.2, and 9.3 takes imbalance prices from the producer's own statement.
  - **Vendor files**, one per maker: route to access, documents needed, scopes (read only), limits, cost, who applies, status, date asked. Huawei and Sungrow first; SMA, Solis, Growatt, Deye/Solarman, GoodWe, SolarEdge and the logger makers prepared but sent after O11.
  - **Data Act request template** for a maker that refuses or delays, in Bulgarian and English.
  - `letters/tracker.md`: every request with date sent, legal deadline, answer, next step.
  - `groundwork/forms/`: the official forms of АУЕР, ФСЕС (5% and 2027), НСИ and the network operators, each as obtained, with address, date and fingerprint. We hold none. The owner can start collecting today; 4.4 needs them.
  - `groundwork/costs.md`: the yearly fixed costs, each with its offer or "offer needed": exchange licence (EUR 3,070), hosting (O6), weather plan (O9), SMS and voice (O15), e-mail delivery (O23), AI model (O24), lawyer and tax adviser (O8), an outside security test. H0 reads it.
- **Law:**
  - ЗЕ чл. 120, ал. 9: any producer whose meter is read remotely by settlement period may ask for permanent access at intervals of 15 minutes or less; the operator gives it free within 30 days. Ал. 5: above 50 kW the producer may demand such a meter and pays for it. Verified.
  - Правила за измерване на количеството електрическа енергия, чл. 37, ал. 2: operators keep past data for 5 years. Verified (text of July 2021). It supports a request for history; it does not itself promise delivery.
  - The answers to the project questions are the operator's practice, not law. They are stored with their date and shown as what that operator said (Annex E.2).
  - Regulation (EU) 2023/2854: Art. 4(1) and 5(1) give the user, or someone acting for the user, the device data; Art. 9(4) limits what a small recipient can be charged to cost; Art. 7(1) exempts products of small makers. Verified. It gives data, not control.
- **Prompt:** "Prepare the network-operator and vendor paperwork in `energent-web`, folders `groundwork/letters/`, `groundwork/vendors/` and `groundwork/forms/`. Read sub-phase 0.4, Annex A.7, Annex C.10, Annex E.2 and E.8, and ADR 0008. Write in Bulgarian, as templates with named fields and no real data: a request by a producer for permanent 15-minute remote access under чл. 120, ал. 9 ЗЕ with a request for the stored history; a request for meter replacement under чл. 120, ал. 5 ЗЕ; a power of attorney limited to receiving meter data; a letter from us to each distribution operator with the format questions, the project questions and the plant count of 0.4; a letter to АУЕР for the same count; a letter to ЕСО with its questions in 0.4, where the reuse of the register of coordinators, of the imbalance prices and of generation by type are three separate questions, each with its own answer line, and an empty `groundwork/licences/eso/answers.md`; a Data Act request to an equipment maker, also in English. Each cites only the articles given in 0.4 and carries the line 'за проверка от адвокат'. For each vendor write one page: who can apply, documents, read-only permissions to ask for, limits, cost, waiting step, what is unverified. For Huawei, first find out from an official notice whether European accounts have moved from FusionSolar to EnergyOrb and which host serves the northbound interface; our only evidence is a search summary. For SolarEdge, plan for the V2 interface only. Never ask for a control permission. Never write a producer's password, code seed or token anywhere; the ЕСО interface puts credentials in the address, so owner-uploaded files come first. Build `letters/tracker.md`, `groundwork/costs.md`, and a small script that computes the 30-day date and lists overdue requests, with tests across a month end and a leap day. In `forms/` list the official forms to obtain and where to ask; never redraw one from memory. Do not submit forms, create accounts, ask for offers or send letters. Report which pages you could not open, what each vendor still needs from the owner, and which requests should go first."
- **Done when:**
  - Every pilot producer has a signed meter request sent, with its date in the tracker.
  - The three distribution operators have received the format and project questions, ЕСО the project questions and the three reuse questions (register of coordinators, imbalance prices, generation by type), and АУЕР the question about plant numbers.
  - `costs.md` names every yearly cost with an offer or as still missing, and `forms/` lists which official forms are in hand.
  - Huawei and Sungrow applications are filed, with read-only permissions, and the Huawei host question has an official answer or is marked open.
  - No credential appears in the repository.

#### 0.5 Legal opinions and the law register (M)

- **Why:** the rules changed several times in 2025 and 2026 and depend on capacity, commissioning date and regime. Our own first reading of the 5% contribution missed the exemption for plants commissioned after 1 January 2021. A wrong levy turns an honest trader into a suspect, so rules enter the product only from a register that says where each one was read and who confirmed it.
- **Source:**
  - Annex A (all law points with their status), Annex E.2, E.3 and E.8 (the routes, legal clocks and open questions of a project); consolidated texts of 17.11.2026 linked from [КЕВР](https://www.dker.bg/bg/za-kevr/normativka-baza/zakoni-3.html)
  - `agri-saas: src/lib/regulatory/bg-land-rules.ts` (pattern: every number with its order, date and address)
  - `agri-saas: src/app-layer/jobs/source-document-watch.ts` (pattern: notice when a cited document changes)
  - `inflect-compliance: src/lib/erp/payroll/rulesets.ts` (pattern: a shipped rule set is never edited, and says it was not reviewed)
- **Build:** `groundwork/law/`:
  - `register/acts.json`, `register/values.json`, `register/duties.json`, their schemas and a checker. They become the seed of `RegulatoryValue` (2.1, extended in 3.3) and `DutyRule` (4.1 imports the company and plant rows, 6.4 the project rows).
  - First values: access price for solar and wind 2.72 EUR/MWh from 1.7.2026 (КЕВР Ц-13/2026); the 5% ФСЕС contribution with its exemption (ЗЕ чл. 36е); forecast prices of Ц-8/2026 for 1.7.2026 to 30.6.2027 (solar 70.10, wind 114.56 EUR/MWh); the КЕВР draft of 14.12.2026 as `DRAFT_ACT`; the branches of the 2027 contribution above 1 MW (Annex A.6), the cap of ordinary producers `AWAITING_ACT`; VAT thresholds of EUR 60,000, 70,000 and 75,000; every threshold of Annex A.3 with the rule it triggers, and the commissioning dates 1.1.2019 and 1.1.2021 as conditions; the two guarantee values of Annex E.6, 25,565 EUR per MW and, for storage, 25,564.59 EUR per MW of the rise.
  - First rules: the duties of Annex A.8, with the storage rows D-38 to D-40 (written out in 9.6, which loads them), and the project clocks of Annex E.3. C-28 to C-30 are not seeded a second time: they are D-14 and D-13. Annex E rows marked V start as `READ_AT_SOURCE`; rows marked E+, E or U start as `UNVERIFIED` and give text without a date.
  - `questions-lawyer.bg.md`, `questions-tax.bg.md`, `opinions/` (one file per question, named after its id, such as `opinions/Q-22.md`, with the answer, its date, its scope and who answered by role; an answer that settles only part of a question says which part is still open) and `watch.md` (pages to re-check and how often).

The questions keep the ids of Annex A.12, so that each answer finds its place. A question without an id gets the next free one in Annex A.12 before it is sent.

| For the lawyer | For the tax adviser |
|---|---|
| Q-01: does the comparison, a letter to the trader or a list of offers need a licence (ЗЕ чл. 39), or make us an organised marketplace or a broker under REMIT? What do we answer for as publisher when our staff type in a trader's conditions (10.3)? | Q-05: is the 5% contribution due on the price before or after the trader's fee, when the fee is netted or invoiced apart? Is a plant commissioned on 1.1.2021 itself exempt? |
| Q-03: may a producer show us a contract with a confidentiality clause? Is our consent text sufficient? | Q-12: self-billing by the trader: today's conditions, and the producer's 5-day report to НАП from 1.7.2028 |
| Q-02: which statements about a trader are safe, and may a trader be named in a report the producer forwards? | Q-13: when does a natural person with a small plant owe income tax, insurance and VAT registration? The opinions we found are search summaries (unverified) |
| Q-04: the 2027 contribution: sale through a coordinator, "for each deal", the formulas, plant or company, and who declares | Q-04, tax side: is the contribution deductible in full, and how is it shown beside the trader's own contribution? |
| Q-06: curtailment: ЗЕВИ чл. 30, ал. 3 and ЗЕ чл. 72 to 74 against Regulation (EU) 2019/943, Art. 13(7) | Q-14: excise on solar and wind electricity after 30.6.2025 (unverified in the research) |
| Q-08: where does help with a fixed price, a floor or a long contract end and investment advice begin? | Depreciation of panels, batteries and turbines |
| Q-11, Q-15: do ЗЕ чл. 37 and 38 reports apply below 20 MW in practice? Must a producer of 10 MW or less that sells through a coordinator register under REMIT? | What an accountant needs in the monthly export |
| Q-07: templates: meter request, power of attorney, Data Act request, terms of use | VAT on the connection price, and a guarantee that is set off against it |
| Q-10, Q-20: which plants kept a preferential route after 6 March 2015; which safety tests and papers an owner must keep | |
| Q-09, Q-17: our own duties: Cyber Resilience Act, Data Act Art. 6, data protection, consumer withdrawal | |
| Q-27, before Phase 9: does energy from a battery behind the plant count toward the producer's own 2027 contribution? How does charging from the grid affect the premium, the preferential price and the guarantees of origin? May a stand-alone battery set off a negative month? May an own-use site have a battery (ЗЕ чл. 90а, ал. 2, т. 1 against ЗЕВИ чл. 18а, ал. 2, т. 2)? | |
| Q-29, before 9.6: is the producer's own access contract enough for a battery behind the plant (D-39)? From where on does a stand-alone battery trade and need a licence (D-40)? Which general duties of plants, such as D-16 and D-29, bind its operator? | |
| Q-28, before 10.5: does passing an enquiry to an insurer or a lender make us an intermediary, without a commission and with one? Would we need a registration? | |

**Project law, for the lawyer** (Annex A.12 and E.8). None of it blocks Phases 1 to 5. Without an answer the app shows the text and no date.

| Question | What it decides |
|---|---|
| Q-23: do the ЗУТ periods marked E+ in Annex E.3 stand in one current consolidated text? Do the ЗОЗЗ periods marked E stand after ДВ 95/2025? | Which building and land clocks may count days (6.4, 10.1) |
| Q-22: how is a period counted: does the day of the event count, what happens when it ends on a holiday, from which day do the 2 years (wind 3) of the preliminary contract run, and from which day the 14 days to complete a file at the contact point (row M-02 of Annex E.3)? | Every date in 6.4 |
| Q-18: the act gives wind 9 months to ask for the preliminary contract, the ordinance still says 3. Which text governs a battery with unchanged connected capacity: ЗЕВИ чл. 26б, Наредба № 6 чл. 49б or ЗЕ чл. 116, ал. 11? Do the 20 days to use the становище and the 30 days to connect of the ordinance (чл. 57 and 65) still apply to a small set up to 10.8 kW, when ЗЕВИ чл. 26, ал. 15 excludes its general procedure? | The clocks of 6.4, the first step of the battery template (6.3) |
| Q-24: repowering: does the right to ask for the connection contract last one year when no guarantee is due (Наредба № 6, чл. 57)? Is the guarantee on the whole connected capacity or on the rise (ЗЕВИ чл. 29)? | 6.4, the guarantee in 6.6 |
| Q-21: when does a swap of inverters or panels count as a reconstruction or modernisation that must be commissioned, so that only 90% of the old net specific production keeps the preferential price (ЗЕВИ чл. 31, ал. 14)? | The warning before an order (6.3, 7.1) |
| Q-25: may a roof up to 30 kW that sells its surplus skip the preliminary contract (ЗЕВИ чл. 29, ал. 2 against чл. 26, ал. 6)? How do the terms of the one contact point (чл. 22) run beside the operator's? | The routes of 6.4 |
| Q-26: can a connection procedure pass to a buyer or another company? Is there a term for ДНСК's use permit for a plant that sells on the market? Which minimum warranties do building works carry? | 6.4, the handover in 6.8 |
| Q-30: which consent of the other owners does a roof plant on a block need? | A step of the roof template (6.3); until then it is a question |
| Q-19, before 10.1 only: ЗООС thresholds, site approval after Decision № 3/2025 of the Constitutional Court, wind distance, noise and aviation height | 10.1, 8.4, 10.2 |

More questions arrive from later work and go into the same file: complaint after a refused meter request (2.6), location of technicians (7.3), how long to keep turbine data (8.1), share-alike weather data and the status of official texts (Annex C.10), a price benchmark among producers (9.7, Q-16), enquiries to insurers and lenders (10.5, Q-28).

- **Law:** the register is the law section. Every row names act, article, paragraph, gazette issue and address.
- **Prompt:** "Build the law register and the adviser question lists in `energent-web`, folder `groundwork/law/`. Read sub-phase 0.5, the duty rows of 9.6, Annex A, Annex E.1 to E.3, E.6 and E.8, ADR 0007, `agri-saas: src/lib/regulatory/bg-land-rules.ts` and `inflect-compliance: src/lib/erp/payroll/rulesets.ts`. Define JSON schemas for `acts`, `values` and `duties`. A value row has: key, amount as decimal text, unit, valid from and to, conditions (technology, kW range, commissioning date range, regime), act, article, paragraph, gazette reference, address, short quotation, legal state and verification as in ADR 0007, date checked, checked by role. A duty row adds scope (`COMPANY`, `PLANT`, `PROJECT`), who acts, trigger, deadline rule, recipient and consequence; a project row also names the starting document, whether its date or the day of receipt counts, days or months, what pauses it, and the document that meets it. Seed the values and rules named in 0.5 under their annex ids. Put `PRJ-` before the ids of Annex E.3, because Annex A uses `L-` and `M-` for other rows; seed C-28 to C-30 only as D-14 and D-13. Model the 5% contribution as a rule: plants commissioned after 1 January 2021 do not owe it unless they sell under чл. 31 ЗЕВИ. Open each cited text again; where you cannot, set `UNVERIFIED`. Where sources disagree, keep both in a note and do not choose. Write a checker that rejects overlapping periods of rows that are in force for the same key and conditions, a row without an address, a binary number in place of decimal text, `CONFIRMED_BY_ADVISER` without the id of a question that has a file in `opinions/`, and an `AWAITING_ACT` row with an amount; test each. Write the question lists in Bulgarian, one precise question per row with its id from Annex A.12, the facts and our reading; project law (Q-18, Q-19, Q-21 to Q-26) is a separate page. Give a question without an id the next free one, there and in Annex A.12. Write `watch.md`, first КЕВР's premiums from 1.1.2027 and the Council of Ministers act on the 2027 cap. Give no legal conclusions of your own and contact nobody. Report every `UNVERIFIED` row, every conflict and the questions that block Phases 2 to 4."
- **Done when:**
  - The checker passes and every seeded row has an act, an address and a verification state.
  - The lawyer has answered in writing on licensing, wording, consent and the templates used in 0.4.
  - The tax adviser has answered on the base of the 5% contribution and on self-billing.
  - The page on project law is with the lawyer, with a date for the answer. The answers are needed for H6, not for H0.
  - Whether КЕВР adopted new premiums from 1.1.2027 is recorded with a source, or recorded as not found with the date of the last check.

#### 0.6 The comparison proved on paper (M)

- **Why:** this is the reason to install the app, and it is easy to get wrong. In КЕВР's simulation of large plants, solar would have earned 65.68 EUR/MWh in 2025 against a baseload average of 106.90, so the wrong benchmark accuses every solar trader. An hour's shift between exchange time and Sofia time does the same quietly. We prove the method on invented data first, then on real statements, before anyone designs a screen.
- **Source:**
  - Annex B (definitions, formulas, statuses)
  - `agri-saas: src/lib/market/contract-benchmark.ts` (pattern: refuse with a named reason instead of guessing)
  - `inflect-compliance: src/lib/erp/quantity.ts` (pattern: decimal text held as scaled integers)
  - `inflect-compliance: src/lib/audit-datasets/reading.ts` (pattern: how a file is read is stated once and applied by one function)
  - `islestone: tests/helpers/schedule-under-tz.ts` (pattern: run the same inputs under several time zones and require identical output)
- **Build:** `groundwork/comparison-proof/`, a command-line program in TypeScript with no database and no network.
  - Inputs: prices, meter values, contract, statement, and the plant's facts (technology, kW, commissioning date, regime) with the levy rows of 0.5. Output: JSON plus a one-page Bulgarian report.
  - Levies and the access price are shown after the gap, on both sides alike, never inside it.
  - How the gap adds up, exactly:
    - gap = market value − received
    - price form = market value − energy amount under the contract's price rule before fees (fixed price, floor, cap)
    - trader fee = fees per MWh, per month and as a percentage of the index
    - balancing = balancing items the contract allows; an amount passed through from the group is marked "not checkable" unless the schedule and the allocation are present
    - contract value − received = other named items + unexplained
  - `vectors/`: worked examples that 3.2 must reproduce. The first is small enough to check by hand. Four quarter-hours, metered 18, 66, 70 and 12 kWh, day-ahead prices 120, 40, −5 and 180 EUR/MWh:

| Case (synthetic) | Amount, EUR | Gap to market value, EUR |
|---|---|---|
| Market value (39.82 EUR/MWh; the simple average is 83.75) | 6.610 | 0 |
| Index less 6 EUR/MWh | 5.614 | 0.996, all trader fee |
| Index less 6, price floor 0 | 5.964 | 0.646: fee 0.996, price form −0.350 |
| 90% of index, also when negative | 5.949 | 0.661, all trader fee |
| Fixed 52 EUR/MWh | 8.632 | −2.022, price form: the fixed price won |
| Free market, net, with an assumed 8 EUR/MWh for coordinator and balancing | 5.282 | 1.328 |

  - If a pilot above 1 MW must declare the 2027 contribution before 3.3 exists (first on 15 February 2027), this program prepares the figures and the pilot's tax adviser checks them. While the cap of ordinary producers is `AWAITING_ACT` it gives them no amount.
  - Error probes for real statements: the probes of Annex B.11, by their codes and with its one rule of acceptance. There is no second list.
- **Law:** when meter values are missing, the meter owner may use substitute values; only when it gives none does ЕСО apply zero (ПТЕЕ чл. 89, ал. 5). So a non-zero value can also be a replacement, and a zero can stand for a gap. Meter values become approved by the 8th of the next month (ал. 9). Both verified. The proof keeps such a zero as a zero that counts as covered (Annex B), marks known substitute values, and shows both in the status.
- **Prompt:** "Build the comparison proof in `energent-web`, folder `groundwork/comparison-proof/`: a TypeScript command-line program, no framework, database or network. Read sub-phase 0.6, Annex B, ADR 0003 and 0006, `inflect-compliance: src/lib/erp/quantity.ts` and `agri-saas: src/lib/market/contract-benchmark.ts`. Pure modules: `time` (UTC intervals; the exchange day in Central European Time, the statement month in Europe/Sofia; expected interval sets from the time-zone database), `money` (exact decimals), `contract` (every price form, negative-price rule and balancing clause of Annex B.5, by its names; anything else is refused), `compare`, `levies` (reads the register rows of 0.5 by the plant's commissioning date and regime, no rate in code), `probes` (the list and the rule of acceptance of Annex B.11, no other), `report`. Zero and negative prices are values; missing meter or price is missing. A zero from ЕСО stays zero, and a known substitute value keeps its mark. Report coverage by interval and by energy, and name the denominator when meter values are missing. Prices before 1 October 2025 are hourly: use the hour's price for its quarters. The parts of the gap must add up exactly, without a rounding line. Stage A, synthetic: the vectors of 0.6, the worked examples B.14 and B.15 (wind) and every golden test of B.16 this program can express, with a list of the rest; seeded solar and wind years; days with 92, 96 and 100 quarter-hours (29 March and 25 October 2026); property tests that the parts sum to the gap, that input order and the machine's time zone change nothing, that a constant price makes market value equal to that price; each probe finds the error it was built for and stays silent on a correct statement. Write a second short implementation in Python's standard library from Annex B alone and compare both on random inputs. Stage B, pilot: only when the owner supplies redacted files and `permissions.json` allows the price use, one plant wind if papers exist; results stay in the pilot vault, the repository gets pseudonym, coverage, status and differences. Never adjust the method to make a statement match: list what is unexplained. Do not write that a trader owes money. Report every ambiguity in Annex B and every contract clause the model cannot express."
- **Done when:**
  - Both implementations give identical results on the vectors, the golden tests of Annex B.16 they cover, and random inputs.
  - One real day is also checked by hand in a spreadsheet by a second person.
  - For 3 pilot plants and at least 3 months each, among them a month with negative prices and a month with a clock change, the contract value agrees with the statement within its stated rounding, or each difference has a named cause or is listed as unexplained.
  - One of the 3 is a wind plant, with its submitted schedules and the coordinator's imbalance allocation, so that balancing is checked on a real statement. If no wind owner gives papers, that is recorded, and the app says that the comparison for wind has been tested only on examples.
  - The pilot producers have read their one-page report and could say in their own words what the gap means.
  - The owner has accepted Annex B with the corrections the proof produced.

**Hardening H0.** Three stop rules first, then what must be in hand before the code that depends on it. Phase 1 needs only the accepted records; the other rows block the sub-phase named, not the whole project.

**Stop rules** (front section 12). Stop, or change the plan, if one of these is true at H0. The owner decides, in writing, before 1.1 starts.

1. The exchange refuses in writing to let figures derived from its prices be shown to customers (questions 1, 2 and 5 of 0.3).
2. Fewer than five of the interviewed producers would pay the lowest price. The number is a proposal; the owner writes the final number and price into `docs/decisions.md` before the first interview, and neither moves afterwards.
3. Fewer than three producers give a usable meter file, a contract and a statement.

An answer that has not come is not a yes: rule 1 then stays open and blocks what its row below names. The exchange licence alone, EUR 3,070 a year without VAT, needs 18 paying plants at EUR 15 a month or 29 at EUR 9, before Apple's share and every other line of `groundwork/costs.md`.

| In hand | Blocks if missing |
|---|---|
| ADR 0001 to 0004 accepted | 1.1, 1.2, 1.4, 2.2 |
| O5 sign-in methods and O23 e-mail provider; a working name and bundle id (O1); O6 hosting | 1.3; 1.4; 1.7 |
| Exchange contract signed, answers 1 to 5 and 12 | 2.3 with live data, 2.4, any pilot build that shows a price. Until then synthetic prices only |
| One real meter export per operator, described and copied as a synthetic file | that operator's template in 2.5 |
| Lawyer-approved request and power of attorney | 2.6 |
| The law register passes its checker | the import of values in 2.1, the seed of rules in 4.1 |
| At least 10 contracts read and mapped to the model; the lawyer's answer on confidentiality (Q-03) | 3.1 |
| Accepted Annex B and passing vectors | 3.2 |
| One wind plant checked on real papers, balancing included | No sub-phase. Until then 3.4 says that the comparison for wind has been tested only on examples |
| Register rows for the 5% contribution, access price and 2027 contribution at `READ_AT_SOURCE` or better | 3.3; a row `AWAITING_ACT` ships as "awaiting the act", never as a guess |
| Statements from at least 4 traders; written opinion on wording (Q-02) | 3.5; 3.4 outside the pilots, 3.6 |
| ЕСО's written answer on its register of coordinators and imbalance prices | Loading the whole register (2.1, 3.1); showing ЕСО's prices (9.3). Until then the traders met in 0.2, and prices from the producer's own statement |
| Tax adviser's answers | 4.6 |
| Vendor access granted | 5.2, 5.3 |
| Lawyer's opinion on offers, REMIT and licensing (Q-01) | 3.2 in public; 10.3 |
| The official form of a filing | that form in 4.4 |
| The exchange's answer on its published monthly averages (question 13) | Nothing. Until then H2 tests with averages printed in КЕВР's acts |
| The number of producers with a project open | Nothing. It decides how much of Phase 6 follows 6.1 to 6.4 |
| Two owners and one practitioner for each project template | that template in 6.3 |
| The lawyer's and the operators' answers on project law (Q-18, Q-21 to Q-26, Q-30; Annex E.8) | the dates of the `UNVERIFIED` clocks in 6.4; H6. Until then text without a date |
| The phones that owners and technicians use | O13, before 7.3 |
| A wind owner with twelve months of turbine data, the service contract and a contact | Phase 8 |

- **Stop rules and decisions:** each stop rule has a yes or no with its evidence. Every ADR is Accepted with a date, `docs/decisions.md` lists O1 to O24, and none marked as blocking Phase 1 is open.
- **Licence:** `permissions.json` is compared line by line with the signed contract and the written answers; each `ALLOWED` has its proof. No price copied from ibex.bg exists in the repository or its history.
- **Correctness:** the two implementations agree on at least 10,000 random cases; the vectors are frozen with hashes.
- **Time:** tests pass with the machine set to UTC, Europe/Sofia and America/New_York, on both 2026 clock-change days, and across the boundary at 01:00 Sofia time between exchange days.
- **Missing data:** removing one price from the four-interval vector (the second) lowers energy coverage to 60.24% and does not change the other intervals; a zero reading and a missing reading give different results.
- **Levies:** a plant commissioned in 2022 that sells on the market shows no 5% contribution; the same plant selling under ЗЕВИ чл. 31 shows it.
- **Wording:** a script searches all Bulgarian texts for the banned statements of ADR 0006 and finds none outside the pages that list them (`docs/`). Every text for a producer, a trader or an authority exists in Bulgarian, and none was written only in English.
- **Privacy:** a scan of the full Git history finds no name, ЕИК, IBAN, e-mail, phone number, metering-point code, plant location, contract text or credential.
- **Consent and vault:** each file has a manifest row, a matching hash, a signed consent and a deletion date; one withdrawal is rehearsed and the file, its copies and its results are gone. The access list is reviewed, a restore from backup is tested, and nobody works on an unencrypted copy.
- **Law:** ten register rows picked at random are opened at their address and match act, paragraph, amount and date; every `CONFIRMED_BY_ADVISER` row has its opinion.
- **Sources:** КЕВР's decisions list and the State Gazette are checked again on the day the gate closes, for the 2027 premiums and the 2027 cap.
- **Third-party code:** the licence of each library named in the ADRs is read again at the version to be used, and Annex C is corrected.

- **Prompt H0:** "Run hardening gate H0 for Energent in `energent-web`. Read the H0 section in `docs/roadmap/`, `docs/adr/`, `docs/decisions.md`, `docs/annexes/` and `groundwork/`. You are looking for reasons not to start dependent code. Record everything in `docs/hardening/H0.md`: per check the command or document used, the result, the evidence, who must act. First apply the three stop rules, with the counts and the price fixed before the interviews. State each as true, false or not yet answered; do not soften one, do not count 'maybe' as yes, and leave the decision to the owner. Then run every checker and test and save the output. Then attack the work. Correctness: write ten new comparison cases by hand from Annex B without reading the program, including only negative prices, zero output, a floor above the index, a statement in лв. for 2025 and a clock-change day; compare. Shift one input by an hour and by a quarter-hour and confirm the probes name the cause. Licence: match every `ALLOWED` in `permissions.json` to a clause or a dated answer; search the Git history for exchange data. Privacy: scan the history for personal data, contract text and credentials; try the manifest validator with disguised values such as an IBAN with spaces. Law: open ten random register rows, two of them project clocks, at their address and compare; check whether КЕВР's premiums for 2027 and the act on the cap exist. Wording: search for the banned statements. Finally fill the table with yes, no or partly and list exactly which sub-phases may start. Do not fix a finding by changing the check or the vector; open an issue with the cause. Do not open the pilot vault: ask the owner to confirm consents, hashes, deletion and restore, and record that it is the owner's statement. The gate does not close with an open item unless the owner accepts it in writing, with a reason and the sub-phase that stays blocked. Report the stop rules first, then the open items, then what was proved."
