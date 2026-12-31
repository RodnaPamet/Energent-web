## Phase 4: Duties, documents and launch

**Goal.** A producer sees every filing and deadline that applies to their plant, and why it applies. The app prepares the figures, keeps the permits and contracts, hands the month to the accountant, and takes a subscription. The public launch happens inside this phase and does not wait for all of it.

**Depends on.** 1.2 (roles, `PartnerAccess`), 1.6 (push and flags), 1.7 (own hosting and backups), 2.1 (plant and regime), 2.5 (meter energy), Phase 3 (revenue, levies, statements), 0.3 (price licence) and 0.5 (law register and signed opinions). 4.1 to 4.3 may run beside Phase 3. 4.1 counts working days with the day counter of 3.7; if 3.7 is not merged yet, port the calendar module as 3.7 describes it, in the same place, so that one copy exists. 4.4 to 4.6 need 3.3 and 4.1. 4.8 can be built from 1.3, 2.1 and 4.3.

**Two releases.**

| Release | Contents | Gate |
|---|---|---|
| Public launch | Phases 1 to 3, 4.1, 4.2, 4.3 and 4.7. The flag `levies.contribution-2027` of 3.3 may still be off | H4, which needs H3b closed |
| After launch, in any order | 4.4 (flag `filings.prepare`), 4.5 (`support.ledger`), 4.6 (`tax.accountant`), 4.8 (`energy.bridge`) | Each has its own short check list at the end of H4 |

The launch set is what sells the lead feature. The other four depend on things we do not hold: official forms, an act that sets the 2027 cap, a tax opinion, a release of Agrent. Until they arrive, 4.1 and 4.2 still show and remind of the filing dates. A flagged sub-phase may be built early; it stays off.

**Language.** Everything this phase puts out is Bulgarian unless the person chose English: screens, pushes, e-mails, errors, PDFs, spreadsheet headings, the withdrawal page and the store page. Write the Bulgarian text first. A missing choice or a missing English string gives Bulgarian, never the reverse.

**Not in this phase.** Sending anything to an authority or a trader. Holding anybody's electronic signature or portal password. Issuing invoices. Tax advice. A licence module for plants above 20 MW. Project clocks (6.4), project tasks (6.1) and project costs (6.6). Safety and maintenance intervals (7.4, 7.5). Offers from third parties (10.3).

#### 4.1 Duty engine (M)

- **Why:** What a producer must file depends on capacity, commissioning date, support type and the way the energy is sold. Missing one АУЕР report can cost a company 5,113 to 10,226 EUR (ЗЕВИ чл. 64, ал. 2). ЗЕВИ changed seven times in 2025 and 2026 (four and three), so rules must be data with dates.
- **Source:**
  - `agri-saas: src/app-layer/jobs/law-reminder.ts` (pattern: one reminder per person, rule and year through a dedupe key; its dates are constants in code, which we do not copy).
  - `agri-saas: src/app-layer/jobs/source-document-watch.ts` and `src/lib/sources/document-fetch.ts` (3.3 adapts it to watch the pages behind the values; extend that one watcher with the pages behind the duties. It reports `changed`, `partial` or `unreachable`, never "clean" when nothing was read).
  - `agri-saas: src/lib/regulatory/bg-land-rules.ts` (pattern: each number carries its act, date and address).
  - `agri-saas: prisma/schema/agriculture.prisma`, model `SupportScheme` (pattern: verbatim excerpt and review before users see a date).
  - `groundwork/law/register/duties.json` and `acts.json` from 0.5 (the seed). Load its company and plant rows only; its project rows wait for 6.3 and 6.4.
  - The day counter of 3.7 (use): working days with Bulgarian public holidays and days moved by decree. There is no second one.
- **Build:**
  - Models `DutyRule` (key, revision, scope, conditions, schedule kind, length with its unit and direction, valid from and to, act, article, gazette issue, source address, source fingerprint, legal state and verification as in ADR 0007, reviewer, review date, opinion file, penalty text), `Duty` (one per rule, subject and period), `DutyAnswer` (a fact the person supplied).
  - The two fields are those of the law register, so its rows import unchanged. Legal state: `DRAFT_ACT`, `IN_FORCE`, `AWAITING_ACT`, `REPEALED`. Verification: `UNVERIFIED`, `READ_AT_SOURCE`, `CONFIRMED_BY_ADVISER`. A rule is shown as a duty only when it is `IN_FORCE` and at least `READ_AT_SOURCE`. The public launch needs `CONFIRMED_BY_ADVISER`: one setting, `duties.minimumVerification`, raises the bar, and H4 checks it. A `DRAFT_ACT` makes no duty and no question.
  - **Room for projects.** `DutyRule` is the only table of legal rules in the product, and 6.4 extends it. So it is stated here what exists when:

| Part of a rule | From 4.1 | Added by 6.4 |
|---|---|---|
| Scope | the column, with `COMPANY` and `PLANT` | value `PROJECT` |
| Length | number, unit (hour, calendar day, working day, month) and direction: forward from the event, or back from a planned day. D-13, D-14 and D-17 need it already; the hour is first used by D-31 (7.6) | counting back from the end of another clock |
| Start | an event with its day or its moment (`recordDutyEvent`), reported by the owner; for D-18 the day in `IngestBatch.receivedOn` (2.2) | kind of document that starts it, the start day (`DOCUMENT_DATE` or `RECEIVED_ON`), and dates read from a received «график» |
| Actor (us, operator, authority) | no column; every rule of 4.1 binds the owner | column |
| Pause and restart events | no column | column |
| Document that meets the rule | no column | column |
| Consequence | no column; the penalty is text | column |

  - Do not create the 6.4 columns empty, and do not put these facts into free text or code. The evaluator ignores a scope it does not know, so a `PROJECT` rule never becomes a `Duty`; its instance is a `ProjectClock` (6.4). 6.4 must only add columns and values.
  - Pure module `src/lib/duties/` with three-valued evaluation: applies, does not apply, not known because fact X is missing.
  - Usecases `evaluateDuties`, `completeDuty`, `markDutyNotApplicable`, `recordDutyEvent`; job `duty-generate` (nightly, and after a plant, regime or contract change or a meter import); weekly watch of the cited pages through the watcher of 3.3.
  - Routes under `/api/c/{companySlug}`: `GET /duties`, `GET /duties/{id}`, `POST /duties/{id}/complete`, `POST /duty-events`. Rule review is a staff page under `/staff` (1.8).
  - Later phases add rules and events, not engines: a confirmed equipment change reports the event behind D-13 and D-14 (7.1), 7.6 adds D-31 with its hours, and 9.6 adds D-38 to D-40. Wind plants need no rows of their own (8.4).
  - iPhone: «Задължения», a duty's page with «Защо го виждам?», and «Какво липсва» for unanswered facts.
- **Law:** seed these rules under their Annex A.8 id, and take the full wording from there. All are `IN_FORCE`. "Read" means `READ_AT_SOURCE`; none is `CONFIRMED_BY_ADVISER` before the opinions of 0.5.

| Id | Rule | Who | When | Basis | Verification |
|---|---|---|---|---|---|
| D-01 | Production data to АУЕР, quarterly and yearly | above 30 kW | by the 25th after each quarter, and by 31 January | ЗЕВИ чл. 53, ал. 2 | read |
| D-02 | Production data to АУЕР, yearly | up to and including 30 kW | by 31 January | same | read |
| D-03 | 5% contribution to ФСЕС, declare and pay | who owes it under чл. 36е, ал. 1; above 30 kW | by the 20th for the previous month | ЗЕ чл. 36е, ал. 2 | read |
| D-04 | Same, yearly | up to and including 30 kW | by 31 March | ЗЕ чл. 36е, ал. 3 | read |
| D-05 | 2027 revenue contribution | installations above 1 MW | by the 15th for the previous month; first 15 February 2027, last 15 January 2028 | 2027 budget act, ПЗР § 2, ал. 7 (ДВ 115/2026) | read; the cap is a separate value and is `AWAITING_ACT` |
| D-06 | Premium claim | premium contract, 500 kW and above | papers by the 20th for payment that month | ЗЕ чл. 36и, ал. 3 to 7 | read |
| D-08 | Guarantee of origin runs out | paid under чл. 31 or by premium, and sellers who promised guarantees | 12 months after production | ЗЕВИ чл. 34, ал. 1 | read |
| D-09 | Return to the final supplier's group | below 500 kW, preferential, left after its limit | each 1 January, automatic | ПТЕЕ чл. 56д, ал. 5 | read |
| D-11 | Real-time data and remote control | above 200 kW | a standing check, no date | ЗЕВИ чл. 30, ал. 4 | read |
| D-13 | Changed connection conditions | all | within 14 days of the change | Наредба № 6, чл. 67 | read |
| D-14 | Changed technical data | all | one month before a planned change, 3 days after a failure or repair | Наредба № 6, чл. 76 | read |
| D-16 | Member of one balancing group, or answers for its own imbalance | all | a standing check, no date | ПТЕЕ чл. 62 | read |
| D-17 | Coordinator removed | all | a new one within 2 working days | ПТЕЕ чл. 68, ал. 5 | read |
| D-18 | Dispute a meter value | group member, through the coordinator | within 2 working days, from the day the values arrived (`IngestBatch.receivedOn`); if nobody gave that day, the text without a date | ПТЕЕ чл. 89, ал. 8 | read |
| D-21 | Public-obligation component and security on direct sales | who answers yes to «Продавате ли пряко на крайни клиенти?» | pay by the 20th, security by the 25th | ЗЕ чл. 36ж | read; the question comes first, and a yes also says "ask your lawyer" |
| D-23 | НСИ yearly survey | solar producers | the 2026 window was 11 May to 12 June; the next must be read | ДВ 86/2026 | `UNVERIFIED` for 2027 |
| D-25 | Separate accounts and yearly report to КЕВР | not established below 20 MW | yearly | ЗЕ чл. 37-38 | `UNVERIFIED` in scope; shown only as "ask your lawyer" |
| D-29 | No trading on unpublished outages of the plant; keep trade records | everyone who sells wholesale | an information card: no date, never "done" | REMIT Art. 3 and 5; ЗЕ чл. 224г | read; the 5 years apply up to 10 MW (4.3) |
| D-26 | Generation licence | above 20 MW | no date from us | ЗЕ чл. 39 | read; out of range: «Над 20 MW: попитайте адвоката си» |

- **Prompt:** "Repository: `energent-web`, then `energent-ios`. Read sub-phase 4.1 with its rule table, Annex A, ADR 0007 on rules as data, `groundwork/law/` from 0.5 and the day counter of 3.7. In `agri-saas` read `src/app-layer/jobs/law-reminder.ts`, `src/app-layer/jobs/source-document-watch.ts` and `src/lib/regulatory/bg-land-rules.ts`.

  Build `DutyRule`, `Duty` and `DutyAnswer` and a pure evaluator in `src/lib/duties/`. Conditions are a closed set of typed comparisons over plant and company facts, among them installed kW, commissioning date, regime, premium contract in force on 8 October 2022 and sale under чл. 31 ЗЕВИ. An unknown fact gives `UNKNOWN` with the fact's name, never `NO`. Schedules are monthly, quarterly, yearly, once, a standing check, an information card, and a countdown from an event, forward or back, in hours, calendar days, working days or months. Hours run from the moment of the event and move for no weekend. D-18 counts from `IngestBatch.receivedOn` (2.2); without it, show the text and no date. Use the counter of 3.7 and write no other. A changed rule is a new revision with its own dates; existing duties keep the revision that made them.

  6.4 will add scope `PROJECT`, actor, start document, pause events, meeting document and consequence. Do not add them now. Ignore unknown scopes, and prove with a trial migration that the later change only adds columns and values.

  Boundaries matter: 30 kW belongs to the lower group, 200 kW and 1 MW are outside 'above', 500 kW is inside 'and above', and a plant commissioned on 1 January 2021 is not 'after' it.

  When a legal date is a non-working day, show the legal date and set `actBy` to the last working day before it. Never move a deadline later: no source we read allows it. Show a rule as a duty only when it is `IN_FORCE` and reaches the level in `duties.minimumVerification`: `READ_AT_SOURCE` for the pilot, `CONFIRMED_BY_ADVISER` for the public. Any other rule in force appears as a question with its status. Setting `CONFIRMED_BY_ADVISER` needs a file in `groundwork/law/opinions/`.

  Seed from `register/duties.json` every row of this table and every other row of Annex A.8 whose App column names 4.1, under its Annex A id. Leave its `PRJ-` rows to 6.4. Write each text in Bulgarian first.

  Tests: every threshold just below, at and just above; 31 January 2027 (Sunday) and 20 February 2027 (Saturday); a regime change mid-year; one duty per period after ten runs; a rule below the required verification; an invented rule of 72 hours over a clock change; meter values without a day of arrival; a two-company test. Calculate no money here. Build the iPhone states due, done and missing information. Report the rows you left out and why, those still `UNVERIFIED`, and every fact we never ask for."
- **Done when:**
  - A 29 kW roof, a 400 kW plant with a preferential price, a 600 kW premium plant from 2012, a 450 kW wind plant from 2012 whose support has ended, and a 3 MW market plant from 2023 each get exactly the duties a reviewer listed by hand.
  - Every duty shows its act, article, last review date and the fact that triggered it.
  - Every row of Annex A.8 that names 4.1 is seeded or listed as left out with a reason.
  - An unanswered fact produces a question, not silence.
  - A meter file with its day of arrival gives the last day to dispute it; one without that day gives no date.
  - Changing a rule leaves past duties unchanged and is in the audit trail.
  - A changed source document alerts the owner and hides nothing by itself.
  - A trial migration with the 6.4 columns changes no existing rule, duty or test result.

#### 4.2 Deadline calendar and reminders (S)

- **Why:** The monthly dates are close together: approved meter values by the 8th, operators' interval values by the 9th, the 2027 declaration by the 15th, ФСЕС and premium papers by the 20th. One list is worth more than four letters. One engine sends every reminder, so the same date never arrives twice with different steps.
- **Source:**
  - `agrent-ios: Agrent/Calendars/AgroCalendarView.swift` (adapt: dated windows with a source), `Agrent/Core/PushLink.swift` (extend), `Agrent/Epord/EpordReminder.swift` (pattern).
  - `agri-saas: src/app-layer/notifications/tell-managers.ts` (adapt), `src/app-layer/jobs/lease-expiry-sweep.ts` (pattern). Quiet hours, push sending and `notifyPeople` are in the server since 1.6.
- **Build:**
  - Read model `DeadlineItem`, computed on every read. It is not a table.
  - Interface `DeadlineSource`: `kind`, `steps`, `audience` (roles, or named people such as an assignee), `whose` (ours, or somebody else's), an optional marker word, and `list(company, from, to)`. An item may also carry an hour of the day; its source then gives steps in hours. Each feature registers its own source; the engine knows no feature and has no fixed list of kinds.
  - An item carries the legal day where there is one, `actBy`, the record it opens, and whether the date comes from law, from a contract, from a permit or from the person. A date the operator must keep is shown in other words and another colour, never as our duty. A source decides which of its records count, so a clock that still runs in a finished project may stay in the list (6.4, 6.8).
  - This sub-phase connects three sources: duties (4.1), contracts (3.1 notice dates, 3.7 switching cut-offs, and D-37, the last day to replace a coordinator that withdraws) and the operator's answer to a meter request (2.6). Documents (4.3), filings (4.4) and guarantees (4.5) register when they are built, and later phases do the same.
  - One item for one obligation: a filing (4.4), a guarantee or a premium claim (4.5) that belongs to a `Duty` names it and takes over that duty's item. In the same way a certificate (7.5) or a policy (7.6) names its `Document` and takes over that document's item. Neither ever adds a second one.
  - Steps by kind, in days before `actBy`. A step already past when the item appears is left out:

| Kind | Steps | Registered by |
|---|---|---|
| Duty, and the filing or premium claim that belongs to it | 14, 3, 0 | 4.1, 4.4, 4.5 |
| Contract notice, switching cut-off, coordinator's withdrawal | 60, 30, 7 | 3.1, 3.7 |
| Operator's answer to a meter request, due on day 30 | 5 before, 1 after | 2.6 |
| Permit, policy or other document | 60, 30, 7 | 4.3 |
| Guarantee of origin | 60, 14 | 4.1 (D-08), then 4.5 |
| Countdown of 2 working days | at once, and the next working morning | 4.1 |
| Task, to the assignee only | 1 | 6.2 |
| Right in a project that ends | 90, 30, 10, 3; a clock of 15 days or less also at once and the next working morning | 6.4 |
| Certificate | 60, 30, 7 | 7.5 |
| Invoiced plan that ends, to owners only | 30, 7 | 4.7 |
| Date by which a maker's answer is expected, set by the person | 3 before, 1 after | 5.4 |
| Coordinator's cut-off hour for a schedule not yet sent | 3 hours and 1 hour before the hour | 9.3 |
| Notice to the insurer, with the length typed from the policy | at once, 1, 0 | 7.6 |
| Cyber incident (D-31) | early warning and notification: at once, and 6 hours before the end (a proposal); final report: 14, 3, 0 | 7.6 |
| End of the purchase term at a preferential price | 60, 30, 7 | 8.4 |
| Reports that a permit of the plant asks for | 14, 3, 0 | 8.4 |

  - `deadline-remind` is the only deadline-reminder job in the product. It has two passes: one each morning for steps in days, and one every 15 minutes that looks only at items with an hour. An hour step that falls in a person's quiet hours goes out just before they begin, never after the cut-off; one already past is left out. The hours are a proposal; 9.3 and 7.6 may change their own steps, not the job. The job takes over the small reminder job of 2.6 and deletes it. 3.7 sends none and hands over its dates; no other sub-phase sends its own. `month-inputs-reminder` of 3.5 stays: it asks for missing files and is not a deadline.
  - Every push goes through `notifyPeople` (1.6). Quiet hours hold for all deadlines; only the alarms of 5.6 may break them.
  - `GET /deadlines?from&to` for one company and for all companies of a person; there is no second preference table: a deadline kind is a kind of `NotificationPreference` (1.6), on until the person turns it off. A registered source brings its kind and its Bulgarian name into that list. A kind turned off sends nothing, and its dates stay in «Срокове».
  - iPhone «Срокове»: next 30 days, month view, overdue at the top, "add to my calendar". Fill the tab of 1.5, and the next-deadline and overdue lines of «Начало».
- **Law:** none beyond 4.1.
- **Prompt:** "Repositories: `energent-web` and `energent-ios`. Read sub-phase 4.2, the duty engine from 4.1, and `notifyPeople` and quiet hours from 1.6. In `agri-saas` read `src/app-layer/notifications/tell-managers.ts`; in `agrent-ios` read `Agrent/Calendars/AgroCalendarView.swift` and `Agrent/Core/PushLink.swift`.

  Build `GET /deadlines` over the `DeadlineSource` interface described above. Connect duties, contracts (notice dates of 3.1 and, if built, the switching dates of 3.7) and the request clock of 2.6. The other kinds in the table register later without a change here. A source item may name a duty or a document; it then replaces that item, so one obligation gives one line and one set of reminders. Compute the list on each read and store nothing twice. Every item opens its source record and says whether its date comes from law, a contract, a permit or the person. A source that fails is named in the answer (`omitted`), so an incomplete list never looks complete.

  Reminders use the steps of the kind, as in the table, once per person, item and step, by a unique database key. Items with a 2-working-day countdown (meter dispute, removed coordinator) are sent at once and again the next working morning. A source may give an hour: the same job then looks every 15 minutes and sends the steps in hours, moved to just before quiet hours when they fall inside them. Send through `notifyPeople` only and never break quiet hours. Each source brings its kind into `NotificationPreference` (1.6); build no preference table. Owners and administrators get all; accountants get filings and tax; technicians get none from the sources built here. After completion, nothing more is sent. Move the reminders of 2.6 into this job and delete that job. A guard test fails when another job sends a deadline reminder; it lists `month-inputs-reminder` as the one exception, with the reason. Push text is Bulgarian by default and says only what kind of deadline it is, with no company, plant, amount or trader name.

  iPhone: a list grouped by week, a month view with a VoiceOver summary for each day, overdue first, and 'Добави в календара' through write-only calendar access. Offer no subscribable calendar address.

  Tests: a member of three companies; a duty completed an hour before the reminder; a deadline on 3 March; midnight in Sofia on both clock-change days; two workers running the job together; a revoked accountant; a step already past; a kind turned off, which sends nothing and stays in the list; a cut-off at 10:00 and one at 08:00 with quiet hours until 07:00, on an ordinary day and on both clock-change days; test sources that register, throw, take over a duty and a document, tell one named person, and list a date that is not ours. Report the wording of every push."
- **Done when:**
  - One screen shows all dates for all companies of a person, and each row opens its record.
  - Running the reminder job twice sends nothing twice.
  - A failed source is visible on the screen.
  - A contract's notice date produces one set of reminders, at 60, 30 and 7 days, whichever screen created it.
  - An item that takes over a duty or a document leaves one line and one set of reminders.
  - A new kind is added by registering a source, with no change to the engine, and can be turned off in the settings of 1.6 at once.
  - A test source with an hour of the day gives its reminders before the hour, once each, and never in quiet hours.
  - The list works offline and shows how old it is.

#### 4.3 Documents (M)

- **Why:** Connection contract, access contract, trade contract, permits, premium contract, insurance and land lease are what a bank, an insurer, an inspector or a new trader asks for. How producers keep them today is a question for the interviews in 0.2.
- **Source:**
  - `agri-saas: prisma/schema/files.prisma` (`FarmDocument`, adapt; `FileRecord` is in the server since 1.1), `src/app-layer/usecases/farm-documents.ts` (adapt). The upload path of 1.1 (type check, scan, storage limit) and what 3.5 brought from `src/lib/files/` are used, not ported again; add `strip-pdf-metadata.ts` if it is missing.
  - `agrent-ios: Agrent/Documents/` (adapt; `DocumentCapture.swift` scans with the system camera sheet; `DocumentsAPI.swift` never caches names on disk, keep that).
- **Build:**
  - `Document` (kind, company, optional plant, number, issuer, `issuedOn`, `receivedOn`, valid from, valid until, encrypted title, file, version chain, retention class), `DocumentRequirement` (which kinds a plant of this type should have), usecases, routes, storage limits per company.
  - `receivedOn` exists from this sub-phase, with its proof optional: many terms run from the day a paper was received, not from its date (6.4). A company without a plant can keep documents (O16).
  - Kinds are rows of data, not cases in code. Each says: for the site or not, retention class, and **may it be shared with people outside the company**. Contracts, offers, invoices, statements and reports with money may not, and no switch changes that. Besides plant papers the list holds the papers of a connection: request, notice of missing papers, становище, guarantee, preliminary contract, received draft, connection contract, additional agreement. A temporary access scheme is a kind of its own, kept beside the access contract with its dates, because it decides the ground of a limit (Annex A.4, 5.8).
  - **Added later, not columns now:** the optional project and task and `sharedWithOutsiders`, off by default, come with 6.1; nothing reads them before 6.7.
  - Missing-document checklist per plant; `validUntil` registers its dates with the reminder engine of 4.2; `Document` sends no reminder itself; a shareable "bank folder" as one PDF.
  - Files stored earlier become `Document` rows without moving their bytes: proof of regime (2.1), meter files (2.5), letters and answers (2.6), contracts (3.1), statements (3.5) and reports (3.8).
- **Law:** Above 30 kW an access contract under general terms approved by КЕВР comes before the sale contract; up to 30 kW the general terms apply without one (ЗЕВИ чл. 30, ал. 1 and 2; Annex A row D-10). It is the one required row of the checklist we have read at source. Connection papers: Наредба 6, чл. 65-66 (stages, contracts and tests before paralleling). Producers of 10 MW or less who are exempt from market reporting keep trade records for 5 years (Implementing Regulation (EU) 2026/256, Art. 5(3)). Building papers: we read ЗУТ only in the consolidation of 10.06.2025. The papers by size are in Annex A.3 and A.4 and Annex E.3 and E.4 (ЗУТ чл. 137, 147, 151 and 178, marked E+: text without dates). Use them to fill the checklist as «обичайно се изисква» until the lawyer confirms the current text (Q-23). Which of these papers the owner of an older plant must keep is not established (D-36), so the checklist stays configurable.
- **Prompt:** "Repositories: `energent-web` and `energent-ios`. Read sub-phase 4.3. In `agri-saas` read `prisma/schema/files.prisma`, `src/app-layer/usecases/farm-documents.ts` and `src/lib/upload/ingest.ts`; in `agrent-ios` read everything in `Agrent/Documents/`.

  Build `Document` with an encrypted title, a kind from the kind table, an optional plant, issuer, number, `issuedOn`, `receivedOn`, `validUntil`, a version chain and a retention class. Trap: in Agrent `expiresOn` means the day the file is deleted. Here `validUntil` is the day a permit or policy ends, and it must never delete anything. Use two differently named fields and test that a lapsed permit is still there. Add no project, task or sharing column: 6.1 brings them. Each kind does say whether it may ever leave the company; contracts, offers, invoices, statements and reports with money may not. Seed every kind listed under Build, the temporary access scheme too. Turn the files of 2.1, 2.5, 2.6, 3.1, 3.5 and 3.8 into documents without moving bytes.

  Every upload is checked for size and for type from its bytes, scanned for malware and stripped of location data before anyone reads it. A file the scanner could not check is kept, not served. One usecase serves downloads, asks for permission and writes an audit row. Titles and file names never enter logs, push or analytics.

  Roles: owner and administrator all; accountant contracts, invoices, statements and filings, and storing a contract there never confirms a `TradeContractVersion`; technician only kinds marked for the site; viewer reads. A `PartnerAccess` holder sees only the companies and kinds granted, and loses them the moment access ends.

  On the phone: scan, photo or file; read number and dates with on-device text recognition, and save only after the person confirms. No document goes to an outside AI provider.

  A checklist per plant shows held, expiring and missing papers. Wording is 'обичайно се изисква', not 'задължително', unless a duty of 4.1 says so, as for the access contract above 30 kW. Take the building papers by plant size from Annex A.4 and Annex E.4 as rows of data with their mark E+; invent no others and give them no date. Register `validUntil` with the engine of 4.2, steps 60, 30 and 7; add no job. Add export of selected documents as one PDF with a Bulgarian contents page.

  Records under a legal hold or the 5-year trade-record class refuse deletion and say why. Tests: another company's id gives 404; retry of an upload makes one document; a company without a plant; an old file seen once as a document; revoked partner; a 60 MB file; a PDF renamed to .jpg."
- **Done when:**
  - A permit that expired yesterday is flagged and still opens.
  - A partner with access to one company cannot list or open anything of a second one.
  - Every download is in the audit trail.
  - Scanned dates are never saved without a person's confirmation.
  - Every file stored in Phases 2 and 3 opens from «Документи», and none was copied.
  - Offline, the list explains that documents need a connection. It does not show an empty state.

#### 4.4 Filings (L)

- **Why:** The figures for АУЕР and ФСЕС already sit in the app after Phase 3. Copying them by hand is where people lose time and make mistakes. Agrent proved the model with ЕПОРД: the app prepares and the person submits. It ships after launch, behind `filings.prepare`, because the official forms and the act that sets the 2027 cap are not in our hands.
- **Source:**
  - `agrent-ios: Agrent/Epord/` (pattern: prepared values beside the official site; the app never presses submit), `agri-saas: src/lib/regulatory/epord-notice.ts` and `src/app-layer/usecases/epord-notices.ts` (pattern: one pure module decides when and what), the PDF kit already in the server from 2.6 and 3.8 (use).
- **Build:**
  - `FilingTemplate` (kind, version, authority, official form address and fingerprint, date obtained, valid from, status `DRAFT` or `CONFIRMED`), `FilingDraft` (company, duty, period, template version, input snapshot, content hash, status `PREPARING`, `READY`, `EXPORTED`, `REPORTED_SUBMITTED`, `NEEDS_CORRECTION`, `CORRECTED`), `FilingLine` with the source of each figure.
  - Folder `groundwork/forms/` (0.4): each official form as obtained, with its address, date and fingerprint. We hold none today. Collecting them is an owner task that can start at once.
  - Kinds: `AUER_QUARTER`, `AUER_YEAR`, `FSES_5_MONTH`, `FSES_5_YEAR`, `FSES_CAP_2027`, `NSI_SOLAR_YEAR`, `GRID_CHANGE_NOTICE`. 9.6 adds one more for the 2027 declaration of a stand-alone battery (D-38); build none for it here.
  - `FSES_CAP_2027` lives for one year: the first declaration is due 15 February 2027, before this sub-phase, and the last 15 January 2028. As in 3.3, compare the release date with the months left and ask the owner before building the kind. Without it the reminder and the figures of 3.3 stay.
  - Outputs, in Bulgarian: a review screen with one copy button per field, PDF, XLSX, and hand-over to the accountant. Open filings register their dates with the reminder engine of 4.2.
- **Law:**
  - ФСЕС 5%: ЗЕ чл. 36е. The base is revenue from sold electricity ex VAT, plus premium ex VAT. RES plants commissioned after 1 January 2021 do not owe it unless their energy is bought under чл. 31 ЗЕВИ.
  - 2027 contribution: 2027 budget act, ПЗР § 2. The declaration covers all free-price revenue, on a form approved by the energy minister (not found). The calculation belongs to 3.3 and Annex B.8.3 and is not repeated here. What one deal is under a monthly contract is question Q-04 (Annex A.12), so 3.3 returns two readings (each quarter-hour, each settlement month) as a range. A missing or late declaration costs 5,113 to 10,226 EUR (ал. 19), late payment 10% of the sum (ал. 20).
  - The content and format of the АУЕР report are set by an ordinance under ЗЕВИ чл. 54, which we did not read.
- **Prompt:** "Repositories: `energent-web`, then `energent-ios`. Read sub-phase 4.4, the levy rules from 3.3, statements from 3.5, the duty engine and Annex A. In `agrent-ios` read `Agrent/Epord/EpordFill.swift` and `EpordViews.swift` for the principle: we prepare, the person submits.

  Build `FilingTemplate`, `FilingDraft` and `FilingLine`. Everything sits behind the flag `filings.prepare`, off. First look in `groundwork/forms/` for the official form of each kind. If it is missing, build the figures sheet with our own headings, keep the template `DRAFT`, say on screen that the official form was not checked, and ask me for it. Never invent a field name or a portal address. Ask me first whether `FSES_CAP_2027` is still worth building.

  Revenue comes from confirmed statements and invoices, never from meter energy times price. Production comes from the meter; show inverter production separately and let the person choose, because the АУЕР ordinance was not read. Every line opens its source. A missing statement blocks `READY` and names the month.

  `FSES_CAP_2027`: do not write a second calculation. Take the result of the contribution function of 3.3 for the month, show both readings and the range, and name the open question. Fill one amount into the declaration only when counsel's answer to Q-04 is stored in `groundwork/law/opinions/` and 3.3 returns one figure, or when a person types the amount, which then carries their name and a note. Until then the amount stays empty and the draft cannot be `READY`. The part that declares all free-price revenue is filled either way. While 3.3 refuses with `CAP_MISSING`, show 'таванът още не е определен' and no contribution. While the flag `levies.contribution-2027` is off, the draft holds only the revenue part and says why.

  `EXPORTED` is not submitted. The person reports submission with date, incoming number and an optional receipt. If a source figure changes later, set `NEEDS_CORRECTION` and show old and new values; never edit a submitted draft.

  Tests: plants commissioned on 1 and 2 January 2021; a company with one plant that owes and one that does not; a credit note; the fourth quarter due 25 January; the contribution in the draft equal to 3.3 in both readings; hash stability. The code contains no sender, signature or portal login. Report missing forms and legal questions."
- **Done when:**
  - For three pilot companies the prepared figures equal what their accountant filed for the same period, or the difference is explained.
  - No draft can be `READY` with a missing source.
  - A changed statement after submission raises a correction with both values.
  - Searching the code finds no call to an authority's system.
  - The 2027 draft and the «След вноските» view of 3.3 show the same amounts for the same month.
  - Without the cap, or with `levies.contribution-2027` off, an ordinary producer's draft shows no contribution, and the reminder for the 15th still comes.

#### 4.5 Premium, preferential price and guarantees of origin (M)

- **Why:** For supported plants the money depends on papers. ФСЕС pays no premium for energy without transferred guarantees of origin. The law also makes most supported producers hand their guarantees over without payment, so a guarantee is not always income. It ships after launch, behind `support.ledger`.
- **Source:** 3.3 for all calculations; `agri-saas: src/app-layer/usecases/support-schemes.ts` (pattern: reviewed values with a source); the PDF kit already in the server from 2.6 and 3.8 (use).
- **Build:**
  - `PremiumClaim` (month, energy, amount expected, papers, paid amount), `GuaranteeOfOrigin` (production month, MWh, obligatory recipient, state `DUE`, `REQUESTED`, `ISSUED`, `TRANSFERRED`, `EXPIRED`), `SupportYear` (energy and revenue counted against the yearly ceiling).
  - iPhone «Премия и гаранции за произход»: this month's claim as a checklist, the year's ceiling, the guarantee ledger with days left.
  - Guarantee expiry and open claims register their dates with the reminder engine of 4.2.
- **Law:**
  - Premium, ЗЕ чл. 36и: papers by the 20th; guarantees or monthly certificates transferred; sold under чл. 100, ал. 4 or 6, or on the balancing market; a monthly declaration that the producer is not an undertaking in difficulty; no debts to the fund; ends for the year at the net specific production or its revenue equivalent (ал. 5).
  - Preferential price, ЗЕВИ чл. 31, ал. 5, 15 and 16.
  - Guarantees, ЗЕВИ чл. 34: 1 MWh, 12 months. Preferential energy goes to the final supplier (ал. 10); premium to ФСЕС (ал. 9); other support, including EU grants not awarded by tender, to the buyer of the energy (ал. 8), all without payment; long-term RES contracts to the buyer (ал. 12). Only the rest may be sold apart, once, to a final customer (ал. 11).
  - Fees: 10.23 EUR per request, 0.02 EUR per transfer (ДВ 39/2026). The filing deadline is in Наредба Е-РД-04-2/2024, not read (unverified).
- **Prompt:** "Repositories: `energent-web` and `energent-ios`. Read sub-phase 4.5, the regime and `RegulatoryValue` from 2.1, the levy rules of 3.3, the duty engine (4.1) and Annex A. Do not write a second calculation of premium or preferential price; call 3.3. Keep the feature behind the flag `support.ledger`, off.

  Build `PremiumClaim`, `GuaranteeOfOrigin` and `SupportYear`. A premium claim is a checklist for one month: expense document, transferred guarantees or certificates, declaration that the company is not an undertaking in difficulty, no known debt to the fund, energy sold by an allowed route. The app fills what it knows and asks the rest. It never answers the difficulty question for the person and never pre-ticks it. When ФСЕС pays, the person enters the amount and the app shows the difference from the expected one.

  Decide who receives each guarantee with one pure function over regime, support and contract, following the five cases in the Law section. It returns the recipient, the paragraph, and whether a sale is possible. If EU funding is unknown, ask; do not assume free sale. A guarantee's value is shown as its own line beside the comparison, and only when a sale is possible. It never enters the market value, the gap or the amount after levies.

  Issue whole MWh and carry the remainder to the next month; mark this rule unverified until the ordinance is read. Register the end of the 12 months with the reminder engine of 4.2, with steps 60 and 14; add no job.

  `SupportYear` counts from 1 January. Show energy used, energy left and a forecast crossing date. For plants below 500 kW explain both outcomes at the crossing: stay with the final supplier at the weighted exchange price less administrative costs, or move to a standard group, with the return on 1 January.

  Premiums and forecast prices are dated; a decision changing on 1 January 2027 must split the year correctly. Tests: all five recipients; the December to January boundary; a premium of 0.00; the ceiling crossed inside a month; production on 29 February. Report what the pilot producers' premium contracts say that differs from this."
- **Done when:**
  - Each of the five recipient cases gives the right recipient with its paragraph.
  - A claim cannot be marked complete while a legal condition is unanswered.
  - The ceiling forecast for a pilot plant is explainable from its own intervals.
  - No screen promises that a premium will be paid.
  - Entering a guarantee's price changes no figure in the comparison, proved by a test.

#### 4.6 VAT, self-billing and the accountant (M)

- **Why:** Traders often issue the producer's invoice. The producer still answers for it, and from 1 July 2028 must report a self-billed electronic invoice to НАП within 5 days. The accountant is also the best person to bring several producers at once. It ships after launch, behind `tax.accountant`: e-invoices start on 1 July 2028, and the tax opinion is not in hand.
- **Source:**
  - `agri-saas: src/app-layer/usecases/invoice-scan.ts` and `agrent-ios: Agrent/Calculator/InvoiceReviewView.swift` (adapt: scanned values fill a form and are saved only after confirmation).
  - `inflect-compliance: src/lib/pm/time/export.ts` and `src/lib/pm/time/export-xlsx.ts` (adapt: one table, CSV and XLSX writers, headings in the reader's language, cells that start a formula are neutralised). 6.6 exports costs through the same writers.
- **Build:**
  - `TaxProfile` (VAT status, registered on, owner type, trader's country), `EnergyInvoice` with lines shaped after EN 16931, kinds `SELF_BILLED` and `ISSUED`, states `RECEIVED`, `ACCEPTED`, `DISPUTED`. It is income only. What the company pays belongs to the one cost table, `CostEntry` (6.6); build none here. `AccountantPack` per company and month. It holds links to filings only once 4.4 is built; until then that part is left out, not shown empty.
  - Turnover meter with a forecast crossing date; self-billing inbox; accountant home with companies down and months across, searchable for 60 clients; export with Bulgarian headings.
  - The screens for partner access left out in 1.2 and 1.8: invite an accountant's office, choose what it sees, end the access; on the phone and under `/c/{companySlug}/settings`.
- **Law:**
  - VAT threshold: 60,000 EUR from 1.1.2027, 70,000 from 2028, 75,000 from 2029 (ЗДДС чл. 96, ал. 7, ДВ 110/2026, § 24).
  - Structured e-invoices from 1.7.2028 (чл. 113, ал. 16); self-billed data to НАП within 5 days (чл. 120д, ал. 2); a supply up to 30.6.2028 invoiced after 1.7.2028 needs the structured form (§ 98, ал. 2); receiving address by 30.6.2028 for those registered on 1.1.2028 (§ 99).
  - Which sales count toward the threshold, the deadline to register, excise, property tax and income tax of a natural person are unverified (Annex A.12, Q-12 to Q-14). The tax adviser from 0.5 answers them.
- **Prompt:** "Repositories: `energent-web` and `energent-ios`. Read sub-phase 4.6, statements (3.5), the statement check (3.6), `PartnerAccess` (1.2) and the tax opinion in `groundwork/law/opinions/`. If it is not there, build behind the flag `tax.accountant`, leave the flag off and say so. In `inflect-compliance` read `src/lib/pm/time/export.ts` and `src/lib/pm/time/export-xlsx.ts`; in `agri-saas` read `src/app-layer/usecases/invoice-scan.ts`.

  Build `TaxProfile`, `EnergyInvoice` and `AccountantPack`. A trader's invoice made for the producer lands in an inbox. The app compares its energy, price and total with the statement check from 3.6 and shows agreement or difference. The person accepts or disputes; nothing is accepted by silence, and a dispute opens 3.6's letter as a draft. Net, VAT and gross are separate exact fields. A foreign trader never gets a guessed VAT treatment: the app asks the accountant.

  The turnover meter adds invoiced sales in the app and other turnover the person types. Label it 'по данните в приложението'. Thresholds are dated `RegulatoryValue` rows. Until the adviser confirms which sales count and the registration deadline, it warns and gives no legal conclusion.

  From 1 July 2028 a self-billed invoice of a VAT-registered producer starts a 5-day duty through 4.1. Do not transmit anything to НАП and do not create an official electronic invoice: a software vendor whose defect blocks transmission can be fined (чл. 192б ЗДДС).

  `EnergyInvoice` holds income only. Create no table for costs: 6.6 brings `CostEntry`.

  The monthly pack holds invoices, energy, trader fee, balancing, access price, ФСЕС, the 2027 contribution and premium, the last four from the functions of 3.3, as XLSX and CSV per company and plant, with Bulgarian headings. Where 3.3 gives a reason instead of an amount, print the reason. Add links to filings only if 4.4 is built. Include monthly totals but no interval prices: the exchange licence limits passing its data on. Neutralise cells that begin with =, +, -, @, tab or return.

  Build the partner-access screens on phone and web over the usecases of 1.2. An accountant sees only granted companies, cannot change contracts or plants, and each export is audited. Tests: credit note; pre-2026 BGN invoice converted at 1.95583 with the original kept; an invoice issued 2 July 2028 for June; crossing the threshold inside a month."
- **Done when:**
  - An accountant with five client companies sees every month's state on one screen and exports each with one action. With 60, a client is found by name or ЕИК.
  - An owner gives an accountant's office access and ends it, without help from us.
  - Package totals equal the statements to the cent.
  - Without 4.4 and 4.5 the package is complete and mentions no filing.
  - A difference between invoice and statement check cannot be accepted without being seen.
  - No export contains interval price data.
  - All tax thresholds change by date without a release.

#### 4.7 Subscription, App Store and launch (M)

- **Why:** The comparison is worth far more than its price, but only if people trust it. That needs clear plans, easy leaving and no trader's money. It also needs people to see it: nobody pays for a comparison of their own month that they have never seen, so the free plan includes one.
- **Source:**
  - `agri-saas: src/lib/billing/entitlements.ts` and `src/lib/billing/past-due.ts` (adapt: one place decides what a plan allows), `src/lib/stripe.ts` (pattern: a paid period of a company; no card payment is built), `src/app-layer/usecases/launch.ts` with `docs/runbooks/launch.md` and `docs/runbooks/launch-rollback.md` (pattern: write the snapshot to the audit record first, then open; one switch to open registration, one to return).
  - `agrent-ios: docs/app-store/privacy-and-review.md`, `review-notes.md`, `listing-bg.md`, `listing-en.md` (adapt), `Agrent/Account/DeleteAccountView.swift` and `Agrent/Auth/DeletionPendingView.swift` (port through `AuthKit`).
  - Agrent iOS has no in-app purchase, so StoreKit is new work.
- **Build:**
  - `Subscription` (source `APP_STORE` or `INVOICE`; held by the person who bought it, or by the company that is invoiced; number of places, state, period), `PlanPlace` (subscription, company, and the plant it is for; no plant only in the project case below), `BillingEvent`, `WithdrawalStatement`; one function `entitlementsOf(company)`, which also names the plants that hold a place. The file and storage limits of the plan return to the upload path of 1.1 (`src/lib/upload/ingest.ts`) through it; 1.1 took the old billing check out.
  - **Plans**, the proposed default for owner decision O3: free, owner (App Store), portfolio (by invoice).
  - **Tiers.** On Apple's page on subscriptions, read on 31 December 2026, a person holds one subscription in a group at a time, and we found no way for a person to buy one with a quantity. So "per plant" is sold as fixed tiers in one group. Proposal: 1, 2, 3, 5 and 10 places, at the price per plant of O3 times the places. Above 10 places: by invoice.
  - **Places.** The subscription belongs to the buyer. The buyer spreads its places over active plants of all companies where they are OWNER, so one purchase serves an owner with one company per plant. A plant holds one place at most; the plan page says so before a second owner pays for it. Moving up counts at once. Moving down counts from the next renewal, and the buyer chooses before then which plants keep a place; without a choice the oldest places stay. When the buyer stops being an owner of a company, its places last to the end of the paid period and its other owners are told.
  - **A company with a project and no plant** (O16, O19), proposed default: its open projects together take one place, until they are finished or stopped. The plant that a finished project creates takes over that place (6.8), without a new purchase. In a company that already has a plant, the new plant needs a place of its own.
  - **Plan by invoice.** A staff page under `/staff` and the usecases behind it: start, renew and end a plan with the invoiced company, number of places, period and invoice number. Each act needs a reason and writes to the staff audit list (1.8). The invoice itself is issued in our own accounting; the app keeps its number. An owner of the invoiced company spreads the places as above. The end date is a source of 4.2 (30 and 7 days, to owners), and the page lists plans that end within 60 days. At the end the plan lapses like one from the App Store.
  - The table below is the content of `entitlementsOf`. "Lapsed" is a company that had a place and has none. In a company with places, a further plant without one is treated as in the last column.

| Action | Free | Paid | Lapsed |
|---|---|---|---|
| Prices and price alerts | yes | yes | yes |
| Active plants | 1 | one for each place | 1, chosen by the owner; the others can be read |
| Duties, deadlines and reminders | yes | yes | yes, for all plants |
| Meter-file import | yes, for the active plant | yes | yes, for the active plant |
| Contract entry | 1 contract | yes | existing ones can be read and ended |
| Statement scan or entry | the free month | yes | no |
| Full comparison with its explanation, «След вноските» and statement check | **one closed month**, kept readable for good | every month | finished ones can be read |
| Letter to the trader | the free month | yes | existing drafts can be read |
| Offers, replay and what-if | no | yes | existing results can be read |
| Monthly report «Месечна справка» | no | yes | existing ones can be opened |
| Documents | store and open, within a free storage limit set as configuration | with a larger limit | open and export; no new files above the free limit |
| "Bank folder" PDF | no | yes | no |
| Projects of a company with a plant (opened by 6.2 or 6.3) | no | yes; people from outside are free | a running project can be read and stopped, and its papers downloaded; nothing else |
| Projects of a company with no plant (opened by 6.2 or 6.3) | no | yes; they take one place together | the same |
| Filings (4.4, once switched on) | no | yes | drafts already prepared can be read and exported |
| Export of own records, account deletion, withdrawal | yes | yes | yes |

  - Later features add or open a row in this table, never a rule of their own. The sub-phase that builds the feature names its row, its three cells, and a test for a company that has it and one that does not. Rows we expect: live connection (5.1 to 5.8; entries by hand in the curtailment log stay free), projects (6.2 or 6.3), work orders with the rest of Phase 7 (opened by 7.1 or 7.2, whichever is built first), turbines (8.1 to 8.5), forecast (9.1 to 9.4), battery simulator (9.5), assistant (10.6), limiting a plant (11.1), public API (11.4). Proposed default for these: paid, with stored data readable after a lapse. Site check, offer board and enquiries (10.2, 10.3, 10.5): proposed default open to every company, and their row says so. A session whose feature fits no row here asks the owner before it builds. A feature that costs us money per plant is never built without its row.
  - The free month: the owner picks any closed month of the active plant. It is used up only when a comparison without a refusal is finished. Corrected files and a new run of the same month stay free. It is granted once for each company and once for each person, and is not granted again after a plan lapses.
  - The store page has Bulgarian as its primary language and English as an optional second one. Listing, screenshots, demo company, plan page, withdrawal page and legal pages are written in Bulgarian first. Only the notes to Apple's reviewer are in English.
  - Paywall, plan page, withdrawal page (app and web), listing, review notes, demo company, `/privacy`, `/terms`, `/contact`, status page, the runbooks for launch and rollback, `docs/privacy/dsa-size-check.md`. The work has two prompts: 4.7a for plans and payment, 4.7b for the store page, the public pages and the launch.
- **Law:**
  - ЗЗП чл. 52а (ДВ 87/2026): a visible withdrawal function for consumers during the whole withdrawal period, labelled «откажете се от договора тук», then «потвърждавам отказа», or an equally clear wording; an acknowledgement on a durable medium, with content, date and hour, by the end of the working day. The period's length and how it applies to App Store purchases come from the lawyer in 0.5.
  - App Store rules 3.1.1, 3.1.3(b), 5.1.1(v) and 5.2.2, as recorded in Agrent's review file; read the current text before building.
- **Prompt:** "This is part 4.7a, plans and payment. Repositories: `energent-web` and `energent-ios`. Read sub-phase 4.7, owner decisions O3, O4, O16 and O19, and the legal notes from 0.5. In `agrent-ios` read `docs/app-store/privacy-and-review.md`; in `agri-saas` read `src/lib/billing/entitlements.ts`. First read Apple's current rules and StoreKit documentation and write down, with addresses and dates, whether one person can hold two subscriptions of a group, whether one can carry a quantity, and how moving up and down works. If that contradicts the tiers of 4.7, stop and ask.

  Build `entitlementsOf(company)`; no screen or route decides a plan by itself. The upload path of 1.1 takes its limits from it. Purchases use StoreKit 2 with server verification and Apple's server notifications, stored once per notification and applied in any order. Sell the fixed tiers of 4.7 in one group, and let the buyer spread places through `PlanPlace` as described there, also for a company with an open project and no plant. Portfolio customers pay by invoice; the app shows no link or price for paying elsewhere.

  Build the staff page for plans by invoice as in 4.7: a typed reason and an audit entry for each act, a deadline source for the end date, no invoice from the app.

  Build the plan table of 4.7 as data, one row per action, and test every cell; keep the two project rows unreachable until 6.2 or 6.3 opens them, but test their cells, the right of a lapsed company to stop a project too. The free plan includes one full comparison of a closed month the owner picks. A refused comparison does not use it up, and correcting that month stays free. Grant it once for each company and once for each person. When a plan lapses, nothing made disappears and reminders go on. The paywall appears only for a paid action, never on the way to the free month.

  Ask the buyer: company or private person; no answer means private. Build the withdrawal page in the app and on the web with the two statutory labels, asking only for name, contract and e-mail, and at once send an acknowledgement with the content, date and hour of the statement. For App Store purchases also show the way to Apple's refund request.

  Tests: refund, grace period, upgrade, a repeated notification, one buyer with two companies and one plant in each, moving a tier up, and down with and without a choice of plants, two owners paying for the same plant, a buyer who stops being an owner, a company with a project and no plant before and after its finish, an invoiced plan started, renewed and expired, the free month for a second company of the same person, a file above the free storage limit, a clock set wrong."
- **Prompt:** "This is part 4.7b, store page, public pages and launch. Repositories: `energent-web` and `energent-ios`. Part 4.7a is merged; if not, stop. Read sub-phase 4.7, owner decisions O4 and O5, section H4, and the lawyer's answers in `groundwork/law/opinions/`. In `agrent-ios` read `docs/app-store/`; in `agri-saas` read `src/app-layer/usecases/launch.ts`, `docs/runbooks/launch.md` and `launch-rollback.md`.

  Bulgarian is the store page's primary language: write listing and screenshots in Bulgarian first, then English as the second language. Claims are limited to what the build does; no saving is promised, and no trader or exchange name is used as advertising. Prepare a synthetic demo company with two plants, contracts and three closed months.

  Build `/privacy`, `/terms` and `/contact` in Bulgarian, with English for those who choose it. They open without signing in. Take the legal wording from the lawyer's answers. Where a text is missing, leave a marked gap, name it in your report and write no law yourself. A notice sent through `/contact` is stored, reaches a named person and gets an acknowledgement. Generate the list of data and processors in `/privacy` from the personal-data registry. Build a public status page that says in plain words whether prices, imports and sign-in work, without company data.

  Opening registration is the flag `signup.open` of 1.3: one audited act that stores a snapshot first, and one way back that locks out nobody already inside. The opening act refuses while a marked gap is left in a public text. Leave it off. Write `docs/runbooks/launch.md` and `docs/runbooks/launch-rollback.md` with each step, its check and who does it.

  Write `docs/privacy/dsa-size-check.md`: the company figures I give you, the article of the Digital Services Act on small firms as you read it today with its address, and the open question for the lawyer. Do not decide the answer.

  Tests: every public page without a session and with a third language set; a test notice; a notice with a script in it; opening refused because of a marked gap; opening and closing registration with a person already inside. Do not submit to Apple; report what I must enter by hand."
- **Done when:**
  - A free user reaches a finished comparison of one closed month without paying and without seeing a payment screen on the way.
  - Every cell of the plan table has a passing test.
  - One buyer with three companies and one plant in each pays once and has all three plants covered.
  - An invoiced plan is started and renewed by a named staff member, warns its owners 30 and 7 days before the end, and then falls back exactly like an App Store plan.
  - Buying, upgrading, cancelling and a refund in Apple's test environment each give the right rights within a minute.
  - A lapsed company still exports everything and still gets reminders for existing duties.
  - A private person can withdraw in two steps and receives the acknowledgement.
  - The demo company passes a full walk-through by a person who has not seen the app.
  - The plan page states that no trader pays us.
  - `/privacy`, `/terms`, `/contact` and the status page open without signing in, and a test notice reaches a named person.
  - The two launch runbooks were followed once on staging by a person who did not write them, and the size check for the Digital Services Act is on file.
  - On a phone set to a third language the store page, the paywall and the withdrawal page are Bulgarian.

#### 4.8 The bridge from Agrent (L)

- **Why:** Farmers with solar plants are the first people we can reach. Agrent already holds their company, parcels and land leases. Agrent has no idea of a plant, and it should not get one. The work touches four repositories and needs a release of each iPhone app, so it is done in two steps and ships after launch. It waits for O1 (name and link address) and for Agrent's own release, not for H4.
- **Source:**
  - `agri-saas: prisma/schema/agriculture.prisma` (`FarmProfile`, `Parcel`, `ParcelLease`), `prisma/schema/farm-identity.prisma` (verified ЕИК), `prisma/schema/automation.prisma`, model `GoogleOAuthState` (pattern: a single-use server-held token), `src/lib/feature-flags.ts`.
  - `agrent-ios: Agrent/Dashboard/HomeCards.swift` and `Agrent/Tabs/AppSurface.swift` (where the card goes), `scripts/refresh-agri-saas-routes.sh` (route contract).
- **Build:**
  - **4.8a, the link (one pull request in each Agrent repository).** Card «Имам соларна или вятърна централа» that explains the energy app and opens its App Store page. No data moves. Behind the flag `energy.bridge`.
  - **4.8b, the hand-over (one pull request in each of the four).** Agrent: a consent screen listing each item, and `EnergyHandoff` (code hash, encrypted payload, 10 minutes, single use, revocable), behind the flag `energy.bridge-handoff`. Energy: `AgrentImport`, a preview with the parcel's outline, creation of a `Company`, and then the wizard «Добави централа» of 2.1 with place and cadastral identifier filled in. The person adds technology, capacity and commissioning date, and `createPlant` of 2.1 makes the plant. No draft `Plant` is stored. The outline, and the number and end date of the lease, stay in `AgrentImport`; number and end date are proposed when the person files the lease (4.3).
- **Law:** Leases name third persons. Data moves only on the farmer's request, for one purpose. Record the transfer in both registers of processing.
- **Prompt:** "This sub-phase changes four repositories: `agri-saas`, `agrent-ios`, `energent-web`, `energent-ios`. The first two are writable for this task only, one pull request each, for each step, under their own `CLAUDE.md`. Read sub-phase 4.8 and both files first. Finish step 4.8a and report before you start 4.8b.

  4.8a: in Agrent add, behind the new flag `energy.bridge` (default off), a card 'Имам соларна или вятърна централа' for owners and administrators only, never for МЕХАНИЗАТОР. It explains the other app and opens its App Store page. Nothing is copied.

  4.8b, behind `energy.bridge-handoff` (default off): the card opens a screen that lists what can be copied, each with its own unticked switch: company name; ЕИК, only if staff verified it; chosen parcels with outline and cadastral identifier; the end date and number of a lease on those parcels. Landowners' names, ЕИК, rents, crops, costs and every other farm record are never offered and never leave.

  On consent the Agrent server stores an encrypted payload and the hash of a random code, valid 10 minutes and once. The energy app opens through its own link, the person signs in there, and the energy server exchanges the code with Agrent directly over an authenticated server call. The payload never passes through a URL, a log or the phone's storage. Agrent then shows which energy company received it and when; before that the farmer can cancel.

  The energy app shows a preview with the parcel's outline and creates a company after confirmation. It then opens the plant wizard of 2.1 with place and cadastral identifier filled in from `AgrentImport` on the server; of several parcels the person picks one. Only `createPlant` makes the plant, when the person finishes the wizard; store no draft plant. Propose the lease's number and end date when the person files the lease in Documents. An existing company with the same ЕИК is not overwritten or joined: say so and stop. There is no later synchronisation, no shared account and no shared database.

  Agrent rules to respect: texts in Bulgarian first, with English, OpenAPI, route inventory, assistant action registry, personal-data and farm-erasure registries. Tests: expired, reused, cancelled and stolen code; revoked administrator; unverified ЕИК; a deleted farm; both flags off. Report the consent text for my approval. Do not switch a flag on."
- **Done when:**
  - A test farmer sees the right outline in the preview and finishes the wizard without typing the company, the place or the parcel's number. If they leave the wizard, no plant exists.
  - A used or expired code gives one plain answer and no data.
  - A search of the payload finds no landowner's name.
  - Deleting the farm in Agrent changes nothing in the energy app, and the consent text says so.
  - With both flags off, Agrent behaves exactly as before. With only the first on, no farm data leaves it.

**Hardening H4.** This is the public launch gate. It covers Phases 1 to 3, 4.1, 4.2, 4.3 and 4.7. It cannot close while H3b is open. Registration stays closed until every point below has evidence. A row about a feature that is switched off is answered with the flag's name, its state in production and a test that the feature is unreachable on the phone and refused by the server.

- **Price data rights.** The signed exchange contract with redistribution right is on file, in force and paid. The written answer on derived figures is on file. Every price series served has `mayDisplay = true` and a licence id; one without gives a refusal. End users accept that the data is for their own needs. No export or public page contains interval prices unless the contract allows it. App Review can be shown the permission.
- **Comparison wording.** The lawyer signs the exact Bulgarian and English texts of the comparison, the statement check, the letter to the trader and the listing. A test over all texts fails on wording that says a trader owes, cheats or underpays because of a market comparison. Estimate, preliminary and final differ without colour.
- **Duties and filings.** Every rule shown as a duty is `IN_FORCE` and `CONFIRMED_BY_ADVISER`, with its opinion in `groundwork/law/opinions/`, and was looked at again after 1 January 2027. `duties.minimumVerification` is set to `CONFIRMED_BY_ADVISER` in production. The same holds for every `RegulatoryValue` behind a final figure. One date gives one set of reminders, including the meter request of 2.6 and the notice dates of 3.7. The threshold matrix passes. A trial migration shows that 6.4 can extend `DutyRule` without changing a row. КЕВР's premium decision for 1 January 2027 and the 2027 cap act are checked again on the day of the gate. While `levies.contribution-2027` is off, a plant above 1 MW sees the reason and no amount. No code path sends to an authority.
- **Language.** With no choice made, everything is Bulgarian: signed-out pages, first launch on a phone set to a third language, invitations, e-mails and pushes from background jobs, errors, PDFs, exports, legal pages. A removed English string gives Bulgarian, and a removed Bulgarian string fails the build. A person reads every Bulgarian text aloud once. The store's primary language is Bulgarian.
- **App Store review.** A reviewer's path works on a clean phone with the demo account: sign-in, comparison, document, subscription, deletion. Listing, screenshots and notes match the submitted build. No placeholder screen is reachable.
- **Privacy answers.** The App Store answers, `PrivacyInfo.xcprivacy`, `/privacy` and the server's personal-data registry are compared field by field and agree. Contracts, plant location, invoices, device tokens and crash data are declared. Every processor is listed with its country. No personal data is found in a week of logs, crash reports and push texts.
- **Account and company deletion.** Deletion starts inside the app, freezes at once, can be cancelled in the stated period, then erases. The person sees first what stays and why: a company with other owners, trade records under the 5-year class. Vendor and meter-portal credentials and files are gone from storage. A restored backup does not bring the person back.
- **Withdrawal and subscription.** The withdrawal function works in app and web, and the acknowledgement arrives the same working day. A forged purchase, a replayed notification and a purchase claimed by a second person give no rights. One purchase never covers more plants than its places. An invoiced plan was started, renewed and left to expire by a named staff member. The plan table of 4.7 is tested cell by cell, and a free user finishes one month's comparison without paying.
- **Contact and identity.** The publishing company is entered in the Commercial Register and is named the same way in the terms, the privacy notice, the App Store account and the invoices. The contact point under the Digital Services Act opens without signing in, and a test notice reaches a person. The size check for the Act is on file (`docs/privacy/dsa-size-check.md`, 4.7).
- **Cyber Resilience Act and incidents.** The written procedure in `docs/runbooks/incident.md` covers actively exploited vulnerabilities and severe incidents: warning in 24 hours, notification in 72 hours, final report 14 days after a fix, or one month for incidents (Regulation (EU) 2024/2847, Art. 14, in force since 11 September 2026). It names people, templates and recipients and has been rehearsed. A personal-data breach follows its own 72-hour path (GDPR Art. 33). Every release of the server and the app has a software bill of materials, and a job reports a release without one. Whether the app falls under the Act is our reading; the lawyer confirms it.
- **Restore drill.** The newest backup and a point in time are restored on a separate machine. Interval counts, statement totals and one comparison per pilot plant equal production. Encrypted fields open. Measured data loss and duration are written down against the targets of 1.7.
- **Isolation and files.** Every company-owned route and every document download is attacked as another company, a revoked member, a former partner, a technician and a viewer. A technician finds no money in any answer. A malicious PDF and a formula in a spreadsheet are harmless.
- **Load.** Proposed targets, for the owner to confirm: 500 people open prices within five minutes of publication with p95 under 500 ms and no 5xx; 200 monthly comparisons finish within 30 minutes while reads keep the target; the push for tomorrow's prices reaches the pilot group within 5 minutes.
- **Accessibility.** The ten main screens are completed with VoiceOver, at the largest text size, with Voice Control in Bulgarian, in sunlight contrast and one-handed. The comparison chart has a table with the same numbers.
- **Support and the way back.** One address answers, with a stated reply time and an owner for weekends. Written answers exist for the ten likeliest questions, among them "why is the gap not what my trader owes me". Alarms for a stale price feed, failed imports, a failed payment feed and the expiry of the price licence reach a person. Closing registration was rehearsed and took nothing from existing users.

**Short check lists after launch.** Each of these opens its flag only when its own list has evidence in `docs/hardening/H4-after-launch.md`. The privacy answers, the personal-data registry and the isolation attacks are repeated for its new records each time.

- **4.4 Filings.** Every template offered is `CONFIRMED` against an official form in `groundwork/forms/`; the others show "form not checked". Figures of three pilot companies equal what their accountants filed. The 2027 amount equals 3.3, or is empty. A search finds no call to an authority's system. The answers to Q-04 and Q-05 are on file, or the fields they decide stay empty.
- **4.5 Premium and guarantees.** The five recipient cases pass. Premiums and forecast prices were re-read at the source on that day. The rules that rest on Наредба Е-РД-04-2/2024 are read, or shown as unverified. No text promises a payment. A guarantee's price changes no comparison figure.
- **4.6 VAT and the accountant.** The answers to Q-12, Q-13 and Q-14 are on file, or the app shows no conclusion about them. No export contains interval prices. A formula in a cell is harmless. A revoked accountant loses access during a download. No table for costs exists beside the later `CostEntry`. Nothing is sent to НАП.
- **4.8 The bridge.** An expired, reused, cancelled or stolen code gives no data. The payload holds no landowner's name. The owner approved the consent text. Agrent's own checks, erasure registry and privacy answers are updated and green. The privacy answers of both apps name the transfer.

- **Prompt H4:** "Run the public launch gate for `energent-web` and `energent-ios` on the staging copy and the exact release build. Read section H4, sub-phases 4.1, 4.2, 4.3 and 4.7, earlier files in `docs/hardening/` (if `H3b.md` is missing or has a row the owner did not accept, say so and leave the gate closed), `groundwork/law/` and the signed price contract. Create `docs/hardening/H4.md` with one row per check: what was done, command or test name, result, evidence link, date, open items. For 4.4, 4.5, 4.6 and 4.8 record the flag's state and prove that the server refuses them.

  First write the missing automatic tests: a refusal for every price series without display rights; a scan of all texts for accusing words; a matrix of 30, 200, 500 and 1,000 kW and of commissioning on 1 and 2 January 2019 and 2021 against expected duties; a scan of exports for interval prices; every cell of the plan table; Bulgarian as the result of every missing language choice, in the app, on signed-out pages, in jobs, PDFs and exports; a duty below `CONFIRMED_BY_ADVISER` refused in production settings; equality between the App Store privacy answers, `PrivacyInfo.xcprivacy` and the personal-data registry; a software bill of materials for every release.

  Then attack: read other companies' documents, statements and comparisons with guessed ids; replay store notifications; upload a malicious PDF and a spreadsheet with formulas; revoke an accountant during a download; delete an account, restore yesterday's backup and look for the person.

  Extend `docs/runbooks/incident.md` of 1.7 with the steps of Regulation (EU) 2024/2847, Art. 14, and GDPR Art. 33: who acts, with names I give you, Bulgarian message templates, and each recipient's official address as read today. Leave a missing name or address empty and the check open.

  Rehearse and time: point-in-time restore on another machine; a reported vulnerability through the 24-hour and 72-hour steps with fictional data; a withdrawal; opening and closing registration; loss of the price feed at publication time. Load tests run on staging only.

  Walk the ten main screens with VoiceOver and at the largest text size, and record each failure.

  Check today, at the source, whether the premium decision for 1 January 2027 and the 2027 cap act have been adopted, and quote what you read.

  Prepare for a human what a machine cannot decide: the texts for the lawyer's signature, the App Store fields, the register extract. Do not sign, submit, publish or open registration. Fix defects you find in separate pull requests with a test each. The gate stays closed while any row is open, unless the owner accepts that row in writing in the file, with a reason and an end date."
