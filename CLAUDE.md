# CLAUDE.md

**Where things are.** A sub-phase, gate or front section named in a prompt is read in `docs/roadmap/` (its `README.md` says which file), an annex in `docs/annexes/`, a decision in `docs/adr/` and `docs/decisions.md`, a word in `docs/vocabulary.md`, the result of an earlier gate in `docs/hardening/`. The law register, licences, interviews and cost notes are in `groundwork/`. Real contracts, statements and meter files never enter Git. This repository holds the documents and, since the first part of sub-phase 1.1, the skeleton of the server: configuration, the language layer, the checks and two pages. There is no database, API, account or design yet.

**Commands** (Node 22, `npm ci` first)

| Command | What it does |
|---|---|
| `npm run dev` | The server on your machine |
| `npm run verify` | Lint, types, tests and every check that needs no service |
| `npm test` | Unit tests, guards and rendered tests; `npm run test:scripts` tests the scripts |
| `docker compose up -d`, then `VALKEY_URL=redis://127.0.0.1:6379 npm run test:integration` | A real job on Valkey |
| `npm run build`, then `npm run test:e2e` | The pages in a browser that asks for English; `PW_CHROMIUM_PATH` names a browser you already have |
| `npm run licence:check`, `npm run audit:check` | Licences of all packages, known weaknesses |
| `scripts/scan-secrets.sh` | Passwords and keys in the whole Git history (Linux) |
| `npm run docs:check`, `npm run i18n:check` | Links and records, Bulgarian against English |

**What the skeleton asks of new code**
- *Texts* stand in `messages/bg/` first, then `messages/en/`; a new file joins `BUNDLES` in `src/lib/i18n/messages.ts`. A value that is the same in both languages, such as a name, is listed with its reason in `messages/not-translated.json`. Text sent to a person goes through `translateFor` with that person's language, or `null` when it is not known. No text for people stands in code.
- *Language* comes from `src/lib/i18n/locales.ts` alone. Nothing reads the browser's language, and no other file writes `'en'`.
- *Numbers and moments* for a person go through `formatDecimal`, `formatEur` and `formatMoment`. The first two take decimal text and refuse anything else.
- *Names*: a customer is `Company` and a plant is `Plant`. A guard fails on the names of the source products, on "farm" and on "tenant" in our own code.
- *Ported files* get a row in `provenance/manifest.json`, then `npm run provenance:render`. Never edit `PROVENANCE.md` by hand.
- *Security checks* run on every pull request (`.github/workflows/security.yml`): secrets in the whole history, new packages with known weaknesses, and CodeQL. Repair a finding; never switch a check off to get past it.
- *Packages* have exact versions. A licence that is not on the list needs an accepted record (ADR 0009). The two `overrides` in `package.json` move the Prisma command line off versions with known weaknesses: `effect` (GHSA-7589-6fvf-x4pw) and `mysql2` (GHSA-f763-mv98-7rv9). Remove each when Prisma asks for a repaired version itself.

You are building **Energent**, a Bulgarian iPhone app and its server for owners of solar and wind plants. Repositories: `energent-web` (Next.js, TypeScript, Prisma, Postgres, Valkey, BullMQ) and `energent-ios` (SwiftUI, iOS 17, Swift 6). Reference repositories, read only: `agri-saas`, `agrent-ios`, `islestone`, `inflect-compliance`.

**Before you write code**, read this roadmap's sub-phase, `docs/adr/`, the `docs/hardening/` files of earlier phases and the code you will touch. If the task contradicts an ADR, a law note or what you find in the code, stop and say so. Do not guess a legal rule, a price, a file format or a vendor's API: read its source, or ask.

**Rules that always hold**
1. *Tenancy.* Every company-owned table has `companyId`, row-level security that the app role cannot bypass, a `companyId`-leading index and a two-company test. A record of another company is a 404.
2. *Layers.* Route: parse and call. Usecase: rules. Policy: who may. Repository: queries. Each privileged route names its permission literally; a refusal is audited.
3. *Numbers.* Money, prices and energy are exact decimals or integers, never floating point. Units are in the name (`kwh`, `eurPerMwh`). Round for a person only where a figure is shown or printed (ADR 0003), and test the rounding.
4. *Time.* Store UTC interval starts with their length. Show Europe/Sofia. The exchange day is Central European Time. Test days with 92, 96 and 100 quarter-hours.
5. *Missing is not zero.* Zero and negative prices are real values. A missing value is stored as missing, lowers coverage and is shown.
6. *Status.* A result is an estimate, preliminary or final, and says so. A new input makes a new version; the old one is kept.
7. *Rules as data.* Levies, premiums, caps, thresholds and deadlines are dated rows with an act, a gazette reference and a verification status. None is written in code. An unverified rule is never shown as fact.
8. *Data licences.* Each external series carries its licence and whether it may be shown or passed on. The API refuses what the licence does not allow. Never scrape ibex.bg.
9. *Open source.* Inside our code and images, only licences on the allow-list of Annex C.11; an exception needs an accepted ADR. Never GPL or AGPL, with two exceptions that run unmodified in their own containers: PostGIS and ClamAV. Versions pinned, licence gate green, a `PROVENANCE.md` row for each file ported from another repository.
10. *Read only.* Nothing sends a command to a plant before Phase 11.
11. *Secrets.* Vendor, meter-portal and account credentials are encrypted per company, never logged, never in a URL we control, never on the phone.
12. *Privacy.* No names, addresses, plant locations or contract terms in logs, analytics, crash reports or push text. A push carries an id; the phone may add a label the owner chose. Test fixtures are synthetic.
13. *Messages to others.* Code that writes to a trader, an authority, a vendor or a customer ships switched off. The owner makes the first real send.
14. *Language.* Bulgarian is the default and the fallback in the app, on the server, on signed-out pages, in e-mails, notifications, errors, PDFs and exports. English is a complete second language the user may choose. Write the Bulgarian text first. A missing Bulgarian string fails the build. Use the roadmap's vocabulary. Never say or suggest that a trader cheats or owes money because of a market comparison.
15. *Phone.* Every screen handles loading, empty, stale, offline, refused and error states, works at the largest text size and with VoiceOver, and shows how old its data is. Every request goes through the shared client with its contract version.
16. *Contract between the repositories.* The server's OpenAPI file is the contract. A new or changed route is documented, listed in the route inventory and checked for breaking changes in the same pull request.
17. *Tests.* Ship tests that fail when the behaviour breaks. Do not skip, weaken or delete a failing test; find the cause.
18. *People's work.* Never report a trial, interview, call or measurement on a real phone or plant that you did not perform. Prepare the script and an empty form, and list it as open.
19. *One list of tasks.* Project steps and work orders are both `WorkItem`. Never build a second task, comment or cost table.
20. *Small pull requests.* For a sub-phase of size M or L, first propose how you will split it into pull requests, each of which works and is tested alone. Wait for the answer, build the first one and stop.
21. *Plans.* A feature that only paying customers get adds its row to the plan table of 4.7 and asks `entitlementsOf`, never the plan's name.

**When you finish**, report: what was built, what was not, tests run with their results, facts you could not verify, decisions you made that the owner should confirm, and new follow-up issues. Update the docs that your change made wrong.
