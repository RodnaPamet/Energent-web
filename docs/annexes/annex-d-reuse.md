## Annex D: What we take from the four repositories

This annex says, for each part of our existing code, whether the new product takes it, changes it, learns from it or leaves it. The phase texts name the exact files for their own work. If this annex and a phase text disagree about a file, the phase text decides and the agent reports the difference.

### D.1 What was inspected, and how

| Repository | Commit read | State |
|---|---|---|
| `agrent-ios` | `3984c01` | live, changes daily; shallow clone, so older history was not read |
| `agri-saas` | `654a292` | live, changes daily |
| `islestone` | `c5b9aaa` | frozen; its work goes on as the module `pm` inside inflect-compliance. English only |
| `inflect-compliance` | `3f648206` | live, changes daily. Its module `pm` is the maintained copy of Islestone, with every text also in Bulgarian |

**Nothing was built, run, tested or deployed.** With one exception, everything below comes from reading files, counting lines, comparing files and three small static scans. The exception: the schedule engine and the holiday functions were run on copies outside the repositories (D.7). The scans:

- *Server imports.* A walk over the static imports of agri-saas, leaving out type-only imports. It gives sizes and shows what drags in what. Dynamic imports make some numbers larger: `src/auth.ts` reaches 239 files by static imports and 270 with dynamic ones, which is the number Phase 1 uses.
- *Swift names.* A search for type names used across folders of agrent-ios. It finds a folder that mentions another folder's type. It misses use through a member or an extension, so expect a few more knots when the compiler sees the packages.
- *Same code or not.* Files that exist in both islestone and inflect-compliance were compared with comments and white space removed.

Not looked at: the running servers, their data, App Store Connect, the Apple developer account, and whether the test suites pass today. Line counts are for orientation; take new ones on the day of the port.

### D.2 How to use it

| Verdict | Meaning |
|---|---|
| **Take** | Copy with its tests. Change names only. The phase texts call this "port" |
| **Adapt** | Copy, then change the part named in the table |
| **Pattern** | Read it, write our own. Record it as "pattern only" |
| **Later** | Useful, but not before the sub-phase named |
| **Leave** | Do not copy, also not to make a compiler happy |

Rules for each port:

1. Copy at a recorded commit. Add a row to `provenance/manifest.json` with source repository, path, commit, hash, target path and verdict. `PROVENANCE.md` is made from it.
2. Copy the test with the file. A file whose test cannot be ported gets a new test first.
3. If a listed file imports an unlisted one, stop. Either add the import with a written reason or cut the link. Cutting is the usual answer.
4. The monthly drift check reports files that moved upstream. A security fix upstream is ported at once; other changes are read and may be declined.
5. Where Islestone and inflect-compliance both hold a file, take it from inflect-compliance, or write in the manifest why not. Islestone's documents explain the reasons and stay worth reading.
6. A ported file brings its texts with it. They arrive in Bulgarian first, are reworded for energy, and never fall back to English (D.5, D.7).
7. Third-party material inside our repositories keeps its own conditions. The web interface kit derived from Dub (AGPL-3.0) and the Nucleo icons stay out (D.5). tldraw stays out too, unless the owner chooses the web drawing editor (O22, 6.9 part C).

### D.3 agrent-ios by folder

136,055 lines of Swift in `Agrent/`, 70,857 in the tests, 3,942 test functions. iOS 17, Swift 6, XcodeGen, one third-party package (Sentry). Paths are under `Agrent/`.

| Folder | Lines | What it does | Verdict | Goes to | Sub-phase |
|---|---:|---|---|---|---|
| `API` | 14,753 | Client, headers, paging, decimals, about 40 feature clients | Adapt: neutral files only (D.4). Leave the feature clients | `CoreKit` | 1.4 |
| `Core` | 6,665 | Cache, offline store, push, live updates, flags, error texts, active farm | Adapt: farm names out of six files (D.4) | `CoreKit`; `OutboxBanner.swift` to `DesignKit` | 1.4, 1.6, 6.2, 7.3 |
| `Auth` | 5,606 | Google with PKCE, Apple, passkeys, token storage and renewal, sign-out | Take, except access keys; adapt `SessionReset.swift` | `AuthKit` | 1.3 |
| `Design` | 7,208 | Colours, dates, forms, chart helpers, states, accessibility | Adapt: take the primitives, rebuild `AppMenu.swift` | `DesignKit` | 1.4, 1.5 |
| `Diagnostics` | 554 | Logs, crash reports, usage events | Take; new subsystem name and Sentry project | `CoreKit` | 1.4 |
| `Debug` | 914 | Fixture network and the switch for UI tests | Take `FixtureURLProtocol.swift` and `UITestSeam.swift`; write the catalogue new | `TestSeamKit` | 1.4 |
| `ChatKit` | 2,446 | Message list, bubbles, photos, composer | Later, and only if 10.4 is built, which depends on use of the offer board; five small links to cut | `ChatKit` | 10.4 |
| `Tabs` | 2,376 | Tabs, typed routes, deep links | Adapt: mechanics yes, list of about 30 screens no | app shell | 1.5 |
| `Account` | 4,228 | Profile, farm wizard, deletion, AI consent | Adapt: `DeleteAccountView.swift`, `FarmWizardModel.swift`, `FarmWizardDraft.swift`, `AIConsent.swift` | app | 1.5, 2.1, 3.5, 4.7 |
| `Admin` | 5,782 | Members, invitations, farm profile, audit view | Adapt members and invitations; leave access keys | app | 1.2 |
| `Notifications` | 384 | Notification list | Take | app | 1.6 |
| `Documents` | 1,753 | Camera and file upload, list, removal | Adapt: drop invoice and spraying links; leave Google Drive | app | 3.5, 4.3, 6.2, 7.5 |
| `Tables` | 503 | Shows a table read from a file and asks which column is what | Adapt | app | 2.5, 3.5, 7.1, 8.1 |
| `Web` | 454 | In-app browser for one official form | Adapt: `JSONValue.swift` into `CoreKit` | app | 1.4, 1.5 |
| `Share` | 211 | Share sheet, QR | Adapt | app | 2.6, 3.6, 6.8 |
| `Safety` | 617 | Report and block people | Later, only together with messages | app | 10.4 |
| `Dashboard` | 4,801 | Home: greeting, tiles, tile order | Adapt the tile frame; every tile is new, among them one block for an open project | app | 1.5, 2.4, 3.4, 5.5, 6.2 |
| `Trends` | 2,135 | Grain prices | Pattern: `PriceChoice.swift` (which source leads, how old). The model is new, see D.11 | app | 2.4, 3.4 |
| `Weather` | 3,235 | Forecast and charts | Adapt `SlidingChart.swift` with `SlideHome.swift`; leave the rest | `DesignKit` | 2.4, 3.4, 5.5 |
| `Calculator` | 4,631 | Farm figures, cost charts, invoice review | Adapt `InvoiceReview.swift`, `InvoiceReviewView.swift` and `CostCharts.swift`; move `Num` and `Money` out of `CalculatorView.swift` | app, `DesignKit` | 1.4, 3.4, 3.5, 4.6, 6.6, 9.4 |
| `Calendars` | 1,168 | Agrarian calendar and events | Adapt the month and list views. The row with a line about now is the model for a project stage | app | 4.2, 6.2 |
| `Epord` | 1,144 | Prepares a legal notice; the person submits it on the official site | Pattern: the best model we have for filings | app | 2.6, 4.4 |
| `Exchange` | 4,752 | Listings, enquiries, negotiation threads | Later: replace tonnes with offers per plant | app | 10.3 |
| `FarmRisk` | 3,667 | Risk by field, insurance enquiry | Pattern: explain a finding with its data; adapt the enquiry form | app | 5.7, 7.6, 10.5 |
| `Journal` | 7,926 | Diary: list, filters, PDF, sprayings | Adapt list, filters and PDF sheet; leave `Journal/Treatment` (5,252 lines) | app | 5.8 |
| `Tasks` | 4,520 | Tasks for people and fields | Adapt the screens for `WorkItem`: `TasksListView.swift`, `TaskDetailView.swift`, `NewTaskView.swift`, `CloseTaskSheet.swift`, `TaskCommentsSection.swift`, `TaskFilter.swift`. Leave `FieldOperationSection.swift` and `FieldOperationStore.swift`. 7.2 adds fields to these screens, not a second set | app | 6.2, 7.2 |
| `Mechanisator` | 608 | Narrow screen for one worker | Adapt for the technician | app | 7.3 |
| `Machines` | 1,457 | Machine list and position | Adapt the list, the map and "last heard from": a device with a state and an age | app | 5.5, 9.6 |
| `Inventory` | 3,251 | Stock and movements | Pattern for spare parts | app | 7.1 |
| `Locations` | 16,490 | Maps, field drawing, layers | Small part only. Adapt `FarmMarkers.swift`, `BulgariaMap.swift` and the cadastre search; pattern `LandRuleLines.swift` (a rule shown with its act and date) | app | 2.1, 6.4, 10.1, 10.2 |
| `Assistant` | 10,062 | Assistant, voice, proposals the user confirms | Later: the rule "propose, show, confirm" and the screen for it. Voice waits | app | 10.6 |
| `DirectMessages` | 2,677 | One-to-one messages | Later, and only if 10.4 is built | app | 10.4 |
| `Promotions` | 1,651 | Sponsored offers | Leave. If adverts ever come, they stay away from the comparison | none | none |
| `Channels` | 3,649 | Public discussion channels | Leave | none | none |
| `Knowledge` | 590 | Questions to a knowledge base, photo hint | Leave | none | none |
| `Fun`, `Lunar`, `Library`, `PublicFarm`, `Referrals`, `Placeholder` | 2,480 | Farm extras | Leave | none | none |
| `Resources` | 0 | Icons, privacy manifest, map outline | Adapt `PrivacyInfo.xcprivacy`; new icon | app | 1.4 |
| `AgrentApp.swift`, `Config.swift` | 707 | Start of the app, addresses | Adapt | app | 1.4 |

**Outside `Agrent/`:**

| Path | Verdict | Sub-phase |
|---|---|---|
| `project.yml`, `scripts/check.sh`, `scripts/a11y-shots.sh` | Adapt | 1.4 |
| `.github/workflows/ci.yml`, `.github/scripts/seam-scan.py`, `.github/scripts/check-app-bundle.py` | Adapt | 1.4 |
| `.github/workflows/testflight.yml`, `.github/scripts/check-signing-steps.py`, `.github/scripts/redact-logs.py`, `.github/scripts/revoke-run-certificate.py` | Adapt; new names, keys and tester text | 1.7 |
| `scripts/sync-design-tokens.sh`, `scripts/refresh-agri-saas-routes.sh`, `scripts/check-mirrored-copy.sh` | Adapt; point them at `energent-web` | 1.4 |
| `Tests/RouteContractTests.swift` with `Tests/Contract/agri-saas-routes.txt` | Take the test; make a new route file | 1.4 |
| `Tests/ChatKitBoundaryTests.swift`, `Tests/ChartScrubRatchetTests.swift`, `Tests/VendoredTokensTests.swift`, `Tests/PrivacyManifestTests.swift`, `Tests/NoURLCacheTests.swift`, `Tests/ClientHeaderTests.swift` | Take | 1.4 |
| `DESIGN.md` | Adapt; it is the shortest way to learn the visual rules | 1.5 |
| `docs/app-store/privacy-and-review.md`, `docs/testflight.md` | Pattern; the answers must be given again for this app | 4.7 |

### D.4 Where agrent-ios must be cut to become packages

The folders are neutral in purpose but not in what they name. These are the links found. 1.4 opens them; this table is the check that none was forgotten.

| Found in | It names | What to do |
|---|---|---|
| `Agrent/Core` and `Agrent/Auth` | each other: Core uses `SessionIdentity` and `SessionEpoch`; Auth uses `UserMessage`, `PushRegistrar`, `ResponseCache`, `FarmStore` | Session identity and the token protocol live in `CoreKit`. One direction for all packages: `CoreKit` imports no other kit, `DesignKit` may import `CoreKit`, `AuthKit` may import both |
| `Agrent/Core/OutboxBanner.swift` | colours, spoken names and the bar of the design files | Move it to `DesignKit`; it reads the queue through a small protocol that `OutboxStore` meets |
| `Agrent/API/WireDecimal.swift` | one function writes a number for a person | Move that function to `DesignKit`, beside `Num` and `Money`; the rest stays in `CoreKit` |
| `Agrent/API/APIClient.swift` (2,087 lines) | farm second factor, account deletion, `MeAPI`, `BgDate`, fixture types | Hand these in as small protocols. Date parsing moves to `CoreKit`; date display stays in `DesignKit` |
| `Agrent/Auth/SessionReset.swift` | about 35 stores and settings by name | Each store registers itself. Keep the test that fails for a store nobody registered |
| `Agrent/Core/UserMessage.swift` (1,492 lines) | spraying drafts, map imports, crop names, roles; `BgDate` for the hour of a retry | Shared codes in `CoreKit`; each feature registers its own texts; the finished time is handed in as text |
| `Agrent/Core/OutboxStore.swift`, `Agrent/Core/PendingOperations.swift` | sprayings, field operations, parcels | Keep the engine. A kind of work registers its route, its repeat key or version, and its Bulgarian name. The first two kinds are a task's status and a comment (6.2); photos and checklists follow (7.3, 7.4) |
| `Agrent/Core/OfflinePrefetch.swift` | fields, crops, library | Leave; 7.3 writes what a technician needs |
| `Agrent/Core/LiveUpdates.swift`, `Agrent/Core/PushAppDelegate.swift`, `Agrent/Core/FarmGate.swift` | channels, exchange, messages, wizard, main tabs | Features register for a kind of change; the gate moves to the app |
| `Agrent/Design/Palette.swift` | a home ring, the sky, parcel colours | Drop those parts; comparison colours are new (1.5) |
| `Agrent/Design/FloatingBack.swift`, `Agrent/Design/PageBackground.swift` | `BottomChrome`, defined in the assistant's launcher | Move that small type into `DesignKit` |
| `Agrent/Design/RecordEditSheet.swift`, `Agrent/Design/StateViews.swift` | assistant proposals; diary entry kinds | Leave the first; cut one type from the second |
| `Agrent/Design/AppMenu.swift` | more than 20 screens | Rebuild in 1.5 |
| `Agrent/Calculator/CalculatorView.swift` | defines `Num` and `Money`, used from 29 files | Move to `DesignKit`; take `Decimal`, not `Double` |
| about 18 API files | each defines its own `Lossy`, a decoder that skips a list item it cannot read | One version in `CoreKit`. For money and energy it must not skip silently: a skipped item is counted and shown |
| `Agrent/ChatKit` | camera picker, account picture, safety text, a task summary | Cut by small protocols, if 10.4 is built |
| nearly every file with text | its Bulgarian words stand in the code, because agrent-ios has one language | Move them to String Catalogs with Bulgarian as the source. English is the second language, chosen by the person (1.4) |
| `Agrent/Debug/FixtureCatalogue.swift` | nearly every API | Write new |

### D.5 agri-saas by subsystem

600 API routes, 481 migration entries, 209 data models. The word "farm" occurs more than 11,000 times in `src`. That is why the server starts from a list and not from a fork.

**Platform**

| Subsystem | Path | Verdict | Change needed | Sub-phase |
|---|---|---|---|---|
| Database access, row-level security | `src/lib/db-context.ts`, `src/lib/prisma.ts`, `src/lib/db/` | Adapt | `Tenant` to `Company`; runtime role without superuser rights from the first deploy | 1.1 |
| Effects after commit, audit before commit | `src/lib/db/after-commit.ts`, `src/lib/db/before-commit.ts` | Take | None | 1.1 |
| A create that happens once | `src/lib/db/create-once.ts`; the answer `alreadyApplied` in `src/app-layer/usecases/field-operation.ts` | Take the first, pattern for the second | The key is stored in the create's own transaction. Its table comes with 1.1 | 6.1, 6.6, 6.8 |
| Language | `src/i18n.ts`, `src/lib/i18n/`, `scripts/i18n-diff.mjs` | Adapt | Bulgarian becomes the default, the fallback and the reference. See "The language default" below | 1.1 |
| Field encryption, lookup hashes | `src/lib/security/encryption.ts`, `src/lib/security/tenant-key-manager.ts`, `src/lib/security/encrypted-fields.ts` | Adapt | New salts and labels; write the list of fields new | 1.1 |
| Audit chain | `src/lib/audit/`, `src/app-layer/events/audit.ts` | Adapt | Without the organization chain and without sending records to a customer's own system (`src/app-layer/events/audit-stream.ts`); new list of entries that must never be lost | 1.1 |
| Edge and permissions | `src/middleware.ts`, `src/lib/auth/guard.ts`, `src/lib/security/permission-middleware.ts`, `src/lib/security/route-permissions.ts`, `src/lib/permissions.ts` | Adapt | New roles, new route list, no default role | 1.1, 1.2 |
| Sign-in for the phone | `src/auth.ts`, `src/lib/auth/native/`, `src/lib/auth/apple.ts`, `src/app/api/auth/native/`, `src/app/api/auth/token/` | Adapt | Cut one import (below); remove Entra, SSO, access keys and passwords | 1.3 |
| Second factor | `src/app-layer/usecases/mfa.ts`, `mfa-challenge.ts` and `mfa-enrollment.ts` in the same folder, `src/app-layer/schemas/mfa.schemas.ts`, `src/lib/security/totp-crypto.ts`, `src/app/api/t/[tenantSlug]/security/mfa/` | Adapt | Farm to company. A code works once, and the secret uses the company key. Setting up the authenticator is a new phone screen, because Agrent has it only on the web | 1.3 |
| Account erasure and export | `src/app-layer/usecases/account-erasure.ts`, `src/lib/privacy/personal-data-registry.ts` | Pattern | Keep one register that drives both; write it for our models | 1.3 |
| Suspension, sessions | `src/lib/auth/suspension.ts`, `src/lib/auth/session-gate.ts`, `src/lib/security/session-tracker.ts` | Take | Company roles | 1.3 |
| Limits, safe outgoing requests, clean text | `src/lib/rate-limit/`, `src/lib/security/rate-limit.ts`, `src/lib/security/safe-fetch.ts`, `src/lib/security/webhook-safety.ts`, `src/lib/security/sanitize.ts` | Take | New user agent | 1.1 |
| Jobs | `src/app-layer/jobs/queue.ts`, `src/app-layer/jobs/job-id.ts`, `src/app-layer/jobs/executor-registry.ts`, `src/lib/observability/job-runner.ts`, `scripts/worker.ts` | Take the engine | New job list; schedules carry a time zone | 1.1 |
| Push | `src/lib/notifications/apns.ts`, `src/lib/notifications/quiet-hours.ts`, `src/app-layer/jobs/push-send.ts` | Adapt | New topic and keys; quiet hours end at 07:00, not 06:00; alarms get their own rule for quiet hours | 1.6, 5.6 |
| Notices and mail | `src/app-layer/notifications/enqueue.ts`, `src/app-layer/notifications/processOutbox.ts`, `src/lib/mailer.ts` | Adapt | New templates, Bulgarian first; sender address from the environment only | 1.1, 1.6 |
| Live updates | `src/lib/realtime/`, `src/app/api/me/stream/` | Adapt | Cut the marketplace tick (`src/lib/realtime/listing-broadcast.ts`); new kinds of change | 1.6 |
| Feature flags | `src/lib/feature-flags.ts`, `src/app-layer/usecases/feature-flag-admin.ts` | Take | New keys | 1.6, 1.8 |
| Files | `src/lib/upload/` (three files, named in 1.1), `src/lib/storage/`, `src/lib/isolation/` | Adapt | Cut the past-due check from `src/lib/upload/ingest.ts`; 4.7 brings file limits back through `entitlementsOf`. `src/lib/isolation/run-isolated.ts` runs only small programs written as text, on a whole file in memory; the spreadsheet reader needs the streaming runner of 2.5, `runTableReader`. Capture time and position are removed from every image, so evidence of an incident needs a second path (7.6) | 1.1, 2.5, 3.5, 4.3, 6.7, 7.3 |
| PDF | `src/lib/pdf/` | Take | New header and footer; Cyrillic fonts come with it | 2.6, 3.6, 3.8, 6.8, 7.6 |
| API contract | `src/lib/openapi/registry.ts`, `scripts/generate-openapi.ts`, `scripts/generate-route-inventory.ts`, `src/lib/api/contract-version.ts` | Take the tools | No path is copied; zero undocumented routes from the first commit | 1.1 |
| Subscription | `src/lib/billing/entitlements.ts`, `src/lib/billing/past-due.ts`, `src/lib/stripe.ts` | Adapt | New plans; limits per plant | 4.7 |
| Launch and rollback | `src/app-layer/usecases/launch.ts`, `docs/runbooks/launch.md`, `docs/runbooks/launch-rollback.md` | Pattern | Our own flags | 4.7 |
| Deploy, backup, drill | `deploy/apply.sh`, `deploy/check-drift.sh`, `deploy/backup/`, `deploy/postgres/`, `deploy/rollback/README.md`, `infra/restore-drill/`, `infra/scripts/restore-test-pitr.sh` | Adapt | Own machine, own buckets, own keys | 1.7 |
| Design tokens | `design/tokens.json`, `scripts/generate-tokens.mjs` | Adapt | New palette and names | 1.5 |

**Features**

| Subsystem | Path | Verdict | Change needed | Sub-phase |
|---|---|---|---|---|
| Several companies in one view | `src/app-layer/usecases/portfolio.ts` | Pattern | It reads an `Organization` that also creates memberships. Our `Portfolio` grants nothing | 1.2, 3.8 |
| Market prices: storage | `prisma/schema/market.prisma` | Leave | One price per day, `Decimal(12,2)`; cannot hold quarter-hours or versions | 2.2 |
| Market prices: which source leads | `src/lib/market/price-choice.ts` | Pattern | One rule, one place, age per source | 2.3 |
| Source health, sources we may not store | `src/lib/market/feed-health-record.ts`, `src/lib/market/restricted-sources.ts` | Adapt | New sources | 0.3, 2.3, 5.1 |
| Contract against market | `src/lib/market/contract-benchmark.ts` | Adapt | Its best part is the list of refusals: no market, old market, other currency | 0.6, 2.1, 3.2 |
| Contracts | `src/app-layer/usecases/contract.ts` | Adapt | The life cycle stays. Trade contracts are formulas with versions | 3.1 |
| Costs | `src/app-layer/usecases/cost-entry.ts`, `src/app-layer/usecases/already-in-costs.ts` | Adapt the rules | Entered once, a batch saved whole or not at all, a hint when an invoice seems to be there already. The model in `prisma/schema/grain.prisma` is left: one positive amount, no VAT, no credit note. Our one table is `CostEntry` of 6.6 | 6.6 |
| Reading an invoice by AI | `src/app-layer/usecases/invoice-scan.ts`, `src/app-layer/ai/invoice-reader.ts`, `src/app-layer/ai/file-content-is-data.ts`, `src/app-layer/ai/budget-reservation.ts` | Adapt | New fields, among them invoice number and VAT; the scan pulls in 98 files today, so port the reader and the budget, not the usecase | 3.5, 4.6, 6.6 |
| AI consent | `src/lib/legal/ai-consent.ts` | Adapt | New text and version | 3.5, 9.7, 10.6 |
| Reading a table from a file | `src/lib/tables/read-grid.ts` | Leave | Stops at 2,000 rows; a month of quarter-hours has up to 2,980. Use D.8 | 2.5 |
| Document store | `src/app-layer/usecases/farm-documents.ts`, `prisma/schema/files.prisma` | Adapt | `FileRecord` stays; a document belongs to a company, plant or contract | 4.3, 7.5 |
| Watching official pages | `src/app-layer/jobs/source-document-watch.ts`, `src/app-layer/jobs/source-document-discovery.ts`, `src/lib/sources/document-fetch.ts` | Adapt | New pages; a change opens a review, it never changes a value | 0.5, 3.3, 4.1 |
| Reminders from the law | `src/app-layer/jobs/law-reminder.ts`, `src/lib/regulatory/bg-land-rules.ts` | Pattern | The dates are constants in code. Ours are `DutyRule` rows with source and status, one table for plants and projects | 0.5, 3.1, 3.3, 4.1, 6.4, 10.1 |
| Expiry reminders | `src/app-layer/jobs/lease-expiry-sweep.ts`, `src/app-layer/jobs/contract-delivery-window-sweep.ts` | Pattern | One alert per phase, keyed on the end date. One engine (4.2) for contracts, permits, legal clocks and due days of tasks | 2.6, 4.2, 6.4 |
| Preparing a legal notice | `src/lib/regulatory/epord-notice.ts`, `src/app-layer/usecases/epord-notices.ts` | Pattern | The app prepares, the person signs and sends | 4.4 |
| Vendor links | `prisma/schema/machines.prisma`, `prisma/schema/automation.prisma` | Adapt the shape of the tables | See the warning below | 5.1 |
| Alarm for a place or machine | `src/app-layer/jobs/machine-area-alert.ts` | Adapt | A stored state, one alarm per event, closed when it ends | 5.6 |
| Python beside Node | `deploy/zarnoborsa/Dockerfile`, `scripts/zarnoborsa-fetch.ts` | Pattern | How a second runtime is built, limited and called | 5.7 |
| Tasks | `prisma/schema/work.prisma` (`Task`), `src/app-layer/usecases/task.ts` | Leave | There is one list of tasks, `WorkItem` of 6.1, and its shape comes from D.7. From `work.prisma` only `IdempotentRequest` is brought (1.1); from the phone the task screens (D.3) | none |
| Equipment | `prisma/schema/assets.prisma`, `src/app-layer/usecases/asset.ts`, `src/app-layer/usecases/asset-maintenance.ts` | Adapt | A tree in one plant or one project; swaps keep the history | 7.1 |
| Spare parts | `prisma/schema/inventory.prisma` | Pattern | Ours is much smaller | 7.1 |
| Weather | `src/lib/weather/open-meteo-client.ts` | Leave | Free endpoint for non-commercial use, daily rows, no irradiance | 5.7, 9.1 |
| Cadastre | `src/lib/cadastre/` | Adapt | Own request limits; the official service stays the source | 2.1, 10.2 |
| Regions and identifiers | `src/lib/geo/bulgaria-regions.ts`, `src/lib/bg-identifiers.ts` | Take | None | 1.1, 2.1 |
| Enquiries with consent | `src/app-layer/usecases/insurance.ts`, `prisma/schema/insurance.prisma` (`InsuranceLead`), `prisma/schema/promotions.prisma` (`PromotionLead`) | Adapt | The consent and its time. The premium calculator is for crops and stays out | 10.5 |
| Exchange and its messages | `src/app-layer/usecases/exchange.ts`, `src/app-layer/usecases/exchange-messaging.ts` | Later | Offers for a plant, not for tonnes. The messages only if 10.4 is built | 10.3, 10.4 |
| Assistant | `src/app-layer/ai/assistant/`, `src/lib/assistant/actions/` | Later | Tools read our figures with status; it writes only after a person confirms | 10.6 |
| Web interface | `src/components/ui/` | Leave | See below | none |
| Fields, crops, diary, grain, crop insurance, social network, knowledge base, sponsored offers | many | Leave | Not our business | none |

**The language default.** agri-saas shows English to anybody it does not know. `DEFAULT_LOCALE = 'en'` stands in `src/lib/i18n/locales.ts`, and 34 files name the constant. The ones that decide what a person reads are `src/i18n.ts` (signed-out pages), `src/auth.ts` (a person whose choice did not load), `src/middleware.ts` (the cookie), `src/lib/i18n/crash-copy.ts` (the crash page) and `src/lib/i18n/server-messages.ts` (a missing text). Mail uses a second constant, `RECIPIENT_FALLBACK_LOCALE` in `src/lib/email/recipient-locale.ts`, which is `bg`. The energy server has one constant, `bg`, set in 1.1 before any page exists, and the second one goes. `scripts/i18n-diff.mjs` compares each language with the English file; turn it round, so that Bulgarian is the reference and a missing Bulgarian text fails the build.

inflect-compliance has the same trap under the same name in another file: `inflect-compliance: src/lib/locale-constants.ts` also says `DEFAULT_LOCALE = 'en'`, and code we read or port from there uses it, for example `inflect-compliance: src/lib/email/project-guest-email.ts` and `inflect-compliance: src/lib/pdf/wording.ts`. No ported file brings its own default.

**Warning on vendor links.** The research says that Agrent already has a link to machine makers' clouds. The repository shows less. `MachineTelematicsLink` in `prisma/schema/machines.prisma` is a table with reads in `src/lib/machines/position-source.ts`. No file calls a maker's cloud. The only working device path is our own trackers, which send to `scripts/machine-listener.ts`. So 5.1 takes a shape for the table, not a proven adapter. Plan 5.1 to 5.3 as new work.

**The web interface kit stays out.** `src/components/ui` holds 587 files. 273 are Nucleo icons. `islestone: PROVENANCE.md` lists 73 files of the shared kit as derived from Dub, and all 73 also exist under this folder in agri-saas. Whether the two copies of each file are the same was not checked. `islestone: docs/porting/licence/dub-overlap.py` measures the overlap of a single file. 1.8, the three guest pages of 6.7 and the optional desk of 6.9 need few screens; write them on permissive libraries.

### D.6 The server list: sizes and the one cut that matters

Files reached by static imports from each start point:

| Start point | Files today | After the cut |
|---|---:|---:|
| `src/auth.ts` | 239 | 80 |
| `src/app-layer/context.ts` | 252 | 97 |
| `src/lib/security/permission-middleware.ts` | 253 | 98 |
| `src/lib/db/rls-middleware.ts` | 37 | 37 |
| `src/lib/errors/api.ts` | 39 | 39 |
| `src/app-layer/events/audit.ts` | 43 | 43 |
| `src/app-layer/jobs/push-send.ts` | 49 | 49 |
| `src/lib/upload/ingest.ts` | 60 | 60 |

The cause is one chain: `src/auth.ts` uses `src/app-layer/usecases/passkeys.ts`, which uses `src/app-layer/usecases/sign-in-methods.ts` only for the function `assertWayInRemains`; that file imports `src/app-layer/usecases/account-erasure.ts`, which reaches field operations, the spray diary PDF and a SharePoint client. **Move `assertWayInRemains` into its own file and the farm falls away.**

With that cut, about 26 platform start points together reach 195 files and 52,778 lines (sign-in, permissions, middleware, audit, jobs, push, uploads, PDF, live updates, subscription, API tools). This is a good test of size for 1.1: a first import much larger than that means a link was not cut.

Still heavy after the cut, so write these new: `src/app-layer/usecases/account-suspension.ts` (207 files, because it calls erasure), `src/app/api/auth/me/route.ts` (262 files), `src/app/api/account/export/route.ts` (126 files). Farm code also comes in through `src/app-layer/notifications/enqueue.ts`: it imports the builders of `src/app-layer/notifications/templates.ts`, and those reach the crop names. `src/lib/auth/pending-farms.ts` is not farm code in spite of its name. It asks which companies still want a second factor, and the phone's sign-in needs it: take it with `src/lib/auth/mfa-requirement.ts` under company names and cut the Entra call (1.1).

**Lists to write new, never to copy:** `src/lib/security/encrypted-fields.ts`, `src/lib/privacy/personal-data-registry.ts`, `src/lib/privacy/farm-erasure-registry.ts`, `src/lib/security/route-permissions.ts`, `src/lib/permissions.ts`, `src/lib/audit/fail-closed-entities.ts`, `src/app-layer/jobs/types.ts`, `src/app-layer/jobs/schedules.ts`, `src/lib/slo/social-slo.ts`, `src/env.ts`. The code that reads them is good. Their content is about farms.

**Database models**

| Schema file | Bring, renamed | Leave |
|---|---|---|
| `prisma/schema/auth.prisma` | `Tenant` (as `Company`, with only the columns we need), `TenantMembership`, `TenantInvite`, `User`, `Account`, `UserSession`, `NativeRefreshToken`, `NativeAuthCode`, `AppleSignInNonce`, `PasskeyCredential`, `PasskeyChallenge`, `SignInLinkAttempt`, `UserMfaEnrollment`, `AiConsentEvent`; `BillingAccount` and `BillingEvent` in 4.7 | Entra, SSO and SCIM models, access keys, `Organization`, custom roles |
| `prisma/schema/audit.prisma` | `AuditLog`, `PlatformAuditLog`, `DeletionLedgerEntry` | `OrgAuditLog` |
| `prisma/schema/automation.prisma` | `Notification`, `PushSubscription`, `NotificationOutbox`, `UserNotificationPreference`; `IntegrationConnection` as a pattern in 5.1 | the rest |
| `prisma/schema/files.prisma` | `FileRecord` | evidence models |
| `prisma/schema/work.prisma` | `IdempotentRequest` | `Task` and its parts (`WorkItem` of 6.1 takes their place), field operations |
| `prisma/schema/social.prisma` | `FeatureFlag`, `FeatureFlagCohortMember` | the rest |
| `prisma/schema/market.prisma` | `SourceDocumentWatch`, `SourceDocumentDiscovery` | price tables |

`create-once.ts` is not among the start points above. 6.1 brings it, unless an earlier sub-phase did.

`Tenant` still carries columns from older products (industry, risk scale, readiness weights) and from the farm. Start `Company` empty.

**Tests.** 788 files in `tests/guards` and 108 in `tests/guardrails`. Many check the look of old pages. 1.1 names the ones to carry, the language checks among them. The tests for tasks, guests and dates come from inflect-compliance (D.7).

### D.7 Islestone: projects, checklists and the electrical library

**Which copy.** Islestone's documents and decision records are the specification. The code comes from its maintained descendant, the module `pm` of inflect-compliance: `src/lib/pm`, the `pm` folders under `src/app-layer`, and 29 files `prisma/schema/pm-*.prisma`. That copy has later fixes. It also has what Islestone lacks: firms, guests in one project, status reports, the reason why something is late, and Bulgarian. Nothing is taken as a running dependency, and the name Islestone never appears in the product.

**Where the two copies differ**, comments and white space aside:

| Part | Same logic in both | Different, or only in inflect-compliance |
|---|---|---|
| Schedule | `move.ts`, `span.ts`, `types.ts` | `calendar.ts` gained one function that lists the days off; `engine.ts` differs; `why.ts`, `tree.ts` and `solve.ts` exist only there |
| Checklists | `completion.ts`, `section-gates.ts`, `record-move.ts` | `canonical.ts`, `content.ts`, the type files, `checklist-version.ts` |
| Electrical | `layout.ts`, `multi-line.ts`, `starter.ts`, and `calculations.ts`, `graph.ts`, `cores.ts`, `catalogue.ts` under `checks/` | the other files; `tables.ts` and `pack.ts` differ in content; `pack-drawing.ts` and `pack-pdf.ts` exist only there |

#### Projects (Phase 6)

All paths are in inflect-compliance. The energy core is written new from the shape, the rules and the tests.

| Path | What it gives | Verdict | Left out | Sub-phase |
|---|---|---|---|---|
| `docs/pm/work-items.md`, `prisma/schema/pm-work.prisma`; in `src/app-layer/usecases/pm/`: `work-item.ts`, `milestone.ts`, `firms.ts`, `waiting-on.ts`, `work-item-relations.ts`; `src/app-layer/domain/pm/work-item-graph.ts`; `src/app-layer/policies/pm/project-visibility.ts` | Shape and rules of tasks, stages, firms, "waiting on" and links | Pattern | `work-item.ts` is 1,714 lines tied to goals, imports, agents and calendars: do not copy it and cut. Teams, own statuses, key prefixes, sub-tasks, own fields, fractional order, write queues | 6.1 |
| `src/app-layer/repositories/pm/work-item-locks.ts` | A method that writes several tasks must prove that it holds them | Take | | 6.1 |
| `src/app-layer/repositories/pm/WorkItemRelationRepository.ts` | The query that finds a loop | Adapt | | 6.1 |
| `prisma/migrations/20261219220000_pm_cycles_and_transitions/migration.sql`, `prisma/migrations/20270218120000_pm_due_date_history/migration.sql` | The history in two layers: the table with its insert trigger, then the dates before and after | Pattern | The layers: write one trigger for our table. It also keeps the assignee and the value before | 6.1 |
| `src/app-layer/notifications/pm/bells.ts` | Who is told, and that their choice is asked at the moment of sending | Pattern | Most of its notices | 6.2 |
| `src/app-layer/domain/pm/plan.ts`, `src/lib/pm/plan/types.ts` | `drawPlan`: a plan as data with keys, stages and "waits for", all faults returned at once | Adapt `drawPlan` and its types only | `layOutPlan`, `missedSinceProposed` and the import of the engine. It refuses a step without a length and stops at 60 steps and 100 links; here a length is optional and never invented. It finds no loop of "waits for": use the check of 6.1 | 6.3, 6.4 |
| `src/lib/pm/sample/plan.ts`, `src/app-layer/usecases/pm/project-template.ts` | Texts kept apart from the plan; what does not fit is skipped and named | Pattern | The template editor. Its templates hold no "waits for" | 6.3 |
| `src/app-layer/domain/pm/schedule/calendar.ts` | Counts working days on plain dates | Take, then extend: a Saturday that is worked | | **3.7**, the one day counter of the product |
| `src/app-layer/domain/pm/schedule/`: `engine.ts`, `why.ts`, `move.ts`, `span.ts`, `tree.ts`, `types.ts` | Expected dates and the chain of causes | Adapt | `solve.ts`, float and the "critical" mark (D.11) | 6.5 |
| In `src/lib/pm/work-items/`: `why-late.ts`, `reschedule.ts`, `timeline.ts` | "Why is it late" in sentences; the preview of a move; stored tasks turned into the input of the engine | Adapt | Its wording; in `timeline.ts` the part that serves the chart and its cache | 6.5 |
| In `src/app-layer/usecases/pm/`: `why-late.ts`, `work-item-reschedule.ts` | Hidden blockers counted and never named; a move is all or nothing | Pattern | They lean on field sets, bells, automations and calendar sync | 6.5 |
| `docs/pm/guests.md`; in `src/app-layer/usecases/pm/`: `project-guests.ts`, `guest-invitation.ts`, `project-outsiders.ts` | Invitation, end of access, writes under way when access ends | Adapt | Paid seats, module roles, member lists of firms. A guest there sees the whole project; one who sees only what is shared is **new code** | 6.7 |
| `src/lib/modules/pm/contract/guest-routes.ts`, `tests/guards/pm-guest-routes.test.ts` | One list of what each level opens; any other route is closed | Pattern | | 6.7 |
| `src/app-layer/usecases/pm/status-report.ts`, `src/app-layer/domain/pm/status/report-content.ts`, `prisma/migrations/20270228110000_pm_status_reports/migration.sql` | A person files, the database freezes, a correction is a new revision | Pattern | Drafting by AI, sending to members | 6.8 |
| `src/app-layer/domain/pm/status/slips.ts` | Which dates slipped, each task once | Take | | 6.8 |
| `src/components/pm/work-items/timeline/`: `svar-adapter.tsx`, `timeline-model.ts`, `timeline.css`; `tests/guards/pm-svar-core-only.test.ts` | A timeline on the web behind one adapter | Adapt, **only if O22 says A** | The dialogs around it, which use the interface kit we leave. The library is SVAR React Gantt, MIT core: 2.8.6 here with a patch to its grid package, 2.8.3 in Islestone | 6.9 |
| `src/components/pm/canvas/CanvasEditor.tsx`, `src/components/pm/canvas/electrical/`, `src/lib/pm/canvas/schema.ts`, `src/components/processes/tldraw/translation-bg.ts`; `tests/guards/tldraw-pinned.test.ts`, `tests/guards/pm-canvas-editor-single-seam.test.ts` | The drawing editor, electrical kind only, and its Bulgarian words, because tldraw ships none | Adapt, **only if O22 says C**, after 7.7 | Whiteboards, live co-editing, presence. Needs tldraw 3.15.6 with its watermark visible | 6.9 |

Tests that come with it: `tests/integration/` `pm-firms`, `pm-milestones`, `pm-waiting-on`, `pm-date-history`, `pm-work-item-concurrency`, `pm-project-canary`, `pm-guest-writes-under-way`; `tests/guards/pm-work-item-multi-row-lock`; `tests/unit/pm/` `schedule-calendar`, `schedule-engine`, `schedule-properties`, `schedule-timezones`, `schedule-why`, `schedule-performance`, `reschedule`, `plan` (only the cases of `drawPlan`), `project-status` (all `.test.ts`). `tests/helpers/pm-schedule-under-tz.ts` runs the same dates under several time zones.

Projects also use parts of Agrent: the task screens and the invoice review (D.3), entries made once, the rules for costs and the invoice reader (D.5).

**Not taken from the module at all:** goals, sprints, points, analytics, timesheets, workload, automations, chat, importers, wiki pages, request forms, review steps, public links, AI delegates. Phase 6 gives the reasons and 6.1 records the list as an ADR. The code of 11.4 (API keys and webhooks) is the one later exception.

#### The Bulgarian texts

- `inflect-compliance: messages/bg.json` holds **6,856 texts under `modules.pm`**. `messages/en.json` has the same number, and no key is missing in Bulgarian. Islestone has `messages/en.json` alone.
- Useful groups: `workItems` (1,011), `electrical` (575), `checklists` (343), `statusReports` (190), `guests` (88), `whyLate` (82), `milestones` (44), `firms` (34). The other groups belong mostly to functions we leave.
- Take a text only together with the function that shows it, under our own key. Then reword it for the owner of a plant:

| In the source | Count | Here |
|---|---:|---|
| «работен елемент», or any form of «елемент» | 342; 625 | «Задача» |
| «критичен път» and other forms of «критич…» | 15 | nothing: the function is left out |
| the name Islestone | 48 | nothing, by test (1.1) |
| «Отчет за състоянието» | | «Доклад за проекта»; «Отчет» is the trader's |
| "working days" for every length (`whyLate`) | | working days or calendar days, as the step says |

- 80 of the texts are the same in both languages. Most are names and signs, but look at each before use: our build refuses such a text unless it is listed with a reason.
- **Refusals are not in this catalogue.** The module writes them in English in the code and translates them through a second file, `src/data/error-i18n/bg.json` (4,787 sentences for the whole product). A sentence that file does not know reaches the person in English. Do not take this mechanism: our refusals are codes with a Bulgarian text.

#### Checklists (7.4)

All paths are in inflect-compliance.

| File | Verdict |
|---|---|
| `src/lib/pm/checklists/canonical.ts`, `completion.ts`, `content.ts`, `section-gates.ts`, `types.ts` in the same folder | Take |
| `src/lib/pm/checklists/record-types.ts` | Adapt: the files above take types from it. Our own evidence type replaces the attachment type, and what we do not use goes |
| `src/app-layer/domain/pm/checklist-version.ts` | Take; one error helper to replace |
| `tests/unit/pm/checklists/checklist-version.test.ts`, `record-rules.test.ts` beside it | Take, without the cases that move a record |
| `src/app-layer/usecases/pm/checklist-record.ts`, `prisma/schema/pm-checklists.prisma`, `prisma/migrations/20270120110000_pm_checklist_records/migration.sql` | Pattern: order of locks, database triggers that freeze a finished record |
| `src/lib/pm/checklists/record-move.ts` | Leave: our run stays with its version |

The ideas are worth more than the code: a version never changes, each check has its proof, a named person signs, a failed check opens a task, a finished run is frozen by the database, and an empty list is never complete. In the source a run is called "Checklist record", because its vocabulary bans "run". Ours is `ChecklistRun`, and it hangs on a `WorkItem`, whether the task belongs to a plant or to a project.

#### Electrical library (7.7)

Under `inflect-compliance: src/lib/pm/electrical/`. 7.7 brings it once; the editor of 6.9, if chosen, reuses it.

| File | Lines | Verdict |
|---|---:|---|
| `spec.ts` | 1,249 | Take: 35 symbols with fields, units, limits and terminals. Add a field for an inverter's AC voltage |
| `checks/run.ts`, `checks/graph.ts`, `checks/catalogue.ts`, `checks/cores.ts`, `checks/calculations.ts` | 1,483 | Take, behind the engineer's flag. Correct the AC voltage drop while porting (D.11) |
| `tables.ts` | 641 | Take: string table and list of materials. Needs one function of `src/lib/csv/format-csv.ts` |
| `equipment.ts` | 410 | Take: equipment library with CSV import. Also a pattern for 7.1 |
| `layout.ts`, `multi-line.ts`, `array-layout-spec.ts` | 619 | Take: used by the files above |
| `pack.ts` | 387 | Adapt: cut two names that come from the canvas |
| `starter.ts`, `geometry.ts` | 255 | Test helpers only: tests of `tables.ts` and `checks/run.ts` build on `starter.ts`, and that needs `geometry.ts`. No screen uses them before the diagram |
| `pack-drawing.ts`, `pack-pdf.ts` | 872 | Later: the last, optional step of 7.7. They use **no tldraw**, but about ten modules come with them: React, `src/components/pm/canvas/electrical/symbols.tsx` with `pack-words.ts` and `table-words.ts` beside it, `geometry.ts`, `src/lib/pm/canvas/schema.ts` and `src/lib/pm/pdf-draw.ts`. Their PDF kit stays out: the pack is printed with our own kit of 2.6 and 3.8 |
| Tests: `tests/unit/pm/electrical/`, `tests/helpers/pm-electrical-drawing.ts` | | Take those of the ported files |

What the library is and is not:

- It imports no tldraw code. It works on plain records with shapes and joints, so a form can feed it. The names of the records come from the drawing tool; keep them inside one adapter.
- 13 calculation checks: string voltage against inverter and module, voltage window, currents, DC to AC ratio, fuses, voltage drop, breaker, residual-current device, surge protection, combiner box. 9 checks of connections.
- Limits: 1,500 V DC, 1,000 V AC, medium voltage from 1 to 52 kV as symbols only.
- Results read "Within limits", "Warning" or "Not checked"; on our screens «В границите», «Предупреждение», «Непроверено». `islestone: docs/electrical.md` says that the formulas come from secondary sources and that the standards were not read. A qualified engineer must check them before a customer sees a result.
- It has no short-circuit study, no protection coordination, no medium-voltage calculation, no test results and nothing for wind.

### D.8 islestone and inflect-compliance: other code and working patterns

**Code**

| Source | What it gives | Verdict | Sub-phase |
|---|---|---|---|
| `inflect-compliance: src/lib/tabular/` (10 files, 2,441 lines) | Reads CSV and Excel row by row. Refuses a number or date that can be read in two ways. Imports nothing from the rest of the repository | Take | 2.5, then used in 3.5, 7.1, 8.1 |
| `inflect-compliance: src/lib/audit-datasets/reading.ts`, `inflect-compliance: src/lib/audit-datasets/read-line.ts` | How a person states what each column means, with a preview by the same code as the import | Pattern | 0.6, 2.5 |
| `inflect-compliance: src/lib/working-days.ts` | Bulgarian public holidays, with Orthodox Easter and holidays that move from a weekend, for any year. By its own text it does not know days moved by decree of the Council of Ministers | Data only: its days become dated rows, days by decree are typed with the act. Its counting functions stay out, because the counter is `calendar.ts` of D.7 and there is only one | 3.7 |
| `inflect-compliance: src/lib/erp/quantity.ts` | Decimal quantities as text, no rounding by accident | Pattern | 0.6 |
| `inflect-compliance: src/lib/crm/quote-pricing.ts` | Each line rounded once, under a named rule version | Pattern | 3.1, 6.6 |
| `inflect-compliance: src/lib/erp/payroll/rulesets.ts` | Legal values in dated sets, chosen by the month concerned; a set says that nobody has reviewed it | Pattern | 0.5 |
| `inflect-compliance: src/lib/erp/bank-reconcile.ts`, `inflect-compliance: src/lib/erp/bank-file.ts` | Matching two lists and naming each open difference; a saved column mapping for each sender | Pattern | 3.2, 3.5, 3.6 |
| `inflect-compliance: src/lib/erp/cash-forecast.ts` | Keeps balances, promised and expected money apart | Adapt | 9.4 |
| `inflect-compliance: src/lib/crm/accounting/issue.ts` | A request to an outside system whose answer never came is "unknown", never sent again by itself | Pattern | 9.3 |
| `inflect-compliance: src/app-layer/usecases/erp/hr/benefits/mandates.ts` | A dated mandate with its proof and its withdrawal | Pattern | 9.3 |
| `inflect-compliance: src/app-layer/usecases/external-auditors.ts`, `inflect-compliance: src/lib/auth/client-paths.ts` | An outsider with a dated grant that can be withdrawn, kept to their own addresses | Pattern | 1.2 |
| `inflect-compliance: src/app-layer/usecases/erp/hr/payroll/run-records.ts` | Hides a total made of too few people | Pattern | 9.7 |
| `inflect-compliance: src/lib/pm/time/export.ts`, `inflect-compliance: src/lib/pm/time/export-xlsx.ts` | One table, two formats, formulas in text cells made harmless. Headings in the reader's language; in Islestone's copy they are English constants | Adapt | 4.4, 4.6, 6.6 with the same writers; 3.8 writes CSV only |
| `inflect-compliance: deploy/postgres/tsearch_data/`, `inflect-compliance: deploy/postgres/dictionary.json` | Bulgarian word forms for search inside texts, with the hashes of the files. Conditions in Annex C.8 | Later: only when a feature searches inside texts | 10.6 at the earliest |
| `islestone: src/app-layer/domain/forecast/backtest.ts` | Scores a forecast against what was known on that day | Pattern | 9.1 |
| `islestone: src/app-layer/domain/analytics/percentiles.ts` | One definition of a percentile | Pattern in 3.7; take in 9.7. The same logic in both copies | 3.7, 9.7 |
| `islestone: src/app-layer/usecases/recipient-list.ts` | Who is on a list is asked at the moment of sending | Pattern | 5.6 |
| `islestone: src/app-layer/integrations/providers/calendar/provider-http.ts`, `islestone: tests/guards/calendar-sync-egress.test.ts` | One module makes all requests to a vendor, with fixed addresses; a test forbids any other | Pattern | 5.1 |
| `islestone: docs/api.md`, `islestone: docs/webhooks.md`, with the files 11.4 names | Keys that act for a person with fewer rights; signed deliveries | Take. First compare with the maintained copy in `inflect-compliance: src/lib/pm/api/v1/` and `inflect-compliance: src/lib/pm/webhooks/signature.ts` | 11.4 |
| `inflect-compliance: src/app-layer/usecases/external-write-dispatch.ts`, `inflect-compliance: src/lib/identity/write-ladder.ts`, `inflect-compliance: src/app-layer/usecases/identity-write-breaker.ts` | A command is written down before it is sent and has one sender; off, dry run, automatic, one step at a time; an unusual batch is refused whole | Pattern | 11.1, 11.2 |

**Working patterns**

| Pattern | Where to read it | How we use it |
|---|---|---|
| Hardening gates | `islestone: docs/ROADMAP.md`, `islestone: docs/porting/maps/H2.md`, `islestone: docs/porting/maps/H4.md` | A gate is a list of checks, each answered with a test, a run or a written decision. H0 to H11 |
| A marker word in everything that is not shared | `inflect-compliance: tests/integration/pm-project-canary.test.ts`, `inflect-compliance: tests/helpers/pm-canary-world.ts` | For outside people: every route, push, e-mail and export is asked, and the marker may never come back (6.7, H6) |
| Permission matrix | `islestone: tests/integration/permission-matrix/table.ts`, `islestone: tests/integration/permission-matrix/harness.ts`, `islestone: tests/guards/permission-matrix-population.test.ts` | One row written by hand per route, method and role, driven through the real route. A route without a row fails. Never compute a cell from the permission code, or the test checks itself |
| Plan checks | `islestone: tests/perf/plan-checked-queries.ts`, `islestone: tests/perf/plans.test.ts`, `islestone: tests/perf/statements.test.ts` | On a large seeded database each listed query must use the named index and stay within a budget of pages read; statements per request are counted. Needed for `MeterInterval` from 2.2 |
| Response times | `islestone: scripts/perf/run.mjs`, `islestone: scripts/perf/budgets.json`, `islestone: .github/workflows/perf.yml` | Nightly run with budgets. A measurement that measured nothing is a failure |
| Large test data | `islestone: scripts/seed-scale/` | Seed 200 plants with years of quarter-hours, verified on each run |
| Random input tests | `islestone: tests/helpers/fuzz.ts` | For file readers and formulas; few cases on a pull request, many at night, repeatable by seed |
| Same test in several time zones | `islestone: tests/helpers/schedule-under-tz.ts`, `islestone: src/lib/clock.ts` | For days with 92 and 100 quarter-hours and for the day counter; one source of "today" |
| Licence and audit gates | `islestone: scripts/licence-gate.mjs`, `islestone: scripts/audit-gate.mjs` | From the first commit. Every exception has a reason and an end date |
| Copy with hashes | `islestone: scripts/ui-mirror.mjs`, `islestone: PROVENANCE.md` | Model for our drift check |
| Decision records and vocabulary | `islestone: docs/adr/README.md`, `islestone: docs/adr/0006-vocabulary.md` | 0.1 |
| New subsystem checklist | `inflect-compliance: docs/new-subsystem-checklist.md` | Five questions for each new table, job or vendor |
| Reading checks by name | `inflect-compliance: scripts/pr-required-checks.mjs` | A check that never ran is not green |
| Scans of the running app | `inflect-compliance: docs/dast.md` | From H1, signed in as each role |

### D.9 Coupling points to rename

**On the phone**

| What | Where in agrent-ios | New |
|---|---|---|
| Web address, callback scheme, a pinned farm | `Agrent/Config.swift` | New values; remove the pinned farm |
| Bundle id, linked domains, WeatherKit, permission texts, file types | `project.yml` | New id and domain; drop WeatherKit and map file types; write texts that say what this app does |
| Keychain services `bg.agrent.app.tokens`, `bg.agrent.app.messages` | `Agrent/Auth/TokenStore.swift`, `Agrent/DirectMessages/MessageVault.swift` | New names, or two apps on one phone may share or lose sessions |
| Log subsystem | `Agrent/Diagnostics/Log.swift` | New bundle id |
| Notification names | `Agrent/API/APIClient.swift`, `Agrent/Core/LiveUpdates.swift` | New prefix |
| File attributes `bg.agrent.etag`, `bg.agrent.owner`, `bg.agrent.farm` | `Agrent/Core/ResponseCache.swift` | New prefix; `company` for `farm` |
| Company path | `Agrent/API/FarmPath.swift`; `FarmStore`, `ActiveFarm` and `FarmPath` occur in 106 files | `CompanyPath`, `ActiveCompany`, `/api/c/` |
| Push links read by fixed segments `/t/<name>/…` | `Agrent/Core/PushLink.swift` | `/c/<name>/…`, from one table of routes |
| Role with a narrow screen | `Agrent/API/CurrentUser.swift`, `Agrent/Tabs/AppSurface.swift` | `TECHNICIAN` |
| Screen names equal to web paths of the farm | `Agrent/Tabs/AppSurface.swift` | Our own screen list |
| `AgrentTheme`, `AgrentColor` | `Agrent/Design/Generated/Tokens.swift` | Made from our `design/tokens.json` |
| Upload names, keys, tester text | `.github/workflows/testflight.yml` | New App Store Connect record and key |

**On the server**

| What | Where in agri-saas | New |
|---|---|---|
| English for whoever is not known | `DEFAULT_LOCALE` in `src/lib/i18n/locales.ts` (D.5) | `bg`, before the first page |
| `Tenant`, `tenantId` (575 files), `/api/t/`, `/t/` | everywhere | `Company`, `companyId`, `/api/c/`, `/c/`, by a script that is kept |
| `X-Agrent-*` and `x-agrent-client-version` | `src/lib/api/contract-version.ts`, `src/app-layer/events/webhook-headers.ts` | `x-energy-*`; drop the older `X-Inflect-*` set |
| Name in the health answer | `src/lib/service-identity.ts` | New, so that monitoring never accepts another product's answer |
| App id for linked domains and passkeys | `src/lib/ios/app-site-association.ts` | From the environment, not from code |
| Allowed callback of the phone sign-in | `NATIVE_AUTH_REDIRECT_ALLOWLIST` in `src/env.ts` | New scheme. Read when the container is created; a restart is not enough |
| Sender address | `src/env.ts`, `src/lib/mailer.ts` | No default; refuse to start without it |
| User agent of outgoing requests | `src/lib/security/safe-fetch.ts`, `src/lib/geocoding/nominatim.ts` | New |
| Derivation labels, cookie names, Redis prefixes, queue names, authenticator issuer | listed in 1.1 | New before the first stored row |

**Accounts to open, not files to rename:** App ID with its abilities, App Store Connect record, push key, Google client, Sentry project, domain and certificates, mail sender, file storage, backup buckets. None is shared with Agrent.

### D.10 Lessons and house rules that carry over

**Data and time**

1. A day is not 24 hours. Build local days from the calendar in Europe/Sofia, never by adding seconds. Agrent stores daily prices, so its code never met a day with 92 or 100 quarter-hours.
2. Money as text in the API, `Decimal` on the phone, exact decimals on the server. Agrent's own notes (`agrent-ios: ROADMAP.md`) record that some answers send decimals as text and others as numbers. Decide once, in the contract.
3. A missing value is not zero. Show a reason instead of a figure.
4. Every shown value carries its source and its age. `agrent-ios: ROADMAP.md` records that the cache would show data that is six months old. A price needs a longest age.
5. The format of a field is not known until a screen has shown a real value. Test decoding with real answers, not only with the description.
6. A legal value or date is a row with source and status, never a constant in code.

**Network and offline**

7. A timeout means "unknown". Only a request with a repeat key may repeat by itself.
8. Nothing private in a web address: iOS writes addresses to the system log.
9. A queue on the phone counts work as delivered only on a proven answer. A refused item is parked and shown, never deleted. Read `agri-saas: docs/offline-outbox-durability.md` before 7.3.
10. The app declares the contract version it understands. Raise it only in a release that understands the new one. Old versions stay on phones for a long time.
11. A route the phone uses never disappears silently. The list in `agri-saas: src/generated/route-inventory.json` only grows; removing a route needs a reason.

**Security**

12. A route without a cookie must be open at the edge and must check its own credential. Agrent had finished mechanisms that nobody could reach because only one half was done.
13. A list that says who may do something has no default. An unknown role gets nothing.
14. An effect that tells somebody about a change runs after the change is stored.
15. A push says that something happened, not what: no amount, no name.
16. Text from a file or a person is data for the model, never an instruction. The server checks every figure again.
17. Who decided something comes from the session, never from the request.

**On the screen**

18. Dates only through `BgDate`, colours only from `Palette`, error texts only through `UserMessage`. Tests hold all three.
19. A refusal is not an error. It says why and what to do next.
20. Solid surfaces instead of glass. Test in «Слънце», at the largest text size and with VoiceOver. Every sheet button can be spoken by name.
21. A finger that scrolls a page must not get caught by a chart. `agrent-ios: Agrent/Design/ChartScrub.swift` is the one way to read values from a chart.
22. A page nobody links to does not exist. A test looks for links to every screen.
23. Bulgarian is what a person sees when nothing else is known, and it is written first. English is a choice. This holds for errors, mails, PDFs and exports, not only for screens.

**Tasks and projects** (from Islestone)

24. Zero is never complete. An empty stage, checklist or project cannot be finished.
25. What a reader may not see is counted, never named.
26. Take locks in one order: links first, then task rows by id.
27. A day is a date and a visit is a moment. Never mix the two.
28. A person files, signs, accepts and moves dates. A job never does.

**Work**

29. A test proves nothing until it has failed once. Plant the fault, watch it fail, remove it.
30. An empty population passes every check. Print how many items a test looked at and refuse zero.
31. A skipped test looks like a passed one. In CI a missing database, Redis or scanner is a failure.
32. A mocked library cannot tell you that the library changed. Keep one test with the real thing.
33. New environment values need a new container, not a restart.
34. The server's configuration lives in the repository; a script reports when the machine differs.
35. A backup counts after a restore, not before.
36. Sending to real people, filing with an authority and writing to a plant is never done from development or CI. A person does the first one.
37. What was left out is an open issue, not a sentence in a closed pull request.
38. The instructions file for agents is a contract. Keep ours short. The one in agri-saas has more than 7,000 lines, and that is itself a warning.

### D.11 Known weak spots not to copy

**agrent-ios**

| Weak spot | Seen in | Instead |
|---|---|---|
| Prices are `Double` and belong to a day | `Agrent/Trends/TrendsModels.swift` | `Decimal`, start time, status, version |
| Smoothed price lines | `Agrent/Trends/TrendsView.swift` and other charts | Steps: a price holds for its quarter-hour. A smooth line invents values between two prices |
| No longest age for stored answers | `Agrent/Core/ResponseCache.swift` | An age limit per kind of value |
| Most formatters use the phone's time zone | `Agrent/Design/BgDate.swift` | Market time is Europe/Sofia, also for an owner abroad |
| Error texts and sign-out know every feature | `Agrent/Core/UserMessage.swift`, `Agrent/Auth/SessionReset.swift` | Registers (D.4) |
| One client file with more than 2,000 lines | `Agrent/API/APIClient.swift` | Split while porting: request, retry, session, errors |
| Many items never tried on a real phone | `PARITY.md` marks them "Unverified" | Each sub-phase lists what was tried on a phone |
| iOS 17 is the lowest version but was not measured | `ROADMAP.md` | A real iOS 17 phone or simulator in the test plan from 1.4 |

**agri-saas**

| Weak spot | Seen in | Instead |
|---|---|---|
| The running app logs in to the database as a superuser; the change is written but not applied | `docs/runbooks/db-runtime-role.md` | A runtime role without such rights from the first deploy |
| One machine for everything, shared with another product | `docs/runbooks/production-vm.md`, `deploy/caddy-foreign-sites.txt` | Own machine. The time-series load must not share a disk with others |
| English when the language is not known | `src/lib/i18n/locales.ts` | One default, `bg` (D.5) |
| Unknown role gets the reader's rights | `src/lib/permissions.ts` | A complete table without a default |
| A sign-in file that reaches 239 other files | D.6 | A test for the size of the import graph of `src/auth.ts` |
| Prices once a day | `prisma/schema/market.prisma` | 2.2 |
| Table reader stops at 2,000 rows, 50 columns, 5 MB | `src/lib/tables/read-grid.ts` | Row by row reading (D.8) |
| Free weather service for non-commercial use | `src/lib/weather/open-meteo-client.ts` | A paid or freely usable source, decided in 0.4 and 5.7 |
| A store for sensor data that is switched off and empty | `prisma/schema/agro.prisma` (`DataStream`) | Do not treat it as proven. The telemetry store in 5.1 is new |
| An organization that gives its administrators rights in every farm | `prisma/schema/auth.prisma` (`Organization`) | `Portfolio` grants nothing; `PartnerAccess` is given, dated and withdrawn |
| Hundreds of tests that check text in source files | `tests/guards/` | Fewer tests that run the code |
| A very large API description in one file | `src/generated/openapi.json` (16 MB) | Generate it by area |
| An overview document that no longer matches | `ARCHITECTURE.md` | Update in the same pull request or do not have it |

**islestone and inflect-compliance**

| Weak spot | Seen in | Instead |
|---|---|---|
| The critical path is wrong when some steps count working days and others calendar days. We ran a chain of five such steps: only the permit was marked | `inflect-compliance: src/app-layer/domain/pm/schedule/engine.ts` | No float and no "critical" anywhere. The chain of causes from `why.ts` was right in the same kind of test. A fixed test holds the mixed case (6.5) |
| AC voltage drop is always measured against 230 or 400 V, so an 800 V inverter gets twice its real drop | `NOMINAL_AC_VOLTAGE` in `inflect-compliance: src/lib/pm/electrical/checks/calculations.ts` | A field for the inverter's voltage; missing means «Непроверено» (7.7) |
| Electrical formulas not checked against the standards | the same folder | Hidden until an engineer has checked them (7.7) |
| A first answer to a check, sent again after a lost reply, is refused | `inflect-compliance: src/app-layer/usecases/pm/checklist-record.ts` | A repeat key also on the first answer (7.4) |
| A section is signed without naming what the signer saw; the server works out its own hash | the same file | The phone sends the hash of the results shown; another hash is refused (7.4) |
| Creating a project or a task from the app's own screens takes no repeat key; only the public API does, for 24 hours | `inflect-compliance: src/app-layer/usecases/pm/api-idempotency.ts` | `agri-saas: src/lib/db/create-once.ts` for every create (6.1) |
| English when the language is not known, and refusals written in English | `inflect-compliance: src/lib/locale-constants.ts`, `inflect-compliance: src/lib/error-i18n/translate.ts` | One default, `bg`; refusals are codes with a Bulgarian text (D.5, D.7) |
| Two counters of working days that count in different ways | `calendar.ts` and `inflect-compliance: src/lib/working-days.ts` | One counter, 3.7 |
| Much process for each small step: decision numbers, long records, long comments | `islestone: docs/` | Keep decision records and gates; keep the text short |
| Two copies of the same library with small differences | D.7 | One source per ported file, written in the manifest |
| A drawing tool with its own licence conditions inside the feature | `inflect-compliance: src/components/pm/canvas/CanvasEditor.tsx` | No drawing tool. The diagram is an uploaded file or, later, drawn from the values. An editor only on the web, only if the owner chooses it (6.9 C) |

### D.12 What this annex could not establish

- Whether the four test suites pass at the commits read.
- The full cost of the packages in D.4. The compiler will find links that a search for names misses.
- Which agri-saas interface files match the Dub-derived list line by line. It does not matter while the whole folder stays out.
- How the push, live update and upload code behaves under our load. H1 and H5 measure it.
- How large the project core of 6.1 becomes. Nobody has cut it out yet.
- Whether the Bulgarian texts under `modules.pm` read well to an owner of a plant. A person reads them aloud before use.
- What changed after the commits in D.1. agrent-ios, agri-saas and inflect-compliance change daily, so read the difference before each port.
