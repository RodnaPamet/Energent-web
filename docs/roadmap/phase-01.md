## Phase 1: Platform

**Goal.** A producer installs the app from TestFlight, signs in, sets up a company, invites the accountant and a technician, and finds an app that is still empty but real: every screen loads, fails and goes offline properly, and everything a person reads is Bulgarian unless they chose English. Behind it stand a server, a machine and a backup that belong to this product alone. **Depends on.** ADR 0001 and 0002 accepted; a working name and bundle id (O1) before the first upload to App Store Connect, which 1.4 prepares and 1.7 makes; O5 and O23 (who delivers our e-mail) before 1.3; O6 before 1.7 goes to production. **Not in this phase.** Plants, meters, prices, contracts or any figure about energy. No subscription. No vendor connection. No public registration: companies are created by us or by invitation until 4.7.

**Start points.** Both repositories are seeded once, at a recorded commit. For this roadmap the files were read at agri-saas `654a29200788` and agrent-ios `3984c010088879`. Take the newest green commit on the day 1.1 and 1.4 start and record that one.

**Order.** 1.1 and 1.4 side by side; 1.7 can start with 1.1. The server half of 1.2 follows 1.1. The server parts of 1.3 follow 1.1 and its phone parts follow 1.4. 1.5 follows 1.4, and its server route follows the server parts of 1.2 and 1.3. The phone half of 1.2 follows 1.3 and 1.5. The server parts of 1.6 need 1.3 and the server half of 1.2; its phone parts need 1.5. 1.8 comes after 1.5 and 1.6.

**Names fixed here, used by every later phase**

| Thing | Value |
|---|---|
| Language | Bulgarian is the default and the fallback on the phone, the web, the server, in mail, push, errors and files. English is a second language a person chooses; it is never guessed from a browser or a phone |
| Tenant in code and database | `Company`, `companyId`; database session settings `app.company_id` and `app.user_id` |
| Company API path | `/api/c/{companySlug}/…`; a person's own things under `/api/account/…` and `/api/me/…`; staff under `/api/staff/…`; outside people of one project under `/api/g/{projectId}/…` from 6.7. Traders' contacts get a family of their own only if 10.4 is built |
| Web and push links | `/c/{companySlug}/…` |
| Path builder on the phone | `CompanyPath` in `CoreKit`. No other code writes `/api/c/` |
| Bundle id, URL scheme, APNs topic | `bg.energent.app`, proposed; the owner confirms it under O1 |
| Web host | The domain the owner registers under O1. Until then a test host, and no passkey is offered on it |
| Sign-in callback | `bg.energent.app://auth/callback` |
| Client headers | `x-energy-client: ios/<major>.<minor>` and `x-energy-client-version: <contract number>`, starting at 1 |

**Decisions that cannot be undone cheaply.** The bundle id is fixed by the first upload to App Store Connect. The passkey domain is fixed by the first passkey a person saves. The salts and labels used to derive encryption keys and lookup hashes are fixed by the first stored row. Settle O1 before any of the three happens outside a test environment.

#### 1.1 Server repository from an allow-list (L)

- **Why:** agri-saas already has the hard platform parts, tested in production. It also has a farm in every corner. We traced its imports: the sign-in module `src/auth.ts` alone reaches 270 files (239 without dynamic imports), including inventory, the spray diary and insurance, through one usecase that erases accounts. So files are chosen by list, the few links to the farm are cut on purpose, and a test keeps them cut.
- **Source:** all paths are in agri-saas unless another repository is named.

| Area | Take | Verdict |
|---|---|---|
| Database | `src/lib/db-context.ts`, `src/lib/prisma.ts`, `src/lib/db/rls-middleware.ts`, `encryption-middleware.ts`, `after-commit.ts`, `before-commit.ts`, `pool-config.ts`, `user-row-lock.ts` in the same folder; `prisma/init-roles.sh`, `prisma/rls-setup.sql` | adapt: tenant becomes company |
| Schema | from `prisma/schema/`: `base.prisma`; the user, account, session, native token, passkey, Apple, MFA, invite and membership models of `auth.prisma`; `audit.prisma` without `OrgAuditLog`; `FileRecord` of `files.prisma`; notification, push and outbox models of `automation.prisma`; `IdempotentRequest` of `work.prisma`; `FeatureFlag` and `FeatureFlagCohortMember` of `social.prisma`, nothing else from that file | adapt, then one squashed first migration |
| Security | from `src/lib/security/`: `encryption.ts`, `encryption-constants.ts`, `encrypted-fields.ts`, `tenant-keys.ts`, `tenant-key-manager.ts`, `pii-middleware.ts`, `permission-middleware.ts`, `route-permissions.ts`, `rate-limit.ts`, `rate-limit-middleware.ts`, `rate-limit-identity.ts`, `safe-fetch.ts`, `safe-url.ts`, `webhook-safety.ts`, `sanitize.ts`, `session-tracker.ts`, `slow-mode.ts`, `csp.ts`, `headers.ts`, `ciphertext-egress.ts`, `startup-encryption-check.ts`; `src/lib/rate-limit/` | port, with new salts and labels. Port only the mechanism of `encrypted-fields.ts` and `route-permissions.ts`; their content is about farms and is written new (Annex D.6) |
| Audit | `src/lib/audit/`, `src/lib/audit-redact.ts`, `src/app-layer/events/audit.ts` | port; write the list in `fail-closed-entities.ts` new |
| Sign-in | `src/auth.ts`, `src/middleware.ts`, `src/lib/auth/guard.ts` and the files named in 1.3 | adapt |
| Errors, HTTP, logs | `src/lib/errors/`, `src/lib/http/`, `src/lib/observability/`, `src/instrumentation.ts`, `src/env.ts`, `src/lib/service-identity.ts` | port; keep the way `src/env.ts` checks variables and write the variables new |
| Jobs | from `src/app-layer/jobs/`: `queue.ts`, `types.ts`, `schedules.ts`, `scheduler.ts`, `executor-registry.ts`, `job-id.ts`, `worker-heartbeat.ts`, `key-rotation.ts`, `tenant-dek-rotation.ts`; `scripts/worker.ts`, `scripts/scheduler.ts`, `scripts/worker-healthcheck.ts` | port the engine, write the job list new |
| Files | `src/lib/storage/`, `src/lib/isolation/`; from `src/lib/upload/` only `ingest.ts`, `scan-verdict.ts`, `storage-quota.ts`; `src/lib/images/strip-metadata.ts`, `src/lib/files/strip-pdf-metadata.ts`, `src/lib/files/metered-pdf-lib.ts` | adapt: cut one link (below), folder names for our kinds of file |
| Contract | `src/lib/openapi/registry.ts`, `src/lib/openapi/zod.ts`, `src/lib/api/contract-version.ts`, `scripts/generate-openapi.ts`, `scripts/openapi-build.ts`, `scripts/generate-route-inventory.ts`, `scripts/lib/api-routes.ts`, `docs/api-compatibility.md` | port the machinery, empty of paths |
| Language | `src/i18n.ts`, `src/lib/i18n/`, `src/lib/number-format.ts`, `src/lib/format-date.ts`, `scripts/i18n-diff.mjs` | port, with Bulgarian as the default and as the reference (see Build); write the lists of text groups new; leave the short number and currency functions of `number-format.ts`, which always write English numbers |
| Mail | `src/lib/email/`, `src/lib/mailer.ts`, `src/app-layer/notifications/enqueue.ts`, `src/app-layer/notifications/processOutbox.ts` | port; write `templates` new, Bulgarian first |
| Bulgarian identifiers | `src/lib/bg-identifiers.ts` (checks an ЕИК, spots an ЕГН typed by mistake) | port |
| Neutral files the others need | `src/lib/audit-context.ts`, `src/lib/redis.ts`, `src/lib/soft-delete.ts` with `src/lib/security/classification.ts`; `src/lib/storage.ts` and `src/lib/auth.ts`, two files beside folders of the same name; `src/lib/tenant-context.ts`, `src/app-layer/types.ts`, `src/app-layer/context.ts` | port; write the lists in `classification.ts` new; take organizations and API keys out of `context.ts` (11.4 brings its own keys) |
| Better versions elsewhere | `islestone: scripts/licence-gate.mjs`, `islestone: scripts/check-fresh-db-schema-drift.mjs`, `islestone: tests/integration/permission-matrix/table.ts`, `islestone: tests/integration/permission-matrix/harness.ts`, `islestone: tests/guards/tenant-isolation-forward-lock.test.ts`, `islestone: tests/guards/rls-migration-policies.test.ts`, `islestone: tests/guards/schema-vocabulary.test.ts`, `islestone: deploy/postgres/init-runtime-role.sh` | port |
| Licence exemptions | `islestone: scripts/licence-exemptions.json` | take the format only and start empty; its entries belong to another package tree (Annex C.11) |

  **Left out, and why**

| Left out | Reason |
|---|---|
| The 480 or so existing migrations | They carry the history of two other products. Start with one migration |
| Field, crop, journal, inventory, machine, market, exchange, social, insurance, promotion, knowledge and assistant modules | Farm features. Later phases port single files by name |
| `src/components/ui` whole, with `src/components/ui/icons/nucleo` | Parts derive from Dub (AGPL-3.0), and the icons are Nucleo. 1.8 writes a small kit on permissive libraries |
| Tenant SSO, SCIM, Entra rules (`src/lib/scim`, `src/lib/auth/entra-gate.ts`, `src/lib/auth/sso-session-origin.ts`) | Dormant in Agrent; no producer of 200 kW to 1 MW needs them |
| `Organization` and its automatic administrators | It writes memberships into every company of a group. `Portfolio` in 1.2 grants nothing |
| `src/lib/audit/org-audit-writer.ts`, `src/lib/audit/org-canonical-hash.ts` | The audit chain of `Organization`. Its entry in `chain-order.ts` goes too |
| `src/lib/upload/person-media-quota.ts`, `src/lib/upload/discard-spatial-file.ts` | The first counts files in messages and channels, the second serves farm map import |
| `src/lib/email/inquiry-email.ts` | Marketplace mail; it brings crop names |
| `src/lib/observability/ai-metrics.ts` | Needs the AI provider types. It comes with 3.5 |
| Access keys (`src/lib/access-keys`), moderation, referrals | Agrent's way of a closed launch and its social network |
| The browser outbox (`src/lib/offline`, `public/sw.js`) | Offline work belongs to the iPhone (7.3) |
| `X-Inflect-*` webhook headers, dual-emitted in `src/app-layer/events/webhook-headers.ts` | Old names of another product |

  **Links to the farm that must be cut**

| File | What it drags in | What to do |
|---|---|---|
| `src/app-layer/usecases/sign-in-methods.ts` | `account-erasure.ts`, then field operations, the diary PDF, farm pages | Move `assertWayInRemains` into its own file. Write account erasure new (1.3) and depend on it through one interface |
| `src/app-layer/notifications/templates.ts` | `src/lib/insurance`, and through it the crop names of `src/lib/market/commodity-vocabulary.ts` | Write templates new |
| `src/app-layer/notifications/enqueue.ts` | the same crop names, because it imports the builders and types of `templates.ts` | Cut those imports; keep the outbox write and the required recipient language |
| `src/lib/auth/pending-farms.ts` and `src/lib/auth/mfa-requirement.ts` | the Entra rules of `src/lib/auth/entra-gate.ts`. Despite its name, the first is not farm code: it asks which companies still want a second factor, and `bearer-principal.ts` needs it | Port both under company names and remove the Entra call. `src/lib/auth/membership-presence.ts`, which the live stream needs, has the same call and gets the same cut |
| `src/lib/schemas/index.ts` | farm limits, channel limits, spraying techniques | Split by feature; no barrel file |
| `src/auth.ts` | Entra and SSO modules | Remove those branches |
| `src/lib/audit-redact.ts` | `src/lib/privacy/personal-data-registry.ts` with farm models | Keep the mechanism, write the registry new |
| `src/app/api/readyz/route.ts` | market feeds, maps, social measures | Keep database, Valkey, migrations and named capabilities only |
| `src/lib/upload/ingest.ts` | `src/lib/billing/entitlements.ts`, which reads the billing tables of 4.7 | Remove the past-due check. The limits on files that 4.7 names come back there, through `entitlementsOf` |
| `src/app-layer/usecases/tenant-admin.ts`, `src/app-layer/usecases/tenant-invites.ts` (ported in 1.2) | the same file, for a limit on the number of people | Remove the limit; the plan table of 4.7 has none for people |
| `src/lib/observability/metrics.ts` | the measures of Agrent's social network in `src/lib/slo/social-slo.ts` | Remove that call; keep the request, job and audit measures |
| `src/lib/audit/audit-writer.ts` and `src/lib/observability/shutdown.ts` | `src/app-layer/events/audit-stream.ts`, which sends audit records to a customer's own security system | Remove both calls; no phase needs it |
| `src/lib/security/csp.ts` | the weather-station frame of `src/lib/security/meteobot.ts` | Remove that source from the policy |
| `src/instrumentation.ts` | satellite settings in `src/lib/agro/gee-config.ts` | Remove the check at start |
| `src/lib/security/session-tracker.ts` and `src/lib/auth/native/refresh-tokens.ts` | `src/lib/auth/sso-session-origin.ts` | Remove the call and the session's single sign-on column |
| `src/app/api/me/stream/route.ts` (ported in 1.6) | the marketplace tick of `src/lib/realtime/listing-broadcast.ts` | Remove the tick and leave the file out |

- **Build:**
  - `CLAUDE.md` is already in this repository since 0.1 and names the roadmap, the records and the annexes. It is extended with this repository's commands and is never replaced by the file of agri-saas.
  - Packages at the versions agri-saas uses on that day, with one exception: PDFKit, which 2.6 brings, is 0.21.0 (Annex C.2). Exact versions; only licences on the allow-list of Annex C.11. The first install brings a few packages outside it, first of all the LGPL image libraries that come with Next.js. They get the entries of "Known exemptions" in Annex C.11 and one ADR, "Third-party licence exceptions", which the owner accepts before the merge.
  - **Bulgarian by default, set before any page exists.** agri-saas has `DEFAULT_LOCALE = 'en'` in `src/lib/i18n/locales.ts` for signed-out pages, and `src/lib/i18n/server-messages.ts`, the error pages, the web middleware and the formatters fall back to it. Mail uses a second constant, `RECIPIENT_FALLBACK_LOCALE`, which is `bg`. Here there is one constant, `bg`, and the second name goes. It decides signed-out pages, `<html lang>`, unknown recipients, jobs, refusals, crash pages and a person whose choice did not load. The browser's language is not read; signed-out pages show a language switch instead.
  - In agri-saas the English texts are the reference and Bulgarian is compared with them. Turn that round in `scripts/i18n-diff.mjs` and its guard: a key without a Bulgarian text fails the build, a key without an English one fails the same check, and a Bulgarian text equal to the English one fails unless it is listed with a reason. A missing English text shows the Bulgarian one and is logged.
  - Names and titles are sorted with a Bulgarian collation in the database and in code, and dates and numbers are written in the reader's language with Europe/Sofia as the zone.
  - A codemod that renames `Tenant` to `Company`, `tenantId` to `companyId`, `/api/t/` to `/api/c/`, `x-agrent-*` to `x-energy-*`.
  - New values for everything that must differ between products: cookie names, HKDF salt and labels, lookup-hash labels, the development encryption key, Redis key prefixes, queue names, TOTP issuer, webhook header names, the user agent of outgoing requests, `SERVICE_ID`.
  - A name test. It fails when `x-agrent`, `agrent-native`, `inflect`, `islestone`, `farm` or `tenant` appears in our own identifiers, routes, headers, cookies, keys or table names. A plant is `Plant` in code, wind included. A second check keeps `Inflect` and `Islestone` out of user text. The name test itself does not read user text, where "wind farm" and "solar farm" are ordinary English, nor the provenance manifest, nor names imported from libraries. A planted example proves each side.
  - `provenance/manifest.json`: source repository, path, commit and SHA-256 of the source, target path, verdict. `PROVENANCE.md` is generated from it, so there is one list. `scripts/check-provenance.mjs` compares the recorded hash with the same path upstream now and lists what moved. It runs monthly, opens one issue and never fails a pull request.
  - A database image with PostGIS, pg_partman and pgBackRest, adapted from `agri-saas: deploy/postgres/Dockerfile`. No pgvector and no dictionary for word forms until a feature searches inside texts; the assistant (10.6) is the first that may ask.
  - Valkey (BSD-3-Clause) for queues, limits and caches: the same image locally, in CI and in 1.7. Agrent's `redis:7-alpine` belongs to a line whose licence changed (Annex C.2). If the real-queue test fails on Valkey, use Redis 7.2; 7.4 or later needs an ADR. In this document "Redis" in a key prefix or file name means the protocol, not the product.
  - Two database roles from the first migration: an owner role that migrates, and a runtime role that is neither superuser nor allowed to bypass row-level security.
  - `GET /api/livez`, `GET /api/readyz`, a health job every two minutes, and one example company-owned table with its route, usecase, policy, repository and tests, as the pattern for later features.
- **CI guards to carry** (from `agri-saas: tests/guards/` and `agri-saas: tests/guardrails/`, `.test.ts` omitted):
  - *Tenancy:* `rls-coverage`, `schema-index-coverage`, `no-auto-join`, `no-direct-prisma`, `no-prisma-in-routes`, `query-shape-guardrails`, `runtime-db-role-is-not-the-owner`; from Islestone the forward lock and the permission matrix named above.
  - *Who may call:* `api-permission-coverage`, `public-routes-self-authenticate`, `public-route-exemptions-are-edge-reachable`, `cookieless-auth-routes-are-edge-reachable`, `native-bearer-auth-parity`, `api-routes-resolve-sessions-through-the-gate`, `server-pages-check-suspension`, `attribution-is-never-caller-supplied`.
  - *Contract:* `route-inventory-ledger`, `openapi-paths-complete`, `openapi-response-shapes-ratchet`, and `agri-saas: tests/contracts/openapi-breaking-change.test.ts`, `error-codes-are-documented`, `timestamps-declare-their-format`, `error-bodies-match-their-declared-schema`.
  - *Secrets and data:* `no-secrets`, `encryption-key-enforcement`, `encryption-gate-covers-every-app-process`, `encrypted-manifests-resolve-to-columns`, `audit-calls-carry-no-protected-values`, `personal-data-registry-complete`, `error-params-carry-no-pii`, `push-payload-carries-no-free-text`, `sanitize-rich-text-coverage`.
  - *Running it:* `pg-pool-size-fits-pgbouncer`, `bullmq-job-ids-built-by-helper`, `worker-heartbeat-wiring`, `declared-rate-limits-can-execute`, `read-tiers-count-head`, `payload-url-scheme`, `upload-scan-explicitness`, `download-route-gate-reachability`, `third-party-actions-are-sha-pinned`, `security-gate-strictness`, `push-has-its-own-queue`, `person-push-link-resolves`, `rls-coverage-skip-visibility`, `deploy-env-parity`.
  - *Language:* `i18n-completeness`, `i18n-bulgarian-cyrillic`, `i18n-key-exists`, `no-hardcoded-ui-strings` (its list of old offenders starts empty), `screens-format-dates-in-the-viewer-language`, `invite-email-locale-wiring`.
  - *Tests that run the thing:* `agri-saas: tests/integration/bullmq-real-api.test.ts`, `agri-saas: tests/integration/user-session-rls.test.ts`, `agri-saas: tests/integration/tenant-tx-single-connection.test.ts`, `agri-saas: tests/integration/audit-write-failure-is-loud.test.ts`, `agri-saas: tests/drills/key-rotation-drill.test.ts`.
  - The roughly two hundred guards about pixel sizes and past design rounds stay behind.
- **Prompt:** "Add the server code to `energent-web`, which so far holds only documents. Read ADR 0001 and 0002, sub-phase 1.1 with its three tables, Annex D, and `agri-saas: CLAUDE.md`, `docs/rls-tenant-isolation.md` and `docs/runbooks/db-runtime-role.md`. Keep this repository's own `CLAUDE.md` from 0.1: add the commands to it and never copy another one over it. Work in four pull requests.

  First, the skeleton: Next.js, TypeScript, Prisma, BullMQ, Jest and lint configuration, package versions as the Build list says, CI, the licence gate with its first entries and ADR as Annex C.11 says, `provenance/manifest.json`, and the language layer with `bg` as the only default. Second, the database: schema files for the listed models only, one first migration, an owner role and a runtime role without superuser or bypass rights, row-level security forced on every company-owned table, and no right for the runtime role on a single partition. Third, the platform files of the allow-list, renamed by a codemod you commit. For the files under 'Lists to write new, never to copy' in Annex D.6, take the code that reads the list and start the list empty. Fourth, the jobs, the OpenAPI and route-inventory machinery, health routes and one example feature.

  Copy only listed files. If one imports an unlisted file, add the import with a written reason or cut the link; for a farm, crop, market or social file always cut, and stop and report if neither works. Copy no farm module, no file of `src/components/ui` and no existing migration. Replace every value the Build list names as different between products, and write the name test described there.

  Port the guards in the list and prove each with a planted violation. The number of undocumented API routes is zero from the first commit.

  Tests that must exist: two companies read and write the example table through the API, the repository and raw SQL as the runtime role; a missing company setting returns no rows; a real Valkey, the image 1.7 will ship, runs a real job; the audit chain verifies after concurrent writes; a wrong encryption key stops every process at start; with no session, no cookie and an English browser every answer and page is Bulgarian; a removed Bulgarian text fails the build. End-to-end tests run in Bulgarian, with one short run in English.

  Do not deploy, create cloud resources or use Agrent's secrets. Report files added beyond the list, links cut and guards not ported."
- **Done when:**
  - A fresh clone installs, builds, migrates an empty database and passes all tests with the commands in `CLAUDE.md`, which still names `docs/roadmap/`, `docs/adr/` and `docs/annexes/`.
  - Every ported file has a manifest row, and the drift check lists a file whose upstream copy was changed on purpose.
  - The name test finds no farm, tenant or former product name in our identifiers, routes, tables, cookies and headers, and lets an English text with "wind farm" pass.
  - The field, route-permission and environment lists contain only entries this product uses.
  - The runtime role can neither read another company's row nor alter a table.
  - The first import is near the size Annex D.6 measured (about 195 files after the cut), and a test fails when the import graph of `src/auth.ts` grows past the number recorded then.
  - Nothing falls back to English: a search finds no `'en'` default, and the test with an empty cookie and an English browser passes for a page, an error answer, a mail and a job.
  - Every planted guard violation fails CI.

#### 1.2 Companies, portfolios and roles (M)

- **Why:** many producers own several companies, one per plant, and share an accountant and a maintenance firm. An accountant with 60 clients must not become an employee of 60 companies. A technician must not see what the electricity earned.
- **Source:**
  - `agri-saas: src/app-layer/usecases/tenant-admin.ts`, `agri-saas: src/app-layer/usecases/tenant-invites.ts`, `agri-saas: src/app-layer/usecases/tenant-lifecycle.ts`, `agri-saas: src/lib/invites`, adapt.
  - `agri-saas: src/lib/permissions.ts`, `agri-saas: src/app-layer/policies/common.ts`, adapt. Its role switch ends in a default that gives an unknown role the reader's view. Do not keep that.
  - `agri-saas: src/lib/auth/guard.ts` (`isOperatorAllowedPath`), pattern for confining technicians on the server.
  - `inflect-compliance: src/app-layer/usecases/external-auditors.ts` and `inflect-compliance: src/lib/auth/client-paths.ts`, pattern for an outsider with a dated, revocable grant and for a role confined to its own paths.
  - `islestone: tests/integration/permission-matrix/table.ts`, port the idea: one hand-written row per route and role.
  - `inflect-compliance: docs/pm/guests.md`, read only: what 6.7 will ask of the access function.
- **Build:**
  - Models: `Company` (slug, name, legal form, ЕИК, VAT number, address, kind `PRODUCER` or `PARTNER`), `Membership`, `CompanyInvite` (with a kind), `Portfolio`, `PortfolioCompany`, `PartnerAccess`, `PartnerAssignment`.
  - **One function decides access:** `resolveCompanyAccess(userId, companySlug)` returns what a person may do and where it comes from, or nothing. Routes, pages, jobs, push and live updates all call it. The sources built here are `MEMBERSHIP` and `PARTNER`. **The list is open on purpose:** 6.7 adds `PROJECT`, which gives no role and no permission key, only one project and a level. So the answer is a closed set of shapes, and code that reads it must name each one: a new source does not compile until every caller has decided what it means.
  - **`CompanyInvite.kind` is open in the same way.** Built here: `MEMBER`, and `PARTNER` for the owner of an outside firm. 6.7 adds the invitation to one project; it carries project, level, firm and end date and never writes a `Membership`. An unknown kind is refused, never read as a member.
  - **Portfolio groups and grants nothing.** Only an owner of each company may put it in. Every reader sees only the companies they may open, and totals cover only those.
  - **Partner access.** The outside firm is itself a `Company` of kind `PARTNER`. The producer grants it a role (ACCOUNTANT, TECHNICIAN or VIEWER, never more), with an end date and one-tap withdrawal. The firm names which of its people may use it. Access is worked out at request time and never copied into `Membership`. A partner sees no project it was not added to (6.1 adds that list to `PartnerAccess`). Its named people can be given tasks (6.1, 7.2), and 7.2 lets the producer limit a service firm to named plants. Installers, designers and supervisors of one project are not partners; they are guests of that project (6.7).
  - Roles:

| May | OWNER | ADMIN | ACCOUNTANT | TECHNICIAN | VIEWER |
|---|---|---|---|---|---|
| See plants and output | yes | yes | yes | yes | yes |
| See prices received, contracts, statements, comparison | yes | yes | yes | no | yes |
| Change trade contracts and their formula | yes | yes | no | no | no |
| Enter statements and invoices, store documents, prepare filings | yes | yes | yes | no | no |
| See projects, stages, firms and legal clocks (6.1, 6.4) | yes | yes | yes | only the names on their own tasks | yes |
| Create, change, finish or stop projects, stages, firms and tasks | yes | yes | no | no | no |
| Tasks and work orders (6.1, 7.2) | all | all | read all | only those assigned to them: status, comments, site photos | read all |
| See project money: budget, costs, deposits; enter costs (6.6, O20) | yes | yes | yes | no | no |
| Change plants and connections | yes | yes | no | no | no |
| Let an outside person into one project (6.7) | yes | yes | no | no | no |
| Invite people, grant partner access | yes | yes, below OWNER | no | no | no |
| Name owners, close the company, pay for the plan | yes | no | no | no | no |

  - A contract decides every amount, so an accountant may file the signed contract as a document but never confirms a `TradeContractVersion`. Letting the company's own technicians take unassigned tasks is a company setting, off by default, added in 7.2.
  - Trade money and project money are two permission keys, because a viewer sees the first and not the second. The project rows above are decided now, so that 6.1 and 6.6 only add their keys. An outside person of a project is not in the table: they hold no role.
  - A company may exist with no plant, and later with only a project (O16). Nothing here may ask for a plant.
  - Routes: `/api/c/{companySlug}/members`, `/invites`, `/partners`, `/profile`; `/api/me/companies`, `/api/me/portfolios`. All are built and tested here, because access rules are hard to add later.
  - iPhone, only what a pilot producer needs: create a company, switch company, people, invite, leave. An accountant or technician of a pilot joins by invitation. The other screens come where they are used: the portfolio list in 3.4, partner access for accountants and the list for 60 clients in 4.6, partner access for service firms in 7.2, outside people in 6.7.
- **Law:** The ЕИК and address of a sole trader or a natural person are personal data. Production data and location of a natural person's plant are treated as personal data too (GDPR; Annex A.10, P-03).
- **Prompt:** "Server half of 1.2, to run after 1.1. Build companies, portfolios, roles and partner access in `energent-web`; touch no phone code. Read ADR 0002, sub-phase 1.2, and in agri-saas `src/app-layer/usecases/tenant-admin.ts`, `tenant-invites.ts` and `src/lib/permissions.ts`. Cut the plan limit from the first two, as the cut table of 1.1 says.

  Create the models of the Build list. Put all access decisions in `resolveCompanyAccess(userId, companySlug)`; a guard fails when any other file reads `Membership` or `PartnerAccess` for access. Its answer and `CompanyInvite.kind` are closed unions read exhaustively, because 6.7 adds the source `PROJECT` and a project invitation; do not build those two. Permissions are named keys such as `money.view`, `contract.edit` and `statement.edit`, mapped from roles in one exhaustive table; an unknown role gets nothing. Declare these three now, although their routes come in Phase 3. Add no other key that no route uses yet; the project rows wait for Phase 6.

  Rules. A company always keeps one active owner; enforce it in the usecase and a trigger, under a lock so two owners cannot remove each other at once. Nobody grants more than they hold. An invitation is tied to an e-mail address, works once, lasts seven days and is stored as a hash; its mail is Bulgarian unless the inviter picks English. An outside firm is never OWNER or ADMIN. Withdrawing or expiring partner access ends the next request; 1.6 ends live streams and push through the same function. A portfolio never widens access. In the role table an ACCOUNTANT lacks `contract.edit` and a TECHNICIAN lacks `money.view`. No real money or contract route exists yet, so prove both refusals (403), and money fields that are absent and not null, on a route that exists only in tests; Phase 3 repeats this on the real ones. Another company is always 404. The session lists at most 50 companies; beyond that the server checks the database.

  An ЕИК is checked with `src/lib/bg-identifiers.ts` and stored encrypted with a lookup hash. Two companies may state the same ЕИК; mark it for staff and tell neither side.

  Tests: the permission matrix for every route and role, including partner roles; the last-owner race; a leaver's session; a person with 60 companies; a portfolio with one company the reader cannot open. Do not build public registration, billing or company groups. Report the final permission table and the routes the phone will call."
- **Prompt:** "Phone half of 1.2, to run after 1.5. In `energent-ios` build the company screens a pilot producer needs. Read sub-phase 1.2, `docs/vocabulary.md`, the server's OpenAPI file, and `agrent-ios: Agrent/Admin` for its members and invitation screens (adapt; leave the access keys).

  1.5 already has the company switcher and the first step of onboarding. Connect both to `/api/me/companies` and the create route; do not build a second switcher or form. Creating a company asks for a name and, if there is one, the ЕИК, and says why; it never asks for a plant.

  Build three screens: people with their role and state; invite, with e-mail address, role and the language of the mail, Bulgarian unless changed; and leaving the company. Offer only the roles and actions the server says this person may use. A role is explained in one Bulgarian sentence, and the technician's says that no amounts are shown. An invitation that expired or was used can be sent again or withdrawn. The last owner who tries to leave reads why this is refused and what to do.

  Opening an invitation link while signed in with another address explains the mismatch and offers to switch account. After removal or leaving, the app forgets that company's cached data, says so, and opens another company or the empty state.

  Test every refusal the server can give, a person with no company, one and 60 companies, a switch while a request is running, offline, VoiceOver and the largest text size, and an English phone that shows Bulgarian. Do not build partner or portfolio screens, public registration or billing. Report the screens, new words and any answer the server lacked."
- **Done when:**
  - An owner invites a second person, who joins on their own phone and sees the company with the rights of their role.
  - The permission matrix has a row for every company route and passes for five roles and three partner roles.
  - A technician can find no amount, price or contract term in any API answer, and the route that exists only in tests proves the refusal and the absent fields.
  - After partner access is withdrawn, the next request is refused with a code for which the app has a Bulgarian sentence.
  - A trial branch that adds a third access source and a third invitation kind fails to compile at every place that must decide about them. It is written, read and thrown away.
  - A test person with 60 companies gets all of them from `/api/me/companies` and can open the sixtieth.

#### 1.3 Native sign-in (M)

- **Why:** sign-in took Agrent many rounds: Google in the system browser, Apple in its own sheet, passkeys, second factors, refresh tokens that survive a lost reply. All of it works in production. O5 adds an e-mail link for people whose work address is neither Google nor Apple.
- **Source:**
  - Server, port from `agri-saas: src/lib/auth/native/auth-codes.ts`, `src/lib/auth/native/refresh-tokens.ts`, `src/lib/auth/native/bearer-principal.ts`, `src/lib/auth/connect/`, `src/lib/auth/session-gate.ts`, `src/lib/auth/session-holds.ts`, `src/lib/auth/session-lifetime.ts`, `src/lib/auth/pending-farms.ts` and `src/lib/auth/mfa-requirement.ts` (renamed, see 1.1), `src/lib/auth/suspension.ts`, `src/lib/auth/deletion-freeze-exempt.ts`; routes under `src/app/api/auth/native`, `src/app/api/auth/token`, `src/app/api/account/sessions`, `src/app/api/account/passkeys`, `src/app/api/account/sign-in-methods`; usecases `src/app-layer/usecases/passkeys.ts`, `sign-in-methods.ts`, `session-security.ts`.
  - Second factor, adapt from agri-saas to the company: `src/app-layer/usecases/mfa.ts`, `mfa-challenge.ts` and `mfa-enrollment.ts` in the same folder; `src/app-layer/schemas/mfa.schemas.ts`; `src/lib/security/totp-crypto.ts`; the routes under `src/app/api/t/[tenantSlug]/security/mfa/`. `auth-codes.ts` loads `mfa-challenge.ts` only when it runs, so a missing copy shows up at a person's sign-in and not in the build.
  - `agri-saas: src/app-layer/usecases/account-erasure.ts` and `agri-saas: src/lib/privacy/personal-data-registry.ts`, pattern: one register of personal data that drives both export and erasure. `agri-saas: docs/compliance/records-of-processing.md`, pattern for the record named in Build.
  - Written new: `GET /api/me` and `GET /api/account/export`. `agri-saas: src/app/api/auth/me/route.ts` and `src/app/api/account/export/route.ts` are pattern only, because they reach 262 and 126 files (Annex D.6). So is `src/app-layer/usecases/account-suspension.ts`, which reaches 207.
  - `agri-saas: src/lib/ios/app-site-association.ts`, adapt.
  - Phone, port from `agrent-ios: Agrent/Auth/AuthClient.swift`, `PKCE.swift`, `AppleSignIn.swift`, `AppleCredential.swift`, `TokenStore.swift`, `SessionIdentity.swift`, `SecondFactorView.swift` in the same folder, `agrent-ios: Agrent/Auth/Passkeys`, `agrent-ios: Agrent/Auth/SignInMethods`; adapt `agrent-ios: Agrent/Auth/SessionReset.swift`.
- **Build:**
  - Google through the system browser with PKCE and a one-time code; Apple native; passkeys for existing accounts; e-mail link; an authenticator code when a company requires it.
  - An owner or administrator sets that requirement. A person adds the authenticator on the phone: the key to copy, a button that opens the authenticator app, then a first code. This screen is new, because Agrent has it only on the web and its phone app sends people there. Two things in the ported code change: a code works once (the original accepts it again for about 90 seconds), and the secret is encrypted with the company's key instead of `AUTH_SECRET`, so changing that value locks nobody out.
  - The e-mail link: token used once, valid 15 minutes, stored as a hash. The link opens a page with one button. Only the button spends the token, because mail scanners open links. The page then returns to the app the same way Google does, or opens a signed-in browser session on a page of our own from a fixed list of path patterns: the company settings of 1.8, the project pages for outside people in 6.7, and the import page for turbine data in 8.1, `/c/{companySlug}/plants/{plantId}/scada`. The list starts with the first; 6.7 and 8.1 add theirs. `/staff` (1.8) is a web session with rules of its own; an e-mail link never opens it.
  - Access token 15 minutes. Refresh token rotates, and a repeated refresh after a lost reply gets the same answer once. A phone used regularly stays signed in; one left alone for 30 days signs out. Every token belongs to a session row that a person can see and end.
  - Environment values to set anew, all listed in `.env.example`: `NATIVE_AUTH_REDIRECT_ALLOWLIST`, `APPLE_BUNDLE_ID`, `APPLE_SERVICES_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, the Google client pair, `SMTP_FROM`. An empty redirect allow-list refuses every phone sign-in, and a changed value needs the container created again, not restarted.
  - Flag `signup.open`, off. While it is off, only an invited address gets in, whatever the kind of invitation.
  - A person may have an account and no company at all. An outside person of one project (6.7) is the first case. Sign-in, `GET /api/me`, sessions, export and deletion work for them.
  - Sign-in pages, mails and refusals are Bulgarian. They carry a language switch, a new person is stored with `bg`, and neither the browser nor the phone decides.
  - Account: devices and sessions, sign-in methods, language, export of one's data, deletion with 30 days to change one's mind. A sole owner is asked to hand over or close the company first.
  - `docs/privacy/records-of-processing.md`: what is processed, why, where, for how long and by which processor. It is kept next to the register of personal data and agrees with it. From it comes a privacy text for the pilot, in Bulgarian and then in English, which the server shows at `/privacy` without sign-in and 1.5 opens from «Меню». It is marked as a pilot version that no lawyer has approved yet; 4.7 replaces it with the approved text. A sub-phase that adds personal data or a processor updates both in the same pull request.
- **Law:** GDPR Art. 33: a personal data breach is notified within 72 hours. The incident note of 1.7 holds that clock. Identity data is kept to what sign-in needs.
- **Prompt:** "Build sign-in for `energent-web` and `AuthKit` in `energent-ios`. Read ADR 0002, sub-phase 1.3 and O5 in `docs/decisions.md`, then the listed files of agri-saas and agrent-ios with their tests, first `tests/integration/native-token-routes.test.ts`, `tests/integration/native-refresh-tokens.test.ts` and `agrent-ios: Tests/RefreshReplayTests.swift`.

  Port the session, token, passkey, Apple and Google flows. Port the second factor for companies with its routes, with the two changes named in Build, and write its enrolment screen for the phone. Remove access keys, tenant SSO, Entra and password sign-in. Add `MagicLink` for the e-mail link as described in Build: a GET never spends it, the answer to a request is the same whether the address is known or not, and requests are limited per address and per network. The link signs in the address it was sent to and nothing else, and opens only a page on the fixed list, which now holds the company settings. An address becomes linked to a Google or Apple account only when that provider states it is verified.

  Every route the phone calls without a cookie must be reachable at the edge and must check its own credential; the ported guards hold both halves. Suspension, removal from a company and account deletion take effect on the next request. A person without any company can still sign in. Write `GET /api/me`, the export, account suspension and account erasure new. Erasure is driven by one register of personal data that also drives the export. A new column naming a person fails CI until it is in the register. From that register write `docs/privacy/records-of-processing.md` and the pilot privacy text, and serve the text at `/privacy` as Build says.

  On the phone: tokens only in the Keychain, readable after first unlock and only on this device; one refresh at a time; a timeout is never read as a sign-out; sign-out clears every store that registered with `SessionReset`, and a test fails for a shared store that did not register.

  Test: replayed code, code from another device, wrong PKCE verifier, foreign redirect scheme, stolen refresh token used twice, lost refresh reply, expired link, link opened by a scanner, a link to a page outside the list, second factor with five wrong codes, a code used twice, a company that starts to require a factor while people are signed in, clock skew, deletion cancelled on the last day. Every page and mail is Bulgarian unless the person chose English. Do not send real mail in tests. Do not weaken the ported checks to shorten the flow. Report which Apple and Google console steps the owner must do, with exact values."
- **Done when:**
  - All four methods work on a real iPhone against staging, each with a recorded run.
  - A person whose company requires an authenticator adds one on the phone and signs in with it, with no web page.
  - Ending a session in the list signs that phone out on its next request.
  - A test opens an e-mail link twice as a scanner would, and the person can still sign in with it.
  - On a phone and a browser set to English, a new person sees every sign-in page, mail and refusal in Bulgarian until they choose otherwise.
  - Export returns every item in the personal data register, and erasure leaves none except those listed with a legal reason.
  - `/privacy` opens signed out in Bulgarian, and a test fails when the record of processing misses a kind of data that is in the register.

#### 1.4 iOS repository and local packages (L)

- **Why:** the neutral half of agrent-ios is the most valuable thing this product inherits. It is not neutral as a folder: we measured that the API client knows the farm, the outbox knows sprayings, sign-out names about 25 feature stores, and the date formatter is needed by both the network and the design code. Packages force those knots open, and the compiler keeps them open.
- **Source:** paths are in agrent-ios.

| Package | Take from | Leave or change |
|---|---|---|
| `CoreKit` | `Agrent/API/APIClient.swift`, `ClientHeader.swift`, `FarmPath.swift`, `PagedResponse.swift`, `URLEscape.swift`, `WireDecimal.swift` in that folder; `Agrent/Core/ResponseCache.swift`, `CachedResource.swift`, `LoadState.swift`, `NoURLCache.swift`, `RateLimit.swift`, `IdempotentRetry.swift`, `CreateKey.swift`, `KeyedAttempt.swift`, `WriteOutcome.swift`, `LenientEnum.swift`, `FeatureFlags.swift`, `LiveUpdates.swift`, `LiveRefresh.swift`, `OutboxStore.swift`, `PendingOperations.swift`, `ActiveFarm.swift`, `UserMessage.swift`, `PushLink.swift`, `PushRegistrar.swift`, `PushPermission.swift`, `PushAppDelegate.swift`, `PushInbox.swift`, `AppVersion.swift`; `Agrent/Diagnostics` | Farm types out. `FarmPath` becomes `CompanyPath`, `ActiveFarm` becomes `ActiveCompany`. Leave `FarmModules.swift`, `OfflinePrefetch.swift` |
| `AuthKit` | the files of 1.3 | Leave `AccessKey.swift`; `FarmSecondFactor.swift` becomes the company's second factor |
| `DesignKit` | `Agrent/Design`, `Agrent/Design/Generated/Tokens.swift`; `Num` and `Money` from `Agrent/Calculator/CalculatorView.swift`; `Agrent/Core/OutboxBanner.swift` | Leave `CommodityName.swift`, `Area.swift`, `RecordEditSheet.swift`. `Num` and `Money` take `Decimal`, not `Double` |
| `TestSeamKit` | `Agrent/Debug/FixtureURLProtocol.swift`, `UITestSeam.swift` in that folder | Write the fixture catalogue new |
| App target | `Agrent/Tabs`, `Agrent/Account`, `Agrent/Notifications`, `Agrent/Web`, `Agrent/Resources/PrivacyInfo.xcprivacy` | In 1.5 |
| `ChatKit` | `Agrent/ChatKit` | Not now. It comes in 10.4 |
| Project and CI | `project.yml`, `scripts/check.sh`, `scripts/a11y-shots.sh`, `.github/workflows/ci.yml`, `.github/workflows/testflight.yml`, `.github/scripts`, `A11yShots/A11yShotsTests.swift` | Adapt paths and names |

  **Knots to open**

| Knot | Answer |
|---|---|
| `CoreKit` and `DesignKit` name each other, and Swift refuses packages that do | One direction: `CoreKit` imports no other kit, `DesignKit` may import `CoreKit`, `AuthKit` may import both. `Agrent/Design/RefusalText.swift` and `StateViews.swift` use error texts and cached values from Core, so they already point the right way |
| `Agrent/Core/OutboxBanner.swift` uses the colours, spoken names and bar of the design files | Move it to `DesignKit`. It reads the queue through a small protocol that `OutboxStore` meets |
| Network code needs dates, dates live in design | Parsing of instants and days (`WireDate`) in `CoreKit`, also for `PendingOperations.swift`; everything shown to a person stays in `BgDate` in `DesignKit` |
| `UserMessage.swift` writes the hour of a retry with `BgDate`; `WireDecimal.swift` writes a number for a person with its locale | `UserMessage` receives the finished time as text. The function of `WireDecimal` that writes for a person moves to `DesignKit`, beside `Num` and `Money`; its wire locale stays |
| API client and token store need each other | `CoreKit` owns the token protocol and session identity; `AuthKit` implements them |
| `SessionReset` names every feature store | A register: each store registers itself. A test compares it with every shared store in the code |
| `LiveUpdates` names three feature stores | Features register for a kind of change |
| Outbox knows field operations | The engine knows only registered kinds. Each kind brings its route, its idempotency key or version, and its Bulgarian name |
| `UserMessage` knows farm refusals | Shared codes in `CoreKit`; a feature registers its own |

- **Build:**
  - `CLAUDE.md` in the root: the global preamble (front section 7), the build and test commands, and where the documents are. They live only in the server repository: `docs/roadmap/`, `docs/adr/`, `docs/annexes/`, `docs/decisions.md` and `docs/vocabulary.md` of `energent-web`. A session for the phone reads them there; nothing is copied here.
  - One local package, `Packages/Package.swift`, with five products: `CoreKit`, `AuthKit`, `DesignKit`, `TestSeamKit` and a small `CoreKitTesting`. One manifest lets the kits share `package` symbols while the app sees only `public` ones. `ChatKit` joins in 10.4.
  - **Identifiers to rename**, each checked by a script on the built app: `PRODUCT_BUNDLE_IDENTIFIER`, `bundleIdPrefix` and URL scheme in `project.yml`; callback and base URL of `Agrent/Config.swift` (and remove its pinned farm); associated domains (`applinks:` and `webcredentials:` for the new host); APNs topic; Keychain service in `Agrent/Auth/TokenStore.swift`; notification names in `Agrent/API/APIClient.swift` and `Agrent/Core/LiveUpdates.swift`; file attributes in `Agrent/Core/ResponseCache.swift`; log subsystem in `Agrent/Diagnostics/Log.swift`; client header names. Remove the WeatherKit entitlement, map-file document types and unused permission texts.
  - **Language.** `developmentLanguage` is `bg`, as in agrent-ios. That app has Bulgarian only: its words stand in the code and `BgDate` is fixed to Bulgaria. Here the words of every ported file move into one String Catalog per target, with Bulgarian as the source and English as the second language. The app starts in Bulgarian also on a phone set to English, and changes only when the person chooses in the app. `BgDate`, `Num` and `Money` take the chosen language, with Bulgarian when none is given. What iOS itself draws, such as permission questions and the Apple button, is checked on such a phone and any limit is written down.
  - Every cached value carries when it was fetched and a longest age for its kind. Agrent has no such limit, and an old price must not look current.
  - Route contract: `Tests/Contract/energy-routes.txt` made from the server's `route-inventory.json`, with the test of `Tests/RouteContractTests.swift`. Provenance manifest and monthly drift check as in 1.1.
- **CI guards to carry** from `.github/workflows/ci.yml`, widened to `Packages/`: no credentials in the tree; dates and chart axes only through `BgDate`; colours only from `Palette`; vendored tokens unmodified; sheet actions can be named aloud; the interpunct only from `MetaSeparator`; paths only from `CompanyPath`; every unit-test target runs; the test seam only in debug builds; generated files not in Git; signing scripts self-test; nothing fetched runs beside the signing key. In the build job: zero warnings, callback scheme present, test count printed, and `.github/scripts/seam-scan.py` over the release build. New: a package may not import a feature; only `CompanyPath` writes a company path; no word for a person stands outside a String Catalog, and a missing Bulgarian text fails the build; a test reads `Package.resolved` and `project.yml` and fails on an outside package without a row in this repository's own `docs/licences/software.json` (name, version, licence, who checked it and when; Annex C.11, rule 3). The first row is sentry-cocoa.
- **Prompt:** "Create the repository `energent-ios`. Read ADR 0001, sub-phase 1.4 with its tables, Annex D, and `agrent-ios: CLAUDE.md`, `project.yml`, `DESIGN.md` and `.github/workflows/ci.yml`.

  First write this repository's own `CLAUDE.md` as the Build list says: the global preamble, the commands, and a pointer to the documents in `energent-web`. Do not copy them, or the `CLAUDE.md` of agrent-ios.

  Generate the project with XcodeGen: iOS 17, Swift 6 language mode, `developmentLanguage: bg`. Move every ported word into String Catalogs with Bulgarian as source; the app is Bulgarian until the person picks English, also on an English phone. Put shared code in one local package with the products of the Build list. Bring files in this order, each step tested: `TestSeamKit` and `CoreKit`, `DesignKit`, `AuthKit`, then an app target with one screen. Port the matching tests with each file.

  Open every knot in the table as described, first the direction between the packages: `CoreKit` imports none of the others. A package must not name a plant, price or company feature. Make a symbol `public` only when the app uses it. `EXCLUDED_SOURCE_FILE_NAMES` in `project.yml` does not reach packages, so test seams are wrapped in `#if DEBUG` and proved absent by scanning the release build.

  Money and quantities decode as `Decimal`; a guard refuses `Double` for them in the API layer. Every request goes through the shared client with both client headers and a `CompanyPath` or an explicitly personal path. A timeout means 'unknown', and only requests with an idempotency key repeat by themselves. URLs hold no personal data, because iOS writes them to the system log.

  Rename every identifier in the list and add a check that searches the built app, entitlements and Info.plist for inherited names: `bg.agrent.app`, `app.agrent.bg`, `/api/t/`, `farmId`, `tenantId`, `FarmPath`, `FarmStore`, `FarmGate`, `FarmModules`, `ActiveFarm`. A second check reads the String Catalogs for `Inflect`, `Islestone` and a listed set of crop, spraying and field-work words in both languages. 'Wind farm' and 'solar farm' are allowed in English text; test that they pass and that a planted old name fails. Record each copied file in the provenance manifest with commit and hash. Write the licence test for outside packages with its register, starting with sentry-cocoa.

  Do not register the bundle id, upload a build or change agrent-ios. Do not port chat, assistant, maps or farm features. Report each package's public surface, files left out, tests dropped, and changed behaviour."
- **Done when:**
  - The app builds and tests pass from a clean clone with one script, with no warnings.
  - A new session that gets only the prompt of 1.5 finds that sub-phase and the word list through `CLAUDE.md`.
  - `CoreKit` builds and passes its tests alone, without `DesignKit` and `AuthKit`.
  - Importing a feature type in a package fails to compile, and each planted guard violation fails CI.
  - The release build contains no test seam, no inherited identifier and no crop, spraying or field-work word in user text; "wind farm" passes.
  - On a simulator set to English every screen is Bulgarian, and a planted key without a Bulgarian text fails the build.
  - A cached value older than its limit is shown as out of date, proved by a test.

#### 1.5 Design language and app shell (M)

- **Why:** producers will compare this app with Agrent and with the inverter makers' apps. The shell decides whether they trust a number: one way to show money, one way to show age and status, one place where refusals speak plain Bulgarian.
- **Source:**
  - `agri-saas: design/tokens.json`, `agri-saas: scripts/generate-tokens.mjs`, adapt: one file produces CSS for the web and Swift for the phone. `agri-saas: tests/guards/token-contrast-wcag.test.ts`, port.
  - `agrent-ios: DESIGN.md`, `agrent-ios: Agrent/Design/Palette.swift`, `StateViews.swift`, `ChartAxis.swift`, `ChartScrub.swift`, `Accessibility.swift` in the same folder, port.
  - `agrent-ios: Agrent/Tabs/AppRouter.swift`, `AppRoute.swift`, `AppSurface.swift`, `BottomTabsStore.swift`, `RoutedStack.swift`, `PushRouteAction.swift` in the same folder, adapt. `agrent-ios: Agrent/Account/ProfileView.swift`, `DeleteAccountView.swift`, adapt.
  - `agri-saas: docs/nav-vocabulary.md`, pattern: one table of screen names that a test reads.
- **Build:**
  - Tokens for light, dark and «Силна светлина» (high contrast outdoors). Fixed colours with a meaning: market value, received, contract value, loss, gain, negative price, and one colour per comparison part. The brand accent never equals a data colour. Meaning is never carried by colour alone.
  - Components for every later phase: `FigureView` (value, unit, status, coverage, «данни към», tap for the explanation), `StatusBadge` for «Оценка», «Предварително» and «Окончателно», `RefusedFigure` (why there is no number), `GapBar`, `QuarterHourChart` (92, 96 and 100 columns, zero and negative values, gaps drawn as gaps), `MoneyText`, `EnergyText`, `PriceText`, `StaleBanner`, form rows, a table view beside every chart.
  - Shell: tabs «Начало», «Цени», «Сравнение», «Срокове» and «Меню»; plants open from «Начало» and «Меню». Projects get no tab: from 6.2 they open from «Меню» and from the plant's page. Tabs without a feature show what will come and are hidden by flag in store builds. A technician sees «Задачи» and «Меню» only; 6.2 fills that tab with project tasks, and 7.3 turns it into the offline home. Onboarding: sign in, name the company, add the first plant (a form that waits for 2.1), done. The plant step ends with the question where the energy figures come from, and from Phase 2 it offers three ways: a meter file (2.5), «Поискай данните си» (2.6) and «Въведи месечно количество» (2.7). From 6.2 a company may start with a project instead (O16), so no step may demand a plant.
  - Texts are written in Bulgarian first, then in English. The language switch is in the account and on signed-out screens.
  - **«Начало»** is fixed here, so later phases fill blocks and do not each invent the screen. It answers: is anything wrong, what did the last month bring, what is the price, what is due, what is missing. Blocks stand in this order, and a block with nothing to say is not drawn:

| Block | Content | Filled by |
|---|---|---|
| «Изисква внимание» | Open alarms, overdue deadlines, overdue or unassigned tasks; worst first, at most three, then «Виж всички» | 4.2, 5.6, 6.2, 7.2 |
| Last closed month | The server's sentence with its status; opens «Сравнение» | 3.4 |
| Price | Price now and the next period at or below zero; absent when the price licence does not allow display. The advice «Утре» stands inside this block, not as a second price | 2.4, 9.2 |
| «Сега» | Plant state, power and data age | 5.5 |
| Next deadline | One item; opens «Срокове» | 4.2 |
| Missing | The one input that would help most (meter data, contract, statement) with its button. While a plant has no meter data, the ways to get some that are built are offered: the file (2.5), «Поискай данните си» (2.6) and «Въведи месечно количество» (2.7). The plant page shows the same three | 2.5, 2.6, 2.7, 3.1, 3.5 |
| «Проекти» | Stage, next legal clock and first obstacle; only while a project is open | 6.2 |

```
┌────────────────────────────────────────────────┐
│ ФЕЦ Пример ООД ▾                               │
│                                                │
│ ! Инвертор 3 спря в 11:40            Виж ›     │
│                                                │
│ Май · ◐ Предварително                          │
│ Търговецът плати 120,09 EUR за MWh. Същият     │
│ ток на пазара струваше 130,00.             ›   │
│                                                │
│ Цена сега, 13:15–13:30      84,20 EUR/MWh  ›   │
│ Под нулата: утре от 12:00 до 15:00             │
│                                                │
│ Следващ срок                                   │
│ Застраховката изтича · 18 юли · 9 дни      ›   │
│                                                │
│ Липсва отчетът за юни     [ Добави отчет ]     │
├────────────────────────────────────────────────┤
│ Начало  Цени  Сравнение  Срокове  Меню         │
└────────────────────────────────────────────────┘
  ПРИМЕР с измислени числа, една централа.
```

  - The server answers `GET /api/me/home`, with an optional company, and returns only what this person may see. The route is built here with an empty list, and later sub-phases register their blocks in it. Each block has its own state: one that fails is named and does not empty the screen.
  - Several plants: «Изисква внимание», price and deadline stay single; the month becomes one row per plant with its sentence and what is missing. Rows with an open alarm come first, then those with a statement difference, then those with missing input, then by name. Amounts are added only across plants whose month has the same status. A person with several companies chooses one or «Всички дружества».
  - No plant yet: one sentence and the button «Добави централа», plus the price block once 2.4 exists and the button «Започни проект» once 6.2 exists. No sample figures.
  - «Меню» holds, each with a count and only once it exists, «Аларми» (5.6), «Задачи» and «Проекти» (6.2). The first two also open from the plant's page.
  - Company switcher with search, account, notifications, language, accessibility, about, legal texts from the server.
  - A debug-only component catalogue used for screenshots.
- **Law:** The words follow ADR 0006. A screen never says that a trader owes money because of a market comparison.
- **Prompt:** "Build the design language and the app shell in `energent-ios`, and the token source in `energent-web`. Read ADR 0003 and 0006, `docs/vocabulary.md`, sub-phase 1.5 and `agrent-ios: DESIGN.md`.

  Make `design/tokens.json` the only source of colour, spacing and type; generate CSS and Swift from it and fail CI on drift. Test text contrast of at least 4.5 to 1 and 3 to 1 for marks, in light, dark and «Силна светлина». Test that comparison colours stay apart for the common forms of colour blindness, and give each part a label or pattern too.

  Build the components of the Build list in `DesignKit` with previews and a debug catalogue. `FigureView` cannot be created without a status, a source time and either a value or a reason; make the type enforce it. Money shows two decimals and EUR; prices EUR/MWh with two; energy switches between kWh and MWh by size and says which. Numbers use the separators of the chosen language, Bulgarian by default, and never wrap between value and unit. A negative price shows a minus sign, a word and a colour.

  Build the shell: five tabs, typed routes, deep links, company switcher, onboarding, account and settings. Build «Начало» as an ordered list of blocks that features register, in the order of the table, each with its own state. Now it shows only the empty state; screen fixtures cover one plant, a plant without meter data and its ways to get some, five plants, a project without a plant and a failed block. A link to another company switches company first or explains the refusal; it never opens an empty screen. The technician's shell shows tasks and the menu only, and the server enforces the same.

  In `energent-web` build `GET /api/me/home` with an optional company: an ordered list of blocks that later sub-phases register, each with its own state, returning only what this person may see. It is empty now and stands in the OpenAPI file. Test it with blocks that exist only in tests: two companies, a company that is not theirs, a TECHNICIAN and one failing block.

  Every screen handles loading, empty, stale, offline, refused and error. Test at the largest text size, with VoiceOver, with Voice Control in Bulgarian, with one hand on the smallest supported screen and in iPad windows. Record screenshots of each component and state from synthetic fixtures.

  Do not invent figures for empty screens or hide a number behind an animation. Report components with their parameters, contrast results, words you added to the vocabulary, and screens the owner should look at."
- **Done when:**
  - A figure without a status and a time does not compile.
  - All components pass the contrast test in three themes and an accessibility check at the largest text size.
  - Day charts with 92, 96 and 100 quarter-hours, a gap and negative prices match approved screenshots.
  - «Начало» matches approved screenshots for no plant, a project without a plant, a plant without meter data, one plant, five plants and one failed block.
  - `GET /api/me/home` answers an empty list for a new company, and with test blocks it leaves out what the person may not see and names the block that failed.
  - Screen words match `docs/vocabulary.md`, checked by a test, and every screenshot taken without a language choice is Bulgarian.

#### 1.6 Push, live updates and flags (S)

- **Why:** a negative-price warning, a deadline and an alarm are worth something only if they arrive once, on the right phone, at a decent hour. And each later feature needs a switch that turns it off without a new App Store version.
- **Source:**
  - `agri-saas: src/lib/notifications/apns.ts`, `quiet-hours.ts`, `ended-sessions.ts`, `notification-bus.ts` in the same folder; `agri-saas: src/app-layer/notifications/audience.ts`, `resolve-delivery.ts`, `push-recheck.ts` in the same folder; `agri-saas: src/app-layer/jobs/push-send.ts`, `agri-saas: src/app-layer/jobs/push-summary.ts`, port, with one value changed in `quiet-hours.ts` (see Build).
  - `agri-saas: src/app/api/me/stream/route.ts`, `agri-saas: src/lib/realtime`, port without the marketplace tick (1.1). `agri-saas: src/lib/feature-flags.ts`, `agri-saas: src/lib/feature-flag-keys.ts`, port.
  - `agrent-ios: Agrent/Core/PushRegistrar.swift`, `PushLink.swift`, `LiveUpdates.swift`, `FeatureFlags.swift`, already in `CoreKit`.
- **Build:**
  - `Notification` (kind, company, person, link, read time), `NotificationPreference` per person, company and kind, `PushSubscription` tied to a session.
  - One function sends: `notifyPeople(kind, companyId, subject, options)`. It works out who may see the subject now, asks preferences and quiet hours (22:00 to 07:00 by default), writes the list entry, then queues the push on its own queue. A kind declares whether it may break quiet hours. Only alarms in 5.6 will.
  - The original ends quiet hours at 06:00. Change `QUIET_END_HOUR` in `quiet-hours.ts` to 7. The summary of held messages works out its hour from the same constant, so it then goes out at 07:00; keep it that way and write the hour nowhere else.
  - The list of kinds is empty now; each sub-phase adds its own, for example 2.4, 4.2 and 5.6, and 6.2 with "a task was given to you" and "a task can start".
  - Push text comes from fixed sentences per kind, in the person's language, Bulgarian when it is not known. It holds no plant name, amount, price received, person or contract term. The link is `/c/{companySlug}/…`. A message may be marked so that the phone itself adds the short label a person typed for a plant (5.6); it then carries the plant's id and nothing else.
  - One live stream per person. An event says what kind of thing changed and its id. The phone then asks the API again. Polling stays as the fallback.
  - Flags: named in one list, off when absent, by group of people, one switch that turns all of them off, one owner and one removal condition for each.
- **Prompt:** "Build notifications, live updates and feature flags in `energent-web` and connect them in `energent-ios`. Read sub-phase 1.6 and the listed files with their tests, the `APNS_` notes in `agri-saas: src/env.ts`, and the push section of `agrent-ios: project.yml`.

  Server: port the APNs sender, quiet hours, audience, delivery and stream code. Put every send behind `notifyPeople`. Queue after the database commit, never inside the transaction. Check again when the job runs that the person still belongs to the company, may see the subject, has a live session and has not already read the entry. Use a stable key so that a retried job sends one push. Remove a device token that Apple says is gone. Text is chosen from the catalogue by kind and by the recipient's language, never the sender's, and is Bulgarian when none is known; a type makes free text impossible in a payload.

  Stream: at most three per person, checked again every minute, ended when access ends, resumed from the last event id. Events carry a kind and an id, no content.

  Flags: keys are string literals from one list. An unknown or unreadable flag is off. `GET /api/me` returns the flags for this person as plain yes or no. The phone keeps the last answer and treats a missing flag as off.

  Phone: ask for permission only after a person switches on their first notification, with one sentence saying what will come. Register again at each start. Tapping a push opens the exact place, also from a cold start, for another company, and when the thing is gone.

  Tests: removed member between queueing and sending, withdrawn partner access, signed-out phone, a session ended from another phone, two phones, a message held at 06:30 and one summary at 07:00, quiet hours on both clock-change nights, duplicate job, token swap between people, stream after suspension, flag flip within a minute, a recipient without a language. Do not add price or alarm notifications here. Report the catalogue of kinds, payload examples and the Apple key steps for the owner."
- **Done when:**
  - A test push reaches a real iPhone through staging and opens the right screen from a cold start.
  - A person removed from a company receives nothing that was queued before.
  - Ending a session stops that phone's push and live stream within a minute, and withdrawing partner access stops what its people get about that company.
  - A repeated job produces one push.
  - Turning off a flag hides the feature on phone and server within a minute.

#### 1.7 Environments, delivery and backups (M)

- **Why:** Agrent's server is one machine with 2 processors and 16 GiB, shared with another product (three stacks in all), and most of its containers belong to that product. Its lessons are written down: a changed variable needs a container created again, an unwatched disk fills, and a backup without the encryption key restores rows nobody can read. This product starts with those answers.
- **Source:**
  - `agri-saas: deploy/docker-compose.vm.yml`, `agri-saas: deploy/apply.sh`, `agri-saas: deploy/check-drift.sh`, `agri-saas: deploy/compare-running-state.py`, `agri-saas: deploy/env.prod.example`, `agri-saas: deploy/postgres/pgbackrest.conf`, `agri-saas: deploy/backup`, `agri-saas: deploy/rollback/README.md`, adapt.
  - `agri-saas: infra/scripts/restore-test-pitr.sh`, `agri-saas: infra/scripts/restore-test-dump.sh`, `agri-saas: .github/workflows/restore-test.yml`, `agri-saas: infra/alerts/external-uptime.yml`, `agri-saas: infra/alerts/disk.yml`, `agri-saas: infra/alerts/worker-heartbeat.yml`, adapt.
  - `agri-saas: Dockerfile`, `agri-saas: .github/workflows/ghcr-publish.yml`, `agri-saas: .github/workflows/release.yml`, `agri-saas: scripts/verify-image-deps.mjs`, adapt.
  - `agri-saas: docs/runbooks/production-vm.md`, `agri-saas: docs/runbooks/game-day.md`, `agri-saas: docs/slos.md`, `agri-saas: docs/backup-restore.md`, read.
  - `agrent-ios: .github/workflows/testflight.yml`, `agrent-ios: docs/testflight.md`, `agrent-ios: .github/scripts/check-app-bundle.py`, `redact-logs.py`, `revoke-run-certificate.py` in the same folder, adapt.
- **Build:**
  - **Hosting (O6).** Two choices for the owner: one machine in the EU with Postgres in a container, or managed Postgres beside a smaller machine. Recommended to start: the first, because it lets us install pg_partman and test restores ourselves. Before choosing managed, check that it offers PostGIS and pg_partman. Starting size, a proposal and not a measurement: 4 dedicated processors, 16 GiB, 200 GB. Measure again at H2 and H5.
  - **Three environments.** Local. `staging`, with synthetic data and its own keys, database, Apple topic setting and bucket. `production`.

| Step | Server | iPhone |
|---|---|---|
| Every pull request | lint, types, unit, database and real-queue tests, contract check, licence gate, dependency audit, image build and scan | guards, build, unit tests, release scan |
| Merge | signed image with its commit and software bill of materials, then staging by itself | internal TestFlight build against staging |
| Release | the owner approves; the same image goes to production, migrations first, health check after | a tag: TestFlight build against production; store release by hand |
| Undo | previous image; every destructive migration has an inverse script | previous build stays testable; the server supports it by contract number |

  - **Migrations** add first and remove one release later, so the previous image still works.
  - **Backups.** Continuous archive of the database log with weekly full copies, and a nightly dump, in another account and another EU place that the server can write to but not delete from. Uploaded files are copied too. The encryption keys are kept by the owner in a separate safe place, and the restore drill uses that copy. Target: lose at most 5 minutes of data, be back within 4 hours of someone starting. Agrent has drilled the first figure; this product must prove both.
  - **Watching.** Outside check of `readyz` that also looks for this service's own name in the answer, since a sibling product gives the same shape. Alerts for disk at 80%, failed jobs, worker silence, backup age, certificate expiry and error rate, to two people.
  - Crash reports and traces without personal data, stored in the EU.
  - What people see from delivery is Bulgarian too: the proxy's own "not available" page and the notes to TestFlight testers.
  - `docs/runbooks/`: deploy, undo, restore, rotate keys, incident. `SECURITY.md` with a contact for vulnerability reports.
- **Law:**
  - Regulation (EU) 2024/2847 (Cyber Resilience Act), Art. 14: from 11.09.2026 a manufacturer reports an actively exploited vulnerability or severe incident with a warning within 24 hours and a notification within 72 hours, and a final report later. Full regime from 11.12.2027 (Art. 71). Whether this app is a covered product is a question for 0.5 (unverified), and 11.6 rehearses the reports. Keep the bill of materials and the contact from the first build.
  - Regulation (EU) 2023/2854 (Data Act), Art. 6: a recipient of device data does not make it available to a designated gatekeeper. Hosting vendor data with such a company needs the lawyer's view, so ask before O6 is decided.
  - GDPR Art. 33: breach notice within 72 hours.
- **Prompt:** "Build delivery for both repositories. Read O6 in `docs/decisions.md`, sub-phase 1.7, and the listed runbooks and scripts of agri-saas and agrent-ios. If O6 is open, build everything for local and staging and stop before production.

  Server: a compose file with app, worker, scheduler, Postgres with PostGIS and pg_partman, PgBouncer, Valkey for queues without eviction, a second Valkey for caches (the image proved in 1.1; if the real-queue test failed there, Redis 7.2, never 7.4 or later without an ADR), virus scanner and web proxy. Pin every image by digest, give each container a memory limit, run none as root, publish only the proxy. The app connects as the runtime role, migrations as the owner role. `deploy/apply.sh` checks first and changes nothing until confirmed; `deploy/check-drift.sh` compares the machine with the repository, the proxy file included. A release waits for migrations, checks health, and puts the previous image back if the check fails. Fail CI on a destructive migration without an inverse script.

  Backups: log archive, weekly base copy, nightly dump, uploaded files, in a place the server cannot delete from. Write a monthly drill that restores the newest archive into an empty database, reads the keys from the owner's separate copy, decrypts a test value, compares row counts, verifies the audit chain and applies account deletions made after the copy. It fails when it proves nothing, for example on an empty table.

  iPhone: port the TestFlight workflow with its checks on commit, bundle, callback scheme, entitlements and test seam, removal of the certificate and cleaned logs. A build says on its account screen which server it uses. No staging build can reach production.

  Write alerts as code and trigger each one once on staging. Do not touch Agrent's machine, buckets or Apple record. Do not print a secret. Do not create paid resources without the owner's yes. Report measured restore time, data lost in the drill, image sizes, open console steps and the monthly cost of what you propose."
- **Done when:**
  - A merge reaches staging without a hand on the machine, and production moves only after approval.
  - A drill on a clean machine restored database, files and one encrypted value, with time and data loss written down.
  - A deliberately broken release undid itself, and a deliberately broken migration was undone with its script.
  - Every alert has fired once and reached both people.
  - A TestFlight build from a tag signs in against production.

#### 1.8 Small admin web (M)

- **Why:** someone must create the pilot companies, see that a price feed stopped, and answer "I cannot get in". In Agrent all staff share one key, so its record cannot say which person decided. Here each act has a name. And a producer who sets up people and company data does that better at a desk.
- **Source:**
  - `agri-saas: src/app/api/admin/feature-flags/route.ts`, `agri-saas: src/app-layer/usecases/feature-flag-admin.ts`, adapt. `agri-saas: src/lib/auth/platform-admin.ts`, read, and replace its shared key.
  - `agri-saas: src/lib/audit/`, port with 1.1 (`PlatformAuditLog`).
  - `agri-saas: tests/guards/pages-are-reachable.test.ts`, port: every page is linked from somewhere.
  - Open source: Radix primitives (MIT) and TanStack Table (MIT). Nothing from `agri-saas: src/components/ui`.
- **Build:**
  - `StaffMember` (person, role `SUPPORT` or `OPERATOR`, who granted it, end). Staff sign in with a passkey, and again within 15 minutes before an act.
  - **The first passkey.** A command on the server takes an e-mail address and a role, makes the person and the `StaffMember`, and prints a link. The link works once, for 30 minutes, is stored as a hash, and opens one page that creates a passkey for exactly that person. Opening the page spends nothing; only a finished passkey does. Until then the person has no staff access. Later staff are added by an OPERATOR in the console, who hands over the same kind of link; the audit list names who made it. A lost passkey is replaced the same way, and the old one and its sessions end.
  - `/staff` is on the list of web sessions of 1.3 with stricter rules: only a passkey opens it, never an e-mail link, Google or Apple; it ends after 30 minutes without use and after 8 hours in any case (proposed values, in configuration); a company session gives no access to it.
  - Staff pages under `/staff`: companies (create a pilot company with an invitation, suspend, restore), people (find by exact e-mail, end sessions), flags, health of jobs and feeds, outgoing mail, the staff audit list.
  - Staff see a company's name, status, plan and counts. They do not see contracts, statements, output or documents. `SupportGrant`: a company owner may allow reading for up to 72 hours, sees when it was used, and can stop it.
  - Company pages under `/c/{companySlug}/settings`: people, invitations, company data. The same usecases as the phone. Partner access joins them in 4.6.
  - Later sub-phases add their own staff pages here: the list of traders (2.1), a price day held back for a check (2.3), a trader name typed by a user (3.1), the second person's check of a legal value (3.3), the review of a rule (4.1) and plans paid by invoice (4.7).
  - A small component kit from the tokens of 1.5, usable on a phone browser. It also serves the pages for outside people (6.7) and the optional desk (6.9).
  - Every page, the staff pages included, is Bulgarian by default with `lang="bg"`, and has the language switch.
- **Prompt:** "Build the staff console and the company settings pages in `energent-web`. Read ADR 0002, sub-phases 1.2, 1.5 and 1.8, and in agri-saas `src/app/api/admin/feature-flags/route.ts` and `src/lib/auth/platform-admin.ts`.

  Write a small component kit on Radix primitives and TanStack Table with the project's tokens: button, field, select, date, dialog, table with card view on narrow screens, toast, empty and error state. Copy nothing from Agrent's component folder and no Nucleo icon. Write every page in Bulgarian first; Bulgarian is what a browser set to English gets too.

  Staff access is a person with a `StaffMember` row, never a shared key and never a company role. Routes live under `/api/staff/`, each naming its permission, each requiring a passkey sign-in within the last 15 minutes for a change. A person who is not staff gets a 404. Build the first enrolment and the staff session as described under Build. Record every staff read of a company and every change in `PlatformAuditLog` with the person, the reason they typed and the subject's id, never the content. The name of the actor comes from the session, never from the request.

  Staff reads never return amounts, contract terms, output, documents or addresses. With a live `SupportGrant` a read-only view opens for the named company; it ends by itself, the owner sees each use, and no write is possible through it. Suspending a company or person needs a reason, takes effect on the next request and can be undone.

  Company settings pages cover people, invitations and company data and call the usecases of 1.2. Show only what the server says this person may do.

  Tests: an enrolment link that is used, expired, opened by a scanner or opened by another signed-in person; a staff session from an e-mail link refused; staff rows in the permission matrix; a company owner calling staff routes; support trying operator acts; an expired and a withdrawn grant; an old passkey sign-in; keyboard-only use, an accessibility scan of each page, and an English browser with no choice made. Do not build a price, contract or plant editor: later phases add their own pages here. Do not add a way to act as a customer. Report the pages, the audit entries each act writes, and the command that makes the first staff member."
- **Done when:**
  - On an empty staging database the command and its link lead to a signed-in first staff member, and the same link opened again is refused.
  - A pilot company is created and its owner signs in on a phone, without anyone touching the database.
  - Each staff act shows a person, a time and a reason, and the audit chain verifies.
  - A staff member without a grant finds no figure or document of a company in any answer.
  - Every page passes an accessibility scan and works at 360 pixels.

**Hardening H1.** The gate for letting the first pilot people in.

- **Isolation:** for every company-owned table and every partition, the runtime role with no company set reads nothing, and with company A set can neither read, write nor name a row of company B. Tested by route, usecase, repository and raw SQL.
- **Permissions:** the matrix covers every route for five company roles, three partner roles, staff, a stranger and a signed-out caller. A route without a row fails CI.
- **Technician:** a search through every answer a technician can get finds no amount, price or contract term, error texts and push included.
- **Sessions:** code, link, staff enrolment link and refresh-token replay fail. Suspension, removal, partner withdrawal and session end stop the next request, the live stream and the push within one minute.
- **Secrets:** no key, token or password in either Git history, in images, in the app bundle, in logs or in crash reports. The two former products' identifiers are absent.
- **Encryption:** a rehearsed rotation of the master key and of one company's key leaves every row readable, and a wrong key stops every process at start.
- **Restore:** a full restore on a clean machine meets 5 minutes of loss and 4 hours, with keys from the separate copy.
- **Releases:** staging cannot reach production data. A bad image and a bad migration were each undone. The previous iPhone build works with the new server.
- **Contract:** no undocumented route; a planted breaking change fails CI; each path the app builds exists on the server.
- **Phone:** all screens at the largest text size, with VoiceOver and Voice Control in Bulgarian, in three themes, on the smallest supported screen and in airplane mode.
- **Speed:** cold start to a usable first screen within 2 seconds on the oldest supported phone with a saved session; company list p95 under 300 ms with 60 companies. These are our targets, to be confirmed by measurement.
- **Abuse:** invitation, e-mail link and sign-in routes withstand a flood from one address and from many. Real people behind one mobile operator's address are not locked out.
- **Language:** a signed-out page, an empty cookie, a browser and a phone set to English, an unknown recipient, a job without a person, an error, a push and an export all give Bulgarian. A planted missing Bulgarian text fails both builds.
- **Privacy and licences:** the record of processing, the privacy text and the app's privacy manifest agree with what the code sends; export and erasure are complete against the register. The licence gate is green in both repositories, every ported file has its manifest row, and no file derives from Dub or Nucleo.

- **Prompt H1:** "Run hardening gate H1 for Energent in `energent-web` and `energent-ios`. Read `docs/adr/`, Phase 1 and the H1 list. Write `docs/hardening/H1.md`: one row per check with the test or command, the result, the evidence and the owner of any open item. Look for ways in, not for reasons to pass.

  Generate the list of company-owned tables and partitions from the database itself and test each with two companies through raw SQL as the runtime role. Generate the route list from the inventory and run the permission matrix over all callers. Take one valid request of each kind and change the company slug, record id, partner id, session and client version in turn.

  Attack sign-in: replay codes, links and refresh tokens, swap the redirect scheme, open an e-mail link as a scanner, race two refreshes, and use a session after each of suspension, removal, withdrawal and deletion. Attack invitations with a forwarded link and a different account. Flood the anonymous routes from one address and from a thousand, and check that a normal person still gets in.

  Put a unique marker in every secret, name, address and plant field on staging. Then search logs, traces, crash reports, push payloads, job data, URLs, the image and the app bundle for it.

  Restore the newest backup on a clean machine using only the runbook and the separately kept keys. Record time and loss. Undo one bad release and one bad migration. Rotate both kinds of key during traffic.

  On a real phone walk every screen at the largest text size, with VoiceOver, offline, in «Силна светлина» and with the previous build against the new server. Then set phone and browser to English, clear every choice, and list each English word that still appears. Attach screenshots from synthetic data.

  Add each weakness you find as a test that fails first. Do not weaken a check, and do not test against production or Agrent's systems. The gate does not close with an open item unless the owner accepts that item in writing with a reason and a date. Report open items first."
