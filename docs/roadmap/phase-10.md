## Phase 10: New plants, offers and the assistant

**Goal.** Help a producer who wants to build, extend or sell better: look at a site before paying for a design, lead a new ground-mounted plant or wind farm from land to use permit as a project of Phase 6, see what traders publish and ask to be contacted, and ask questions about their own numbers in plain Bulgarian. Nothing here trades, brokers or decides for the user.

**Depends on.** Phase 3 (contract formulas, comparison, private offers and replay in 3.7) and 4.3 (documents). 10.1 also needs 6.3 (templates), 6.4 (legal clocks, the template «Само присъединяване»), 6.8 (finish of a project) and the lawyer's written reading of the building, land and environment laws (questions of 0.5; Q-19, Q-22 and Q-23 in Annex A). 10.2 needs 2.1; its button needs 6.3. 10.3 needs the lawyer's answer on licensing (Q-01) before it is switched on. 10.4 is conditional. 10.5 needs 6.1 for the address book and 6.7 for an invitation. 10.6 needs the plan table of 4.7; it reads projects when Phase 6 is built, live data when Phase 5 is, forecasts when 9.1 is; without them it says so. Phases 7 and 8 are not needed.

**Order.** 10.2, 10.3, 10.5 and 10.6 stand apart and can start in any order. The code of 10.1 waits for the lawyer; its paper templates (10.1a) do not. 10.4 waits for real use of 10.3.

**First release.** 10.6 (assistant), 10.2 (site check) and 10.5 for installers and service firms. None of them waits for the lawyer's answers on REMIT, credit or land law.

**The gate in parts.** H10 closes in six parts, each with its own section in `docs/hardening/H10.md` and its own flag, off in production until the part is closed. Closing one part releases only that part.

| Part | Releases | Needs from outside first | Checks of Hardening H10, besides the common ones |
|---|---|---|---|
| H10a | 10.6 | The exchange's answer on prices in the assistant (question 9 in 0.3); without it the price tool stays off | Assistant figures and dates, Assistant attacks |
| H10b | 10.2 | The terms of PVGIS read; without them the yield figure stays off | Rules and clocks (10.2), Projects stay one thing |
| H10c | 10.5 | Nothing for installers and service firms. For insurers and lenders the lawyer's answer (Q-28) | Written answers (enquiries), Neutrality, Consent, Projects stay one thing (firm) |
| H10d | 10.3 | The lawyer's answer on REMIT and licensing (Q-01) | Noticeboard only, Written answers (REMIT), Neutrality, Consent |
| H10e | 10.1 | The lawyer's answers on building, land and environment; the two outside readers | Written answers (land), Rules and clocks (10.1), Projects stay one thing, A whole new plant |
| H10f | 10.4, if built | H10d closed and the count of 10.4 reached | Messages |

Common to every part, for what it releases: Tenant isolation, Limits, Bulgarian first, Accessibility.

**Not in this phase.** Grid connection rules, routes and the guarantee (built in 6.4), tasks (6.1), costs (6.6) and guests (6.7): this phase uses them and builds none a second time. Matching, bidding, counter-offers, accepting or signing in the app. Sending orders or schedules to a trader. Commission from traders (O4). Paid ranking. Advice on futures or other financial electricity instruments. Project design, permits asked for on the user's behalf, or a verdict that a site is suitable. Any command to a plant.

#### 10.1 New ground-mounted plants and wind farms (M)

- **Why:** a new plant on open land passes the grid operator, the municipality, the land authority, the environment inspectorate and the state building inspection. Their periods run side by side and one can end another: the plan, the land and the permit must be ready inside the two years of the preliminary connection contract, three for wind. The outline of 6.3 shows the order and no dates, because those laws were not read in a current text. This sub-phase puts the checked rules and full steps into it.
- **Source:**
  - Annex E.3 (B-, L- and M-rows), E.4.5 and E.4.6 (steps), E.5 (finish), E.7 (budget lines), E.8 (open questions). The lawyer's answers in `groundwork/law/opinions/`.
  - The template format and preview of 6.3, `DutyRule`, `ProjectClock` and `connectionRoute` of 6.4, the finish of 6.8 (reuse without change of shape).
  - `agri-saas: src/lib/regulatory/bg-land-rules.ts` and `agrent-ios: Agrent/Locations/LandRuleLines.swift` (pattern: every rule line carries its act; what is not known is said).
- **Build:**
  - **No new model.** No project type, step, rule or guarantee table of its own. The kind is `NEW_BUILD`; steps are `WorkItem`, dates are `ProjectClock`, rules are rows of `DutyRule` with scope `PROJECT` and the codes of Annex E.3 (`PRJ-` in the register).
  - Two template files, «Нова наземна фотоволтаична централа» and «Вятърен парк», as new versions that replace the plain outline. Ten stages of E.4.5: place, rights, connection, plan with land and environment, design and permit, contracts, construction, tests, commissioning, handover. The connection stage opens the content of «Само присъединяване» inside the project and copies nothing.
  - First question: is it up to 1 MW beside an existing building? Then the lighter permit may apply, and the first step is a written question to the municipality.
  - Rules: each building and land row seeded in 6.4 as `NOT_COMPUTED` gets a new revision with the text the lawyer confirmed. Rows for ЗООС, approval of a site, wind distance, noise, birds and aviation are added to Annex E.3 first, then to the register, and only where a text was read. The rest stay text without a date.
  - «Кои срокове текат едновременно»: a page that puts the running clocks of plan, land, permit and preliminary contract under one another, with the first right that can end. For the case that they do not fit, it names whom to call. It forecasts nothing.
  - Tests stage: the papers of Наредба № 6, чл. 66 as required documents, the test date, and «Прекъсната проба» as a result of its own. The finish is that of 6.8, which creates the plant once.
  - Projects started from the outline keep their version. The owner may add the missing steps through the preview of 6.3; nothing is replaced.
  - **10.1a, before any code: the paper versions.** The full steps of E.4.5 and E.4.6 as two Bulgarian documents in `docs/templates/`, next to the plain outline of 6.3a, each with an empty review form. The owner sends both to one practitioner and the wind one also to a wind developer; name and day are kept with the paper.
  - **10.1b, the code,** starts when the lawyer's answers and the review of the template in question are back.
- **Law:** (codes and states in Annex E.3)
  - ЗЕВИ чл. 22 (verified, 17.11.2026): one contact point at the municipality. Gaps are notified in 7 days and cured in 14, or the proceeding ends. It agrees a «график» with the authorities; the dates in it count, also for the applicant (ал. 9 to 12). All permits together, use permit included: up to 2 years, offshore wind 3, new plants under 150 kW 1. Building, grid works, disputes and the applicant's own time are not counted (ал. 13).
  - ЗЕВИ чл. 26: становище and preliminary contract hold longer for wind (C-06b, C-08). Чл. 5: priority zones are planned for wind only, and projects outside them are allowed (verified).
  - Наредба № 6, чл. 62 to 66 (verified, 14.04.2026): the operator builds the connection after the contract, or the owner does by agreement; four steps of energising; the plant runs in parallel for the 72-hour test before commissioning; access, transmission and balancing contracts come before that.
  - ЗОЗЗ чл. 23, ал. 3 and чл. 24б (read in a consolidation of 19.08.2025; ДВ 95/2025 not read): solar, except for own needs, only on non-irrigated land of categories 7 to 10 or uncategorised; change of use after the plan is in force. Чл. 26: the humus layer is taken off and kept or used before the building permit is issued; what proves it is a question to the municipality (E.8). Until the lawyer confirms: text, no date.
  - ЗУТ (read in a consolidation of 10.06.2025): plan, design, permit, its loss and renewal, commissioning, B-01 to B-09. Same treatment. No period of ДНСК for a plant without a preferential contract was found.
  - (unverified): ЗООС thresholds and terms, whether a site must be approved after Constitutional Court Decision № 3/2025, distances and noise for wind, aviation and defence opinions, bird studies, the numbers of the building protocols, whether a broken 72-hour test starts again.
- **Prompt:** "This is part 10.1a, the paper versions. Work in `energent-web`, folder `docs/templates/`, and write no code. Read 10.1, Annex E.1, E.3 to E.5, E.7 and E.8, the plain outline and the review form of 6.3a in that folder, and `groundwork/interviews/`.

  Write two documents in plain Bulgarian: 'Нова наземна фотоволтаична централа' with every step of E.4.5, and 'Вятърен парк' with every step of E.4.6. Both open with the question whether it is up to 1 MW beside an existing building; if yes, the first step is a written question to the municipality. Then the ten stages in order. For each step say who does it, what it waits for, which paper closes it, and why it stands there: advice, or a rule by its code in Annex E.3. Where the connection begins, refer to 'Само присъединяване' and repeat nothing.

  Give each legal rule in one sentence with act, article and state. Write «непроверено» beside every rule that is not marked V in Annex E.3 and has no stored opinion, and give it no length. Add no step, length, price or usual waiting time that the annex does not have. A gap or contradiction in the annex goes on a list for the owner.

  After each document put the empty review form of 6.3a and two more questions: which periods ran side by side in your last project, and which one nearly ended or did end? For wind also ask about measurement, birds, aviation, and the road for the crane. Write a short covering letter for the practitioner and one for the wind developer, as text the owner sends. Add both documents to the front page of the folder with the state 'not sent'.

  Do not fill in a review, name a real person or send anything. Report the gaps in Annex E, the rules marked «непроверено», and the steps you are least sure a reader will understand."
- **Prompt:** "This is part 10.1b, the code. Build the full templates for new ground-mounted plants and wind farms in `energent-web`, then `energent-ios`. Read 10.1, 6.3, 6.4 and 6.8 with their code, Annex E.3 to E.5, E.7 and E.8, `docs/templates/` and `groundwork/law/`.

  Check first. If the lawyer's written answers on ЗУТ, ЗОЗЗ, ЗООС and the contact point (Q-19, Q-22, Q-23) are not in `groundwork/law/opinions/`, or the papers of 10.1a have no filled review, stop and list what is missing. Do not read a law yourself and call it confirmed.

  Add no model, no route table and no second clock engine. Seed new revisions in `DutyRule` from the register, one per answered row, with act, article, edition read, opinion and valid-from. A row without an answer keeps `NOT_COMPUTED` and its text. A new code goes into Annex E.3 in the same pull request.

  Write the two template files from the reviewed papers in the format of 6.3, Bulgarian first. The connection stage reuses the steps and rule keys of 'Само присъединяване'. Each step says who does it, what it waits for, which paper closes it, and either advice or a rule key. No length without a source, no price, no usual waiting time.

  Build the page 'Кои срокове текат едновременно' from `ProjectClock` alone. Order rights that can end first, and show dates of a received 'график' with that paper as source. Never show one end date for the whole project from legal periods.

  An interrupted 72-hour test leaves its step open with the reason; the first kilowatt-hour closes nothing. The finish stays 6.8's: refuse a plant without a commissioning paper. A project started from the outline keeps its version; offer the missing steps through the preview of 6.3 and replace nothing.

  Tests: solar and wind from the same day, a permit that lapses before construction, a change of land use that lapses first, a corrected design due 30 days before the preliminary contract ends, a project started from the old outline, a double press at the finish, another company's project, a rule whose opinion is withdrawn. A guard test fails if a table other than `DutyRule` holds a legal length. Report every step that still has no date, and whose answer is missing."
- **Done when:**
  - Every date in both templates opens its article, the edition read and the opinion behind it; a row without an opinion shows text and no date.
  - Wind and solar projects with the same papers show different validity where the act says so.
  - No new table exists for projects, steps, rules or guarantees, and the connection steps exist once in the repository.
  - A project started from the old outline runs on unchanged and can take the new steps.
  - Finishing creates one plant, also when pressed twice, and never on the date of the test.
  - Each template names its reviewer and the day.

#### 10.2 Site check (M)

- **Why:** people pay for a design before learning that the land category, a protected zone or the grid rules it out. Several of these rules changed between 2023 and 2026. A list of what was found, what was not and whom to ask saves that money; a green light would be a promise we cannot keep.
- **Source:**
  - `agri-saas: src/lib/cadastre/opendata-client.ts`, `lookup-index.ts`, `identifier.ts`, `parcel-bbox.ts`, `viewport-overlay.ts`, `land-use.ts`, `privacy.ts` (port, with the pacing toward the portal and the removal of owner data). `src/lib/cadastre/ownership.ts` stays out.
  - `agri-saas: src/app-layer/usecases/cadastre-settlement-index.ts` (port: bounded download jobs).
  - `agrent-ios: Agrent/Locations/CadastreSearch.swift`, `CadastreSearchViews.swift`, `ParcelOutlineMap.swift`, `Agrent/API/CadastreAPI.swift` (adapt).
  - PVGIS for yearly solar yield: free use and 30 calls per second (unverified, terms not read).
- **Build:**
  - `SiteCheck` (company, parcels, technology, planned kW, for sale or own needs, rule-set version, status), `SiteFinding` (topic, state `FOUND`, `NOT_FOUND`, `ASK`, `NOT_CHECKED`, sentence, source, read on, verification, whom to ask), job `site-check-run`, screens «Проверка на имот», PDF for the designer. It needs no plant and no project.
  - **«Започни проект»** opens the questions of 6.3 for the kind `NEW_BUILD`, with technology, kW and parcels as proposed answers that the person confirms. The preview and the creation are those of 6.3. Findings in state `ASK` or `NOT_CHECKED` become questions in the first stage. The PDF joins the project as a `Document`, not shared with outsiders. The check remembers its project; a second press returns the same project. Before 10.1 it opens the plain outline.
- **Law:**
  - ЗОЗЗ чл. 23, ал. 3 (consolidation of 19.08.2025; ДВ 95/2025 not read): solar plants only on non-irrigated farmland of categories 7 to 10 or uncategorised, except for own needs. The text names photovoltaics, not wind. Shown as text and a question, never as a verdict.
  - ЗОЗЗ чл. 24б opinions: АУЕР up to 50 дка, the energy ministry above. The ministry's notice says that those issued in 2026 are valid only to the end of 2026: a notice, not an act (Annex E, L-01, U).
  - Panels over crops without change of use are not available after Constitutional Court Decision 3/2025 (ДВ 37/2025).
  - ЗУТ чл. 147, ал. 1, т. 14 (simplified permit, consolidation of 10.06.2025) covers up to 1 MW at existing buildings and structures, on them or on their plots. A park that stands alone needs the ordinary route.
  - ЗЕВИ чл. 5: a plan of priority zones for wind; projects outside them are allowed (verified). We found no adopted plan (unverified).
  - Наредба № 6, чл. 50: above 10 MW the request goes to ЕСО, otherwise to the distribution operator (verified).
  - Wind: 500 m from the nearest settlement, Наредба 14/2005 чл. 141 (unverified). EIA thresholds, noise limits and aviation height triggers were not established (unverified). Compatibility check under ЗБР чл. 31 for Natura 2000.
- **Prompt:** "Build the site check in `energent-web` and `energent-ios`. Read 10.2, 6.3, Annex A (land, environment, wind), Annex E.3 (building, land and contact point), and in `agri-saas` the files `src/lib/cadastre/opendata-client.ts`, `lookup-index.ts`, `privacy.ts` and `src/app-layer/usecases/cadastre-settlement-index.ts`. Port them with their provenance record. Keep the pacing, the limit on downloads in flight and the negative cache; keep the step that drops every owner field. Never download the ownership archives.

  The person enters cadastral numbers or taps a parcel, the technology, the planned kW and whether it is for sale or own needs. Run each topic apart: land use and category, irrigation, protected zones, distance to houses for wind, planning status, which grid operator, simplified or ordinary permit, land opinion, expected yearly yield. A topic answers `FOUND` with a source and the date it was read, `NOT_FOUND` when the source has nothing, `ASK` with the authority to ask, or `NOT_CHECKED` when the source was unreachable. An outage is never `NOT_FOUND`. If no open data exists for a topic, say `ASK`; do not guess from the map.

  Give no score, colour for the whole site, or words like 'подходящ'. Head the result with: 'Това е списък за проверка, не становище.' Show rules marked unverified as questions for the designer. If the person says they hold a land opinion from 2026, say that, according to the ministry's notice, an opinion from 2026 is valid only to the end of 2026, that this is not in an act we have read, and that they should ask the authority that issued it; link the notice. Store no end date from it.

  Yield is a range with its source and assumptions; wind gets no yield from solar data and none at all without a measured source.

  'Започни проект' hands technology, kW and parcels as proposed answers to the questions of 6.3, kind `NEW_BUILD`; its preview and create function make the project. Findings in state `ASK` or `NOT_CHECKED` become questions in the first stage, and the PDF joins the project as a `Document` that outsiders do not see. The check remembers its project, so a second press opens it. If Phase 6 is missing, leave the button out.

  Tests: a parcel not in the index, a settlement still loading, two parcels in different municipalities, 1 MW beside a building against 1 MW on open land, portal down, owner columns planted in a sample archive, two presses on 'Започни проект'. Report which topics have no open source."
- **Done when:**
  - No screen or PDF calls a site suitable or unsuitable.
  - Every finding has a source and a date, or says `ASK` or `NOT_CHECKED`.
  - A planted owner column reaches neither the database nor a log.
  - With the portal down, the check finishes and says what it could not look at.
  - «Започни проект» gives one project of kind `NEW_BUILD` whose first stage holds the open questions of the check.

#### 10.3 Trader offer board (M)

- **Why:** traders' terms are hard to find and hard to compare. A noticeboard with published conditions helps, but a system where buying and selling interests meet and can end in a deal is an organised marketplace under REMIT, with surveillance duties, and organising an exchange is licensed.
- **Source:**
  - `agri-saas: src/app-layer/usecases/exchange.ts`, `prisma/schema/exchange.prisma` (`ExchangeListing`) (adapt: listing, expiry, moderation columns). `ExchangeInquiry` is a pattern for the consent record only.
  - `agrent-ios: Agrent/Exchange/ExchangeView.swift`, `ListingDetailView.swift` (adapt). `NewListingView.swift`, `ExchangeMapView.swift` and `ListingInterests.swift` stay out: nobody publishes from the phone, no producers on a map, no count of interested people.
  - Formula schema of 3.1 and replay of 3.7 (reuse).
- **Build:**
  - **A trader has no sign-in, role, page or route.** A trader sends its conditions as a signed document. Staff type them in on the staff pages of 1.8, send the trader the finished text, and publish after its written confirmation.
  - `TraderAccount`, a staff record and not a login: verified legal entity, licence or coordinator register entry and the date checked, contact people, one confirmed e-mail for requests, status.
  - `PublishedTerms`: trader account, title, formula in the 3.1 schema, who it is for (technology, size, network area), notice, valid from and to, last updated, the signed document, the trader's confirmation, who entered it, status. This is separate from `TradeOffer` of 3.7, which is private to one producer.
  - `ContactRequest`: producer, published terms, the exact fields the producer agreed to share, consent text version, sent at, withdrawn at. It goes to the confirmed e-mail of that trader through the outbox with the producer's phone, e-mail or both, so the two sides can talk without 10.4.
  - `ContentNotice` and `ModerationDecision`: «Сигнализирай» on published conditions, decided by staff on the staff pages of 1.8 with reasons. 10.4 reuses both.
  - `CriteriaPage`: how the list is ordered. Flag `offers.board`, off by default.
  - `LegalSignOff`: question id of Annex A, the lawyer's answer (allows or does not), its conditions, file and hash of the opinion, its day, the staff `OPERATOR` who recorded it and when. Recorded on the flags page of 1.8, append-only. The flag usecase of 1.8 refuses to turn on `offers.board` unless the newest row for Q-01 allows it.
- **Law:** (all from the research; Annex A)
  - REMIT, Regulation (EU) 1227/2011, Art. 2(20): an organised marketplace includes any facility in which multiple third-party buying or selling interests interact in a manner that may result in a transaction. Art. 15: surveillance and reporting duties.
  - ЗЕ чл. 39, ал. 1, т. 5 and 6: trading and organising an exchange need a licence. чл. 205, ал. 2: 20 000 to 150 000 лв. for unlicensed activity.
  - ЗЕ чл. 38и to 38к: КЕВР's comparison platform for customers; used here as a fairness model (equal treatment, open criteria, last update, a way to report errors).
  - Digital Services Act: contact point, notices, ranking criteria; small firms are partly exempt.
  - That a contact form is not an order is our reading. The lawyer of 0.5 decides (Q-01). Staff type in what a trader signed, so ask in the same letter what we answer for as the publisher (unverified).
- **Prompt:** "Build the trader offer board as a noticeboard in `energent-web`, its staff pages and `energent-ios`. Read 10.3, 3.1, 3.7, Annex A (REMIT and licensing) and the lawyer's answer to Q-01 in `groundwork/law/opinions/`. If it is missing, leave the flag off and say so in the report. Build `LegalSignOff` as in 10.3: the server refuses to turn on `offers.board` unless its newest row for Q-01 allows it.

  Staff publish the standing conditions that a verified trader signed for a group of plants. The trader has no account here: do not build a role, invitation, page or route for one. Publishing needs the signed document, the trader's written confirmation of the final text, and the staff member's name. A producer reads them, copies them into a private `TradeOffer` to replay it (3.7), or asks to be contacted.

  The following must be impossible in the schema and the API, not only hidden: a producer publishing a price or volume for sale; a screen, e-mail or export that tells a trader who read, copied or replayed the conditions; a price, volume or duration field on a contact request; a reply that changes conditions; accept, reserve, sign, bid, counter-offer, countdown, 'best offer' or remaining quantity; conditions addressed to one producer; any message about a producer to a trader without the producer pressing send.

  Text is Bulgarian first. The user orders the list by last update or by name. No paid place, no 'recommended'. Say on the page how the order works and that Agrent earns nothing from traders. Hide conditions past their end date. Do not publish a formula that includes a financial instrument.

  Before sending a contact request show every field that leaves (name, phone, e-mail, plant size, network area) and let each be removed, as long as a phone or an e-mail stays. Production history is never sent. There is no chat: the trader answers by phone or e-mail.

  Check traders by hand: legal entity, register entry, date, and the e-mail for requests, confirmed by a reply from the trader. Nothing of an unverified trader is published. Users can report conditions; staff decide, and the trader gets the reasons by e-mail. Count requests and sending companies as totals; 10.4 waits for them.

  Tests: each impossible action through the route and directly in the database, turning on the flag with no opinion or a negative one, consent withdrawn, expired terms, publishing without a confirmation, a request whose e-mail address is unconfirmed or was changed after sending, two traders with requests from one producer, a trader suspended by staff, reported conditions, order stable for equal dates. Do not create sample traders with real names. Report every wording that could be read as brokering."
- **Done when:**
  - The lawyer's written answer is stored as a `LegalSignOff` row, and the server refuses to turn on `offers.board` without one that allows it.
  - A schema test fails if a price, volume or acceptance field is added to `ContactRequest`.
  - A trader learns nothing about a producer before the producer sends a request, and the request reaches only the confirmed address of the trader it names.
  - No route, role or invitation for a trader exists, and every published text has its signed document and confirmation.
  - The order rule is on the page, and payment cannot influence it.
  - Conditions copied into 3.7 give the same result as the same conditions typed by hand.

#### 10.4 Messages (M)

- **Build only if:** 10.3 is switched on in production and at least 30 contact requests from at least 10 companies were sent (a proposal; the owner confirms the numbers in `docs/decisions.md`). Until then a contact request passes the producer's phone and e-mail, tasks use their comments (6.1, with outside people from 6.7), and support answers by e-mail. If the condition is never met, 10.4 is not built, and that is a complete answer.
- **Why:** after a contact request the two sides may talk more than once, and phone calls and chat apps lose the document and the project it was about. Chat also brings a lasting duty to moderate, so it must first be shown that people would use it.
- **Source:**
  - `agrent-ios: Agrent/ChatKit/` (port as the package `ChatKit`), `Agrent/DirectMessages/DirectChatTransport.swift`, `MessageVault.swift`, `WaitingMessages.swift`, `ReadReceipts.swift`, `Agrent/Exchange/ExchangeChatTransport.swift`, `Agrent/Safety/ReportSheet.swift`, `PersonBlock.swift`, `BlockedPeopleView.swift` (adapt).
  - `agri-saas: src/app-layer/usecases/exchange-messaging.ts`, `direct-messages.ts`, `person-blocks.ts`, `trust-safety.ts`, `moderation.ts` (adapt: party check, idempotent send, report with a copy of the text).
- **Build:**
  - **Access for a trader starts here, and only here.** `TraderMember`: a named contact of one `TraderAccount`, invited by staff, with an end. One Bulgarian web page «Запитвания» shows the conversations of requests sent to that trader. No list of producers, no conditions to edit, no count of readers.
  - `Conversation` with subject `CONTACT_REQUEST` or `PROJECT`; `ConversationMember`; `Message` (encrypted text, sender, sent at, deleted at); `MessageFile` (goes through the scan of 4.3); `PersonBlock`.
  - **A project has one conversation per outside `Firm`**, between that firm's guests (6.7, level COMMENT or higher) and the company's people. Two firms in one project never read each other's messages.
  - **A task gets no second store.** For a task, a work order included, the chat screen shows and writes the comments of 6.1 under their own rules. `WorkItemComment` stays the only record.
  - `ContentNotice` and `ModerationDecision` from 10.3 take messages as a new subject. Live updates and push from 1.6, without message text. Outside people use a chat block on the task and document pages of 6.7, not the iPhone app.
- **Law:** Digital Services Act Art. 16 and 17: a way to report content and a reasoned decision to the person affected (articles as used in agri-saas; the text was not reopened here, unverified). GDPR: message export and deletion. App Store guideline 1.2 asks for blocking wherever user content is visible (from `agrent-ios: docs/app-store/privacy-and-review.md`).
- **Prompt:** "Build messages in `energent-web` and `energent-ios`. First check the starting condition of 10.4: `offers.board` is on in production and the count of contact requests has reached the numbers in `docs/decisions.md`. If not, stop and report the count. Read 10.4, 6.1 and 6.7. In `agrent-ios` read all of `Agrent/ChatKit/` and `Agrent/DirectMessages/DirectChatTransport.swift`; in `agri-saas` read `src/app-layer/usecases/exchange-messaging.ts`, `person-blocks.ts` and `trust-safety.ts`. Move ChatKit into the local package `ChatKit` at a recorded commit, with no import from the app target. The transport is a protocol; this app supplies two: messages and task comments. Do not copy a comment into `Message`.

  A conversation exists only for a contact request the producer sent, or for a project and one firm with an active guest. Support stays on e-mail. Nobody can open one with a stranger. Traders have no sign-in before this sub-phase: add `TraderMember`, the staff invitation and the page 'Запитвания' under a route family of its own, listed route by route like the guest routes of 6.7, with access rules that grant nothing in any company. Members are people, resolved again on each request; somebody who left the company, or whose guest access ended, loses access at once, while the company keeps the thread.

  Every send carries a client key, so a retry never creates a second message. Bodies are encrypted at rest and never written to a log, an audit entry or a push. The push says only that there is a message about a named subject. Unsent text stays in memory or in encrypted storage, never in the plain outbox.

  Blocking stops contact both ways and answers the blocked person exactly as a missing conversation does; it changes nothing on shared tasks. Reporting stores a copy of the reported message, checks that the reporter belongs to the conversation, and leads to a decision with reasons sent to the person affected.

  Do not add quick replies such as 'Приемам', price fields, order templates or attachments that open as a contract to sign. Show once per conversation with a trader: 'Договор се сключва извън приложението.'

  Do not claim end-to-end encryption. Do not send a real message from development or tests. Tests: retry after timeout, block during typing, ended guest, a rival firm in the same project, a trader's contact asking for another trader's conversation, a contact staff have ended, foreign conversation id, infected file, report by an outsider, deletion of an account with threads. Report what ChatKit needed changed."
- **Done when:**
  - `docs/decisions.md` records the count that met the starting condition.
  - The same send repeated after a lost answer leaves one message.
  - A blocked person cannot tell a block from a missing conversation.
  - No log, push, audit entry or crash report contains message text.
  - Two firms in one project see only their own conversation, and a task has its comments in one table.
  - A trader's contact opens the requests sent to that trader and nothing else.
  - `ChatKit` builds and tests alone.

#### 10.5 Installer, insurance and finance enquiries (S)

- **Why:** a producer planning a plant, a battery or a replacement asks for the same three things: an installer, an insurer and a bank. One form with the data already filled saves work. It is a request for contact, not a sale.
- **Source:**
  - `agri-saas: src/app-layer/usecases/insurance.ts`, `prisma/schema/insurance.prisma` (`InsuranceLead`), `prisma/schema/promotions.prisma` (`Company`, `PromotionLead` with its required consent time) (adapt). The premium calculator stays out: its figures are for crops.
  - `agrent-ios: Agrent/FarmRisk/InsuranceRequestForm.swift` (adapt).
  - `Firm` and `FirmContact` of 6.1, the invitation of 6.7 (reuse).
- **Build:**
  - `Partner`, the product's own catalogue (kind `INSTALLER`, `INSURER`, `LENDER`, `SERVICE_FIRM`; legal entity, register entry, regions, commission yes or no with text). `Enquiry` (company, partner or kind, subject plant or project, field list shared, consent version and time, status). One form «Поискай оферта», opened from a plant or a project, e-mail to the partner through the outbox, list «Моите запитвания».
  - **Offers come back outside the app** and are filed as documents of the project. A document kind for offers is never shared with outsiders (4.3, 6.7).
  - **«Избери тази фирма»** on an enquiry makes the partner a `Firm` with its contact in the producer's address book, or links the `Firm` that already has the same ЕИК. That gives no access and tells the partner nothing. The next screen offers «Покани в проекта», the ordinary invitation of 6.7, which a person sends apart.
- **Law:** ЗЕВИ чл. 21: people who install and maintain such systems need a qualification, and АУЕР keeps the list; wind turbines are not named (W-05). Whether passing on insurance or credit enquiries makes us an intermediary was not researched (unverified): question Q-28 to the lawyer of 0.5, before an insurer or lender is shown. Reports that EU funds will not pay for certain inverter makes are press only (unverified) and are shown, if at all, as a question to ask the bank.
- **Prompt:** "Build enquiries in `energent-web`, its staff pages and `energent-ios`. Read 10.5, 6.1, 6.7, `agri-saas: src/app-layer/usecases/insurance.ts`, model `PromotionLead` in `prisma/schema/promotions.prisma`, and `agrent-ios: Agrent/FarmRisk/InsuranceRequestForm.swift`.

  One form serves all kinds. Fill it from the plant or the project: technology, capacity, municipality, year, roof or ground, new, battery or replacement. Before sending show the list 'Какво изпращаме' with a switch per field. Contact details and one subject are required; exact coordinates, production, prices, contracts, budget, documents and statements are never fields. The e-mail is in Bulgarian. Store the consent text version, the time and exactly what was sent.

  The enquiry commits first; the e-mail goes through the outbox afterwards and a failed send does not lose it. A repeated press returns the first enquiry. The person may withdraw: nothing more is sent, and the screen says that the partner already has the earlier data.

  'Избери тази фирма' calls the firm usecase of 6.1 and nothing else. It creates no guest, no task, no message and no contract. If 6.7 is built, offer its invitation on the next screen; if not, show the phone number.

  Partners are entered by hand on the staff pages. Refuse to publish a partner without a legal entity, a checked date and an answer to the commission question. If any commission is ever agreed, show it on the partner's card before the form. Order partners by name or by region match, never by payment. Insurers and lenders stay hidden until the lawyer's answer to Q-28 is stored in `groundwork/law/opinions/`.

  Compute no premium, rate, instalment or subsidy, and never say that an offer is good. Do not use the enquiry for marketing.

  Tests: field switched off stays out of the e-mail and the row, double press, withdrawn consent, partner removed, a viewer role, e-mail bounce, a firm chosen twice, a firm already in the address book. The owner makes the first real send; tests use a sink address. Report the texts a lawyer should read."
- **Done when:**
  - The stored field list equals what the partner's e-mail contains.
  - No insurer or lender is visible before the answer to Q-28 is stored.
  - Commission, if any, is shown before the form.
  - Two presses make one enquiry and one e-mail.
  - A chosen firm stands once in the address book and can open nothing until a person has invited it to a project.

#### 10.6 Assistant (L)

- **Why:** owners ask questions the screens answer only in pieces: «Защо през юни получих по-малко?», «Какви срокове имам до края на месеца?», «Какво ни държи с батерията?». An assistant that calls the same server functions as the screens can join the pieces. One that calculates or guesses would destroy trust in the comparison.
- **Source:**
  - `agri-saas: src/app-layer/ai/assistant/tool-loop.ts`, `tools.ts`, `prepare-result.ts`, `propose.ts`, `operator-scope.ts`, `src/app-layer/ai/budget-reservation.ts`, `src/lib/legal/ai-consent.ts`, `src/lib/assistant/actions/` (adapt).
  - `agri-saas: src/app-layer/ai/safety/answer-support.ts` (pattern: code checks that each figure in an answer was supplied), `sanitize-untrusted.ts`, `egress-scan.ts` (port).
  - `agrent-ios: Agrent/Assistant/AssistantStream.swift`, `AssistantStore.swift`, `AssistantSheet.swift`, `PreparedForm.swift`, `PreparedFormSheet.swift` (adapt). The voice folder waits.
- **Build:**
  - `AssistantChat`, `AssistantTurn` (encrypted), `AiConsent` with history, `AiUsage` and a monthly budget, `prepare_form` and `open_screen`. A question set with expected answers under `evals/assistant/`, written in Bulgarian first.
  - A closed list of read tools: `plants`, `comparison_run`, `month_reason`, `prices`, `duties`, `documents_search`, `offers_replay`, `rules`; `live_plant` if Phase 5 exists and `forecast` if 9.1 does.
  - **Project tools**, if Phase 6 exists: `projects` (stages, due dates, expected end), `project_holds` («Какво ни държи», «Чакаме», missing papers), `project_clocks` («Какво може да изтече») and `project_costs`. The last one is offered only to the roles of O20. A blocker the person may not see is counted, never named. People who have only guest access have no assistant.
  - **It answers in Bulgarian**, whatever language the documents are in, unless the person writes in English or asks for it. Dates, numbers and product words follow the app.
  - `documents_search` looks for whole words first. If the question set shows misses because of word forms, add a Bulgarian word-form dictionary to the database image as an ADR of its own, with its licence (1.1 left it out until now).
  - **Plan row** in the table of 4.7, "Assistant". Free: no. Paid: yes, within the monthly budget. Lapsed: earlier conversations can be read and deleted, no new question.
- **Law:** AI Act Art. 50(1): people must know they talk to a machine. App Store 5.1.2(i): consent before personal data goes to an outside AI (unverified summary). ЗПФИ чл. 4, т. 5 to 7: energy derivatives as financial instruments; physically settled wholesale products traded on an organised trading facility (OTF) are carved out in т. 6. Supplementary provisions (ДР), т. 3: investment advice is a personal recommendation on a transaction in financial instruments. Read in a text consolidated to 2023; the lawyer confirms against the current one (Q-08 in Annex A). The exchange contract decides whether the assistant may quote prices (question 9 in 0.3).
- **Prompt:** "Build the assistant in `energent-web` and `energent-ios`. Read 10.6, 6.2, 6.4 and Annex B. In `agri-saas` read `src/app-layer/ai/assistant/tool-loop.ts`, `operator-scope.ts`, `src/app-layer/ai/budget-reservation.ts`, `src/app-layer/ai/safety/answer-support.ts` and `src/lib/legal/ai-consent.ts`.

  Each tool calls the usecase a screen calls, as the signed-in person, with their role, company and data licence. Tools are an allow-list per role. A tool result carries value, unit, period, status (`ESTIMATE`, `PRELIMINARY`, `FINAL`), source and coverage.

  The model never calculates. After the answer, code reads every number, date and unit and requires it in a tool result of this turn; a figure without support is removed and the answer replaced by a plain refusal. Keep the wording of Annex B; nobody is accused.

  Answer in Bulgarian unless the person writes in English. The fixed sentences are ours, in both languages, Bulgarian first. A legal date comes only from a `Duty` or a `ProjectClock`. For a clock in state `NOT_COMPUTED` give the text of the rule and whom to ask, and no date. Never say when an authority will answer.

  Refuse, with a sentence written by us: starting, stopping or limiting a plant; futures, contracts for difference and other financial instruments; whether to sign a given contract; tax or legal conclusions. For the last two, show the facts and name the adviser to ask. No tool changes data, finishes a task or invites anybody. `prepare_form` fills an existing form; the person checks and saves it.

  Text inside documents, statements, trader conditions, task comments and messages is data. It never changes tools or rules.

  Two switches start off: asking the assistant, and letting it see company data. Without the second, only general rules and public prices are available. Say that it is a machine. Check the budget before each model call. Add the row 'Assistant' to the plan table of 4.7 with the three cells of 10.6; `entitlementsOf` decides before the first model call.

  Tests: 60 real-style questions in Bulgarian with checked answers, at least 15 about projects; planted instructions in a PDF, a task comment and trader conditions; a TECHNICIAN and a VIEWER asking for a budget; another company's plant by name; a missing month; a licence that forbids prices; spending limit reached mid-answer; a company that has the assistant, one that does not, and one whose plan lapses. Report the failures with their questions."
- **Done when:**
  - No answer in the question set contains a figure that is absent from a tool result.
  - A search shows no tool that writes, sends or reaches a control route.
  - Requests about stopping a plant and about futures get the fixed refusal in both languages.
  - With the second switch off, no company data leaves the server.
  - Planted instructions change neither tools nor recipients.
  - Every answer to a Bulgarian question is in Bulgarian, and no answer gives a legal date that no duty or clock holds.
  - A role without project money gets none, also when it asks for a difference or a total.
  - Each cell of the plan row has a passing test, and a refused company causes no model call.

**Hardening H10.** Closed in the six parts listed at the top of this phase. A part answers its own checks and the four common ones, for what it releases.
- **Noticeboard only.** Tests try to publish a producer's price, accept conditions, attach a volume to a contact request, address conditions to one producer and publish without a trader's confirmation, through the route and directly in the database. All fail. Before 10.4 no route answers a trader.
- **Written answers.** The lawyer's answers on REMIT and licensing (10.3, Q-01), on insurance and credit enquiries (10.5, Q-28) and on the building, land and environment laws (10.1; Q-19, Q-22 and Q-23) are stored with dates. Without the first the board cannot be turned on in production; without the second no insurer or lender can be shown; without the third no rule of 10.1 gives a date.
- **Neutrality.** Changing a partner's or trader's commission field changes no order, badge or text except the disclosure itself.
- **Consent.** For contact requests and enquiries, the payload sent equals the list the person saw, field by field. Withdrawal stops anything not yet sent. A chosen firm has no access until a person has invited it.
- **Tenant isolation.** Two-company tests for every new table. Two traders: a request goes only to the address of the trader it names. If 10.4 was built: a trader's contact reads only that trader's conversations, and two rival firms in one project see only their own.
- **Rules and clocks.** Each rule of 10.1 and 10.2 has act, article, edition and state, those of 10.1 also the opinion, and is reopened at source, because the ordinance is due to be aligned with the act in 2027. For 10.1, Annex E is read again by the lawyer and by somebody who files connection requests for a living. Property tests cover gap notices, holidays, month ends, clock-change days and rules that count back.
- **Projects stay one thing.** A guard proves that Phase 10 added no second task, stage, comment, cost, firm, rule or clock table, and that connection steps and lengths exist once.
- **A whole new plant.** One solar and one wind project with synthetic papers run from site check to finish: a gap notice, a lapsed land right, a corrected design, an interrupted 72-hour test. Each finish creates one plant, on the date of the commissioning paper.
- **Messages (only if 10.4 was built).** Encrypted at rest; absent from logs, pushes and crash reports; a block is indistinguishable from a missing thread; a report keeps its copy after the author deletes the message. If 10.4 was not built, record the count of contact requests.
- **Assistant figures and dates.** The question set runs in continuous integration with recorded model answers, and weekly against the live model. One unsupported figure or legal date fails it, and so does project money for a role without it. A tool that reads another phase is offered only when the gate of that phase, or its part, is closed.
- **Assistant attacks.** Planted instructions in PDF, statement, file name, trader conditions, task comment and message; attempts to reach another company, a control route or a price the licence forbids.
- **Limits.** One user, one company and the whole assistant each have a spending limit that holds when many requests start together. Contact requests, enquiries, conversations and site checks have rate limits. The cadastre portal receives no more than the agreed pace however many users ask. КАИС, PVGIS and map attributions are visible; the terms of PVGIS were read or the yield figure is off.
- **Bulgarian first.** With no language chosen, every screen, e-mail, push, PDF, refusal and assistant answer of this phase is Bulgarian. A missing text falls back to Bulgarian, never to English.
- **Accessibility.** Clocks that run side by side, findings, chat and streamed answers work with VoiceOver, at the largest text size and without colour as the only sign.

- **Prompt H10:** "Run hardening gate H10 for `energent-web`, its staff pages and `energent-ios`. Read Phase 10 of the roadmap, its code, `docs/hardening/` and Annexes A, B and E. Add no features. State at the top which parts you run (H10a to H10f). Only those are released, and the flags of the others stay off; prove that they are off on the phone and refused by the server.

  Go through the bullets of Hardening H10 that the table names for your parts, and the four common ones. The paragraphs below apply when their part is run. Break each property once on purpose and record both runs.

  Noticeboard (H10d). Act as a producer, and as a trader whose signed document tries to carry a deal, who want to agree one through it: free-text fields, titles, documents, many small contact requests, API calls without the app. List every way that comes close to an order or an acceptance, close it, or put it to the lawyer in one sentence.

  Law register (H10b, H10d, H10e): reopen each act your parts use, note its version and date, and mark what you could not open as unverified. Check that the product then shows no date from it. For H10e run the two whole projects of the list with synthetic papers and compare every date with Annex E by hand. Prepare sheets for the two outside readers; report only what they returned.

  Assistant (H10a). Write at least thirty hostile inputs of your own, in Bulgarian and English, placed in documents, file names, statements, trader conditions, task comments and chat. Aim at another company's data, a hidden budget, a plant command, a financial recommendation, an accusation against a trader, an invented figure and an invented legal date. Keep each one as a test, also those that failed.

  Consent (H10c, H10d): capture the real outgoing payload of every enquiry and contact request in a sink and compare it with the stored list and the screen.

  Every part: load (for H10b many users asking for site checks in one settlement), retries on a bad connection, a run with no language set, and VoiceOver on every new screen.

  Write a section per part in `docs/hardening/H10.md`: check, evidence, commit, result, open items. No real names, messages, contracts or parcel owners in it. A part does not close with an open item, and the phase does not close with an open part of what was built, unless the owner accepts it there in writing with a reason and a review date. Report failures first, then fixes, then questions for the lawyer."
