## Phase 8: Wind

**Goal.** The manager of a wind farm sees, for each turbine, what the wind should have given, what was produced, and where the difference went: fault, planned service, network, operator's curtailment, price stop or permit condition. They can check the availability figure that the service company reports, and put a value on lost energy with market prices. They can also obtain their own turbine data and use them here.

**Depends on.** 5.1 (adapters, `Device` and live values), 5.6 (alarms), 5.7 (Python service, loss model and stored weather), 5.8 (curtailment log), 7.1 (equipment), 7.2 (the service facts of a task). Everything in Phases 1 to 4 already works for wind, because metered energy, prices, contracts, levies and duties do not depend on the technology.

**Start condition.** Bulgaria had about 716 MW of wind at the end of 2025, in the hands of few and mostly corporate owners. Do not start this phase on a guess. Start when one wind owner has agreed to give twelve months of SCADA exports, the service contract's availability clause and somebody to answer questions. The interviews of 0.2 show whether such an owner exists.

**Not in this phase.** No commands to turbines. No vibration or gearbox diagnosis. No certified power-curve test. No layout design. No wind-farm control system of our own.

**First release.** 8.1, 8.2 and 8.3, from files: turbines, expected energy, availability. Until 8.4 is built, no period falls under «Условие в разрешително».

**The gate in parts.** H8 closes in three parts, each with its own section in `docs/hardening/H8.md` and its own flag, off in production until the part is closed. Closing one part releases only that part.

| Part | Releases | Needs from outside first | Checks of Hardening H8, besides the common ones |
|---|---|---|---|
| H8a | 8.1, 8.2, 8.3 | Twelve months of data and the availability clause of the pilot owner. For library curves the answer of 0.5; without it they stay off | Time, Money, Completeness, Curves, Python service, Import, Load, The pilot owner |
| H8b | 8.4 | The permits of the pilot farm | Completeness, again with permit stops |
| H8c | 8.5 | The SCADA contractor's answers; the letter approved in 0.5 | Alarm, Import (path A), Read-only proof, Load (retention), Data Act duties |

Common to every part, for what it releases: Tenancy, Words, Phone.

**Three facts that shape the phase.**
1. Wind SCADA averages cover 10 minutes, settlement covers 15. They meet only every 30 minutes. Money always comes from the commercial meter; SCADA explains it.
2. A nacelle anemometer stands behind the rotor. It serves to compare a turbine with itself and its neighbours, not to prove a contractual curve.
3. No public developer programme was found for Vestas, Enercon, Siemens Gamesa, GE or Nordex. Files come first, connections second.

#### 8.1 Turbines and SCADA import (M)
- **Why:** Every wind farm can export 10-minute averages and status codes, whatever its age or maker. One good importer covers more plants than any single interface.
- **Source:**
  - `runTableReader`, our own since 2.5: the streaming reader of `inflect-compliance: src/lib/tabular/` in a bounded child process. `agri-saas: src/lib/tables/columns.ts` (pattern for column matching). One turbine has 52,560 periods a year.
  - `agrent-ios: Agrent/Tables/TableImportView.swift` (pattern: preview, match, confirm).
  - `inflect-compliance: src/lib/pm/files/tus.ts` (adapt: uploads that resume after a break) with `@tus/server`, `@uppy/core` and `@uppy/tus` (MIT in its lockfile; read the licence again at the pinned version).
  - OpenOA (BSD-3-Clause): its SCADA column names are the internal names, so data reach the Python service without another mapping.
- **Build:**
  - `Turbine` (extension of `Equipment`): hub height, rotor diameter, rated power, control type, position, meter it feeds, neighbours, manufacturer's id, and the wind speeds for cut-in, cut-out and restart after a storm with the document they come from. 8.5 needs these three for the alarm.
  - `ScadaImportProfile`: file layout, separator, decimal sign, encoding, column to signal, unit, time zone, summer-time behaviour, **whether the time stamp marks the start or the end of the period**, code for missing values.
  - Signals: active power, wind speed, wind direction, nacelle direction, pitch, rotor speed, outside temperature, turbine state, set point, energy counter.
  - `ScadaImport` (file, hash, counts, range), `TurbineStatusCode` per model and software version (code, text, category from 8.3), `TurbineStatusEvent`.
  - `ScadaInterval`: company, turbine, signal, period start in UTC, length, value as an exact decimal, raw value, import, version. Monthly partitions. Ten-minute values do **not** go to `TelemetryPoint`: 5.1 deletes raw points after 60 days, holds integers and keeps one row per time, without versions.
  - Kept as long as the plant is in the app, because a service-contract claim may need years, unless the owner erases it or the terms under which a data holder gave it (8.5) end. The adviser of 0.5 names the shortest period to recommend. `telemetry-retention` never touches it.
  - **Web page «Внасяне на данни от турбините»**, `/c/{companySlug}/plants/{plantId}/scada`, because a year of ten turbines does not come from a phone. Steps: choose files, upload with progress and «Продължи качването» after a break, state or confirm the profile, preview, confirm. Refused rows stand in a list with the reason in Bulgarian, which can be downloaded. Only OWNER and ADMIN may use it. It joins the fixed list of pages that the web session of 1.3 may open and is linked from the turbine list on the phone, which can also send the link by e-mail to the person themselves.
  - **Plan row** in the table of 4.7, "Turbine data", also for what 8.2 and 8.3 work out from them. Free: no. Paid: yes. Lapsed: stored data and results can be read, no new import.
- **Law:** none. Files may name service staff; those columns are not imported.
- **Prompt:** "Build turbines and SCADA import in `energent-web` and `energent-ios`. Read 2.2, 2.5, 4.7, 5.1 and 7.1 with their code, and the wind rows of Annex C.

  Add `Turbine`, `ScadaImportProfile`, `ScadaImport`, `ScadaInterval`, `TurbineStatusCode` and `TurbineStatusEvent` as in 8.1. An unknown cut-in, cut-out or restart speed stays unknown. Put ten-minute values in `ScadaInterval`, in monthly partitions, never in `TelemetryPoint`: that table is deleted after 60 days and has no versions. The retention job of 5.1 must not know `ScadaInterval`. Parse every file in a job through `runTableReader`, never whole in memory. Accept CSV, XLSX and ZIP of CSV with limits on size, rows, entries and unpacked size; open a ZIP inside the runner's child process too.

  A profile must state time zone, summer-time behaviour and whether a time stamp marks the start or the end of its period. Do not guess silently. Propose an answer and show the evidence: compare total energy with the commercial meter at several shifts, and look at the last Sunday of March and October. A person confirms. Store UTC period starts and a length of ten minutes.

  Convert units at import and keep the raw value; its unit stands in the copy of the profile stored with the import. Keep missing codes as missing, never zero. Negative power is real, because a standing turbine consumes. Refuse a file whose turbine names match nothing. Importing the same file twice changes nothing; an overlapping newer file makes a new version of each value that differs and keeps the old. Readers take the newest version.

  Reconcile daily SCADA energy with the meter and show the ratio per month. A steady difference is normal electrical loss; a jump is a data problem and is flagged. Never fill the meter series from SCADA.

  On the phone: turbine list with last data time, turbine page, import status. Build the web page «Внасяне на данни от турбините» as described, Bulgarian first, with uploads that resume, and add it to the fixed list of 1.3. An unfinished upload belongs to the person who began it and is deleted after a set time. Scan every file before it is parsed. Add the row 'Turbine data' to the plan table of 4.7 with the three cells of 8.1; `entitlementsOf` decides.

  Tests: both summer-time days, start and end labels, decimal comma, Windows-1251, gaps, duplicate rows, a ZIP bomb, twelve months for ten turbines, an upload broken twice that resumes, every other role and another company on the web page, a paid, a free and a lapsed company, and the retention job of 5.1 run with deletion switched on. Do not write a parser for a maker's binary format. Report each pilot file's layout with synthetic numbers."
- **Done when:**
  - Twelve months from the pilot farm are imported, and monthly SCADA energy agrees with the meter within a difference the owner can explain.
  - Shifting the file's label from start to end changes the stored times by exactly ten minutes and nothing else.
  - The same import twice leaves the row count unchanged.
  - A manager loads twelve months from a browser, loses the connection once, goes on from where it stopped and reads every refused row in Bulgarian.
  - Peak memory stays inside the worker's limit for the largest pilot file.
  - After `telemetry-retention` has run with deletion switched on, the twelve months are still complete.
  - Each cell of the row "Turbine data" in the plan table has a passing test.

#### 8.2 Power curve and expected energy (M)
- **Why:** "The wind was weak" cannot be checked without a curve. With one, the owner sees which turbine falls behind its neighbours and since when.
- **Source:**
  - The Python service of 5.7. windpowerlib 0.2.2 (MIT): density correction, height correction, bundled turbine and curve tables. OpenOA 3.3.1 (BSD-3-Clause): `utils.filters`, `utils.power_curve`, `utils.met_data_processing`, for batch work.
  - Rejected: wtphm (GPL-3.0). Later candidates for wake questions: FLORIS (BSD-3-Clause), foxes (MIT).
- **Build:**
  - `PowerCurve`, versioned, with source and licence: `CONTRACT`, `COMMISSIONING_TEST`, `MANUFACTURER_DOCUMENT`, `LIBRARY`, `OWN_SCADA`. The first available in that order is the reference; the user may choose another, and the screen always names the one in use.
  - Service endpoints `wind/expected`, `wind/filter`, `wind/fit-curve`. windpowerlib joins the main image of 5.7; OpenOA runs in batches in an image of its own, because it brings notebook tools and holds pandas on 2.x (Annex C.9, trap 7; the ADR from 5.7).
  - `TurbineExpected`: per period expected energy, method, input coverage, data quality.
  - Screens: curve with measured points, turbine against farm, month by month, «Променя се от» with the day.
- **Law:** none. IEC 61400-12-1 describes certified power performance tests and is a paid standard. No screen or export says that a result follows it.
- **Prompt:** "Build power curves and expected energy in `energent-web`, its Python service and `energent-ios`. Read 5.7 and 8.1 with their code, Annex C with trap 7 of C.9, and the installed source of windpowerlib and OpenOA, not only their documentation. Put OpenOA in a separate batch image with the same limits: no network, no secrets, licence scan.

  Store `PowerCurve` as versioned points with source, licence, reference air density and the document it came from. Use the order in 8.2. windpowerlib ships curves for old Vestas, Enercon, Nordex and Siemens models. Its loader can also fetch from the internet: always use the bundled local tables, and prove by a test that the service opens no connection. The licence of that curve data is not verified; show library curves only after 0.5 has confirmed it, and use synthetic curves in tests until then.

  Correct wind speed for air density from temperature and pressure or altitude. Say when temperature was missing and a standard value was used. Keep power beyond rated power as measured.

  Before fitting a curve from SCADA, remove stops, curtailment, frozen sensors, icing suspects and start-up periods. Report how many points each filter removed. Refuse to fit when coverage or the wind range is too small, and name what is missing. A fitted curve needs a stated period and is never updated in place.

  Expected energy while a turbine stands uses neighbours or a met mast first and its own anemometer last, because that sensor reads differently behind a standing rotor. Record which was used.

  Compare turbines by ratio to the farm over the same periods, with a range, not one number. Do not call a gap below the noise level a fault.

  Tests: known curve with synthetic wind, density at two altitudes, filters on injected faults, frozen anemometer, too little data. Do not claim conformity with any standard. Report the difference from the pilot's own monthly report."
- **Done when:**
  - A contract curve typed from a document replaces the library curve and every screen names its source.
  - A synthetic 5% loss on one turbine is found, and a farm without a loss gives no finding.
  - The service answers with the network cut off.
  - Expected energy for the pilot's best month agrees with the manager's own estimate, or the difference is explained in writing.

#### 8.3 Availability and losses (M)
- **Why:** For a wind farm manager, availability is the figure on which the service contract pays or not. The service company calculates it itself. An owner who can recalculate it from the same data can ask precise questions, as with a trader's statement in Phase 3.
- **Source:** 8.1, 8.2, 5.7 and 5.8; OpenOA for filters and batch analysis; `agrent-ios: Agrent/Design/ChartScrub.swift` (port). Loss categories follow the owner's service contract. Standard categories exist in the IEC 61400 series; buy the standard before using its names.
- **Build:**
  - `LossCategory`, with the words on screen: turbine fault «Повреда», planned service «Планово обслужване», unplanned service «Непланов ремонт», waiting for parts or weather «Чакаме части или подходящо време», network outage «Прекъсване в мрежата», operator's curtailment «Ограничение от оператора», price stop «Спиране заради цената», permit condition (8.4) «Условие в разрешително», storm stop (wind above cut-out, until it stays below the restart speed) «Спиране при буря», icing and environment «Заледяване и околна среда», own reduced mode «Намален режим по наш избор», no data «Няма данни», unknown «Неизвестна причина».
  - `AvailabilityDefinition`, per service contract and dated: which categories count as available, unavailable or excluded, allowed service hours, threshold, penalty rule as text.
  - `TurbineDowntime`: period, category, evidence (code, curtailment event, work order), lost energy, set by rule or by a person.
  - Results: availability by time, availability by energy, lost MWh and lost EUR per category, turbine and month. Export for the service company.
  - **Screen «Разполагаемост»**, one page per wind farm and month, opened from the plant page: first «По договор», «По време» and «По енергия» side by side with the service company's own figure when typed, then loss by category in hours, MWh and EUR, then the turbines, worst first. Tapping a turbine lists its stops with evidence and the act «Промени причината».
  - **Entry «Как договорът смята разполагаемостта»** on the same page: the definition is typed there from the service contract, names that `Document` and its page, and has a start date. The form asks each category as «Налична», «Неналична» or «Не се брои». Without it the page shows «По време» and «По енергия» only and offers the form.
  - Rights: OWNER and ADMIN type the definition, change a cause and export. ACCOUNTANT and VIEWER read. TECHNICIAN, a service firm with that role and guests have no access.
  - Routes under `/api/c/{companySlug}/plants/{plantId}/wind/`: `GET availability/{month}`, `GET` and `POST availability-definitions`, `POST downtimes/{id}/cause`, `GET availability/{month}/export`.
- **Law:** ЗЕВИ чл. 30, ал. 3, 5 and 6 and ЗЕ чл. 73 (verified in the text): the operator may limit output, must notify, and any compensation is agreed in the access contract with wide exceptions. Show operator curtailment apart and promise nothing.
- **Prompt:** "Build availability and losses in `energent-web` and `energent-ios`. Read 5.7, 5.8, 7.2, 8.1 and 8.2 with their code, and the pilot's service contract clause on availability. Build the screen, the entry form, the routes and the rights of 8.3, with its Bulgarian words.

  Put every ten-minute period of every turbine into exactly one `LossCategory` or «Работи нормално». Use this order: missing data, curtailment event of the network operator, network outage seen at all turbines, permit condition, price stop ordered by the owner, storm stop, a work order whose stop window covers the period, status code, reduced set point, environment, unknown. Keep the evidence and the rule version. A person may reclassify with a reason; the original stays.

  Calculate availability by time and by energy under an `AvailabilityDefinition` that the owner types from the service contract. Do not ship a default definition that looks official. Show the formula, the excluded hours and the periods without data. No data is its own category, never 'available'. Show both extremes when data are missing: as if available and as if not.

  Lost energy is expected less actual, never below zero in a stop, from 8.2 with its quality label. Lost value multiplies by the market price of the quarter-hour. Convert ten-minute loss to quarter-hours by overlap, mark it as an estimate, and test that energy is preserved. Losses at negative prices are gains; show them as such.

  Categories must add up to total hours and total lost energy. If they do not, the month is not published.

  The export for the service company lists differences with times and codes, in neutral words: «По нашето изчисление се получава друго». The owner sends it.

  Tests: sums, overlapping causes, a farm-wide network fault, reclassification, summer-time days, negative prices, a contract change in mid-month, no definition typed, each role and another company on every route. Do not calculate a penalty in money unless the owner typed the rule. Report the differences from the service company's own figure."
- **Done when:**
  - For three pilot months the categories add up exactly to all turbine hours.
  - The app's availability under the contract's definition differs from the service company's figure only by periods that are listed.
  - A curtailment from 5.8 is never counted as a turbine fault.
  - Months with missing data show a range.
  - The pilot's manager finds last month's availability under the contract from the plant page and changes one cause without help.

#### 8.4 Wind duties and site conditions (S)
- **Why:** A wind farm lives with conditions written in its own permits: night noise modes, shadow stops, bird and bat stops, aviation lights, monitoring reports. Each costs energy, and each may be inspected. Many older farms also reach the end of their purchase term and must decide about renewal.
- **Source:** the duty engine (4.1), documents (4.3), 8.1 to 8.3; `agri-saas: src/app-layer/jobs/deadline-monitor.ts` (pattern).
- **Build:**
  - `SiteCondition`: type, turbines, season, hours or sun-based window, wind, temperature or rain limits, required action, reporting duty, **the permit and the page it was typed from**, status (`DRAFT`, `CONFIRMED`).
  - `SiteConditionCheck`: from SCADA, periods in which the condition applied, was kept, was not kept, or cannot be judged; energy given up.
  - **No second duty rule.** D-01, D-02, D-13 and D-14 of 4.1 apply to every technology. This step checks that they evaluate for a wind plant and adds none of them.
  - Two new `DeadlineSource`s for 4.2. The end of the preferential purchase term, from the contract end date in `PlantRegime` (2.1), marked "from a contract", steps 60, 30 and 7; it serves solar plants too. Reports that one permit asks for, from its `SiteCondition`, marked "from a permit", steps 14, 3 and 0. Neither is a `DutyRule`: the date stands in the plant's own paper.
  - Page «Подновяване»: facts of the plant beside the rules of чл. 26а, with no recommendation.
- **Law:**
  - ЗЕВИ чл. 31, ал. 2, т. 2 (verified in the text): 12-year purchase term for wind, against 20 for solar, with shorter terms for later plants. The end date always comes from the plant's own contract.
  - ЗЕВИ чл. 26а (verified in the text): renewal without more installed capacity needs only notice to the operator. Up to 50% more is handled with priority: opinion in one month, no preliminary contract, no guarantee when the connected capacity stays. Ал. 3, which waives environmental procedures, is **for solar only**; for wind ал. 4 limits them to the additional impact.
  - ЗЕВИ чл. 53, ал. 2 (verified in the text): production information, already the rules D-01 and D-02 of 4.1, for wind as for solar.
  - Distance to settlements, noise limits and aviation marking are (unverified). The app shows only what the plant's own permits say.
- **Prompt:** "Build wind duties and site conditions in `energent-web` and `energent-ios`. Read 2.1, 4.1 to 4.3, 8.1 and 8.3 with their code, and the wind rows of Annex A with their verification status.

  Add `SiteCondition` and `SiteConditionCheck` as in 8.4. A condition starts as a draft and needs the document, the page and a second look before it is confirmed. Only confirmed conditions are checked. Ship no preset limits for noise, birds, bats, shadow or lights, and no list of 'usual' values: each comes from the plant's own decision by the environmental inspectorate or another authority.

  Calculate sunrise and sunset windows from the turbine's position, for the date and in UTC, and show them in Europe/Sofia. Test nights that cross midnight and both summer-time days. A condition with a wind or temperature limit is judged only when that signal exists; otherwise say «Не може да се прецени» and why.

  A result says what the data show: «Спряна в 52 от 54 периода, в които условието е важало». It never says that the plant complied or broke the law. Results are visible to OWNER and ADMIN only and are not sent to anyone. Feed the lost energy to 8.3 under «Условие в разрешително».

  Add no row to `DutyRule`: D-01, D-02, D-13 and D-14 already apply to wind, so only prove that they do. Register the two deadline sources of 8.4: the end of the purchase term from the plant's own contract and the reports its permits ask for. The renewal page shows чл. 26а, says that ал. 3 is for solar only, and tells the user to ask an adviser.

  Tests: seasons across the new year, a condition for two of ten turbines, missing rain signal, a draft that changes nothing, a wind plant that never sees solar-only text, wind plants of 30 and 450 kW with exactly one duty per article and period, one item for the end of a purchase term. Do not state a legal distance or noise limit. Report which permits the pilot has and which conditions could not be expressed."
- **Done when:**
  - Every condition in the pilot's permits is entered, or listed as not expressible.
  - A stop for bats appears as «Условие в разрешително» and not as «Повреда».
  - No screen shows a setback, noise or lighting value that does not come from the plant's own document.
  - The renewal page treats чл. 26а, ал. 3 as solar only.
  - A wind plant has exactly one duty per article and period, and one set of reminders for each.

#### 8.5 Direct connections and manufacturer data requests (L)
- **Why:** Monthly files are enough for a report and too slow for an alarm. Owners often hear that turbine data belong to the maker. Since 12 September 2025 EU law gives the user of a connected product a claim to its data.
- **Source:**
  - 5.1 (adapter contract), 5.4 (`VendorDataRequest`, its letter and statuses), 5.6 (alarms; it defines "turbine stopped", built here). node-opcua (MIT) for OPC UA; `modbus-serial` (ISC, Annex C.6) for Modbus, built without any write function. Read both licences again at the pinned version.
  - lib60870, libiec61850 and c104 are GPL and are not used. A farm that speaks only IEC 60870-5-104 or IEC 61850 is connected through its SCADA supplier's OPC UA, Modbus or file export.
  - Greenbyte (Power Factors) offers an interface with permissions per signal to its customers (unverified). Build it only when an owner with an account supplies key and documentation.
- **Build:**
  - Path A, scheduled files: the SCADA contractor's script sends files over HTTPS with a token per plant, or the server collects them by SFTP from an allowed host with a pinned host key.
  - Path B, `scada-reader`: a small container on the farm's side that reads OPC UA or Modbus and sends values outward over HTTPS. It has no code that writes and opens no incoming port. The gateway of 11.3 may build on it.
  - Path C, the owner's existing monitoring platform.
  - Ten-minute values from any path go to `ScadaInterval` (8.1). Only live readings for alarms and the live screen go through 5.1 to `TelemetryPoint`, in integer units (wind speed in cm/s).
  - `docs/pilots/wind-connection.md`: the question list for the SCADA contractor and an empty recording form. The owner makes the call.
  - **Alarm «Турбината спря»**, exactly as 5.6 defines it: power at or below zero for a set time, a state code that is not planned service, curtailment, price stop, permit stop or storm stop, and either two producing neighbours or the turbine's own fresh wind between cut-in and cut-out. An unknown code does not silence it. After a storm the wind first stays below the restart speed. One cause makes one alarm for the farm, and a standing farm counts as "plant stopped" for quiet hours. The live screen then tells a calm («Не произвежда») from a stop («Спряла»), and the notice that stopped turbines are not watched goes away for that farm.
  - Data requests: `VendorDataRequest` of 5.4 is reused and widened by the list of turbines, the signals wanted and the end of the agreed purpose. No second model.
- **Law:** Regulation (EU) 2023/2854 (verified in the text):
  - Art. 2(12): the user can be a company that owns, rents or leases the product.
  - Art. 4(1): readily available data on request, free for the user, in a common machine-readable format, in real time where feasible. Art. 5(1): the same to a third party named by the user. Art. 9: the holder may ask **the recipient** for reasonable compensation, for small and medium recipients no more than cost.
  - Art. 6 binds us as recipient: only the agreed purpose, erase when no longer needed, no competing product. Art. 7(1) exempts micro and small makers.
  - It gives no right to control a turbine. The Bulgarian authority for complaints was not found (unverified).
- **Prompt:** "Build direct wind connections and data requests in `energent-web` and `energent-ios`. Read 5.1, 5.4, 5.6, 8.1 and 8.3 with their code, `docs/adr/`, Annex C on protocols, and the Data Act rows of Annex A. Read the contractor's answers in `docs/pilots/wind-connection.md` and build only the path they accept. If there are none, write the question list and the empty form, build only the shared part (data requests, storage, the alarm on synthetic data), and stop. Never fill in an answer you did not receive.

  Path A: an HTTPS endpoint with one hashed token per plant, limits on size and rate, and the importer of 8.1 behind it. SFTP only from approved hosts, with a pinned host key and no private addresses.

  Path B: `scada-reader`, a container with a signal list, a buffer for at least seven days and an outbound HTTPS connection. OPC UA uses node-opcua with signed and encrypted sessions, a certificate trusted by hand and a read-only user. Modbus uses `modbus-serial` and only the read functions. No write call is imported, a guard scans for them, and a test against a simulator records every function code sent.

  Store ten-minute values in `ScadaInterval` and only live readings in `TelemetryPoint`. Mark source and quality. When the connection drops, show the age; the buffer fills the gap without duplicates.

  Build the alarm of 5.6 for a stopped turbine with every condition written there. With neither producing neighbours nor a wind value it raises nothing, and the page says that this turbine cannot be watched.

  Extend `VendorDataRequest` of 5.4 with the turbine list and the signals wanted. The letter uses the text approved in 0.5; the owner sends it. Claim no deadline that the law does not state, and do not call a refusal illegal.

  Before accepting data from a holder, show our duties under Art. 6 and record purpose and end date. Erase on request.

  Tests: token of another plant, replay, server-side request forgery, certificate change, seven-day outage, simulator write log empty, and for the alarm: calm, storm, permit stop, curtailment, one fault, a farm-wide fault, an unknown code, no wind value. Do not use GPL protocol libraries. Report what the answers ruled out."
- **Done when:**
  - One pilot farm delivers values through one path for thirty days, with gaps shown and filled.
  - The simulator log contains read requests only.
  - Over a synthetic year with calms, storms, permit stops and curtailments, only the injected faults raise «Турбината спря», each once.
  - A letter generated for a real turbine model was approved by the adviser and sent by the owner, or the owner decided against it.
  - Ending the agreement erases the data received from the holder and leaves a record that it was done.

**Hardening H8.** Closed in the three parts listed at the top of this phase.
- Time: start and end labels, UTC and local exports, both summer-time days, a clock that drifts, and the 10-minute to 15-minute conversion with energy preserved.
- Money: no amount in the app changes when SCADA data are added, removed or wrong. Only the commercial meter and prices feed Phases 3 and 4.
- Completeness: categories add up to all turbine hours for every published month; missing data never raise availability.
- Alarm: a calm day, a storm stop with its restart, a permit stop, a price stop, planned service and a real fault. Only the fault alarms, once, also when it stands the whole farm; a turbine without neighbours and without a wind value says that it cannot be watched.
- Curves: order of sources, versions, density correction against hand-calculated cases, no fitted curve from too little data.
- Python service: no network, no credentials, bounded time and memory, refused oversized input, pinned versions, and a licence scan that fails on GPL packages including indirect ones.
- Import: ZIP bomb, 5 GB file, mixed encodings, formula cells, a file from another farm, a million duplicate rows.
- Read-only proof for OPC UA and Modbus by code scan and by recorded traffic, in the image that ships. Connection security: stolen token, replayed file, changed host key, changed OPC UA certificate, internal address as SFTP host.
- Tenancy: two companies with the same turbine model, status codes and file names; a service firm that works for both. The web upload page and the availability page refuse every role that 8.1 and 8.3 do not name.
- Words: every screen, category, export and import error is Bulgarian by default. No claim of conformity with IEC 61400, no legal distance or noise limit, no "maker breaks the law", no compensation promised.
- Load: ten turbines with twenty signals for one year is about 10.5 million rows. Year screens stay fast from daily summaries, and summaries equal the raw data. Retention: the telemetry retention job of 5.1 runs with deletion switched on, and the twelve imported months in `ScadaInterval` are still complete, old versions included.
- Data Act duties: purpose, end date and erasure of holder data tested end to end, backups included in the written procedure.
- Phone: turbine screens at the largest text size, charts with a spoken summary and a table, categories told apart without colour.
- The pilot owner has compared three months with the SCADA system and the service company's report, and signed the list of differences.
- **Prompt H8:** "Run the hardening gate of Phase 8 in `energent-web`, its Python service, the `scada-reader` container and `energent-ios`. Read the earlier files in `docs/hardening/`, 8.1 to 8.5 with their code, as far as built, and every check under H8. State at the top which parts you run (H8a to H8c) and take the bullets that the table names for them, and the common ones. Only those parts are released; prove that the flags of the others are off on the phone and refused by the server.

  Build a synthetic wind farm first: ten turbines, one year, a known curve, known wind, and injected events with exact times: faults, network outages, curtailments, price stops, permit stops, storms, calms, a frozen anemometer, missing days and two clock changes. Because the truth is known, compare each result with it: expected energy, categories, availability, lost energy, lost value and alarms. Write the accepted error for each figure into the test and explain it.

  Then attack, as far as your parts reach. Shift the labels by one period and by one hour. Mix two farms' files. Import in random order and twice. Run `telemetry-retention` with deletion on and count the SCADA rows before and after. Cut the network of the Python service. Send it a million rows and malformed values. Replay a token from another plant. Point the SFTP host at an internal address. Change the OPC UA certificate. Record all traffic between `scada-reader` and a simulator for a day and show that only read functions occur. Run the licence scan on the shipped images, not only on lock files.

  Prove that money is separate: run the Phase 3 comparison before and after deleting all SCADA data and require identical results.

  Repeat the calculations on three real pilot months that the owner supplies; without them, list this check as open. List every difference from the SCADA system and from the service company's report, with its cause. Do not tune rules until the pilot matches and then call it proof: keep one month unseen until the end.

  Record in `docs/hardening/H8.md`: checks, commands, results, commit, error figures, findings, fixes and what could not be tested. Store no real wind-farm data in the repository. A part does not close with an open item unless the owner accepts that item in writing, by name, in the same file."
