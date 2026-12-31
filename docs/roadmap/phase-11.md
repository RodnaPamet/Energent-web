## Phase 11: Control, gateway and openness

**Goal.** Let a producer limit output from the app when the price makes production a loss, first by confirming each command, later by a rule the owner sets. Read plants that have no usable cloud, open the producer's own data to their programs, and meet the cyber rules that come with this.

**Depends on.** Each sub-phase has its own start, because only control needs live connections and proven advice:

| Sub-phase | May start after |
|---|---|
| 11.1, then 11.2 | H5 (vendor connections proven), H9 (forecast and advice proven) and O12 answered yes |
| 11.3 | H5, and the manufacturer question of 11.6 answered before the first unit leaves |
| 11.4 | H4 |
| 11.5 | The interviews of 0.2 and H4, directly after launch |
| 11.6 | Scope record directly after H4; finished before 11 December 2027, whatever O12 says |

**O12 decides whether 11.1 and 11.2 are built at all.** "No" is a complete answer: then Phase 11 is 11.4, 11.5, 11.6 and, if pilots need it, the read-only gateway of 11.3, and the app stays read-only for good.

**The ladder.** Advise (9.2), then assist (11.1), then automatic (11.2). Each rung has its own gate, and a plant climbs one rung at a time. A plant can be on a lower rung than the app allows, never on a higher one.

**Not in this phase.** Frequency or voltage control, reactive power, or any service sold to the grid. Aggregation or balancing for others. Commands to wind turbines unless the maker's written procedure is in hand. Commands from a widget, a notification button, Siri or Shortcuts, the assistant or the public API. Changing protection settings or a limit set by the network operator.

**Language.** Screens, pushes, e-mails, incident notices to customers, the public security page and the readable text of API errors are written in Bulgarian first. Bulgarian is the default and the fallback; English appears only where the person or the company chose it. API field names, error codes and event names stay English. The API guide and the gateway's installation guide have a Bulgarian version first.

**The gate in parts.** H11 closes in four parts, each with its own section in `docs/hardening/H11.md`. Closing one part releases only that part. 11.5 releases nothing and needs no gate.

| Part | Releases | Checks of Hardening H11 |
|---|---|---|
| API | 11.4 | API, Outside test (API) |
| Cyber | 11.6 | Cyber conformity, Law (manufacturer role) |
| Gateway | 11.3 | Gateway, Outside test (gateway), Law (operator's settings, manufacturer role) |
| Control | 11.1, then 11.2 | For 11.1: No shortcut, Preconditions, Always comes back, Never above the operator, No repeats, Outside test (control, vendor credentials), Law, People. Before 11.2 also Fleet limit, Rules and Money |

Common to every part: Only one way to a plant, and Bulgarian first.

#### 11.1 Assisted curtailment (L)

- **Why:** with an index contract, producing in a negative-price hour costs money. Owners reportedly do this today in vendor apps, plant by plant (unverified). A wrong or forgotten limit also costs money, so the command needs more care than the button suggests.
- **Source:**
  - `inflect-compliance: src/app-layer/usecases/external-write-dispatch.ts`, `external-write-journal.ts`, `external-write-reconcile.ts` (pattern: the row exists before anything is sent, one sender, an unanswered command is not repeated, accepted is not applied).
  - `inflect-compliance: src/app-layer/usecases/identity-restore-account.ts` (pattern: restore only what we changed, and only if it is still as we left it).
  - `inflect-compliance: src/app-layer/usecases/agent-kill-switch.ts`, `src/lib/agentic/kill-switch.ts` (pattern: stop at several scopes).
  - `agrent-ios: Agrent/Auth/Passkeys/PasskeyCeremony.swift` and `agri-saas: src/app-layer/usecases/passkeys.ts` (adapt for step-up).
  - Vendor interfaces, all unverified: a Huawei active-power task with its own scope; Sungrow parameter tasks with a power ratio; SMA GridControl on request. SunSpec model 123 has a time-out for its power limit (Apache-2.0 model files, read).
- **Build:**
  - `ControlMandate`: plant, owner's signed document, coordinator's written agreement, contact for notice, limits in kW and minutes, valid from and to, revoked at.
  - `ControlCredential`: separate from `VendorConnection`, own consent, own key. `ControlAdapter`: a new interface in its own package; `VendorAdapter` of 5.1 keeps no write method and its guard test stays.
  - `ControlCommand`: plant, target limit, start, expiry, reason, state (`DRAFT`, `CONFIRMED`, `SENDING`, `ACCEPTED`, `VERIFIED`, `FAILED`, `UNKNOWN`, `RESTORING`, `RESTORED`, `EXPIRED`), people, prior limit read, read-back values. `ControlStop` (platform, company, plant, vendor). Append-only `ControlLogEntry`.
  - Jobs `control-send`, `control-verify`, `control-restore`, `control-watch`. Screen «Ограничи производството».
  - **Plan row** in the table of 4.7, "Limiting a plant", also for the rules of 11.2. Free: no. Paid: yes, for each plant that holds a place. Lapsed: no new command and no rule; the log can be read. A limit already set is still lifted and verified, a failed restore still wakes a person, and the plant is read until then, although the live connection of 5.1 stops for the rest.
- **Law:** ЗЕВИ чл. 30, ал. 4 and 5: plants above 200 kW give the operator real-time data and remote control, and the operator restricts remotely or by order. ЗЕ чл. 109, ал. 2: dispatch orders bind producers; чл. 220, ал. 2: 10 000 to 20 000 лв. Наредба № 6, чл. 73: the producer keeps the operator's control settings. Producers on a distribution grid send schedules to their coordinator the day before and on the day of delivery (ПТЕЕ чл. 77, ал. 3). The difference between the registered schedule and the metered value is the imbalance (чл. 155, ал. 1), so a stop that is not in the schedule can cost money. The Data Act gives access to data, not a right to control (our reading).
- **Prompt:** "Build assisted curtailment in `energent-web` and `energent-ios`, only if `docs/decisions.md` records O12 as yes. Read 11.1, 5.1, 5.8, 9.2, 9.3 and the pattern files named in 11.1.

  A command needs: a mandate in force with the coordinator's agreement, a separate control credential, live data younger than five minutes, no `ControlStop`, a place in the plan, a role allowed to control, and a fresh passkey or Face ID step-up. Above 1 MW, or for more than one plant, a second person confirms the same content hash. Those numbers are configuration.

  Show before confirming: plant, limit, start, end, contract type, what is lost and saved from 9.2, whether the coordinator was told. Warn and require a written reason for fixed, preferential, premium and floor contracts.

  Write the command and its key, commit, then send once from one worker. A timeout is `UNKNOWN`: read the plant, never resend by itself. `VERIFIED` only when measured power follows within a set time. Every command has an expiry. Prefer the device's own time-out; otherwise schedule the restore, verify it and alarm a person if it fails.

  Read the current limit first. If it is lower than ours and not from us, treat it as the network operator's: refuse, and never raise it. Restore only to the value we read, and only if the plant still shows our limit. A device that holds the last limit after losing contact is not eligible.

  The stop switch halts new commands and must not cancel restores. Neither does a plan that lapses: add the row 'Limiting a plant' of 11.1 to the plan table of 4.7, ask `entitlementsOf` before a new command, never before a restore, and keep reading the plant until its limit is lifted. Record each command as `OWN_PRICE_DECISION` in 5.8.

  Build and test against a simulator. Do not send to a real plant; the owner does that on site with the installer. Tests: lost answer, double press, expired mandate, night, operator limit during ours, restore failure, revoked access while limited, each cell of the plan row, a plan that lapses while a plant is limited. Report what each vendor cannot confirm."
- **Done when:**
  - No command exists without mandate, coordinator agreement, step-up and expiry, also when written as the application database role.
  - The screen says «Изпратено» until measured power proves the change.
  - A lower limit set by somebody else is never raised.
  - A failed restore wakes a person.
  - A plan that lapses during a limit stops new commands; the limit is still lifted and verified, or a person is woken.
  - The guard test proves that only the control package can write to a plant.

#### 11.2 Automatic rules (L)

- **Why:** negative hours come at noon on working days, when nobody watches a phone. An owner's rule can act, but its mistakes repeat every day until somebody notices.
- **Source:**
  - `inflect-compliance: src/lib/identity/write-ladder.ts` (pattern: `DISABLED`, `DRY_RUN`, `AUTOMATIC`, one step up at a time, a minimum stay in dry run, unknown value reads as the weaker one).
  - `inflect-compliance: src/app-layer/usecases/identity-write-breaker.ts` (pattern: an unusual batch is refused whole, not trimmed).
  - Everything of 11.1; prices from 2.3; advice from 9.2; schedules from 9.3.
- **Build:** `ControlRule` (plant, contract version it was written for, net-value threshold in EUR/MWh, shortest run in quarter-hours, limit in kW, days and hours, daily and monthly caps, rung, dry run since, approved by, valid to), `ControlPlan` (day, intervals, inputs with their hashes, state), `ControlRuleRun`, screen «Автоматично ограничаване» with a page of dry-run results.
- **Law:** as in 11.1. The coordinator's agreement must cover automatic stops and name how it is told. AI Act Art. 6(1b), added by Regulation (EU) 2026/1744: an AI component whose failure endangers health or safety is a safety component. So the rule is plain arithmetic, and no model decides a stop. 11.6 records the class.
- **Prompt:** "Build automatic curtailment rules in `energent-web` and `energent-ios`. Work only if O12 is yes and gate evidence for 11.1 exists: at least 20 assisted commands on pilot plants (proposed minimum), each verified and restored. Read 11.1, 9.2, 9.3 and `inflect-compliance: src/lib/identity/write-ladder.ts` and `src/app-layer/usecases/identity-write-breaker.ts`.

  A rule compares the producer's net value per quarter-hour from 9.2, not the raw exchange price. It belongs to one contract version; a new version, a changed regime, an ended mandate, a changed coordinator or a lapsed plan (row 'Limiting a plant', 11.1) turns it off and tells the owner. A limit in force is still lifted.

  Rungs: `DISABLED`, `DRY_RUN`, `AUTOMATIC`. Up one step at a time, by the owner with step-up. Dry run lasts at least 14 days containing at least five days on which the rule would have acted; if none came, it stays. Down is instant for owner and admin.

  When complete day-ahead prices for tomorrow arrive, build one `ControlPlan` for the day, show it, send it to the coordinator by the agreed channel, and let a person cancel it until the start. With prices missing, incomplete, corrected after the plan or older than the day, there is no plan. Never act on intraday or imbalance prices, and let no AI model choose a stop.

  At each start ask everything of 11.1 again except the confirmation. Merge short gaps, respect the shortest run and the daily cap. Refuse the whole plan if it exceeds twice the usual number of quarter-hours or most of the fleet at once, and ask a person. Spread starts and returns so that plants on one network do not step together.

  After two failures in a row the rule goes to `DISABLED`. Send a daily summary with what was stopped, the measured result and what it saved or cost as an estimate.

  Tests: days with 92 and 100 quarter-hours, premium that turns zero, price correction, lost connection at the start and at the return, a plan that lapses during a run, wrong unit in the feed, all plants at once. Do not turn a rule on in any environment but the simulator. Report the dry-run difference between plan and measurement."
- **Done when:**
  - A rule cannot reach `AUTOMATIC` without the dry-run evidence, also through the API.
  - A plan with bad or missing prices does nothing and says so.
  - A price feed multiplied by 1000 or with reversed signs is refused whole.
  - Turning off takes one action and leaves no plant limited.
  - The owner sees every day what was done and what it was worth.

#### 11.3 Plant gateway (L)

- **Why:** some plants have old inverters, a maker's cloud with slow data, or no cloud access. A small industrial modem on the inverter's serial line can read them. It is also new hardware on somebody's network, with our name on the risk.
- **Source:**
  - Reader, chosen by comparison: our own `scada-reader` of 8.5 with `modbus-serial` (ISC), if it exists; Telegraf (MIT, Modbus input) as a separate program; pymodbus (BSD-3-Clause) with pysunspec2 (Apache-2.0) only if the gateway is Python. SunSpec model files (Apache-2.0) as data. Mosquitto (EPL-2.0 or BSD-3-Clause; we choose BSD-3-Clause) as the broker; MQTT.js (MIT) on the server. Licences from Annex C.6.
  - Not used: huawei-solar (AGPL), SunGather and GoSungrow (GPL), the GPL libraries for IEC 60870 and 61850, asyncua (LGPL), ThingsBoard itself (BSL). OpenEMS edge (EPL-2.0) is a pattern for register maps only.
  - Adapter framework of 5.1 (a gateway is one more read-only source).
- **Build:** `Gateway` (serial number, plant, certificate fingerprint, firmware, last seen, state), `GatewayEnrolment` (single-use code), `RegisterMap` (maker, model, versions, registers, scale, tested on), signed configuration, broker service, ingest worker, installation guide with photos. One device model chosen by a comparison of at least two; a Teltonika TRB145 was quoted near 140 EUR and has had serious published flaws (unverified).
- **Law:** selling or lending a device under our own name can make us its manufacturer under the Cyber Resilience Act (Regulation (EU) 2024/2847); buying and naming the maker's device as it is does not settle the question. 11.6 decides before the first unit leaves. Наредба № 6, чл. 73 and 76: the operator's data link and settings are not ours to touch, and a technical change at the plant may need notice to the operator.
- **Prompt:** "Build a read-only plant gateway: a broker and ingest worker in `energent-web`, device configuration under `gateway/`, and an enrolment screen in `energent-ios`. Read 11.3, 5.1, 11.6 and Annex C. Do this for a named pilot plant that Phase 5 cannot serve; without one, stop and report.

  The device opens the connection outward over TLS. No open port, no port forwarding, no remote desktop, no public IP address. Each device has its own certificate and may publish only to its own plant's topics and read only its own configuration topic. A stolen device can be cut off alone.

  Reading only: Modbus function codes 03 and 04. The build must contain no write function, and the bus test must show none. Where another master already talks to the inverters, listen or use the existing data logger's port; never become a second master on a serial line.

  A `RegisterMap` is data: maker, model, firmware range, register, type, scale, unit, source document, tested on. An unknown model or an impossible value gives no reading, not a guess. Store the device time and our time; buffer at least 48 hours and mark late values.

  Configuration is signed; the device refuses an unsigned or older one. Record firmware versions, check the maker's security notices, and show devices that are behind. Default passwords are changed at enrolment and web access from the mobile network is off.

  Lost contact raises one alarm from 5.6 and never changes the plant. If O12 is yes, control through a gateway is a separate project with its own gate; leave no hook for it here.

  Tests with a simulator: bad frames, clock drift, duplicate and late messages, another plant's topic, revoked certificate, full buffer, replayed configuration. Report cost per plant, data volume and every register you could not confirm."
- **Done when:**
  - A capture of the serial line over a week shows only function codes 03 and 04.
  - A device certificate cannot publish or read for another plant.
  - A scan from the internet finds no open port on the device.
  - Values agree with the inverter's display for ten readings per device type.
  - 11.6 has recorded who the manufacturer is, before the first installation.

#### 11.4 Public API and webhooks (M)

- **Why:** larger producers and accountants want their own data in their own systems. The Data Act expects that a user can obtain data and pass it on. A key also spreads access, so it must carry less than a person does.
- **Source:** `islestone: docs/api.md`, `docs/webhooks.md`, `src/lib/api/v1/routes.ts`, `serialize.ts`, `src/lib/webhooks/standard-signature.ts`, `retry.ts`, `src/app-layer/usecases/webhook-delivery.ts`, `api-idempotency.ts`, `src/lib/auth/api-key-auth.ts` (port, after comparing with the maintained copy in `inflect-compliance: src/lib/pm/api/v1/` and `src/lib/pm/webhooks/signature.ts`). `agri-saas: src/lib/security/safe-fetch.ts` (in the server since 1.1; use).
- **Build:** `ApiKey` (person, company, scopes, plants, expiry, hash), scopes `plants:read`, `measurements:read`, `comparison:read`, `duties:read`, `documents:read`, `measurements:write` (upload of meter files only), `/api/v1/` from one route table with a generated OpenAPI 3.1 document, `Webhook`, `WebhookDelivery` with events `comparison.final`, `statement.imported`, `duty.due`, and, once 5.6 exists, `alarm.opened` and `alarm.closed`.
- **Law:** the exchange contract: Art. 15 forbids altering the data, Art. 17 limits recipients to their own needs. Question 9 of 0.3 decides what an API may return. Data Act (Regulation (EU) 2023/2854) Art. 6: data received for a user is used and passed on only as agreed with the user.
- **Prompt:** "Build the public API and webhooks in `energent-web`. Read 11.4, `groundwork/licences/ibex/permissions.json`, and in `islestone` `docs/api.md`, `docs/webhooks.md`, `src/lib/api/v1/`, `src/lib/webhooks/` and `src/lib/auth/api-key-auth.ts`. First compare them with the maintained copy in `inflect-compliance`, `src/lib/pm/api/v1/` and `src/lib/pm/webhooks/signature.ts`; where they differ, take the newer correction and note it. Port them; keep the behaviour described in the two documents.

  A key acts for the person who made it, cut down to its scopes and plants, and their rights are read again on every request. It ends when they leave. The secret is shown once and stored as a hash. A key never reaches the app's own routes, never makes keys, mandates, commands or consents, and has no control scope. Add a test that fails if a route or scope name mentions control.

  Return prices only where `permissions.json` says `ALLOWED` for the public API. For any other value answer with a stated reason, and apply the same rule to figures from which prices can be worked out, such as a market value next to its volume, until the exchange has answered. Never drop such a field silently.

  Amounts and prices are decimal text with unit; energy is kWh; time is UTC start with length. Field names, codes and event names are English. An error carries a stable code and a sentence in Bulgarian; a company may set its key to English. No `Accept-Language` header decides it. Write the guide in Bulgarian first. Every comparison figure carries status and coverage. Pages use a cursor. Writes take an idempotency key; an uploaded meter file goes through the same scan and import as in the app.

  Webhooks: signed with the Standard Webhooks scheme, sent through `safe-fetch.ts` (in our server since 1.1), public https addresses only and checked on every attempt, retries with growing gaps, the same id on each attempt, held after three days of failures, a delivery log without secrets. Offer alarm events only if 5.6 is built. Bodies carry ids, kinds and dates, not amounts or names.

  Tests: every route by scope, wrong scope, viewer's key, foreign plant, removed member; licence refusal; private address behind redirect; replay; an error with no language set and with an English header, both answered in Bulgarian. Report which fields the licence blocks."
- **Done when:**
  - Every route has a scope test, and a route missing from the table fails the build.
  - No response contains a value that the licence file does not allow.
  - A removed member's key fails on the next request.
  - A webhook receiver can verify a signature with a standard library from the Bulgarian documentation alone.

#### 11.5 Android decision (S)

- **When:** directly after H4, so that the answer is known before a technician's app is built for iPhone only (7.3). It needs no live monitoring and no control.
- **Why:** service technicians and some owners use Android. A second native app doubles the cost of each later change. At this point an Android user has only the settings pages of 1.8 in a phone browser, and an outside person the three project pages of 6.7: no prices, comparison, alarms or offline work. So usage counters would show nothing, and the decision rests on who asked, who was lost and what a browser on Android can do.
- **Source:** phone types from the interviews of 0.2, support mail since launch, the company settings pages of 1.8, the outside people's pages of 6.7 if built. `agri-saas: public/sw.js`, `src/lib/pwa/web-push-device.ts` (pattern: how a browser is registered for push). Skip (Apache-2.0) turns SwiftUI into Compose; Kotlin Multiplatform means a second language. Neither was tried with our packages (unverified fit).
- **Build:** `docs/adr/` record "Android", a short evidence report, one throwaway web push page and at most one throwaway trial, both in a separate repository. No production code.
- **Prompt:** "Prepare the Android decision (O13) as a document, not an app. Read 11.5, `docs/decisions.md`, `groundwork/interviews/findings.md`, the package list of `energent-ios`, and `agri-saas: public/sw.js` and `src/lib/pwa/web-push-device.ts`.

  Collect, as totals without names: phone types of the interviewed owners and of the technicians they use; support requests that name Android; customers who did not join or who left because of their phone; technicians who could not be invited because of it. If the interviews did not record the phone type, write one short question for pilots and customers and give it to the owner to send. State how many people each figure stands on. Below 20, call it an indication and compute no percentage.

  Prepare a trial on three real Android phones, one of them cheap: the page, a script in Bulgarian and an empty form. The owner names who holds the phones. The script covers the settings pages of 1.8 as they are, and the pages of 6.7 if built: sign-in with a passkey, large text, TalkBack. Then a small page made for this test: ask for permission and receive web push with the browser closed, after a restart and in battery saving mode, 20 pushes each, with the delay; take a photo without signal and send it later; read a QR code. Fill in only results you were given. Without them the record stays unfinished.

  Compare four options: extend the web pages, translate the Swift packages with Skip, write shared Kotlin, write a separate Android app. For each: what can be reused by package, what cannot (widgets, App Intents, SwiftData, critical alerts), who would maintain it, licence, and what happens if the tool is abandoned. If the evidence supports it, make one trial of a single screen, today's prices from 2.4, and throw it away.

  Write the record with a recommendation, the finding that would change it, and a second look once technicians work with 7.3. If web push proved unreliable, say that alarms on Android need SMS or a call (O15), whatever else is chosen. Add no Android code to the product repositories. Report the open questions for the owner."
- **Done when:**
  - The record states the evidence, the number of people behind each figure, and a recommendation.
  - The form holds results from three named Android models, also after a restart, and says who measured them.
  - The owner has written yes, no or later beside O13, with a date.

#### 11.6 Cyber scope and conformity (M)

- **When:** the scope record directly after H4, everything else before 11 December 2027. It does not wait for H5, H9 or O12: the app and its server are in question even if the product never controls a plant. Gateway and control are added to the record when they are started.
- **Why:** the Cyber Resilience Act applies in full on 11 December 2027 and its reporting duties already apply. Control and a gateway raise the stakes: published flaws in vendor clouds (2024 and 2025, press and researchers' reports, unverified) show that one platform can reach very many plants.
- **Source:**
  - `agri-saas: SECURITY.md`, `scripts/verify-image-deps.mjs`, `scripts/ci/check-release-sboms.mjs`, `.github/workflows/sbom-presence-audit.yml` (port); `docs/incident-response.md` (adapt).
  - `inflect-compliance: src/app-layer/usecases/incident.ts`, `vulnerability.ts` (pattern: reporting clocks). `islestone: scripts/licence-gate.mjs` (in use since 1.1).
- **Build:** `docs/cyber/` with scope record, threat model, component list per release, support period, vulnerability process, technical file; `SecurityIncident` with two separate sets of clocks, one for the Cyber Resilience Act and one for ЗКС; security contact page; yearly exercise.
- **Law:**
  - Regulation (EU) 2024/2847, Art. 14: since 11.9.2026 an actively exploited vulnerability or severe incident is reported with an early warning in 24 hours, a notification in 72 hours and a final report (14 days after a fix, or one month for an incident). Art. 69(3): this covers products already on the market. Art. 71: full regime from 11.12.2027. That our app with its server is a covered product is our inference (unverified; P-04, Q-17).
  - ЗКС (ДВ 17/2026): producers and demand-response or storage participants from medium size are covered; чл. 23, ал. 5: early warning within 24 hours and notification within 72 hours of the incident being **established**, final report within one month of **submitting the 72-hour notification** (7.6; D-31 in Annex A); чл. 29: fines. We are not a producer; whether hosting for producers in scope brings us in is open (P-05, unverified).
  - A proposal to change the EU cyber rules (52026PC0590) and a stricter class for inverters are pending (unverified).
- **Prompt:** "Prepare cyber scope and conformity for `energent-web`, `energent-ios` and, if it exists, `gateway/`. Read 11.6, Annex A (cyber), `agri-saas: SECURITY.md`, `docs/incident-response.md`, `scripts/ci/check-release-sboms.mjs` and `docs/hardening/`.

  Write `docs/cyber/scope.md`: for each thing we ship now (iPhone app with its server, admin web, public API if built) and each thing planned (gateway, control; marked as planned) say whether it is a product under the Cyber Resilience Act, who the manufacturer is, which class, and why, with article, source, date read and whether a lawyer confirmed it. Do the same for the company under ЗКС: size, activity, what changes at the medium-size limit. Mark inference as inference.

  Write a threat model with at least these attackers: a stolen phone, a stolen server secret, a hostile vendor cloud, a dismissed technician, a malicious update, somebody who wants many plants to stop at once. For each: what limits the damage today, which test proves it, what is missing.

  Automate: a component list for each server image, app release and, later, gateway build; a daily check of these against known vulnerabilities; an alert to a person; a record of the decision per finding. A release without its component list fails.

  Build the incident record with two sets of clocks that never mix: under the Cyber Resilience Act they start when we become aware; under ЗКС, only if the scope record says we are covered, when the incident is established, and the final report counts from the submitted notification. It prepares texts for the authority, customers and the data-protection regulator, Bulgarian first, and sends nothing. Keep contact points as dated data and verify each at its source.

  Publish a page with the security contact, the support period and how updates arrive: Bulgarian by default, complete in English for researchers from abroad. Run one table-top exercise with times written down: 'an attacker has all stored vendor credentials', or, once control exists, 'an attacker can send limits to all plants'.

  Tests: clocks over a weekend and a clock change, planted vulnerable package, missing component list. Do not contact an authority. Report what must be settled before 11 December 2027 and who must settle it."
- **Done when:**
  - Each shipped thing has a written answer with article, state and who confirmed it.
  - A release without a component list cannot be published.
  - The exercise has a protocol with times and at least one change that came from it.
  - Every credential that can reach a plant has an owner, a rotation procedure and a tested way to revoke it.
  - The list of duties until 11.12.2027 has names and dates.

**Hardening H11.** Closed in the four parts listed at the top of this phase.
- **Only one way to a plant.** A build-wide search and a network capture show that nothing outside the control package can write to a vendor, inverter, battery or gateway. The read-only guard test of 5.1 is unchanged.
- **No shortcut.** Attempts through widget, notification action, App Intents, Shortcuts, assistant, public API, admin web, job queue and direct database insert create no command.
- **Preconditions.** Each condition of 11.1 is removed one at a time (mandate, coordinator, credential, fresh data, stop switch, plan, role, step-up, second person, expiry), and the command is refused by name.
- **Always comes back.** Server restarted, worker killed, vendor down, token expired, mandate revoked, plan lapsed and stop switch pressed during a limit: the plant returns to its earlier limit or a person is woken. Measured on each supported device type, with the installer present.
- **Never above the operator.** A lower limit set from outside before, during and after ours is kept, and our restore does not raise it.
- **No repeats.** A lost answer leads to one command at the vendor, proved from the vendor's own log.
- **Fleet limit.** One hundred simulated plants cannot stop or return in the same minute; the platform stop halts new commands within one minute.
- **Rules.** Broken, late, corrected, scaled and sign-reversed prices, a changed contract and both clock-change days produce no wrong plan.
- **Money.** For every pilot plant, the measured result of a month of dry run and of automatic action is compared with doing nothing, including imbalance cost. If it does not pay, the owner is told so.
- **Gateway.** Port scan, stolen certificate, foreign topic, replayed and unsigned configuration, a week of serial capture.
- **API.** Scope matrix, licence refusals, private-address and redirect attacks on webhooks, key of a removed member.
- **Cyber conformity.** Every shipped thing has its answer in the scope record; a release without a component list is refused; the two sets of incident clocks never mix; the exercise has its protocol.
- **Outside test.** An independent penetration test covers what the part releases: control, gateway, API, vendor credentials. No open finding rated high.
- **Law.** Written answers on control, coordinator agreement, the operator's settings, product liability and manufacturer role. Insurance for damage caused by a command is in place or the owner has declined it in writing.
- **People.** The control screen is usable with VoiceOver, at the largest text size and in sunlight; the words tell sent, accepted and proven apart.
- **Bulgarian first.** With no language chosen, every screen, push, e-mail, incident notice, the public security page and the sentence of every API error is Bulgarian, also for a caller whose browser or program asks for English. A missing text falls back to Bulgarian. API field names and codes are English. The Bulgarian guide covers every route in the table.

- **Prompt H11:** "Run hardening gate H11 for `energent-web`, `energent-ios` and `gateway/`. Read Phase 11 of the roadmap, O12 in `docs/decisions.md`, `docs/cyber/`, earlier files in `docs/hardening/` and Annexes A and C. State at the top which parts of the gate you run (API, cyber, gateway, control); only what those parts cover is released. If O12 is no, prove instead that no code or credential can write to a plant, skip the control items, and say so in the file.

  Go through the bullets of Hardening H11 that the table names for your parts, and the two common ones. The paragraphs below apply when their part is run. Break each protection once on purpose and record the failing run and the passing one.

  First, look for a second way to a plant: search the code and the built images, capture traffic of a full test run, and list the permissions each stored credential really has at the vendor. A read credential that can write is a finding.

  Second, interrupt. For each state of a command stop the worker, the server, the database, the vendor simulator and the network in turn, and show where the plant ends up. A plant left limited without an alarm blocks the phase.

  Third, act as an attacker with a stolen phone, a stolen owner session, a stolen server secret and a hostile price feed. Write how many plants could be affected and what stopped you.

  Fourth, real devices. Prepare a written test plan per device type for the owner and the installer: low limit, short time, clear day, coordinator informed, a person at the plant who can undo it by hand. Do not send any command to a real plant yourself; record their results.

  Fifth, API, webhooks and gateway: the attacks in the list, then the licence check on every field.

  Sixth, language: run every output of your parts with no language set and with an English browser, and list each sentence that is not Bulgarian.

  Write `docs/hardening/H11.md`: check, evidence, commit, result, open items, without plant locations, credentials or names. Automatic rules stay off in production until the control part is closed for 11.2. A part does not close with an open item unless the owner accepts it there in writing with a reason and a review date. Report failures first."
