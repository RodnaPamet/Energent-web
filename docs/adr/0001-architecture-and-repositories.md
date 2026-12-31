# 0001 Architecture and repositories

Status: Proposed (2026-12-31)

## Context

Later sub-phases need to know where their code goes and which existing code they may take. The owner owns all four source repositories.

- The owner first considered Islestone as the server and on 31 December 2026 chose two new repositories instead. Verified: [decisions.md](../decisions.md).
- Agrent's tenant is a farm. Its server has 600 API route files, 481 migration entries and 209 data models. Verified: counted in `agri-saas` at commit `654a292`.
- Agrent already paid for a fork: about 53% of its models came from an older compliance product, and 47 tables were dropped later. Verified: `agri-saas: docs/adr/0001-product-identity.md`, `docs/implementation-notes/2026-08-15-grc-teardown-phase3.md`.
- Agrent's machine has 2 processors and 16 GiB and is shared with another product. Verified: `agri-saas: docs/runbooks/production-vm.md`.
- Islestone has no phone app, no sign-in routes for one, and English texts only. Its maintained copy, the module `pm` of `inflect-compliance`, has 6,856 texts in Bulgarian and in English. Verified: `islestone: src/app/api/auth`, `messages/`; `inflect-compliance: messages/bg.json`, commit `3f64820`.
- Agrent's server falls back to English when the language is not known. Verified: `agri-saas: src/lib/i18n/locales.ts`.
- Part of the web interface kit derives from Dub (AGPL-3.0), and it contains Nucleo icons. Verified: `islestone: NOTICE`, `PROVENANCE.md`; [Annex D.5](../annexes/annex-d-reuse.md).
- The full cost of cutting the phone code into packages, and the size of the project core, are not known. Unverified: [Annex D.12](../annexes/annex-d-reuse.md).

## Options considered

1. **A module inside Agrent.** Least new infrastructure. The tenant would stay a farm, and plant telemetry would load the live farm database.
2. **Build on a running Islestone.** Projects exist at once. Phone sign-in and Bulgarian are missing, and much is there that a plant owner never needs.
3. **Fork `agri-saas`.** The fastest first day. Most of the code must then be deleted, a price Agrent has already paid.
4. **Write everything new.** No old names to remove. Sign-in, push and delivery, which Agrent runs in production, would be built and proved again.
5. **Two new repositories, started from a list of chosen files.** Keeps the tested platform parts, at the cost of cutting links and renaming.

## Decision

Option 5.

1. **Two repositories.** `energent-web` holds the server, the small web and all documents: Next.js, TypeScript, Prisma, Postgres, Valkey, BullMQ. `energent-ios` holds the app: SwiftUI, iOS 17, Swift 6. The server's OpenAPI file is the contract between them.
2. **The server starts from the allow-list of 1.1**, copied once from `agri-saas` at a recorded commit. Only listed files are copied. A link to a farm module is cut. There is one new first migration, and no existing migration is taken.
3. **The app starts from the neutral folders of `agrent-ios`**, held in local Swift packages with the import directions of 1.4: `CoreKit`, `AuthKit`, `DesignKit`, `TestSeamKit`.
4. **No fork and no running dependency** on Agrent, Islestone or `inflect-compliance`. Each ported file has a row in `provenance/manifest.json` with source, path, commit and hash.
5. **Project functions come from the `pm` module of `inflect-compliance`**, reduced and reshaped for energy (Phase 6), as do the checklists (7.4) and the electrical library (7.7). The project core is written new from its shape, rules and tests. A Bulgarian text is taken only with the function that shows it, then reworded. No source repository is named on a screen.
6. **One list of tasks.** Project steps and maintenance jobs are both `WorkItem`. A maintenance job adds a `WorkOrder` (7.2). There is no second table for tasks, comments or costs.
7. **Bulgarian is the default and the fallback language** of the app, the server, signed-out pages, e-mails, notifications, errors, PDFs, exports and the store page. English is a choice a person makes. It is never guessed from a browser or a phone. A missing Bulgarian text fails the build.
8. **Left out:** the web files derived from Dub, the Nucleo icons, and tldraw. The one exception is the web drawing editor of 6.9, part C, if O22 allows it.
9. **The server calculates and the phone shows.** The phone never works out a figure again.
10. **Python only for models, from Phase 5.** The service has no database access, no secrets and no internet access.
11. **Own machine in the EU.** Nothing is shared with Agrent: no machine, database, bucket, key or store record. O6 settles provider, size and whether Postgres is managed.
12. **Producers use an iPhone.** The web holds the staff console, company settings and the few pages later sub-phases name. O13 decides about Android.

## Consequences

Good:
- Sign-in, push, offline work, encryption and delivery start from tested code.
- A reviewer can compare each ported file with its source, and a monthly check lists what changed there.
- Agrent's live farm data stays apart from this product.

Bad:
- A security fix upstream does not arrive by itself. Somebody must port it.
- 1.1 and 1.4 are large, and nothing for a producer is visible while they run.
- An Android user has no producer screens.

What later sub-phases must do:
- 1.1: rename tenant to company, set `bg` as the one default language, and test that no farm, tenant or former product name remains in our identifiers.
- 1.7: stop before production while O6 is open.
- 5.7 and 8.2: give no Python container network or credentials. An ADR in 5.7 records the separate image for OpenOA.
- 6.1: prove that work orders need no change to `WorkItem`, and record the leave-out list of Phase 6 as an ADR.

## What would change this decision

- The first import of 1.1 is much larger than about 195 files (Annex D.6), and cutting links does not bring it down.
- The answers to O13 show that most owners or technicians use Android.
- One of the three stop rules at H0 is true.

## Open questions

1. **Does "own machine" allow managed Postgres (O6)?** The table of 0.1 says own machine, and O6 leaves both open. Recommendation: accept this record with the choice open, and start with Postgres in a container on our machine, as 1.7 recommends.
2. **The web domain, the app identifier and the trade mark search (O1).** The name and the repositories are decided. Recommendation: settle all three before the first upload to App Store Connect; `bg.energent.app` is proposed.
3. **The drawing editor of 6.9 (O22).** Recommendation: decide after the interviews. Parts A and B need no tldraw.
