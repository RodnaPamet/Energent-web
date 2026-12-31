# 0006 Comparison method and wording

Status: Proposed (2026-12-31)

## Context

The comparison of the broker with the free market leads the product (owner, 31 December 2026, [decisions](../decisions.md)). It is easy to get wrong, and a wrong result accuses an honest trader. [Annex B](../annexes/annex-b-comparison.md), method version `B/1`, is the full specification. This record fixes what a later session may not change.

- In КЕВР's simulation of large plants for 2025, solar reached 65.68 EUR/MWh and wind 107.32, against a baseload average of 106.90 (Ц-8/2026). Verified, [Annex A](../annexes/annex-a-law.md), L-04 and L-05.
- Meter values are approved by the 8th of the next month, and ЕСО applies zero when no value is given (ПТЕЕ чл. 89, ал. 5 and 9). Verified, [0.6](../roadmap/phase-00.md).
- The shapes of Bulgarian contracts and the usual coordinator fee: unverified until 0.2 brings real papers.
- Which statements about a trader are safe in law: unverified, question Q-02.
- `agri-saas: src/lib/market/contract-benchmark.ts` refuses with a named status, and `inflect-compliance: src/lib/erp/bank-reconcile.ts` keeps an unexplained remainder apart. Verified in the code. The first uses floating-point numbers, so only its pattern is taken.

## Options considered

| Option | Consequence |
|---|---|
| Compare with the average market price | Simple. Nearly every solar trader looks dishonest |
| Compare one total with another | Correct sum. The producer cannot see why, or what to ask |
| The plant's own quarter-hours, named parts and a remainder | Needs meter data, a contract and a statement. Fair and checkable. Chosen |

## Decision

1. **Market value** is metered energy × day-ahead price, summed over each quarter-hour of the plant. Intraday prices are never used for "you could have had".
2. **Gap** = market value − received. Received is what the statement pays for energy after the trader's own charges, before VAT and levies.
3. **Five parts** add up to the gap exactly: price form, trader fee, balancing, other named items, unexplained. With a confirmed contract the first three come from the contract. Without one the parts come from the statement's own lines, the rest is unexplained, and the app asks for the contract. Unexplained is found by subtraction and always shown, also at zero. There is no rounding line.
4. **Statement difference** = contract value − received = other named items + unexplained. Only this may lead to a question to the trader, and only with a confirmed contract, a confirmed statement, approved meter values and a difference above the rounding tolerance of Annex B.11. The module that prepares the question may not import the market comparison. Asking for a missing contract term (3.1) or a group's imbalance allocation (3.6) is a request for a paper and states no difference.
5. **Baseload average** is context: small, with the reason why it is not comparable. It never enters a gap.
6. **Status and coverage.** Every result is `ESTIMATE`, `PRELIMINARY` or `FINAL`, and takes the weakest status of its inputs. Coverage is stored by intervals and by energy. Below 98% by energy, or when the missing energy is unknown, no gap is shown. The one exception is a solar month known only by its total (2.7): it gives a range, as an estimate. A refused figure has a code and is absent, never zero.
7. **Free market, net** = market value − the costs of a named route. The default is a coordinator whose fee and balancing the user can edit; direct membership of the exchange is the second route (O2). The figure is always an estimate and does not change the status of the gap. Without a route cost it is refused. A route the plant may not use is refused.
8. **Levies, premium and guarantees of origin** stay outside the gap. The same levy rules apply to every side in a second view.
9. **Direction.** Months in which the contract paid more than the market get the same weight and neutral words. The gap is never red.
10. **Words.** Bulgarian first, with the sentences of Annex B.13. The app prepares a question and never sends it. Offers have no badge, rank or recommendation.
11. **Banned in every screen, push, letter, report and store text**, in any form and in English too:
    - «търговецът Ви дължи», «измама», «краде», «лъже», «ощетява», «надвзел», «откраднати», «загубихте», «пропуснахте». «Дължи се» is allowed only for a levy.
    - «неизплатена сума», except for an unpaid, issued document.
    - «гарантирана», «сигурна печалба», «най-добрият търговец», «най-добра оферта», «препоръчваме Ви търговец».
    - A gap without its status, a trader's name in a push or a shared picture, and the baseload average drawn on the same scale as a loss.
12. **The guard.** A test searches all texts for the word stems and phrases in the [vocabulary](../vocabulary.md). An exception is one text by its key, with a reason.
13. **Changes.** A changed rule, limit or expected value needs a new method version and a written reason. Old results stay readable. If code and Annex B disagree, the owner decides which is wrong.

## Consequences

- Good: the figure can be repeated by hand, and a large gap alone can never accuse anybody.
- Bad: producers without meter data get an estimate or a refusal, and wind known only by its monthly total gets no gap.
- 0.6 proves the method with two independent programs before 3.2 builds it. 3.1, 3.4, 3.6, 3.7 and 3.8 follow the names of Annex B. H0 searches the texts for the list in point 11; H3a runs the full guard.
- The lawyer signs the exact texts before the public launch (H4).

## What would change this decision

- The proof of 0.6 or a real contract shows a case that Annex B cannot express.
- The lawyer's answer to Q-02, or to Q-01 on licensing.
- The exchange refuses derived figures (ADR 0005).
- The pilot shows that the 98% limit is wrong.

## Open questions

1. O2, and the first values for the coordinator's fee and balancing. Recommendation: the owner confirms the coordinator and sets both from the contracts of 0.2, before 3.2.
2. Is 98% the right limit? Recommendation: keep it for the pilot and decide at H3a.
3. A trader withholds the 5% contribution though the plant does not owe it. Annex B.11 finds this, but it lies outside received and the statement difference, so point 4 gives no question. Recommendation: allow a separate question about that line, citing the article, once Q-02 is answered.
4. May a month with some meter values be filled from a model? 2.7 says yes, Annex B.10 forbids it for a gap. Recommendation: follow Annex B.10; show market value only.
5. 3.6 also bans "error", "owe", "compensation" and "breach" in the letter. Recommendation: add their Bulgarian forms to Annex B.13 for letters.
