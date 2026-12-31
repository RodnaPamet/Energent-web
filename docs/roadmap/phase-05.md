## Phase 5: Monitoring

**Goal.** A producer connects the inverter maker's cloud, sees what each plant makes now, and is called when an inverter or a whole plant stops. The app says how much energy was lost, why, and roughly what it was worth. Every grid or trader restriction is on record with its stated ground.

**Depends on.** H4; 0.4 (vendor accounts and applications), 1.6 (push and live updates), 2.1 (plants), 2.2 (interval store), 2.3 (prices), 3.2 and 3.3 (money values, the first form of `CurtailmentEvent`), 4.2 (reminders), 4.3 (documents), 4.7 (plan table). Owner decisions: O11 before 5.4, O15 before SMS or voice in 5.6, O9 before 5.7. Phase 6 can be built beside it. Phase 7 needs 5.6 only for its alarms: an alarm becomes a task in 7.2. Phase 8 builds on 5.1 and 5.7.

**First release.** 5.1, the first of 5.2 and 5.3 whose maker has given access, 5.5, and 5.6 with push and e-mail. It answers the first question, whether everything is working, and waits neither for a second maker nor for the weather plan.

**The gate in parts.** H5 closes in four parts, each with its own section in `docs/hardening/H5.md` and its own flag, off in production until the part is closed. Closing one part releases only that part. Where another phase names H5 without a letter, it means H5a, H5b and H5c.

| Part | Releases | Needs from outside first | Checks of Hardening H5, besides the common ones |
|---|---|---|---|
| H5a | 5.1, the first maker, 5.5, 5.6 with push and e-mail | The maker's access and terms (0.4); the lawyer's answer on hosting (Q-09) | Credentials, Egress, OAuth where the maker uses it, Read only, Quota, Load, Correctness, Provisional stays provisional, Alarm drill, Alarm quality, Abuse and cost (push, refresh), Recovery |
| H5b | 5.8 | The lawyer's approval of the curtailment wording | None. Until H5c is closed it shows only a typed estimate |
| H5c | 5.7, steps 1 to 3 | The weather plan (O9) and its terms | Egress (sidecar), Load (its screens), Alarm quality (output below its neighbours), Recovery (`WeatherRun`) |
| H5d, once for each item | Every further maker of 5.2 to 5.4; the data-request letter; SMS and voice | The maker's access and terms; the lawyer's approval of the letter; O15 | For a maker: Credentials, Egress, OAuth, Read only, Quota, Correctness. For SMS and voice: Alarm drill, Abuse and cost |

Common to every part, for what it releases: Tenant isolation, Accessibility, Language, One of each, Law and licences.

**Not in this phase.** Any command to a plant (Phase 11). Wind makers' data and power curves (Phase 8); wind plants get the fleet screen, connection and vendor-fault alarms and the curtailment log only where a connection already gives data. The alarm for a stopped turbine is defined in 5.6 and built in 8.5 (direct wind connections). Hardware gateways and Modbus (11.3). Production forecasts (9.1). Live Activities. Using inverter energy as the final figure in a money comparison: the commercial meter decides, always.

#### 5.1 Adapter framework (M)
- **Why:** Vendors differ in sign-in, limits, clocks and units. One interface keeps those differences out of alarms, screens and money. Quotas are the real design limit: several vendors lock an account that asks too often (community sources, unverified).
- **Source:**
  - `agri-saas: prisma/schema/machines.prisma` (`MachineTelematicsLink`: one encrypted connection, many devices, opaque cursor, last sync), adapt. This is the closest model.
  - `agri-saas: prisma/schema/automation.prisma` (`IntegrationConnection`, `GoogleOAuthState`), adapt: encrypted secret; single-use, hashed, expiring OAuth state.
  - `islestone: src/app-layer/integrations/providers/calendar/provider-http.ts` and `islestone: tests/guards/calendar-sync-egress.test.ts`, pattern: one egress module with fixed origins, and a test that refuses any other.
  - `agri-saas: src/lib/security/safe-fetch.ts` (in the server since 1.1). `agri-saas: src/lib/market/feed-health-record.ts`, pattern. `agri-saas: src/app-layer/jobs/machine-position-sweep.ts`, pattern for a deleting job that must be switched on.
  - None of our repositories calls an inverter maker's or a machine maker's cloud (Annex D.5). The table has a model; the adapters of 5.2 to 5.4 are new work.
  - `agri-saas: src/app-layer/integrations/types.ts` was read and is not ported: it models compliance checks and evidence, not telemetry.
- **Build:**
  - Models: `VendorConnection`, `VendorPlantLink`, `Device`, `TelemetrySeries`, `TelemetryPoint`, `DeviceInterval` (15-minute roll-up per device), `PlantInterval` (per plant), `DataAccessConsent` (purpose, scope, given, withdrawn).
  - `VendorAdapter` interface: `listPlants`, `listDevices`, `fetchLatest`, `fetchHistory`, `fetchAlarms`, `revoke`, and capability flags. It has no write method.
  - **Copy rule.** 2.1 allows many plants on one metering point and many points on one plant. Plant energy is copied from `PlantInterval` to `MeterInterval` as quality `INVERTER` only when no meter value exists, the plant has exactly one export metering point, and that point serves exactly this one plant. Otherwise the plant page says that early figures wait for the meter. If a second plant or export point is linked later, copying stops and the `INVERTER` batches are withdrawn through 2.2. For regime `OWN_USE_SURPLUS` only export that the vendor reports at the grid meter is copied. The copy is made once a day, for each closed day in Bulgarian time, as one `IngestBatch` per plant and day: every applied batch raises the data version in 2.2, and a copy every quarter-hour would make each stored comparison look out of date.
  - Quota budgets per app, connection and endpoint; a separate `telemetry` queue; daylight-aware polling for solar; back-fill after gaps.
  - Jobs `vendor-poll-dispatch`, `vendor-poll`, `vendor-backfill`, `telemetry-rollup`, `telemetry-retention`.
  - iPhone: «Връзки» (connections) with connect, map plants, health, disconnect.
  - **Plan row** in the table of 4.7, "Live connection, with its screens and alarms (5.1 to 5.7)": free no; paid yes, for each plant that holds a place; lapsed: polling stops without an alarm, and stored values stay readable. Disconnecting always works.
  - **Volumes (our arithmetic, not a measurement).** Four channels per inverter at 5 minutes: a plant with 10 inverters writes 11,520 points a day. 50 such plants: 576,000 a day, 34.6 million in 60 days. 500 plants: 5.76 million a day, 346 million in 60 days. The 15-minute roll-up for 500 plants is about 175 million device rows and 17.5 million plant rows a year.
  - **Retention.** Raw points 60 days (setting, 30 to 90), in weekly partitions. Roll-ups are kept, in monthly partitions. `telemetry-retention` deletes from `TelemetryPoint` alone: the turbine history of 8.1 (`ScadaInterval`) and the forecast archive of 5.7 are not its business.
- **Law:** Regulation (EU) 2023/2854 (Data Act), verified: Art. 5(1), the holder shares data with a third party at the request of the user or of someone acting for the user; Art. 6, the recipient uses the data only for the agreed purpose, erases what is no longer needed and does not pass it on without a contract with the user. Hosting on a designated gatekeeper's cloud needs a written answer first (Art. 6(2)(d); question Q-09 in Annex A). The first real owner's data waits for it.
- **Prompt:** "Work in `energent-web`, then `energent-ios`. Build the read-only monitoring framework with a synthetic vendor, no real one. First read the interval store of 2.2 and, in agri-saas, `prisma/schema/machines.prisma` (`MachineTelematicsLink`); in islestone, `src/app-layer/integrations/providers/calendar/provider-http.ts`. `safe-fetch.ts` is in our server since 1.1.

  Add `VendorConnection` (provider, encrypted secret, status, `dataAsOf`, last error code), `VendorPlantLink`, `Device`, `TelemetrySeries` (integer key, channel, unit), `TelemetryPoint` with primary key `(companyId, seriesId, ts)`, `DeviceInterval`, `PlantInterval`, `DataAccessConsent`. Store power in W and energy in Wh as integers. Partition points by week and roll-ups by month with pg_partman. Write idempotently: the same point twice is one row.

  Define `VendorAdapter` with read methods, capability flags and one error set: `AUTH_REFUSED`, `RATE_LIMITED`, `TEMPORARY`, `SHAPE_UNKNOWN`, `PLANT_GONE`. Do not add a write or control method. All vendor traffic goes through one module with fixed HTTPS origins per provider; add a guard test that fails on any other outbound call.

  Spend every call, manual refresh included, from Valkey budgets per app, connection and endpoint. Coalesce refreshes. Honour `Retry-After`. Run telemetry on its own queue so it cannot delay other jobs. Poll solar plants only around daylight.

  Take energy from counter differences, never from integrated power when a counter exists. Handle daily reset, counter rollback and device replacement. Convert vendor local time per adapter. Always write plant energy to `PlantInterval`. Copy it to `MeterInterval` as `INVERTER` only under the copy rule of this sub-phase: one plant, one export metering point, each serving only the other, one batch per plant and closed Bulgarian day. Never split energy between points or plants.

  Build «Връзки» on the phone. Credentials are typed, sent once and never kept there. Disconnect asks: keep history or erase it; either way tokens are destroyed. Every error code has a Bulgarian sentence that says what the person can do; vendor text is never shown raw.

  Add the plan row of this sub-phase to the table of 4.7 and ask `entitlementsOf` before connecting and polling; a lapse stops polling and raises no alarm. Test a company that has it, one that does not, and one whose plan lapses.

  Test two companies through the parent table and directly on partitions, days with 92 and 100 quarter-hours, duplicates, late data, quota exhaustion, erasure, and the copy rule: two plants on one point, two export points, a second plant linked later. The retention job deletes nothing until it is switched on, and logs what it would delete. Report measured row sizes."
- **Done when:**
  - The synthetic vendor fills live, 15-minute and daily values, and a restart loses and doubles nothing.
  - No code path can send a command to a vendor, and the guard test proves it.
  - Exhausting a quota slows polling, shows older «данни към» times and raises no false alarm.
  - The app database role cannot read another company's points, also when it names a partition.
  - Disconnecting destroys the token and, if chosen, the history.
  - Two plants on one metering point, or one plant on two export points, leave no `INVERTER` row in `MeterInterval`, and the plant page says why.
  - A day of polling raises the data version of a metering point once, not 96 times.
  - A plant without a place in a paid plan is not polled. After a lapse its stored values can be read and no alarm is raised.

#### 5.2 Huawei (M)
- **Why:** Huawei is reported to have an active Bulgarian channel and a Bulgarian-language app (unverified), so it is the expected first request. No vendor-share figure for Bulgaria was found; the interviews in 0.2 confirm or change this order.
- **Source:** the answers collected in `groundwork/vendors/` (0.4), then Huawei's own SmartPVMS northbound reference, read at build time. `HomeAssistant-FusionSolar` (MIT text) as a reading reference only. Do not use `huawei-solar` (AGPL-3.0), nor clients that imitate the vendor's app, such as `fusion-solar-py`.
- **Build:**
  - `docs/vendors/huawei.md`: the facts below, each confirmed or corrected with a link and a date.
  - Adapter `huawei`, two platforms (`FUSIONSOLAR`, `ENERGYORB`) if both still answer, a guided onboarding text for the owner and the installer.
  - **Facts to re-check first, all unverified:** European accounts were to move from FusionSolar to «EnergyOrb Europe», in parallel from 15 July to 15 November 2026, with the old portal and app ending on 16 November 2026, and the northbound host changing to an `energyorb.com` name. A company administrator creates a northbound account with rights per type of data. One login session per account. Error 407 means too many calls. Published formulas allow about roundup(plants ÷ 100) calls per 5 minutes and add up by device type. An OAuth route for Europe exists and needs an application to Huawei.
- **Law:** The EU restricts funding for energy projects that use inverters from high-risk suppliers in China, Russia, Iran and North Korea (unverified, press). It is reported as a funding rule, not a ban on installed units. The app records the maker and `euFunded` and draws no legal conclusion.
- **Prompt:** "Build the Huawei adapter on the framework of 5.1, in `energent-web`, with onboarding screens in `energent-ios`. Do the check before the code.

  Step 1. Open Huawei's current northbound documentation and the test account from 0.4. Establish which platform serves Bulgarian accounts today (FusionSolar or EnergyOrb), the API host, the sign-in method, the session life, the endpoints for plants, devices, live values, 5-minute history and alarms, the call limits per endpoint, the time zone of timestamps, and the units. Write `docs/vendors/huawei.md` with a source and date for each. If you have no working account or cannot open the documentation, stop and report exactly what is missing. Do not write an adapter from community code.

  Step 2. Build adapter `huawei`. Allow only the verified hosts. Keep one shared session per connection behind a lock, because a second login may end the first. Treat 407 as `RATE_LIMITED` and back off for the whole connection. Compute the budget from the number of plants and device types with the documented formula, kept as a setting.

  Step 3. If accounts moved platform, support moving an existing connection: read the new plant and device list, match devices by serial number, show the proposed matches and let the person confirm. Never join two histories by name.

  Onboarding tells the owner, in Bulgarian, what to ask the installer for: a read-only northbound account limited to their plants. Refuse to store an installer's master login, and warn when the account sees plants the person did not choose.

  Record real responses, remove all identifying values and use them as fixtures. Test unit conversion, counter reset, expired session, 407, a plant removed at the vendor and both clock-change days. Do not request a control scope. Report differences from the documentation."
- **Done when:**
  - `docs/vendors/huawei.md` answers the platform question with an official source.
  - A real pilot plant shows live values and 30 days of history, and its daily energy matches the vendor's portal within rounding.
  - A 407 never leads to a locked account or a retry storm.
  - The stored credential has read rights only, and the app says so.

#### 5.3 Sungrow (M)
- **Why:** Sungrow appears in Bulgarian projects (unverified) and offers owner consent by OAuth2, which is cleaner than a shared account.
- **Source:** `groundwork/vendors/` (0.4); Sungrow iSolarCloud developer portal documentation; `pysolarcloud` (MIT) as a reading reference. `agri-saas: src/app-layer/integrations/providers/google/native-state.ts` and `token.ts` in the same folder, pattern for server-side consent started from the phone; `agrent-ios: Agrent/Documents/GoogleDriveConnect.swift`, adapt. Do not use `GoSungrow` (GPL-2.0).
- **Build:**
  - `docs/vendors/sungrow.md`; adapter `sungrow`; OAuth start and callback routes; the owner picks plants on Sungrow's page.
  - **Facts to re-check:** the app must be approved by Sungrow (0.4); values refresh every 5 minutes; a free plan of about 2,000 calls an hour and 100,000 a month; minute history in windows of 2 to 3 hours. All unverified, and sources conflict.
  - **What that would mean (our arithmetic).** One call per plant every 5 minutes over 14 hours of daylight is 168 calls a day, 5,208 in a 31-day month, so 100,000 calls serve about 19 plants. Every 15 minutes, about 57. A 30-day back-fill in 3-hour windows costs 240 calls per plant and endpoint. Calls that return several plants or devices at once decide whether the plan is enough.
- **Prompt:** "Build the Sungrow iSolarCloud adapter on the framework of 5.1. Read the current developer documentation with the approved app from 0.4 and write `docs/vendors/sungrow.md`: endpoints, OAuth2 details, scopes, refresh-token rules, real quotas, how many plants or devices one call may name, time zone, units and terms on commercial use and storage. If the app is not approved, or the terms forbid our use, stop and report.

  Consent starts on the phone in a system browser session and ends at a server callback. The state value is random, stored hashed, bound to the person and company, valid for 10 minutes and used once. The phone never sees a token. The owner chooses plants on Sungrow's page; store only those. Ask for read scopes only. If the vendor offers no read-only choice, say so in the document and in the consent text, and leave the write endpoints out of the code.

  Refresh tokens under a lock per connection and save the new refresh token before using the new access token, so two workers cannot invalidate each other. A refused refresh sets the connection to 'нужно е ново разрешение', stops polling and tells the owner once.

  Plan calls from the documented quota: batch where allowed, live values first, then alarms, then back-fill with what is left. Keep a monthly counter for the whole app and warn the operator at 70% and 90%. When the monthly budget would run out, lower the polling rate for all plants evenly; do not cut off some of them.

  Fixtures are recorded and anonymised. Test replayed and foreign state values, concurrent refresh, a quota refusal, history windows across midnight and both clock-change days, and plants withdrawn by the owner. Report the measured calls per plant per day and what plan 100 plants need."
- **Done when:**
  - An owner connects from the phone without giving us a password.
  - A withdrawn consent stops data within one polling round and is shown.
  - The quota report gives calls per plant per day from real use.
  - Two workers refreshing at once leave one valid token.

#### 5.4 Second wave of vendors (L)
- **Why:** The rest of the market is spread over many makers. Each has its own paperwork and some cost money per plant, so the order comes from the interviews (owner decision O11) and not from this document.
- **Source:** `groundwork/vendors/` (0.4) and vendor documentation. MIT or Apache-2.0 clients as reading references: `solis-sensor`, `growattServer`, `solaredge`. `pysolarmanv5`, `pysma` and `goodwe` talk to a logger or inverter on the local network, not to the clouds (Annex C.7), so they explain registers and units and nothing about access. Letters: the text in `groundwork/letters/`, its legal opinion in `groundwork/law/opinions/` (0.5), the PDF code with Cyrillic fonts (in the server since 2.6), and `Document` of 4.3.
- **Build:** one pull request per vendor; default order Solis, Growatt, Deye/SOLARMAN, SMA, then on demand SolarEdge, Fronius, GoodWe, KOSTAL, Sigenergy; for managed parks one adapter to meteocontrol VCOM or Solar-Log can cover many makes. Starting facts, all unverified and to be re-read:

  | Vendor | Access | Limit | Cost |
  |---|---|---|---|
  | SolisCloud | support ticket, then key | about 3 calls per 5 s | not found |
  | Growatt | token | one call per 5 min per device on some calls; history 7 days per request | not found |
  | Deye / SOLARMAN | app id and secret | SOLARMAN 50 calls a minute, then a pause | SOLARMAN free up to 200,000 calls a year; more than 3 plants pay |
  | SMA | contract, OAuth2 | not found | about EUR 1 a month per system plus about EUR 0.09 per kW; units unclear |
  | SolarEdge V2 | owner OAuth per site; access token 2 hours, rotating refresh token, lost after 14 unused days | 10 calls a minute, one credit per call | 2,000 free credits a month, then paid |
  | Fronius Solar.web | contract and key | not found | from EUR 52 a month for 20 sites (reseller) |
  | GoodWe SEMS | non-disclosure agreement | 3,600 calls an hour per account | not found |

  - **SolarEdge metering.** V1 is dead (retired 3 November 2026, HTTP 410). On V2 one endpoint every 15 minutes is 2,976 calls in a 31-day month, above the free 2,000. Daylight only (14 hours) is 1,736 and fits one plant with one endpoint and nothing else. Whether credits count per app or per owner is not known. Assume a paid plan.
  - **Data Act letters.** `VendorDataRequest`: a prepared letter from the plant owner to a maker or data holder that refuses, delays or overcharges, with status, dates and the reply. The day by which an answer is expected is set by the person. It is a `DeadlineSource` of 4.2 with steps 3 days before and 1 day after, and shows in «Срокове»; it has no reminder job of its own. 8.5 reuses the same record for turbine makers.
- **Law:** Regulation (EU) 2023/2854, verified: Art. 2(12), a company that owns the plant is a "user"; Art. 4(1), readily available data free of charge, machine-readable and, where relevant and technically feasible, continuous and in real time; Art. 5(1), sharing with a third party on request, free to the user; Art. 9(1) and 9(4), the holder may charge the recipient, but a small or medium recipient without larger partners pays only the cost of making the data available; Art. 7(1), data from products of independent micro and small makers are exempt; Art. 50, applies from 12 September 2025. The act gives access to data, not control of the plant (our reading). An amending proposal, COM(2025) 837, is pending. A lawyer approves the letter template in 0.5 before first use.
- **Prompt:** "Add second-wave vendors to the framework of 5.1, one pull request each, in the order the owner fixed under O11. If O11 is not decided, stop and ask. For each vendor write `docs/vendors/<vendor>.md` first: official source and date for sign-in, endpoints, quota, batching, time zone, units, price, and terms on commercial use, storage and third parties. No official access, no adapter. Never use a client that imitates the vendor's own app.

  Each adapter ships behind its own flag with a cost entry: calls per plant per day, plan needed, EUR per plant per month. Show the total to the owner of the product before the flag is turned on. For SolarEdge use API V2 only, poll in daylight, count credits, refresh the connection before 14 idle days pass (winter included), and refuse a new plant when the plan has no credits left, with a clear reason.

  Every adapter passes one shared conformance suite: units, counter reset, late and duplicate data, both clock-change days, quota refusal, revoked consent, a missing device, an unknown response shape, and no secret in any log line. An unknown shape stops that connection with `SHAPE_UNKNOWN`; it never stores guesses.

  Then build `VendorDataRequest`: from a plant, choose the maker, the data wanted and the reason, and produce a letter as PDF from an approved template version, in Bulgarian, with an English version beside it for a foreign maker. It cites Regulation (EU) 2023/2854, Art. 4(1), 5(1), 9(4), and says that the owner asks for access to data, not control. Ask whether the maker is a small company; if yes, explain that Art. 7(1) may exempt it. The person signs and sends it. The app sends nothing. Track sent, answered and refused; let the person set the day an answer is expected, register it as a `DeadlineSource` of 4.2 with steps 3 days before and 1 day after, and send no reminder yourself.

  Report per vendor: what works, what the terms forbid, measured cost and open questions."
- **Done when:**
  - Each enabled vendor has a dated fact sheet, a passed conformance suite and a cost per plant.
  - A SolarEdge plant stays within its credits for a full month in a simulated clock test.
  - The letter uses only an approved template version, and nothing leaves the app without the person.
  - The expected answer day stands in «Срокове» and brings two reminders, 3 days before and 1 day after, and none after the answer is entered.
  - Turning one vendor's flag off stops only that vendor.

#### 5.5 Live plant and fleet (M)
- **Why:** Owners open a monitoring app to answer one question: is everything working? Owners of several companies need it in one list, with the vendor's name out of the way.
- **Source:** `agrent-ios: Agrent/Machines/MachinesView.swift`, `MachinesStore.swift`, `MachineWords.swift`, `MachineDayView.swift`, adapt (list, map, "last heard from", the pure sentence module). `agrent-ios: Agrent/Core/LiveUpdates.swift`, `Agrent/Weather/SlidingChart.swift`, `Agrent/Design/ChartScrub.swift`, reuse. `agri-saas: src/lib/machines/fleet-view.ts` and `position-source.ts`, pattern. `agri-saas: src/app/api/me/stream`, port in 1.6.
- **Build:**
  - Routes: company and portfolio fleet summary, plant now, plant day curve, device list, connection health.
  - Screens: «Централи» with state, power now, energy today and data age; plant page with today's curve, estimated value today and devices ordered by kWh per kWp; device page.
  - The block «Сега» of «Начало» (1.5): state, power and data age, registered in `GET /api/me/home`. The money blocks above it stay first.
  - A technician sees state and energy and no EUR amount: the value field is absent for that role (1.2). The same holds in 5.7 and 5.8.
  - States: «Работи», «Работи частично», «Спряла», «Нощ», «Не произвежда» (wind, cause not known), «Няма данни», «Ограничена».
- **Prompt:** "Build the live fleet and plant views on the data of 5.1 in both repositories. Read `Agrent/Machines/` and `Agrent/Core/LiveUpdates.swift` in agrent-ios for the pattern: a live frame carries no values, it only makes the screen read the route again, and a slow poll stays as a fallback.

  Server: a fleet summary per company and per portfolio in a fixed number of queries whatever the number of plants; plant now; day curve reduced on the server to at most 300 points; devices with energy today and kWh per kWp. The server decides the plant state in one pure module and returns the state, its reason, `dataAsOf` and the source. The phone does not derive it.

  Rules. No data is never zero and never 'stopped'. A solar plant after sunset is 'Нощ', computed from its position. A wind plant is never 'Нощ', and at zero power it reads 'Не произвежда', not 'Спряла', until 8.5 can tell a calm from a fault. A value older than three polling rounds is stale and looks stale. Say 'обновява се на около 5 минути' or the vendor's real rate; never 'на живо' without the time. Value today is inverter energy times the day-ahead price of each quarter-hour, marked «Оценка», excluded energy named, negative prices kept negative. If the market series licence does not allow display, omit the amount with the reason. For plants with own use, show production and export apart, and value only export. A role without `money.view` gets no value field. Fill the «Сега» block of `GET /api/me/home`; do not build a second home screen.

  iPhone: the list must work at the largest text size and tell states apart by word and shape, not colour alone. The chart uses Europe/Sofia time, handles 23- and 25-hour days and can be read with VoiceOver. A cached screen offline shows its age. If a widget exists from 2.4, add energy today to it; do not start a new widget.

  Test: night, partial fleet, a wind plant in a calm, one stale plant among fresh ones, 200 plants, a person with access to one company of a portfolio, both clock-change days. Report response times for 10 and 200 plants."
- **Done when:**
  - The fleet list for 200 plants opens within the budget set in H5, with a constant number of queries.
  - A plant with a dead connection reads «Няма данни», never «Спряла» or 0 kW.
  - Every value shows its age and source, and every EUR amount says «Оценка».
  - A reader sees only the companies they may open, and a technician's answers hold no amount.
  - «Начало» shows the plant's state and data age without a new screen or a new route.

#### 5.6 Alarms and escalation (M)
- **Why:** A stopped inverter on a sunny day costs money each hour. Alarms fail in two ways: they arrive late, or there are so many that people mute them. The phone cannot watch a plant in the background, so the server watches and pushes.
- **Source:** `agri-saas: src/app-layer/jobs/machine-area-alert.ts` and `MachineAreaState` in `prisma/schema/machines.prisma`, adapt: a stored state, one push per change of state. `agri-saas: src/lib/notifications/apns.ts`, adapt: it does not set an interruption level today. `agri-saas: src/app-layer/notifications/resolve-delivery.ts` and `src/lib/notifications/quiet-hours.ts`, adapt: alarms need a rule of their own. `agrent-ios: Agrent/Core/PushPermission.swift`, `PushLink.swift`, adapt; a notification service extension is new, Agrent has none. `islestone: src/app-layer/usecases/recipient-list.ts`, pattern for resolving people at send time.
- **Build:**
  - Models: `Alarm` (kind, severity, plant, device, state `OPEN`, `ACKNOWLEDGED`, `RESOLVED`; opened, acknowledged by, resolved, cause), `AlarmRule`, `EscalationPolicy` with ordered steps, `AlarmDelivery`.
  - Kinds: plant stopped, inverter stopped, no data, connection refused, vendor fault code, output below its neighbours (5.7), and turbine stopped (8.5). Each kind names the technology it applies to.
  - **Turbine stopped, defined here and built in 8.5** (direct wind connections), because it needs the turbine's state code and wind speed. All of these hold for a set time: power at or below zero; the state code is not planned service, curtailment, price stop, permit stop or storm stop; and either at least two neighbours produce, or the turbine's own fresh wind value is between cut-in and cut-out. With neither producing neighbours nor a wind value there is no alarm of this kind. After a storm the wind must first stay below the restart speed. An unknown code does not silence the alarm. There is no sunset rule. Several turbines stopped by one cause make one alarm for the farm; when the whole farm stands, it counts as 'plant stopped' for quiet hours. Cut-in, cut-out and restart speed come from the turbine's own documents.
  - Short name: by default alarm text names no plant. A person with several plants may switch on their own label for each, at most 12 characters, typed by them. It is refused when it equals the plant's name, place or company, and the switch warns that it shows on a locked screen. For push the payload holds only the plant's id: a notification service extension puts in the label stored on the phone, and the neutral text stays if that fails. For SMS and voice the server adds the label, under a second switch, and logs never hold it.
  - Channels: time-sensitive push, e-mail, then SMS or voice through the provider of owner decision O15. Push and the entry under «Известия» go out through `notifyPeople` (1.6), as kinds that declare whether they may break quiet hours. Every text, the spoken one too, is written in Bulgarian first; the recipient's language decides, and Bulgarian is the fallback. Check that the provider can speak Bulgarian before choosing it.
  - Places: open alarms fill «Изисква внимание» on «Начало», and «Аларми» with a count stands in «Меню» and on the plant's page (1.5).
  - No task engine here. 7.2 adds «Създай задача» to the alarm page: one task per open alarm, which acknowledges the alarm. 7.2 also links a repeat of the same alarm to the task that is still open, and gives a task a stop window, which counts here as planned work. Only 5.6 resolves an alarm; finishing the task does not.
  - Do not plan on Apple's critical-alert entitlement: reported examples are health and safety, with long waits (unverified).
- **Prompt:** "Build alarms on the server and the phone. Read the listed Agrent files first. Evaluate rules in a job after each poll; the phone never detects anything.

  Rules. Each rule names its technology. For solar, 'plant stopped': all inverters at zero for two readings while the sun is high enough and the connection is fresh. 'Inverter stopped': one at zero while its neighbours produce. Never run these two on a wind plant: 'turbine stopped' comes in 8.5, and until then its page says that stopped turbines are not watched yet. For both, 'no data': the connection is silent, a different alarm with different words. Thresholds are dated settings per plant with safe defaults. Open and close with hysteresis, so a cloud or one bad reading does nothing. One alarm per cause: a stopped plant hides its inverters' alarms; a vendor outage across companies becomes one notice, not hundreds. A known restriction (5.8), planned work (the stop window that 7.2 will give a task; none until then) or an owner's own stop suppresses the alarm and says why.

  Escalation: first people, then others after a set number of minutes without acknowledgement, then SMS or voice. Send push and list entries through `notifyPeople` of 1.6. Resolve recipients when sending; skip people who left. The first acknowledgement stops the escalation and shows who took it. It may be given from the notification, because it changes no plant. Offline, say that the acknowledgement was not sent; never queue it. A resolved alarm sends one quiet message to those who were told.

  Night: people choose what may wake them. Default: only 'plant stopped' may break quiet hours. Solar plants are not judged after sunset.

  Push and SMS text never carries the plant's real name, place or company. Build the optional short name as this sub-phase describes, off by default. SMS and voice ship switched off, have a monthly cap per company, a verified number per person, and stop words. The owner makes the first real send.

  All texts, SMS and voice included, are Bulgarian by default and as fallback.

  iPhone: open alarms in «Изисква внимание» and with a count in «Меню», alarm list, alarm page with timeline, acknowledge, mute one kind for one device for a set time, a test alarm, and a warning when notifications are off. State plainly that this is no fire, theft or safety alarm.

  Test storms, flapping, a calm night at a wind plant, the short name on, off and failing, duplicates after a restart, two people acknowledging at once and every quiet-hours boundary. Report time from fault to push."
- **Done when:**
  - One fault makes one alarm, however often it is read again.
  - An unacknowledged alarm reaches the next person at the set minute, and an acknowledged one does not.
  - A vendor outage affecting 100 connections produces one operator notice and no 'stopped' alarms.
  - Every delivery, failure and acknowledgement is on the alarm's timeline.
  - SMS cannot be sent before the owner turns it on, nor beyond the cap.
  - A person whose language is unknown gets push, e-mail and SMS in Bulgarian, and an alarm kind without a Bulgarian text fails the build.
  - A wind plant at zero power raises no solar alarm, and its page says that stopped turbines are not watched yet.
  - An owner of five plants who switched on short names can tell from the locked screen which one stopped; with the switch off, no name appears and no push payload ever holds one.

#### 5.7 Expected output and losses (L)
- **Why:** «Работи» is not enough: an inverter at 80% raises no fault code. Comparing the inverters of one plant with each other finds most weak ones without a weather model or training data. Expected output from weather explains the rest.
- **Source:**
  - Python, pinned, permissive: `pvlib` 0.16.2 (BSD-3), `pvanalytics` 0.2.2 (MIT), `rdtools` 3.2.1 (MIT, but it pulls in `xgboost` and with it an NVIDIA package that declares no licence: Annex C.9, trap 6; installed only with step 4), FastAPI (MIT). `windpowerlib` and `OpenOA` are installed in 8.2, `LightGBM` and `statsforecast` in 9.1. `statsforecast` needs pandas below 3, so the service starts on pandas 2.x (Annex C.9, trap 7).
  - `agri-saas: deploy/docker-compose.vm.yml` (service `zarnoborsa`) and `deploy/zarnoborsa/Dockerfile`, pattern for a least-privilege helper container.
  - `agrent-ios: Agrent/FarmRisk/RiskExplanation.swift` and `RiskWithinField.swift`, pattern: a finding explained in words, with coverage.
  - The plant wizard of 2.1 and the contract form of 3.1 in our own code, pattern: a form kept as a draft, with «не знам» as an answer.
- **Build:**
  - `services/energy-models` (FastAPI): JSON in, JSON out; no database credentials, no outbound network; versioned schema.
  - `PlantModel` (dated and versioned: arrays with tilt, azimuth, kWp and the inverters they feed, module temperature factor, inverter AC limit, export limit, assumed losses; each field holds a value, `UNKNOWN` or nothing yet), `ExpectedInterval`, `LossInterval`.
  - **Plant model form**, «Данни за модела» on a solar plant's page. It starts from what is known (installed kWp, the tilt and azimuth typed in 2.7, inverters and their kWp from the maker's cloud) as proposals to confirm. One question comes first: «Гледат ли всички панели в една посока с един и същ наклон?» A yes makes one array. Every field offers «не знам».
    - *Needed:* tilt, azimuth, kWp and inverters of each array. While one is unknown or empty there is no expected output.
    - *Optional:* the rest. An unknown one takes a default from configuration, stored with its source and shown as «прието по подразбиране». For an unknown inverter or export limit nothing is assumed: that cause is not separated, and the section says so.
    - A change holds from a date and makes a new version; earlier results keep theirs.
  - **Screen: «Непроизведена енергия»** on the plant page, the words 3.4 already uses («загуби» fails the wording guard of Annex B.13). It shows a day, month or chosen period: produced and expected energy, kWh and value per cause as a chart with a table view, coverage, model version, and the open findings. A finding is an `Alarm` of 5.6 of the kind "output below its neighbours"; there is no second record of it. The device page shows the same for one inverter.

    | Plant model | What the section shows |
    |---|---|
    | None | Hours stopped, and the button «Въведи данни за модела». No total and no value |
    | Partial | The same, the names of the missing fields, and the comparison of inverters if their array is known |
    | Full: every needed field filled in | Everything, with the assumed fields named |

    Inverters are compared from the moment their array and kWp are known. A wind plant has no form here and reads that expected output comes with its power curve (8.2).
  - **Routes** under `/api/c/{companySlug}`: `GET` and `PUT /plants/{plantId}/model`, `GET /plants/{plantId}/unproduced?from=&to=`. All roles that see plants and output read them; a technician gets no value field. Only OWNER and ADMIN write the model, under the key of 1.2 for changing plants. Partners follow their granted role.
  - Weather series (irradiance and air temperature) from the commercial plan of owner decision O9, fetched by the server. If it is Open-Meteo (Annex C.10): the Standard plan gives forecasts, so it is enough for `WeatherRun`; past and satellite irradiance for step 2 need Professional. Each request names its weather models, without the UK Met Office until 0.5 has answered on share-alike. The link stands wherever the data show, with a note when we changed them. A series without a row in the data register is refused (Annex C.11, rule 7).
  - `WeatherRun`: each weather forecast exactly as received, append-only (provider, weather model, run time if the provider states it, time received, point, horizon, variables, payload, licence). Stored from the first day for every solar and wind plant with a location: irradiance and air temperature, and for wind also air pressure and wind speed and direction at every height the provider offers, because hub height is first asked in 8.1. The same run fetched twice is one row; a missed run is a visible gap and is never filled later. Rows name a point, not a plant or company, and plants at one point share them. Only 9.1 (production forecast) reads the table. It starts here because an honest back-test may use only what was known at the time, and the correction model there needs about 60 to 90 days of history (our estimate).
  - Step 1, inverter against inverter (TypeScript, no sidecar). Step 2, expected output. Step 3, losses split by cause. Step 4, soiling and degradation, shown only after a long history (default 12 months, our setting); it is a change of its own, made when the first pilot plant has that history, and H5 does not wait for it. It brings RdTools, with `xgboost` replaced by `xgboost-cpu` through an override, a test for every RdTools function we call and the licence scan again.
  - A range is named «слабо», «очаквано», «силно», as in 9.1, never P90.
  - Losses in a fixed order, each kWh once: no data (unknown, not a loss), restriction (5.8), own work (the stop a task of 7.2 records; empty until then), plant stopped, device stopped, inverter limit by design (normal, not a fault), below neighbours, remainder «необяснено».
- **Prompt:** "First half of 5.7, without Python. Build the forecast archive, then the plant model, then step 1, in `energent-web` and `energent-ios`. Read 5.7, 2.1, 2.7, 5.1 and 5.6 with their code. Ship each part on its own.

  Archive. Store every weather forecast as received in `WeatherRun`, as this sub-phase describes, for every solar and wind plant with a location. For wind plants store the wind at every height the provider offers and guess no hub height. If owner decision O9 (paid weather plan) is open, ask, and go on with the plant model and step 1.

  Plant model. Build `PlantModel`, its form and its routes as described. Known values are proposals until a person confirms them. 'Не знам' is stored as unknown and never replaced silently. The server names the missing and the assumed fields; the phone does not work them out.

  Step 1. Compare inverters of one plant by kWh per kWp over the same quarter-hours, like with like: same orientation, both with data, no restriction, no shutdown. Use the median of the group; with fewer than three comparable inverters, or an unknown orientation, say so and give no verdict. Report 'От 3 дни инвертор 4 дава с 18% по-малко от съседните инвертори.' only after a set number of clear hours, to 5.6 at low severity.

  Tests: a plant with no model, a partial, a full and one with only optional fields unknown; a changed model that leaves old results as they were; an ACCOUNTANT, TECHNICIAN and VIEWER refused on writing; another company's plant; a repeated, a missed and an altered forecast run; two inverters with different orientation; a replaced inverter. Report which fields pilots could not fill in, and weather calls and table growth per day."
- **Prompt:** "Second half of 5.7, to run after the first. Build expected output, losses and the section «Непроизведена енергия» in `energent-web`, its new Python service and `energent-ios`. Read 5.7, 3.2, 5.8 and the first half with their code. Step 4 is not part of this task.

  Step 2. Create `services/energy-models`, a FastAPI container run as a non-root user with no database credentials, no secrets and no outbound network. It gets plant model and weather and returns expected AC energy per quarter-hour from pvlib, with the model version. Read Annex C.9, traps 6 and 7, before you pin packages: leave RdTools out, pin pandas 2.x, and record in an ADR that OpenOA gets its own image in 8.2. Run the Python licence gate of Annex C.11, also on the built image. Limit input size and time. If the service is down, screens keep the last result with its date.

  Step 3. Allocate expected less produced energy to causes in the fixed order. The parts must add up exactly. Value lost energy with the contract formula of 3.2 for that quarter-hour, or with the day-ahead price if there is no contract, and say which. At a negative price a stop may have saved money: show that as such.

  Build the section «Непроизведена енергия» with its three states. On cloudy days show a range («слабо», «очаквано», «силно») and no verdict. Judge the model only on clear periods, and show the error against the approved meter once a month is final. Everything is «Оценка». Never write that a contractor or maker is at fault.

  Tests: the three states of the section; a technician without values; another company's plant; golden cases against pvlib; energy balance as a property test; missing weather, wrong tilt, a replaced inverter, 92 and 100 quarter-hours, service timeout, oversized input. Report model error per pilot plant."
- **Done when:**
  - A deliberately weakened inverter in the synthetic plant is found, and a shaded but normal one with another orientation is not.
  - Loss parts add up to the total for every interval.
  - An owner fills in the plant model on the phone in Bulgarian, with «не знам» where needed, and then sees «Непроизведена енергия» for a chosen month.
  - A plant without a model or with a partial one shows no expected output, no total and no value, and names what is missing. Only OWNER and ADMIN can change the model.
  - The sidecar cannot reach the internet or the database, shown by a test, and its built image passes the licence scan without `nvidia-nccl-cu13`.
  - Every plant with a location has stored `WeatherRun` rows from the first day, each with the time received, and gaps are listed. Rows for a wind plant hold the wind at every height the provider offers.
  - Each finding shows period, coverage, model version and «Оценка».
  - Measured model error on the pilot plants is written down.

#### 5.8 Curtailment log (S)
- **Why:** An owner cannot see from the meter whether output fell because of the grid operator, the trader, a price decision or a fault. Money and claims depend on which it was. Operators may restrict without notice in several cases, so a log made only from notices would have holes.
- **Source:** `agrent-ios: Agrent/Journal/JournalListView.swift`, `JournalFilterSheet.swift`, `FarmRecordSheet.swift`, adapt (list, filter, PDF for a period). `agri-saas: src/lib/regulatory/bg-land-rules.ts`, pattern: each rule with its source.
- **Build:**
  - `CurtailmentEvent`, begun in 3.3 with entries by hand and extended here, never made a second time; those entries stay, and their ground reads as not yet asked, which is not the same as `NOT_STATED`. Fields: plant, start, end, limit in kW or full stop, `cause`, `groundCode`, `groundStatus` (`STATED`, `NOT_STATED`, `ASSUMED`), source (notice, detected, entered), documents, energy not produced and its value as «Оценка».
  - `cause`: `GRID_OPERATOR`, `TRADER_REQUEST`, `OWN_PRICE_DECISION`, `EXPORT_LIMIT`, `PLANNED_GRID_WORK`, `UNKNOWN`. A fault is an `Alarm`, not a curtailment. A stop for the owner's own repair is not one either: a task of 7.2 records it, and 5.7 shows it as own work. In 11.1 commands sent for price are written here as `OWN_PRICE_DECISION`.
  - `CurtailmentGround`: dated rows, seeded from the law below.
  - PDF for a period, and a prepared letter asking the operator for hour, scope and ground.
  - Comparison (3.2) is not changed: it uses metered energy only. Energy not produced is shown beside it as its own line and never enters «Разлика».
- **Law:** Read in the texts consolidated to 17.11.2026, verified:
  - ЗЕВИ чл. 30, ал. 5: the operator restricts remotely or by dispatch order when the network's capacity would be exceeded or in the cases of ЗЕ чл. 73. Ал. 6: it notifies the producer at once of coming restrictions, with date, hour and scope, in the way set in the access contract. Ал. 3: the access contract sets compensation, except for planned repairs and the cases of ЗЕ чл. 72 and 73.
  - ЗЕ чл. 73, ал. 1: restriction without prior notice, т. 1 to 8 (т. 6 is about natural gas and is not seeded), including т. 7 (production and consumption cannot be balanced) and т. 8 (temporary access scheme). Ал. 2: prior notice for planned works. Ал. 3: under т. 1 to 7 no longer than 48 hours. The penalty payment in ал. 4 is for final customers, not producers. ЗЕ чл. 72: restrictive regime ordered by the minister.
  - ЗЕ чл. 116, ал. 13; чл. 116а, ал. 5; чл. 117, ал. 14: under a temporary access scheme the operators are not liable for the damage.
  - Regulation (EU) 2019/943, Art. 13(7), requires compensation for non-market redispatch except for non-firm connections. How it meets ЗЕ чл. 72 to 74 is open and goes to the lawyer of 0.5 (Q-06 in Annex A). The app never promises compensation.
- **Prompt:** "Build the curtailment log in both repositories. Extend the `CurtailmentEvent` of 3.3 by migration and keep its entries. Seed `CurtailmentGround` from the law notes of this sub-phase and Annex A: code, act, article, point, short Bulgarian text, valid from, verification status, and whether the access contract may exclude compensation in that case. No ground lives in code.

  Three ways in. By hand on the phone: start, end, who asked, limit, photo or file. From a notice the person uploads or types. By detection: all inverters flatten or fall together while the connection is fresh and expected output (5.7) or neighbours say otherwise, or the vendor reports a power-limit status. A detected event is a question: 'Имало ли е ограничение?' with cause `UNKNOWN`. Never fill in the grid operator, the trader or a ground by inference. Negative prices at that hour may be shown as a hint.

  For an operator restriction ask for the stated ground. If none was given, store `NOT_STATED` and offer a letter that asks for hour, scope and ground, citing ЗЕВИ чл. 30, ал. 6. The person sends it. For each event show the text of the ground, the length against the 48 hours of ЗЕ чл. 73, ал. 3 where it applies, and one of: 'условията са в договора Ви за достъп', 'законът изключва този случай от обезщетението по договора за достъп', 'неясно, попитайте адвокат'. Write no amount as owed. A stop asked by a trader is a commercial matter and is kept apart from grid events.

  Energy not produced and its value come from 5.7 and are «Оценка». Without a full plant model keep the estimate typed in 3.3, named as typed, or show 'не е известно', never zero. Split events at quarter-hour borders. Overlapping events count each kWh once. Edits keep the earlier version.

  An open event suppresses 5.6 alarms for that plant and is tested to do so. Export a period as PDF with grounds, documents and totals per cause. Test overlap, midnight, both clock-change days, an event with no telemetry, and that 3.2 results do not change. Report which grounds pilot producers actually receive."
- **Done when:**
  - Each event has a cause and a ground status, and «не е посочено» is a valid answer. Entries made in 3.3 are still there.
  - Grid, trader and own stops are totalled apart.
  - Adding or deleting an event leaves every `ComparisonRun` unchanged.
  - No screen, letter or PDF says compensation is due.
  - A detected event stays a question until a person answers it.

**Hardening H5.** Closed in the four parts listed at the top of this phase.
- **Tenant isolation at volume.** The app role reads no foreign telemetry through the parent tables, a named partition, a roll-up, a live frame or an SSE reconnection.
- **Credentials.** A search of logs, traces, crash reports, queue payloads, error messages and database dumps finds no vendor secret or token. Key rotation re-encrypts connections. Revoked tokens stop working and are destroyed.
- **Egress.** Vendor calls reach only listed origins; redirects, private addresses and changed DNS answers are refused. The sidecar has no route out.
- **OAuth.** Replayed, expired and cross-company state values are refused; the callback cannot be used as an open redirect.
- **Read only.** No control scope is requested, no write endpoint appears in the code, and the guard test fails when one is added.
- **Quota.** A simulated month for each vendor stays within its documented quota at the planned number of plants; exhaustion degrades evenly; a restart causes no burst.
- **Load.** 500 synthetic plants with 10 inverters at 5 minutes for a simulated 60 days: ingest keeps up, other queues stay on time, fleet and plant screens stay within p95 500 ms on the production-size machine, disk growth matches the plan. Budgets may only be loosened by the owner.
- **Correctness.** Energy per plant and day matches the vendor portal and, for a final month, is compared with the approved meter; the difference is explained. Clock-change days, resets and late data pass for each vendor.
- **Provisional stays provisional.** No `INVERTER` value ever replaces or outranks a meter value, none appears in a `FINAL` comparison, and none is written for a metering point with several plants or a plant with several export points.
- **Alarm drill.** On a pilot plant a real inverter is switched off by its owner: record minutes to push, acknowledgement and escalation. Repeat with notifications off, phone offline and vendor cloud down.
- **Alarm quality.** Two weeks on pilot plants: false and missed alarms are listed one by one with causes. A wind plant in a calm raises none.
- **Abuse and cost.** SMS and voice caps hold under a storm; numbers are verified; unsubscribing works; manual refresh cannot drain a quota. With short names off, no push, SMS or provider log holds a name; with them on, only the typed label shows, and the push payload still holds none.
- **Accessibility.** Fleet, plant, plant model, unproduced energy, alarm and curtailment screens at the largest text size, with VoiceOver, in sunlight contrast; state is never colour alone.
- **Language.** With no language chosen, every screen, vendor error, alarm push, e-mail, SMS, spoken text, letter and PDF of this phase is Bulgarian. Removing one Bulgarian text fails the build. No vendor's own message reaches a person untranslated. A native speaker reads the alarm and curtailment texts.
- **One of each.** Reminders come only from 4.2 and notices only through `notifyPeople`; no job of this phase sends its own. A technician's answers in 5.5 to 5.8 hold no EUR amount.
- **Law and licences.** Vendor terms on commercial use, storage and sharing are read and filed for every enabled vendor. Consent text, purpose limit and erasure follow Data Act Art. 6. Python and npm lockfiles pass the licence gate. The lawyer has approved the data-request letter and the curtailment wording, and has answered Q-09 (hosting) in writing.
- **Recovery.** Restoring a backup brings back connections, open alarms, roll-ups and the `WeatherRun` history, which cannot be fetched again as it was received; polling resumes without duplicates or a wave of old alarms. The restore time with telemetry is recorded.

- **Prompt H5:** "Run hardening gate H5 on both repositories and record it in `docs/hardening/H5.md`: one row per check with the test or drill, the evidence, the result and the date. State at the top which parts you run (H5a to H5d), and go through the bullets the table at the top of Phase 5 names for them, with the common ones. Only those parts are released; prove that the flags of the others are off on the phone and refused by the server. The paragraphs below apply when their part is run. Do not fix findings silently; open an issue, fix it in its own change with a test that fails first, and link it.

  Attack first. As company A, try to read company B's points, partitions, devices, plant models, unproduced energy, alarms, live stream and curtailment PDFs by id and by guess. Replay an OAuth callback, start it as one person and finish as another, and point a vendor host at a private address. Put a secret-looking marker in every credential field and search logs, traces, queue payloads and crash reports for it. Try to call the sidecar from outside, and from inside try to reach the internet and the database.

  Then load. Generate 500 plants with 10 inverters at 5-minute data for 60 days with the synthetic vendor. Measure ingest lag, delay of other queues, p95 of the fleet, plant and day-curve routes, partition creation, retention and disk growth. Simulate a month per vendor against its quota.

  Then correctness. For each enabled vendor compare 30 days of daily energy with the vendor's portal and one final month with the approved meter. List each difference with its cause. Run both clock-change days, counter resets, late data and a replaced device.

  Then alarms. Run the drill with the pilot owner's written consent: their technician switches one inverter off by hand; the app sends no command. Time each step. Cause a storm and a vendor outage in the test environment. Prove that SMS stays within its cap and is off without the owner's switch.

  Then language. With no language chosen, collect every push, e-mail, SMS, spoken text, error, letter and PDF: all are Bulgarian. Remove one Bulgarian text and prove that the build fails.

  Then people and law: largest text, VoiceOver, a technician's answers without amounts, vendor terms on file, licence gate, the lawyer's approval of letter and wording, and a restore drill.

  A part closes only when each of its rows is passed, or the owner has accepted the open item in writing in the same file, with a reason and a date to look at it again. Report what failed, what was fixed and what remains."
