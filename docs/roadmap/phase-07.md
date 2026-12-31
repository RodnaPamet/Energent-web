## Phase 7: Maintenance and field work

**Goal.** The owner knows what stands at each plant, who has to do what, and what was done. A technician opens one screen, finds today's work, does it without a signal and hands in photos and measurements. When something is stolen, burnt or broken by hail, the evidence for the insurer is already in order.

**Depends on.** 6.1 to 6.4 (the first release of Phase 6: tasks, their screens, templates and clocks), 1.2 and 1.4 (roles, outbox), 2.1 (plants), 3.8 («Месечна справка»), 4.1 to 4.3 (duties, reminders, documents), 5.1 (`Device`). Work orders raised by alarms need 5.6, and lost-energy estimates need 5.7. Until those two exist, orders are entered by hand and a loss is shown as «не е изчислено».

**If Phase 6 stopped after 6.4.** This phase still works. 6.6 (`CostEntry`), 6.7 (guests) and 6.8 (the handover to the plant, where 7.1 and 7.4 add their parts to the finish) add to it. 7.1, 7.2, 7.4 and 7.5 each say what is left out until then. Nothing is built twice or as a stand-in.

**First release.** 7.1, 7.2 and 7.3: the register, the work orders and the technician's app. 7.4 to 7.7 follow, each when its part of the gate is closed.

**The gate in parts.** H7 closes in four parts, each with its own section in `docs/hardening/H7.md` and its own flag, off in production until the part is closed. Closing one part releases only that part. The checks are named by their first words.

| Part | Releases | Needs from outside first | Checks of Hardening H7, besides the common ones |
|---|---|---|---|
| H7a | 7.1, 7.2, 7.3 | O13 settled; the filled trial form of 7.3 | One list, Outbox, Photos, A shared phone, Finish of a project (equipment) |
| H7b | 7.4, 7.5 | The reviews of the starter checklists. A starter without one is released as «Предложение» | Outbox (its kinds), Reminders (certificates), Finish of a project (plans), Completed checklist runs |
| H7c | 7.6 | Comments of an insurer or broker on the sample pack | Outbox (its kinds), Reminders (policy, notice, cyber), Evidence originals |
| H7d | 7.7 | Nothing for tables and pack. For the electrical checks the engineer's review; without it they stay off | Completed checklist runs and issued as-built versions (the versions), Electrical results |

Common to every part, for what it releases: Two companies, The technician walk, Files, Law on screens, Push and logs, Accessibility.

**One list of tasks.** Repairs, planned service, project steps and defects are all `WorkItem` from 6.1, with its numbers, comments, history, photos and visibility rule. This phase adds service facts, equipment, checklists and evidence to them. It creates no second task, comment or cost table.

**Not in this phase.** No commands to equipment. No drawing editor; 6.9 C holds that decision (O22). No payroll, no fleet tracking, no purchase orders. No marketplace for installers or insurers (10.5). No statement by the app that an installation is safe or meets a standard.

#### 7.1 Equipment register (M)
- **Why:** Warranty claims, insurance claims, battery passports and network-operator notices all start with a serial number and a date. Owners keep these in installer folders. The best moment to collect them is the delivery, and that is during a project, before the plant exists. A replacement can also start a legal clock or cost part of a preferential price, and many owners do not know it.
- **Source:**
  - `agri-saas: prisma/schema/assets.prisma` (adapt: numbered assets, serial, purchase, service history), `src/app-layer/usecases/asset.ts` and `asset-maintenance.ts` (adapt).
  - `agri-saas: prisma/schema/inventory.prisma` and `agrent-ios: Agrent/Inventory/StockCount.swift` (pattern only: spare parts need a much smaller model).
  - `inflect-compliance: src/lib/tabular/`, in the server since 2.5 and run through its `runTableReader`, and `agrent-ios: Agrent/Tables/TableImport.swift` (port) for equipment lists; `inflect-compliance: src/lib/pm/electrical/equipment.ts` (pattern: typed values per kind, CSV rows refused by name).
- **Build:**
  - `Equipment`: a tree inside one plant **or** one project, never both (database check). An item delivered for a project belongs to the project until it is put in place. Kinds: `INVERTER`, `TURBINE`, `TRANSFORMER`, `SWITCHGEAR`, `METER`, `BATTERY`, `MODULE_BATCH`, `STRING`, `COMBINER_BOX`, `PROTECTION_RELAY`, `LOGGER`, `WEATHER_SENSOR`, `CABLE_ROUTE`, `FENCE`, `CAMERA`, `OTHER`. Common fields: manufacturer, model, serial number, firmware, delivered on, installed on, warranty until, warranty document, status.
  - Module batches hold count, power, importer or producer and the date placed on the market. A battery names its `StorageUnit` and holds the passport reference.
  - `EquipmentDeviceLink`: dated link to a `Device` from 5.1. `EquipmentReplacement`: old item, new item, date, reason, planned or after a failure. `WorkItemEquipment`: a task concerns any number of items, and a swap concerns two.
  - When a swap removes panels, the app asks «Кой прие старите панели? Добавете документа за предаването.» and files the paper as a `Document` (D-30).
  - `SparePart` and `StockMovement` (received, used on a task, counted).
  - **A part in the finish of 6.8.** The preview lists the project's items that move to the plant, those without a serial number as «без сериен номер», and warranties without a date as «срокът не е въведен». Neither stops the finish. In a project given up, or one that makes no plant, items stay with the project as not installed.
  - **Without 6.8** items are entered at a plant only, because nothing would move them there from a project. The table keeps its project side, unused. Whoever builds 6.8 later adds this part and opens the entry in projects.
  - Routes and screens: tree per plant and per project, equipment page (facts, documents, tasks, alarms), add by barcode or QR scan, spreadsheet import with a preview, printable labels.
- **Law** (read in the texts consolidated to 17.11.2026 unless marked):
  - Наредба № 6, чл. 76 (D-14): updated technical data go to the network operator no later than one month before a planned change, and within three days when the change follows a failure or repair. Чл. 67 (D-13): written notice within 14 days when the conditions of the connection change. Both rules exist since 4.1.
  - ЗЕВИ чл. 26а, ал. 1: modernisation that does not raise total installed capacity needs no connection procedure, but the operator is notified. ЗЕВИ чл. 26б: panels, turbines or a battery added behind an unchanged connected capacity need an additional agreement, 30 days and no guarantee. That is a project of 6.3 with the clocks of 6.4, not a repair.
  - ЗЕВИ чл. 31, ал. 14 (D-24): after a commissioned reconstruction or modernisation a solar plant keeps the preferential price, or the premium (ПЗР named in Annex A.2), only up to 90% of the net specific production set for the old capacity; other technologies up to the full figure. Whether a like-for-like swap of failed equipment counts is open (Q-21).
  - Наредба за излязлото от употреба ЕЕО, as amended by ПМС № 371/2026 (ДВ, бр. 118/2026): producer responsibility covers panels placed on the market from 13 August 2012, and holders of non-household waste have duties of their own (чл. 11, ал. 4). This is why the batch date and importer matter, and why a swap asks for the handover paper (D-30). The app gives no date and no verdict on who pays.
  - Regulation (EU) 2023/1542, Art. 77: battery passport from 18 February 2027 for industrial batteries above 2 kWh.
- **Prompt:** "Build the equipment register in `energent-web` and `energent-ios`. Read 2.1, 4.1, 5.1, 6.1 and, if built, 6.8 with their code, the files under Source of 7.1, and D-13, D-14, D-24, D-30 and Q-21 in Annex A.

  Add `Equipment` as a tree within one plant or one project; the database requires exactly one of them. A parent belongs to the same one; loops are refused in the usecase and by a database check. Kind-specific fields live in one typed Zod schema per kind. Two items of a company cannot share manufacturer and serial number unless one is retired.

  Never overwrite a serial number to record a swap. `replaceEquipment` retires the old item, puts the new one in its place at the plant (also when it came from a project), moves the `Device` link from that date and stores an `EquipmentReplacement`; it may be called from a task. A typing error is a separate, audited correction.

  For a planned change or a replacement ask what changes: power, type, protection settings or nothing technical. If something technical does, call `recordDutyEvent` of 4.1 for чл. 76 or чл. 67; write no second rule. If the plant's regime is `PREFERENTIAL` or `PREMIUM`, show the warning of D-24 before the work and again at the swap, offer a prepared question to the final supplier, or to ФСЕС for a premium, and change no regime. Say that a like-for-like swap is an open question. If capacity is added, point to a project of 6.3. When a swap removes panels, show D-30 and ask for the handover paper as a `Document`, with no date and no verdict on who pays.

  Register one part in the finish of 6.8, with preview and apply. If 6.8 is not built, follow 'Without 6.8' and list the part as open. Add spare parts; the balance is the sum of movements. Add spreadsheet import through `runTableReader` of 2.5 that lists each refused row with its reason. Labels carry an opaque id.

  On the phone: tree, page, scan to add, scan to open.

  Tests: loops, two companies, a plant and a project at once, double replacement, duty dates across a month end, the warning for a preferential and a premium plant and its absence for a market plant, a panel swap, a finish pressed twice, 3,000 rows, a stranger's scan. Do not say that a battery is compliant. Report fields that real folders contain and we lack."
- **Done when:**
  - A real plant folder from an 0.2 interview can be entered completely, and the missing fields are listed.
  - With 6.8 built, items scanned at delivery, before the plant exists, stand in its tree after «Завърши проекта», once, also when it was pressed twice.
  - A swapped inverter keeps its history, and energy data continue under the new item from the right date.
  - A planned change and a failure repair produce the two different deadlines of чл. 76, and a plant with a preferential price or a premium shows the warning of D-24 before the work and at the swap.
  - A swap of panels asks who took the old ones, and the handover paper opens from the swap.
  - A scanned label opens the item for a member and shows nothing to anybody else.

#### 7.2 Work orders (S)
- **Why:** An alarm is worth something only when a named person fixes the cause. Owners with several plants use phone calls and chat groups, so nobody can say later when the fault was reported or what it cost. The task, its number, person, dates, comments and history exist since 6.1. What is missing are the facts of service.
- **Source:**
  - Our own 6.1 and 6.2. The trial migration of H6 (check 13) shows the shape.
  - `inflect-compliance: docs/pm/work-items.md` (read: which rules a task's status change must keep).
  - Atlas CMMS is AGPL: compare its public feature list if useful, copy nothing.
- **Build:**
  - `WorkOrder`, one-to-one with a `WorkItem` that has a plant: kind (`REPAIR`, `PLANNED`, `INSPECTION`, `CLEANING`, `VEGETATION`, `OTHER`), alarm, agreed visit window, stop window (production stopped from, to), cause, action taken, labour minutes, under warranty yes or no. **No column of `WorkItem` changes.** Status, person, days, comments and history stay in 6.1. Photos are `Document`s on the task, parts are `StockMovement`s, costs are `CostEntry` rows.
  - **Without 6.6** a work order shows no cost at all and has no field for one. Entries made after 6.6 is built can name older orders too. **Without 6.7** only colleagues and the partner firms of 1.2 can be assigned.
  - A defect that came out of a project (6.8), or any task with a plant, becomes a work order by adding this row; the number stays.
  - Closing a task that has this row asks for cause, action taken and whether production was stopped. Other tasks close as in 6.1.
  - An alarm offers «Създай задача». That sets the alarm to `ACKNOWLEDGED`, which stops its escalation. Only 5.6 resolves an alarm, when the condition ends. One alarm has at most one open work order, and the same alarm raised again on that device while the order is open is linked to it.
  - A technician sees assigned tasks, as in 6.1. A company setting, **off by default**, also shows its own technicians the unassigned work orders, so that they can take one.
  - A standing service firm works through `PartnerAccess` (1.2), limited to named plants and to their work orders and equipment. This sub-phase adds its screens and lets the owner assign a task to one of its people. A firm that helps in one project only is a guest of 6.7.
  - A new section «Дневник на дейностите» in «Месечна справка» (3.8), which has none until now: orders closed in the month, with equipment, cause, action taken and stop window. No costs and no names of technicians.
  - Overdue and unassigned work orders stand in «Изисква внимание» on «Начало» (1.5). A work order and its task are one line, never two, and nobody sees there an order they may not open.
  - **Plan row** in the table of 4.7, "Work orders". Free: no. Paid: yes. Lapsed: existing ones can be read, exported and closed, no new ones.
- **Law:** none for the work order itself. A stop caused by the owner's own work is recorded apart from a curtailment by the operator (5.8), because only the second can matter for compensation under the access contract.
- **Prompt:** "Build work orders in `energent-web` and `energent-ios` on top of the tasks of 6.1. Read 1.5, 3.8, 4.7, 5.6, 5.8, 6.1, 6.2, 7.1 and, if built, 6.6 with their code and the visibility rule of 6.1. If 6.6 is not built, leave cost out completely; make no stand-in.

  Add `WorkOrder` as in 7.2: one new table with a unique `workItemId`, no change to a column of `WorkItem`, and no new table for comments, photos, history or cost. The task must have a plant. Create task and order through the one create function of 6.1, in one transaction and under one idempotency key; also let a person add the order to an existing task.

  From an alarm, the same transaction sets it to `ACKNOWLEDGED` and links the two; one already acknowledged or resolved keeps its state. The same alarm on the same device, raised again while the order is open, links itself to that order. `WorkOrder` keeps a flag `open`, set by a trigger on the task's status, with a partial unique index on the alarm. Reopening an old order while a newer is open answers 409 and names it.

  Extend the status function of 6.1 with the closing questions for tasks that have an order. A stop window is stored in UTC, ends after it starts, and is offered to 5.7 and 5.6 as own work, never written into the curtailment log.

  Permissions stay those of 6.1. The setting `techniciansMayTakeUnassigned`, off by default, adds unassigned work orders for the company's own technicians, never for a partner's; if two take one, one wins. People of a partner firm see only what their `PartnerAccess` names and lose it on the next request after it ends; their open tasks go back to unassigned. Costs reach only the roles of O20. Fill «Изисква внимание» of 1.5 with the overdue and unassigned work orders the person may open; an order and its task give one line.

  Export a plant's work history as CSV with formulas neutralised. Add «Дневник на дейностите» to «Месечна справка» (3.8), stored with its version. Add the row 'Work orders' to the plan table of 4.7 with the three cells of 7.2; `entitlementsOf` decides, no route by itself.

  Tests: the migration, alarm repeats, both settings, two people closing at once, an overdue order on «Начало» once, partner access withdrawn while a screen is open, a technician and a partner calling each money route, a paid, a free and a lapsed company. No chat, payroll or purchase orders. Report every service fact that did not fit."
- **Done when:**
  - The migration adds `WorkOrder` and touches no column of `WorkItem`, and the task lists of 6.2 show project steps and repairs together.
  - An alarm becomes an assigned task in two taps, and its repeats do not create new ones.
  - An overdue or unassigned work order stands once in «Изисква внимание», and leaves it when it is closed.
  - The history of an inverter shows every task, part and photo with dates.
  - A technician or partner account finds no price, contract, statement or cost on any route.
  - «Месечна справка» lists the orders closed in that month, and an issued one does not change afterwards.
  - Each cell of the row "Work orders" in the plan table has a passing test.

#### 7.3 The technician's app, offline (M)
- **Why:** Plants stand in fields with a weak signal, and the work is done with gloves in strong sun. A record that is lost once will not be trusted again. Agrent's machine operator has the same problem, and its one-screen home and outbox are the best starting point we have. That outbox is well tested but has not been proven in the field, so this sub-phase includes a field trial.
- **Source:**
  - `agrent-ios: Agrent/Mechanisator/MechanisatorHomeView.swift` and `MyTasksStore.swift` (adapt).
  - `agrent-ios: Agrent/Core/PendingOperations.swift` and `OutboxStore.swift` (in `CoreKit` since 1.4; extend), `OutboxBanner.swift` (in `DesignKit` since 1.4). The original stores plain JSON, has three kinds of write and no photos. `OfflinePrefetch.swift` in the same folder was not ported, because it fetches fields and crops (pattern only): the prefetch is written here.
  - `agri-saas: docs/offline-outbox-durability.md` (read first: which losses happened and why), `src/lib/upload/ingest.ts` (it changes the bytes: it removes metadata).
  - `agri-saas: src/lib/auth/guard.ts` and `src/lib/auth/session-holds.ts` (pattern: a restricted role confined to an address list, asked at the edge and again beside the database).
  - `agri-saas: src/app-layer/usecases/field-operation.ts` (pattern: a replay of work already applied answers success and changes nothing).
- **Build:**
  - It serves **every task assigned to the person**, a project step as much as a repair, with one set of screens. A project task needs no extra code.
  - Home for `TECHNICIAN`: today, overdue, waiting to be sent. It replaces the plain «Задачи» tab of 6.2. No prices.
  - One route that returns the person's assigned tasks changed since a cursor, and the ids that are no longer theirs: tasks, equipment, access and safety notes, needed papers. Unassigned orders (7.2) are not prefetched, and taking one needs a signal. Checklists join in 7.4.
  - Outbox kinds: status and comment exist since 6.2. New: `task.photo`, `workOrder.finish`, `part.used`. Each declares how it may be replayed and what it must wait for. The set is open: 7.4, 7.5 and 7.6 add their own.
  - **Photos without a signal.** The phone keeps the original, sends it when it can and deletes it only when the server confirms the hash of the bytes it **received**. The server answers with two hashes, received and stored, because it removes position and camera data and the second always differs. It reads the capture time before it removes it, and keeps the claimed time and the time of receipt apart.
  - Two parked states, «Променено от друг човек» and «Отказано от сървъра», each with the reason and a choice.
  - Optional arrival and departure stamp with a position, off until the company turns it on and the person has been informed.
  - `docs/trials/7.3-technician.md`: the trial script and an empty recording form. The owner and two technicians run the trial.
  - Before this starts the owner settles O13 (native Android) with the interviews. If most technicians carry Android phones, the trial needs people with an iPhone and 11.5 moves up.
- **Law:** Location of employees is personal data. Record the date each person was informed, take a position only when they press start or finish, keep it for a limited period, and let the adviser from 0.5 decide on an impact assessment. The Bulgarian rule on monitoring employees in ЗЗЛД is (unverified).
- **Prompt:** "Build the technician's app in `energent-ios`, with its server side in `energent-web`. Read 6.1, 6.2 and 7.2, the outbox in `CoreKit` and its bar in `DesignKit`, and the files under Source of 7.3, `docs/offline-outbox-durability.md` first. If O13 is open in `docs/decisions.md`, stop and ask.

  Confine `TECHNICIAN` on the server with one allow-list of routes, asked at the edge from the session and again from the membership row. A new route is closed to this role until someone adds it. A test walks the route inventory.

  Write the prefetch new; none was ported. It takes every assigned task, of a project or a plant, at launch, on return to the foreground and by pull to refresh, through one route with a cursor. Show when it was last fetched.

  Store each write as one encrypted file whose id is its idempotency key, with its user and company. Another person who signs in on the phone never sends it and never sees its content or count. A status carries the version it was made on; if the state is already the wanted one drop it quietly, otherwise park it as «Променено от друг човек» with both versions shown. A write the server refuses is parked as «Отказано от сървъра» with the reason. A write waits for the one it depends on. Send photos one at a time, resumable. Delete a local photo only after the server confirmed the hash of the received bytes; do not compare with the stored copy.

  Never say «Изпратено» without the server's answer. If the phone removed stored work, say so and list what was lost.

  Buttons are at least 56 points high and readable in direct sun. Voice Control names are in Bulgarian.

  Tests: airplane mode for a whole job, app killed in mid-upload, clock two hours wrong, two companies, a shared phone, membership ended while work waits, a photo whose stored hash differs. Do not track position in the background.

  Prepare the field trial in `docs/trials/7.3-technician.md` and leave its form empty: the owner and two technicians do it. List it as open and never write a result you did not observe. Report which cases only the simulator covered."
- **Done when:**
  - A job with ten photos, a comment and a used part is completed in airplane mode and arrives once, complete, after the signal returns.
  - A project step and a repair are done offline through the same screens.
  - A second person on the same phone cannot see or send the first person's waiting work.
  - The route walk shows that a technician reaches only listed routes.
  - Two technicians have done a day of real work with it, and their own notes are recorded.

#### 7.4 Maintenance plans and checklists (M)
- **Why:** Panel washing, thermography, insulation tests, torque checks and transformer oil have a rhythm. Manufacturers and insurers ask for proof that the work was done. Accepting a finished project needs the same proof. The checklist rules already exist in tested form.
- **Source:**
  - `inflect-compliance: src/lib/pm/checklists/canonical.ts`, `completion.ts`, `content.ts`, `section-gates.ts`, `types.ts` and `src/app-layer/domain/pm/checklist-version.ts` (port: pure logic; this copy is the maintained one). `record-types.ts` in the same folder (adapt): the first files take their types from it; replace the attachment type it imports with our own evidence type and drop what we do not use. Tests: `checklist-version.test.ts` and `record-rules.test.ts` in `tests/unit/pm/checklists/`, without the cases that move a record. Read `inflect-compliance: docs/pm/checklists.md` and `islestone: docs/checklists.md` for the reasons.
  - `inflect-compliance: src/app-layer/usecases/pm/checklist-record.ts` (pattern for the transactions), `prisma/migrations/20270120110000_pm_checklist_records/migration.sql` (pattern for the triggers that freeze a finished run), and the PDF kit of 3.8.
  - Leave out: moving a started record to a newer version, recipient lists, agents.
- **Build:**
  - `Checklist` with numbered, immutable `ChecklistVersion`; sections and checks keep their keys between versions. Check types: passed or failed, number with unit and limits, text, photo. Numbers and texts are new against the source, so its hash domains get a new version.
  - `ChecklistRun` hangs on a `WorkItem`, whatever that task came from: a planned service, a repair, or the acceptance of works in a project. It holds results, notes, evidence and the signature of a named person. Completed runs are frozen by a database trigger. A correction is a new run that names the old one.
  - A failed check that asks for a repair makes a task through the one create function of 6.1. On a work order the new task gets a `WorkOrder` row; on a project task it is a defect in the same project and stage.
  - `MaintenancePlan`: equipment or plant, trigger (calendar interval, energy produced, operating hours, starts), lead time, checklist, and the **source of the interval**: manufacturer document, service contract, engineer's written instruction, insurer's condition or legal act with verification status.
  - Job `maintenance-plan-due` creates one task with its work order per plan and due date.
  - **A part in the finish of 6.8**: plans typed from a maker's manual or a contract in the project's documents, each with its source. Without a source none is made, and none is invented. **Without 6.8** plans are entered by hand at the plant and this part waits; checklists on project tasks work all the same.
  - Starter checklists, each marked «Предложение» until somebody qualified has reviewed it. Solar and electrical: visual inspection, washing, thermography follow-up, string measurements, inverter service, transformer and switchgear, fence and cameras. Wind, shown only for wind plants: blade inspection, bolt torque, gearbox and hydraulic oil, brake and pitch system, lightning protection, service lift and fall-arrest equipment.
  - Offline, on the outbox of 7.3: kinds `checklist.result`, `checklist.sign` and `checklist.complete`, and prefetch of the exact checklist version of every assigned task.
- **Law:** The research did not verify intervals for earthing, insulation and protection tests in the Bulgarian safety rulebooks (unverified). No starter plan therefore carries an interval. A qualified engineer enters it for the plant. ЗЕВИ чл. 21 does not name wind turbines, so wind requirements come from the maker, the service contract and the safety rulebooks (Annex A, W-05). Inspection duties for the lift in the tower were not researched in the law (W-10, unverified): that checklist only records who inspected it and when.
- **Prompt:** "Build maintenance plans and checklists in `energent-web` and `energent-ios`. Read the files under Source of 7.4, and our 6.1, 7.2, 7.3 and, if built, 6.8.

  Port the pure checklist rules with their tests and record them in `PROVENANCE.md`. Keep these properties. Changed content makes a new version, the same content none. A run belongs to one version and one task for good. An empty checklist is never complete. Completion refuses and names each check without an answer, each missing photo, note and signature. Work may go on in a section after an unsigned one, but the run cannot complete; a section is closed until the signature only where the checklist marks it as a safety stop. Only the named person signs, signed in as themselves, over the hash of the results shown; a different hash is refused. A database trigger refuses changes to a completed run; test it with raw SQL. While a photo is still on the phone show «Снимките още се изпращат»; while the server scans it show «Проверяваме снимките» and let the server complete the run.

  Results are `PASSED`, `FAILED` or `NOT_APPLICABLE`. Numeric checks store value, unit and instrument, and compare with limits entered for that check; without limits say «Няма въведена граница», never that the value is good. A failed check that asks for a repair opens one task in the same transaction, through 6.1's create function, as 7.4 describes.

  `maintenance-plan-due` creates one task per plan and due date under a unique key, also after days of downtime. Energy and hour triggers say so when data are missing. A plan without a source for its interval cannot be switched on. Register the plans' part in the finish of 6.8; if that is not built, list the part as open.

  Add the outbox kinds. The first answer to a check carries an idempotency key too, so a resent one is recognised and not refused. Prefetch the checklist version of each assigned task.

  Ship the starters without intervals or limits. Produce a PDF of a completed run with photos, version number and hash.

  Tests: version identity, frozen runs, a failed check sent twice, a run on a project task, results made offline, month-end dates. Prepare an empty review form per starter and list it as open."
- **Done when:**
  - A completed run cannot be changed through the API or by SQL under the application role.
  - A failed check creates exactly one task, online or offline, on a work order and on a project task.
  - Every active plan shows the source of its interval, and finishing a project (6.8) creates no plan without one.
  - A job with a checklist and its photos is completed in airplane mode and arrives once, complete, after the signal returns.
  - A qualified electrical engineer has reviewed the solar and electrical starters in writing, and a wind service company the wind ones. An unreviewed starter still says «Предложение».

#### 7.5 Certificates and safety (S)
- **Why:** Since 17 November 2026 the law says that photovoltaic and storage systems are installed and maintained by qualified people. An owner who hires a firm wants to see the proof before the work, not after an accident.
- **Source:** `agri-saas: src/app-layer/usecases/farm-documents.ts` (adapt); `agrent-ios: Agrent/Documents/DocumentCapture.swift` (in the app since 4.3); 4.1 to 4.3; the outbox of 7.3. Reminders come from the engine of 4.2; `agri-saas: src/app-layer/jobs/expiry-reminder.ts` is not taken.
- **Build:**
  - `Certificate`: holder (a person, or a `Firm` of 6.1), type, number, issuer, issued on, valid until, document, checked by and when. Types: qualification under ЗЕВИ чл. 21, electrical safety group, work at height, medical fitness, liability insurance, instrument calibration, other.
  - `CertificateRequirement` per company: which types a kind of work asks for, and whether a missing one warns or blocks. It is asked for every assigned task: a work order, a project step, a guest of 6.7 and a partner's technician alike. **Without 6.7** there are no guests, and the check runs for colleagues and partners.
  - **One paper, one reminder.** A certificate with a `Document` is one item in «Срокове»: it names the document and takes over that document's item in 4.2, as a filing does with its duty. A certificate without a file (medical fitness) has its own item.
  - `WorkPermit`: short record before risky work: what is switched off, by whom, locked, tested dead, earthed, who gave permission, when it ended.
  - `MeasurementProtocol`: earthing, insulation, protection test, thermography; result document, date, next date from the engineer's instruction.
  - Screens, and who may do what:

| Screen | Where | Who |
|---|---|---|
| «Удостоверения» | page of a person (1.2) and of a firm (6.1) | OWNER and ADMIN add and check; a person adds their own; a partner firm keeps its people's in its own company, shares and withdraws them. TECHNICIAN sees only their own, VIEWER none |
| «Изисквания» | company settings | OWNER and ADMIN; blocking only OWNER |
| «Разрешение за работа» | on the task page | The assignee, OWNER and ADMIN open it; whoever took part closes it. All who see the task read it |
| «Протоколи» | on the plant page, and from a task | OWNER, ADMIN and ACCOUNTANT; a technician from their own task |

  - Outbox kinds `permit.open` and `permit.close`. Without a signal the screen says «Не знаем дали друг вече работи тук. Проверете на място.»
  - A permit is our record of what was done. It replaces no paper that the safety rules ask for.
- **Law:**
  - ЗЕВИ чл. 21, ал. 1 (verified in the text) names biomass equipment, photovoltaics, solar thermal, heat pumps, geothermal systems, storage and charging points. **It does not name wind turbines.** Ал. 2 and 3 tie the qualification to ЗПОО and the profession "Възобновяеми енергийни източници".
  - The electrical safety groups and the tests in the ministry's safety rulebooks are (unverified), and so is what Наредба 8121з-647/2014 asks for the fire safety of a plant (D-35). They are shown as «Изискване на Вашето дружество», not as statements of law, until the adviser confirms them.
- **Prompt:** "Build certificates and safety records in `energent-web` and `energent-ios`. Read 4.1 to 4.3, 6.1, 6.7 (if built), 7.2, 7.3 and 7.4 with their code, `agri-saas: src/app-layer/usecases/farm-documents.ts`, and the qualification and safety rows of Annex A.

  Add `Certificate`, `CertificateRequirement`, `WorkPermit` and `MeasurementProtocol` as in 7.5, with its four screens and the rights in its table. A certificate belongs to a person or a `Firm` and may be shared by a partner firm with the companies it works for; the partner can withdraw it. The app stores what was shown and who checked it. It never says that a certificate is genuine.

  When a task is assigned, of a plant or a project, to a colleague, a partner's technician or a guest, compare the kind of work with the requirements on the day of the work, not today. Default behaviour is a warning that names the missing or expired item. OWNER may choose blocking per type. An override needs a reason and is audited.

  The only requirement shipped as law is ЗЕВИ чл. 21, ал. 1, and only for photovoltaic and storage equipment. For turbines show no such claim. Every other type starts as «Изискване на Вашето дружество» and shows its verification status from the law register.

  Register expiry as a source in the engine of 4.2 with its steps of 60, 30 and 7 days; build no job. A certificate that has a `Document` takes over that document's item. The push names no person. A permit has open and closed states and exactly one open permit per isolation point, which is an item of 7.1 or a typed name. Both acts work offline through `permit.open` and `permit.close`; when two people opened one offline, the first to arrive stands, the second is parked and both are told. A permit cannot be closed by someone who did not take part, except by OWNER with a reason.

  Medical fitness stores only the date and yes or no, never a diagnosis or a scan. Personal numbers are never asked for.

  Tests: expiry on the work day, partner withdrawal, override audit, wind plant without the чл. 21 text, permit opened offline by two people, one certificate with a file giving one set of reminders, each role on each screen. Do not generate safety instructions. Report every requirement whose legal basis is still unverified."
- **Done when:**
  - Assigning a person with an expired certificate shows which one and since when.
  - The чл. 21 text appears for solar and storage work and never for a turbine.
  - No screen presents an unverified safety interval as a legal duty.
  - A withdrawn partner certificate is no longer readable by the client company.
  - One paper gives one line in «Срокове» and one set of reminders.
  - A technician opens and closes a permit from the task page in airplane mode, and it arrives once.

#### 7.6 Incidents, theft, hail and insurance evidence (S)
- **Why:** Press reports describe thefts of up to about 2,000 metres of cable at one plant and hail damage above EUR 3 million for one investor (both unverified, search summaries). Insurers ask for dates, photos, serial numbers and proof of security. That proof is hard to rebuild a week later.
- **Source:**
  - `agri-saas: src/lib/upload/ingest.ts` and `src/lib/images/strip-metadata.ts` (adapt). The existing path **removes** capture time and position from every image. That is right for work photos and wrong for evidence, so incidents need a second, stricter path.
  - `agrent-ios: Agrent/ChatKit/ChatPhoto.swift`, `Agrent/FarmRisk/InsuranceRequestForm.swift` (pattern); `agri-saas: src/lib/pdf/sections.ts` (port).
- **Build:**
  - `Incident`: type (`THEFT`, `VANDALISM`, `HAIL`, `STORM`, `FIRE`, `LIGHTNING`, `GRID_FAULT`, `ACCIDENT`, `CYBER`, `OTHER`), noticed at, assumed period, plant, damaged equipment with counts, description, police and insurer reference numbers.
  - For type `CYBER`: when it was established, when the 72-hour notification was submitted, when it was dealt with. These three times start the periods named under Law. They are the rule D-31 of Annex A, added here to `DutyRule` with the unit hour, and are reported through `recordDutyEvent` (4.1). Reminder steps as in the table of 4.2: for the 24 and 72 hours at once and 6 hours before the end, for the final report 14, 3 and 0 days.
  - The fact "in scope of ЗКС" is a `DutyAnswer` of the company (4.1). It is empty until OWNER or ADMIN records what their adviser answered, with the date. Empty is a question in «Какво липсва», never a "no".
  - `IncidentEvidence`: original file kept encrypted with SHA-256, capture time and position in their own columns, who took it, when it arrived; a cleaned copy for screens.
  - `InsurancePolicy`: insurer, period, cover, and **the notice period and security conditions typed from the policy**. It names its `Document` and takes over that document's item in 4.2, so the end of a policy reminds once.
  - **The notice to the insurer** is a `DeadlineSource` item of 4.2 marked "from a contract", as in 9.3. It runs from `Incident.noticedAt` for the typed length (hours, calendar days or working days), reminds at once, one day before and on the day, and ends when the notice is recorded. It is not a `Duty`: no act stands behind it.
  - What must be done next is a task of 6.1: a repair with its work order (7.2) or, when much is destroyed, a replacement project of 6.3. The incident links to both and holds no steps of its own.
  - Lost energy from 5.7 for the period, marked «Оценка». Weather of the day with its source.
  - Evidence pack: PDF, list of files with hashes, originals in a ZIP. A person downloads and sends it.
- **Law:**
  - The notice period is contractual and comes from the policy. The app shows none until it is typed in.
  - ЗКС (ДВ, бр. 17/2026), чл. 23, ал. 5 (verified in the text): a producer in scope reports a significant cyber incident to СЕРИКС in stages. Early warning: up to 24 hours after the incident is **established**. Notification: up to 72 hours after it is established. Final report: no later than one month **after the 72-hour notification was submitted**, not after the incident. If the incident is not yet dealt with by then, an interim report is due at that date and the final one within one month of dealing with it. СЕРИКС may also ask for an interim report. Most small producers are outside the scope; medium size and group membership decide. Show the timer only when the company's `DutyAnswer` says that it is in scope. When it is empty, a cyber incident says that such a duty may exist, tells the person to ask their adviser and shows no date.
- **Prompt:** "Build incidents and evidence packs in `energent-web` and `energent-ios`. Read 4.1, 4.2, 5.6, 5.7, 6.1, 6.3, 7.1 and 7.3 with their code, D-31 in Annex A, `agri-saas: src/lib/upload/ingest.ts`, and `agri-saas: src/lib/images/strip-metadata.ts`.

  Add `Incident`, `IncidentEvidence` and `InsurancePolicy` as in 7.6. Build a second upload path for evidence only. It scans the file, hashes the received bytes with SHA-256, stores the original encrypted, reads capture time and position into columns, and makes a cleaned copy for screens. The normal photo path keeps removing metadata. Originals are readable by OWNER and ADMIN only, each read is audited, and the original cannot be replaced or edited. Evidence of an open incident cannot be deleted.

  Say where each time comes from: phone clock, file, or server receipt, or that it is missing. Never correct one with another.

  On the phone, «Запиши събитие» takes three steps and works offline: what happened, photos with a guide list per type (overview, damage, serial plate, cut cable end, fence), damaged equipment chosen from the register or counted. Register its outbox kinds. From an incident a person can open a linked repair or replacement project.

  The pack contains what Build lists, the equipment and purchase data chosen by the user, and the linked tasks. Personal data of third parties is left out unless the user ticks it. The server sends the pack to nobody.

  Register the policy's notice period as a `DeadlineSource` item, never as a `Duty`; without a typed period, say «Вижте срока в полицата си». A policy takes over its document's item. Add D-31 to the rule table, with the fact 'in scope of ЗКС' as a `DutyAnswer` that OWNER or ADMIN records with a date. Show the cyber steps only when that answer is yes, and remind with the steps for D-31 in the table of 4.2. The 24 and 72 hours run from when the incident was established, the month from the submission of the 72-hour notification; without that entry show no date. If the incident is still open then, that date is for an interim report and the final one is due a month after it was dealt with.

  Tests: byte-identical originals, an altered file detected, technician refused, offline capture, incident without photos, pack of 200 photos, one policy giving one set of reminders, a notice period in hours and in working days, the scope answer empty, no and yes, cyber dates with a late notification and an incident still open after the month. Do not estimate a claim's value. Prepare a synthetic sample pack and an empty question form for an insurer; the owner asks, so list it as open."
- **Done when:**
  - An original taken from the pack has the hash that the list shows.
  - The same photo sent as an ordinary work photo has no position in it.
  - An incident with ten photos can be recorded without a signal.
  - One insurer or broker has reviewed a sample pack.
  - The law table holds no contract term, and a company without a scope answer sees no cyber date.

#### 7.7 As-built documentation (M)
- **Why:** Banks, buyers and insurers ask for the as-built file, and Наредба № 6, чл. 74 and 75 list a main circuit diagram and equipment data. Many small owners hold a folder of scans. The electrical library in our own code already turns typed values into a string table, a list of materials and an ordered document pack.
- **Source:**
  - `inflect-compliance: src/lib/pm/electrical/` (port the pure part): `spec.ts`, `multi-line.ts`, `equipment.ts`, `tables.ts`, `pack.ts`, `layout.ts`, `array-layout-spec.ts`, and `checks/graph.ts`, `checks/calculations.ts`, `checks/catalogue.ts`, `checks/cores.ts`, `checks/run.ts`. `tables.ts` also needs `src/lib/csv/format-csv.ts`. `pack.ts` takes two names from the canvas schema, which go with the image underlays. Tests: `tests/unit/pm/electrical/` and `tests/helpers/pm-electrical-drawing.ts` (those of ported files); `starter.ts` and `geometry.ts` of the library folder come as test helpers only: `tables.test.ts` and `checks/run.test.ts` build on the first, and the first needs the second. No screen uses them before the diagram. `starter.test.ts`, `pack.test.ts` and the tests of the diagram read canvas records and stay behind; write new cases for the pack with `pm-electrical-drawing.ts`. Bulgarian words: `messages/bg.json`, keys `modules.pm.electrical`.
  - **A correction to make while porting.** `NOMINAL_AC_VOLTAGE` in `checks/calculations.ts` holds 230 and 400 V, and `checks/run.ts` divides every AC voltage drop by it. An inverter with 800 V output gets twice its real drop: 3.3% where about 1.65% is right, so a false warning. The specification has no field for an inverter's AC voltage. Add one.
  - **The generated diagram** (last step, may be left out): `pack-drawing.ts` in the same folder and `src/components/pm/canvas/electrical/symbols.tsx`. They use **no tldraw**. To port them take about ten modules with them: React, `geometry.ts`, `src/lib/pm/canvas/schema.ts` (record types and plain text only), and `src/lib/pm/pdf-draw.ts`; `pack-pdf.ts` adds `pack-words.ts` and `table-words.ts` beside the symbols. The study's trial found two faults: separate inverter inputs share one horizontal line and read as strings in parallel, and ten inverters made one sheet far too wide.
  - **One PDF kit: our own** of 2.6 and 3.8. The source's pack files use the `FONT` constant and the text helpers of another kit; replace them with our `UNICODE_FONT` and our catalogue reader, Bulgarian by default. Do not bring the second kit.
  - The drawing **editor** is 6.9 C. It reuses this library and does not port it again.
  - Read `inflect-compliance: docs/pm/electrical.md` and `islestone: docs/electrical.md` for the limits.
- **Build:**
  - `AsBuiltRecord`, versioned per plant: design basis, inverters with their inputs and AC voltage, strings (module type, modules in series, strings in parallel, fuse, cable), protection, earthing, grid connection. It may be started from a project's documents and equipment.
  - Forms and spreadsheet import that write the library's symbols, conductors and joints without a drawing. The existing diagram is uploaded as PDF or image.
  - `CommissioningMeasurement`: per string open-circuit voltage, short-circuit current and insulation resistance, with instrument, irradiance and temperature. A checklist of 7.4 can fill it.
  - Document pack arranged after clause 4 of IEC 62446-1, with a list of what is missing.
  - Optional: a diagram drawn from the entered values, one overview and one sheet per inverter, on each page «Начертано по въведени данни. Не е инвестиционен проект.»
- **Law:** Наредба № 6, чл. 74, ал. 5, т. 5 and чл. 75, ал. 3 (verified in the text): diagram, transformer, switchgear and protection data belong to the information given to the operator. Чл. 63, ал. 3, т. 2 (verified): during construction the applicant gives as-built drawings and test protocols when the operator asks. IEC 62446-1 is a paid standard: the pack follows its order and claims no conformity.
- **Prompt:** "Build as-built documentation in `energent-web` and `energent-ios`. Read `inflect-compliance: docs/pm/electrical.md` completely, then the library and tests named in 7.7, and our 4.3, 7.1 and 7.4.

  Port the pure library with its tests and add `PROVENANCE.md` rows. A guard test fails if it imports tldraw, React or a canvas module. It works on records: symbols with typed values, conductors, and joints that bind a conductor end to a terminal. Write an adapter that makes them from forms, with stable ids. Show by a test that the forms give the same string table and results as an equal drawing from the ported tests. A cross-section is text from a fixed list ('6'), not a number.

  Correct the AC voltage: add the inverter's output voltage to the specification and use it for the voltage drop. Missing means «Непроверено», never 400 V. Add test cases at 400 and 800 V worked out by hand.

  The words are «В границите», «Предупреждение» and «Непроверено»; English has 'Within limits', 'Warning' and 'Not checked'. Never 'passed', 'safe' or 'compliant'. Keep the fixed notice that results are arithmetic on entered values and that a qualified designer must check the design. A missing value is named. Design temperatures and limits have no defaults.

  Hide all checks behind a flag that stays off until a qualified electrical engineer has compared the formulas with the standards, because they come from secondary literature. Tables and pack do not depend on it.

  The pack is printed with our own PDF kit, in Bulgarian by default. It lists what is missing, includes measurements with their conditions and links the uploaded diagram. Issued versions are immutable. Build the generated diagram last, in its own pull request, and only after separate inputs are drawn apart.

  Limits: 1,500 V DC; nothing is calculated for medium voltage, and behind an own transformer AC drop stays «Непроверено»; no wind symbol, so do not use 'generator' for a turbine. Say so. Build no editor. Prepare the engineer's review form, one row per formula with source and worked example, and ask there why `bifacialFactor` enters no check. Leave it empty and list it as open."
- **Done when:**
  - The ported tests pass, and this sub-phase adds no tldraw package to the lockfile.
  - A real plant's strings entered by form or spreadsheet give a complete string table and pack.
  - The 800 V case gives the drop worked out by hand, and an inverter without a voltage gives «Непроверено».
  - Checks are invisible while the engineer's review is open.
  - The pack states what is missing and claims no conformity.

**Hardening H7.** Closed in the four parts listed at the top of this phase.
- One list: no table, route or screen of this phase holds a second status, comment, photo or cost of a task. The migrations of Phase 7 change no column of `WorkItem`, checked on the migration files.
- Two companies and one partner firm serving both: every new route is tested for reading, writing and guessing ids across companies. A guest of 6.7, if built, sees no equipment, work order or checklist that was not shared.
- The technician walk covers the whole route inventory at both layers, with a session issued before the role was changed, and with the setting for unassigned orders on and off.
- Outbox: the same write sent twice, in the wrong order, after a conflict, after removal from the company, and with the phone's clock two days off. A resent first answer to a check is recognised, not refused.
- Photos: a local copy is deleted only after the received hash is confirmed; a lost answer, a changed byte and a full storage limit each keep it.
- A shared phone: user B sees neither the content nor the number of user A's waiting records.
- Reminders: a certificate, a policy and their documents give one line and one set of reminders each. The insurer's notice comes from the policy, and the law table holds no contract term. The cyber dates appear only after a recorded answer.
- Finish of a project with 7.1 and 7.4 joined (only when 6.8 is built; otherwise record both parts as open): pressed twice from two phones, items without serial numbers, a plan without a source, a project given up. Each item exists once and in one place.
- Evidence originals: byte identity, refused replacement, refused technician access, an audit row per read, a file altered in storage detected. Ordinary photos carry no position, serial or capture data, checked on the stored bytes, for HEIC, JPEG and PNG.
- Completed checklist runs and issued as-built versions refuse change by raw SQL under the application role.
- Files: 200 photos, a decompression bomb, a wrong type, an infected test file. Spreadsheet and CSV output neutralises formula characters; imports refuse 10,000 bad rows without exhausting memory.
- Law on screens: every legal statement has a row in the law register and shows «непроверено» where that is its state. ЗЕВИ чл. 21 is absent for wind. The price warning of D-24 appears for `PREFERENTIAL` and `PREMIUM` plants only, before the work and at the swap, and changes no regime.
- Electrical results: the 400 and 800 V cases, a missing voltage, and no tldraw in the dependency tree unless 6.9 C was chosen; then only in its one file.
- Push and logs: push, logs, analytics and crash reports hold no plant name, position, person or serial number. Location is taken only at start and finish, only when switched on and announced, and old positions are deleted by a job.
- Accessibility: largest text size, VoiceOver and Voice Control in Bulgarian, work with gloves, contrast in direct sun, on the smallest supported iPhone. Every screen, push, PDF and error of the phase is Bulgarian by default, also for a signed-out scan of a label.
- **Prompt H7:** "Run the hardening gate of Phase 7 in `energent-web` and `energent-ios`. Read `docs/hardening/H1.md` to `H6.md`, this phase's sub-phases and every check listed under H7. You are trying to break the phase, not to confirm it. State at the top which parts you run (H7a to H7d) and take the bullets that the table names for them, and the common ones. Only those parts are released; prove that the flags of the others are off on the phone and refused by the server.

  Write missing tests first and run them against the unchanged code. Derive populations from the repository: routes from the route inventory, tables from the Prisma schema, outbox kinds from the Swift enum, upload paths from the callers of the storage module, parts of the project finish from their list. A test that lists items by hand must fail when a new item appears.

  Attack in this order, as far as your parts reach. First, tenancy, the partner firm and the guest. Second, the technician role, with old sessions and direct calls. Third, the outbox: record on the phone, change the same task on the server, kill the app, sign in as another person, return the signal. Fourth, the finish of a project with equipment and plans, from two phones, if 6.8 is built. Fifth, evidence: change one byte in storage and open the pack. Sixth, frozen records with raw SQL. Seventh, the checklist and task race: send the same failed check from two phones. Eighth, files that are too large, too many or not what they claim.

  Then read every Bulgarian and English text of the phase. Search for words that promise safety, conformity or an insurance payment, for legal intervals without a verified source, and for English text shown to a Bulgarian user.

  Prepare the second field trial for the release build: two real phones at a plant without a signal, with a task and photos (H7a), a checklist (H7b) or an incident (H7c). The owner and the technicians do it. Do not fill in a result you did not observe; without the filled form this check stays open.

  Record in `docs/hardening/H7.md`: each check, the command or steps, the result, the commit, findings with severity, fixes, and what could not be tested and why. Include the outside reviews the table names for your parts, as those people wrote them. A part does not close with an open item unless the owner accepts that item in writing, by name, in the same file."

---
