# 0008 Read-only and the control ladder

Status: Proposed (2026-12-31)

## Context

- Verified ([Annex A](../annexes/annex-a-law.md), D-12): a producer must obey dispatch orders (ЗЕ чл. 109, ал. 2). Ignoring one costs a company 10,000 to 20,000 лв.
- Verified (D-11, D-15): plants above 200 kW give the network operator real-time data and remote control, and the producer keeps the settings the operator ordered.
- Verified (D-19): a plant on a distribution grid sends its schedule to its own coordinator, unless its contract gives this to the trader. A stop that is not in the schedule can cost money.
- Our reading (P-02): the Data Act gives access to data, not a right to control.
- Unverified ([11.1](../roadmap/phase-11.md)): that owners already limit output in vendor apps, and what the interfaces of Huawei, Sungrow and SMA allow.
- Verified in code (`inflect-compliance`): `src/lib/identity/write-ladder.ts` has the rungs `DISABLED`, `DRY_RUN` and `AUTOMATIC`, and reads an unknown value as `DISABLED`; `src/app-layer/usecases/identity-write-breaker.ts` refuses an unusual batch whole; `external-write-dispatch.ts` beside it sends only writes that were recorded first.

## Options considered

1. **Read only for good.** No risk to a plant or its owner. The owner acts in the vendor's app. Remains possible: it is the answer "no" to O12.
2. **Control together with monitoring (5.1).** Early value. A stolen server secret could then stop plants before any safeguard is proven.
3. **Automatic rules at once.** Helps when nobody watches. A wrong rule repeats its mistake every day.
4. **A ladder with a gate for each rung.** Slower. Chosen.

## Decision

1. **Read only until Phase 11.** `VendorAdapter` has no write method, no control scope is requested and no write endpoint is in the code (5.1, H5). The turbine reader (8.5) and the plant gateway (11.3) read only. Guard tests prove it.
2. **Control may never be built.** The owner decides O12 after H9. "No" cancels 11.1 and 11.2 only, and H11 then proves that no code or credential can write to a plant.
3. **Three rungs:**

| Rung | Where | Who acts | Gate |
|---|---|---|---|
| Advise | 9.2 | A person, outside the app | H9, part H9b |
| Assisted | 11.1 | A person confirms each command | H11, control part, checks for 11.1 |
| Automatic | 11.2 | An owner's rule with limits | H11, control part, with Fleet limit, Rules and Money. 11.2 starts only after at least 20 assisted commands on pilot plants (proposed number), each verified and restored |

4. **One rung at a time.** A plant may stand lower than the app allows, never higher. Inside the third rung a `ControlRule` has its own states `DISABLED`, `DRY_RUN` and `AUTOMATIC`. Only the owner raises it, one step at a time, with a fresh passkey or Face ID. Dry run lasts at least 14 days, with at least five on which the rule would have acted. Owner and admin can lower it at once.
5. **One way to a plant.** Only the control package can write. It has its own `ControlAdapter`, and its own `ControlCredential` with separate consent.
6. **No shortcut.** No command starts from a widget, a notification button, Siri or Shortcuts, the assistant or the public API. No API key has a control scope, and 11.4 tests it. No AI model decides a stop.
7. **An assisted command needs all of these:** a `ControlMandate` in force with the coordinator's written agreement, the control credential, live data younger than five minutes, no `ControlStop`, a place in the plan, a role allowed to control, a fresh step-up, and an expiry. Above 1 MW, or for more than one plant, a second person confirms the same content. The numbers are configuration.
8. **Written first, sent once.** The command is stored before it is sent. A lost answer is `UNKNOWN` and is never resent by itself. The screen says «Изпратено» until measured power proves the change.
9. **The network operator's limit always wins.** The app reads the present limit first. A lower one that is not ours is treated as the operator's: the app refuses, and never raises it.
10. **Every limit comes back.** Restore goes only to the value we read, and only if the plant still shows ours. The stop switch and a lapsed plan halt new commands, never a restore. A failed restore alarms a person. A device that keeps the last limit after losing contact is not eligible.
11. **Automatic rules are plain arithmetic** on the net value of 9.2, for one contract version. With prices missing, incomplete or corrected after the plan, there is no action. An unusual plan is refused whole. At each start every condition of point 7 except the confirmation is asked again.
12. **Outside the ladder:** frequency or voltage control, reactive power, services sold to the grid, and protection settings. Commands to turbines need the maker's written procedure.
13. **No coding agent sends to a real plant.** Agents build against a simulator. The owner tests on site with the installer.

## Consequences

- Good: before 11.1 no code of ours can stop a plant, and monitoring and advice are released without that risk. A stolen vendor credential with write rights still could (question 5).
- Bad: in a negative-price hour the owner still acts in another app or calls the trader.
- Bad: control needs signed papers, a coordinator's agreement and, for some plants, a second person.
- 0.4 asks vendors for read-only rights. 5.8 records price stops as `OWN_PRICE_DECISION`, and 11.1 writes there too.
- 9.2 never words advice as an instruction to stop. 10.6 refuses requests to start, stop or limit a plant.

## What would change this decision

- O12 answered "no": the ladder ends at the first rung.
- A written legal answer that a producer's app may not limit output, or that a coordinator must do it.
- Pilot results in which limiting does not pay after imbalance cost.

## Open questions

1. **Which parts of H9 must close before 11.1?** Phase 9 reads "H9" as H9a to H9e, so control would also wait for the cash-flow and battery parts. Recommendation: H9b (forecast and advice) and H9d (schedules).
2. **Which roles may confirm a command?** 11.1 names none. Recommendation: owner and administrator, never a technician, partner or guest.
3. **A company of one person with a plant above 1 MW** has no second person. Recommendation: no command until a second person with the right exists.
4. **The Money check of H11** compares a month of automatic action, but rules stay off in production until that check closes. Recommendation: close it on a month of dry run, then compare the first automatic month on pilot plants.
5. **A vendor without a read-only choice.** 5.3 accepts it with a note to the owner; H11 calls a read credential that can write a finding. Recommendation: the product owner accepts it in writing for each vendor.
