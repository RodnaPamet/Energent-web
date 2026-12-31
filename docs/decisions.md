# Decisions only the owner can take

From front section 10 of the roadmap. A default is a proposal until the owner answers in writing. **Open** means the step in the last column may not start without an answer; a part that is answered is dated.

| No | Decision | Proposed default | Status | Date | Blocks |
|---|---|---|---|---|---|
| O1 | Name and brand, app identifier, domain | App identifier `bg.energent.app`. A Canadian energy company holds ENERGENT in the United States for software among other things ([listing](https://markinton.com/trademark/energent-87140186), read second-hand). The Bulgarian and EU registers have not been searched | **In part.** Name: Energent. Repositories: `energent-web`, `energent-ios`. Open: domain, app identifier, trade mark search | 31.12.2026 | First TestFlight upload (1.4) |
| O2 | The "free market, net" reference route | A standard coordinator whose fee the user can edit; direct membership of the exchange as a second route | Open |  | 3.2 |
| O3 | Prices and plans | Free plan with prices, one plant and one full month compared; paid plan EUR 9 to 15 per plant per month, sold in the App Store as steps of 1, 2, 3, 5 and 10 plants, larger portfolios by invoice. A proposal, not a market fact | Open |  | 4.7 |
| O4 | No money from traders at launch | Yes, to stay neutral | Open |  | 4.7 |
| O5 | Sign-in | Apple, Google, passkeys, and an e-mail link | Open |  | 1.3 |
| O6 | Hosting provider and size, in the EU | A separate machine or managed Postgres | Open |  | 1.7 |
| O7 | Who are the 10 to 15 interviewed producers and the 3 pilots | One pilot with wind, one above 1 MW, one with a project open | Open |  | 0.2 |
| O8 | Lawyer and tax adviser | None proposed | Open |  | 0.5 |
| O9 | Commercial weather plan | Annex C compares them | Open |  | 5.7 |
| O10 | Whether Agrent iOS later moves to the shared packages | Later | Open |  | after 1.4 |
| O11 | Order of the second wave of inverter makers | After the interviews | Open |  | 5.4 |
| O12 | Whether control of plants is ever built | Decide after H9 | Open |  | 11.1 |
| O13 | Native Android | Decide with the interview answers, and again at 11.5 | Open |  | 7.3 at the latest |
| O14 | Smallest group for the benchmark | 10 plants from at least 5 companies | Open |  | 9.7 |
| O15 | SMS and voice provider for alarms | None proposed | Open |  | 5.6 |
| O16 | May a company have a project and no plant? | Yes | Open |  | 6.1 |
| O17 | Three web pages for outside people, although the web is otherwise small | Yes | Open |  | 6.7 |
| O18 | Which project templates ship first | Battery, replacement and repowering, own-use roof, grid connection, a plain new plant | Open |  | 6.3 |
| O19 | Projects in the paid plan, outside people free; a company with projects and no plant pays for one place | Yes to all three | Open |  | 6.2 |
| O20 | Who sees project money | Owner, administrator, accountant. Never a viewer, technician or guest | Open |  | 6.6 |
| O21 | Installers who run projects for many clients as customers | Not now; they are guests or partners | Open |  | after 6.7 |
| O22 | The web project desk with timeline and drawing editor, whose drawing tool shows its maker's watermark | After the interviews | Open |  | 6.9 |
| O23 | Provider that delivers our e-mail (sign-in links, invitations, alarms, partner mail) | None proposed. It must process in the EU, under signed data terms | Open |  | 1.3 |
| O24 | Provider of the AI model that reads statements and invoices and answers questions | None proposed. Same conditions, plus no training on our customers' data; without it statements are typed by hand | Open |  | 3.5 |

## Owner answers already given

| Date | Answer | Where it is written |
|---|---|---|
| 31.12.2026 | The comparison between the broker and the free market is part of the product, and leads it | ADR 0006, Phase 3 |
| 31.12.2026 | Producers manage their projects with Islestone's functions, turned towards energy | ADR 0001, Phase 6 |
| 31.12.2026 | A Bulgarian product for the Bulgarian market; Bulgarian is the default language | ADR 0001 |
| 31.12.2026 | Two new repositories; Islestone is not the server | ADR 0001 |

## Proposed numbers the owner must confirm

| Number | Proposed | Where | Status |
|---|---|---|---|
| Producers who would pay the lowest price, below which the plan stops or changes | five of those interviewed | Stop rule 2, front section 12; asked in 0.2 | Open. Set it before the interviews |
| Use of the offer board after which messages with traders (10.4) may be built | 30 contact requests from 10 companies, with 10.3 switched on | Sub-phase 10.4 | Open |
