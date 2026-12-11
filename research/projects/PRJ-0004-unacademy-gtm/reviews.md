# Internal research and reader review — 10 December 2026

## Final rounding reconciliation and staged campaign gate review

This review closes the calculator and launch-plan issues requested in [DEC-0006](decisions.md). It checks the cash model, buyer reconciliation, campaign gate and decision-date examples against the current reader and production build. It is a same-investigator review, not independent founder testing.

### Substantive research review

**Rounding.** Staged forecast amounts are calculated in paise after rounding the discounted price per learner. The generated refund hold and release therefore use the same integer-paise amount; the regression case with a fractional discount verifies the release equals the accumulated holds without a one-paise overrun. The model still uses simplified forecast assumptions, and this check is not statutory accounting.

**Buyer and cash reconciliation.** Production-only Set iteration had caused buyer/cash reconciliation to fail at render time and could corrupt reserve and cohort summaries. The model now iterates explicit arrays for settlement batches, refund matches, reserve coverage and cohort rows. The production example shows UPSC A gross captured ₹1,41,600; buyer and cash refunds ₹11,800 each; matched net settlements ₹1,38,768; cash movement ₹4,568; and ₹0 outstanding refund exposure, reserve and buyer balance. The two settlement batches reconcile ₹29,500 to ₹28,910 (₹590 implied fees) and ₹1,12,100 to ₹1,09,858 (₹2,242 implied fees). A missing payout now displays the fee as pending rather than incorrectly treating all gross captured funds as fees.

**Staged campaign gate.** The gate requires at least 20 qualified leads, at least 20 leads past the 48-hour offer window, five unique buyers with positive net captured payments, successful checkout, checked offer/refund terms, confirmed educator cover, personally verified ledger records, no reconciliation warnings, and available cash after refund holds sufficient for the remaining advertising and unpaid commitments. Pending settlement/refund warnings now block the second tranche, even if the cash test passes. The forecast cannot verify itself: generating it resets the manual ledger-verification control. The book now states this rule directly.

**Decision-date cases and launch plan.** The worked 22-buyer scenario begins with ₹1,22,204 bank cash, ₹1,29,800 held and −₹7,596 available. Delivery ends at ₹46,404 after the modeled refunds, tax and delivery costs; cancellation ends at −₹7,596 after refunding all buyers. Each path needs ₹7,596 at its lowest point under the assumed dates. The tool preserves other cohorts' future events and replaces only the target cohort's future rows. The reader keeps the second-tranche five-buyer gate separate from the 24-paid-seat delivery target; the sample launch, repeat, change, stop and two-cohort scale rules remain explicitly hypothetical.

The production example also reproduces the gate's two outcomes. With five captured buyers, 20/20 leads through the observation window, all readiness controls checked, and ₹60,000 opening cash, available cash is ₹28,410 against ₹24,000 of remaining spend, so the gate passes. Generating that schedule clears the manual verification and makes the gate fail again. When the early settlement is missing, available cash is increased to ₹39,500—above the spend requirement—but the pending settlement still blocks release. These are scenario checks, not customer results.

No remaining author-fixable gap was identified in the requested rounding, reconciliation, staged-gate or decision-date scopes. Before a real launch, a founder still has to supply actual buyer and bank records, gateway fees, tax treatment, refund terms, educator agreements, cost dates, demand evidence, and a contingency. The examples and thresholds do not establish Unacademy cohort economics, market demand or learning outcomes.

### Site integration and validation

`npm run typecheck` passed. `npm run test:unacademy` passed all 30 model tests, including fractional-discount hold/release, pending-payout labeling, warning-blocked spend release, buyer/cash matching, and delivery/cancellation scenarios. In `npm run check:library`, all 16 navigation tests, all 30 model tests and the production build passed. Its final verifier step could not write the existing `plans/library-navigation-validation.json` under ordinary sandbox execution. A standalone `npm run verify:library` using the project's documented permission path passed 67 generated pages, including all 11 Unacademy pages, navigation ancestry/order/boundaries, home entries and excluded operational routes.

The production browser check confirmed the reconciled UPSC A totals, the gate pass and generated-forecast reset, the pending-settlement blocker despite sufficient cash, and the dated decision results. The browser console had no errors or warnings. The rendered sidebar showed the Unacademy root, chapter sequence and neighboring-page links. This was an accessibility-tree/interaction check, not a full screenshot-based, responsive or accessibility audit. `git diff --check` still reports CRLF/trailing-whitespace warnings on the concurrently updated shared `research/index.md` and `research/control/workspace-state.md`; those shared files were preserved and not edited for this revision. No deployment, outreach, live campaign or user acceptance is claimed.

## Staged reserves and buyer reconciliation revision

The staged cash example now holds gross deposits before further ad spending. Under its assumptions, ₹23,910 bank cash after the second ad payment less ₹29,500 held leaves −₹5,590 available; after the remaining settlements and holds, minimum available cash is −₹7,832. The generated forecast can stage the first ₹6,000 and up to five purchasers and warns that qualification and delivery/cancellation still require a decision. The ledger compares its total movements with the current single-cohort forecast, and scenario snapshots preserve the schedule date, provenance and anonymous buyer events. Buyer reconciliation flags duplicate transaction IDs, excess refunds and credits; gross buyer records still require manual comparison with gateway and cash events.

The book includes dated cancellation/delivery paths, a ₹6,700 sensitivity with ₹9,020 modeled additional funding, proposed search terms and decision windows, service thresholds and a continuation example. These are hypothetical and do not establish actual demand, current competing prices or legal terms. Multiple-cohort operating assumptions and actual buyer-to-cash matching remain manual. No live launch or independent founder usability study was performed.

### Site integration status

Typecheck, 16 library tests, 23 model tests, production build and 67-page generated navigation verification passed. An earlier build and verifier encountered incomplete chapter links and registration in a separate BYJU'S book during concurrent edits; that work was preserved. The sandbox could not write the existing generated report, so the final full check used normal user permissions. Browser accessibility-tree interaction checked the reserve-aware funding result, duplicate transaction warning, staged forecast and stale warning preserved after snapshot restoration. No full visual, responsive or accessibility audit and no deployment.

## Forecast-connected launch revision

The forecast can generate a dated cash schedule, including entered overhead and a conservative gross-deposit hold. A stale warning appears when forecast inputs change. Holds and releases affect available funds without changing cash, and releases are checked by cohort. Company break-even is calculated against overhead and compared with capacity. A copyable scenario snapshot restores forecast assumptions and ledger text. The book adds a dated example, observation gate, buyer reconciliation example and a separate continuation calculation.

This is a same-investigator review. The generated schedule remains a simplified starting point; actual dates, obligations, partial refunds and failed instalments require manual entries. Buyer-level receivables and refund limits are not automatically reconciled. Historical conversion, demand, contracts and outcomes are not established by the scenario; no live founder pilot was run.

### Site integration and verification

Typecheck, 16 library tests, 19 model tests, production build and 61-page generated navigation verification passed. The sandbox denied the existing report write, so the required check was rerun with normal user permissions. Browser interaction verified schedule generation, the stale warning, company break-even and snapshot restoration before the final per-cohort hold validation; that final change passed the automated checks. No full visual, responsive or accessibility audit and no deployment.

## Dated cash and first-cohort review

The forecast remains separate from the new manually entered dated ledger. The ledger combines named cohorts, accepts partial refunds, records failed instalments with zero cash movement, orders same-day events by entry order, and reports the lowest balance and additional funding. The ₹5,900 example reconciles ₹4,568 of cohort cash movement and ₹54,568 closing cash from ₹50,000 opening cash under its stated staged-settlement assumptions. This verifies arithmetic, not market demand, legal terms or actual learner outcomes. Taxes, fees, overhead, obligations and later recoveries must be entered; the ledger does not derive them or save data.

### Site integration verification

Typecheck, 16 library tests, 17 model tests, production build and 57-page navigation verification passed. The sandbox could not write the existing navigation report; a normal-user rerun passed. A local browser accessibility-tree interaction verified the example and changed events for two cohorts, including a partial refund and failed instalment. The final minor code and prose edits were covered by the subsequent build and tests, not retested in the browser. No full visual, responsive or accessibility audit is claimed.

## Resumed launch-economics revision

The interrupted draft was not present. Added company-overhead and illustrative cancellation outputs and a founder launch worksheet, including cash timing, acquisition assumptions and learner tracking. The calculator still cannot model dated cash flows, partial refunds, failed instalments or multi-cohort renewals; the worksheet directs founders to maintain separate records. This is a same-investigator review, not independent founder testing.

### Site verification

Typecheck and `npm run check:library` passed: 16 navigation tests, 14 model tests, production build and verification of 55 pages. The sandbox could not write the existing navigation report, so the check was rerun with normal user permissions. No browser visual inspection was performed for this revision.

## Final review against the twelve founder gaps

This review follows the twelve questions in the earlier [Unacademy and BYJU’S gap audit](../PRJ-0006-byjus-gtm/reviews.md#founder-gap-audit-of-unacademy-and-byjus). The same investigator checked the revised manuscript and model. The two course examples use invented assumptions and do not report Unacademy's historical cohort performance.

| Gap | Material added or corrected | Limit requiring the reader's own evidence |
|---|---|---|
| Reachable segment | The buyer chapter compares working prelims learners, repeat candidates and school learners. UPSC's stage counts provide market context, and the example works from a specific educator's reachable audience. | Actual reachable, eligible people and purchase intent. |
| Buying decision | A real 2018 learner objection and interview prompts connect the purchase to time, current materials, payer and alternatives. | The commenter's purchase and representative buyer or lost-sale interviews. |
| First offer and alternatives | The book follows a dated individual course and later bundle. It compares a dated PW promotion with provider-listed free practice and describes the exact two sample offers. | Current like-for-like checkout prices, service quality and the prospect's alternative. |
| Early customers | Educator invitation and paid-search examples show separate qualified-lead counts, costs, purchases and refunds. | Real reach, channel conversion, attribution and the teacher's outreach cost. |
| Educator supply | The origins chapter records Munjal's account of rapid onboarding and quality complaints. The founder example specifies teaching, preparation, payment, marking and continuity. | Actual agreements, reliability, marking speed and replacement cost. |
| Channel attribution | The incorrect educator-code citation was replaced with the educator's own 2019 promotion and separate learner-referral terms. The calculator now forecasts paid and organic routes with distinct conversion assumptions. | Customer-level source journeys, refunds by route and causal incrementality. |
| Learning and service | The delivery chapter traces onboarding, feedback, attendance, practice and matched assessments, keeping missing results visible. It describes Unacademy's published Iconic service commitments. | Actual response times, assessment results and a credible comparison for educational effects. |
| Completion, renewal and referral | The delivery chapter defines an eligible renewal cohort and separates completion, paid renewal, free extension and referred purchases. | Individual exam status, repeat purchases, referral costs and exit reasons. |
| Batch economics and cash | Both example offers reconcile tax assumptions, refunds, fees, educator costs and pre-enrolment funding. Each preset loads its own assumptions; the model checks whole-purchase break-even and planned seats. | Actual prices, contracts, partial refunds, instalment defaults, daily settlement and overhead. |
| Trust, finance and cancellation | The written offer makes the price, support and refund promise visible. The exercises distinguish running an underfilled cohort from cancelling and refunding all buyers. | Actual terms, lender coordination and the business's live complaint and refund records. |
| Early warning and turnaround | The reversal chapter dates 2022 cash reporting and 2024 revenue/loss reporting to the evidence available, while retaining unknown segment economics. | Management's contemporaneous internal metrics and the measured causal effect of each intervention. |
| Expansion decision | The final chapter compares three hypothetical offline operating models and calculates retained seats required against capacity. Relevel illustrates a different employer-side constraint. | Real local quotes, contracted responsibilities, employer slots and paid learner outcomes. |

The usable decision aid is complete as a worked method. Its forecasts and sample thresholds are test inputs. They require real learners, teacher quotes and costs before the founder can use them as company targets. The retained source register covers every external link in the current reader pages. A separate counter-search for free alternatives, learner complaints and service terms is recorded in RT-0008 and RT-0009; neither an announcement nor a simulated cohort establishes a causal result.

### Final integration checks

The library check passed 16 navigation tests and 13 cohort-model tests, and the production build passed. Its final verifier could not update an existing report in the ordinary sandbox. A narrowly escalated verifier run passed all 55 pages after the final rebuild, including 11 Unacademy pages and the other books' boundaries. TypeScript typecheck passed. Generated metadata confirmed the introduction, buyer chapter and final chapter. A local browser accessibility-tree check confirmed the home card, expanded founder section and final pagination. It loaded both model presets and verified that changing organic conversion left paid purchases unchanged. This was an interaction and navigation check, with no screenshot-based visual or full accessibility audit. No deployment was performed.

## Seat-count, cash and first-cohort revision — substantive review

The following review maps fifteen founder decision needs to the current manuscript. It is the investigator's own review, not an independent founder usability study. Earlier reviews below record previous revisions and their then-current validation.

| Decision need | Where the manuscript addresses it and what remains uncertain |
|---|---|
| 1. Select a reachable segment | The complete plan selects working UPSC aspirants, exam timing and language; the buyer chapter compares candidate segments and sizes reachable audiences as hypotheses. |
| 2. Understand who decides | The buyer chapter supplies interview questions for learners, payers and lost prospects; actual interviews have not been conducted. |
| 3. Define the offer | The ₹5,900 example specifies syllabus scope, schedule, free lesson, paid entitlements, support, price, capacity, cancellation and refund terms. The ₹2,360 scenario is separate. |
| 4. Trace the historical purchase | Origins and buyer chapters link Mrunal's free teaching, individual course, advertised price and later subscription; a specific learner's completed purchase remains unobserved. |
| 5. Define a qualified lead | The complete plan fixes eligibility, unique-person deduplication, consent, enrolment window and paid-purchase denominator. |
| 6. Run an acquisition test | The ₹5,900 scenario uses one search channel, a written ad and landing-page flow, a capped initial spend and an explicit signal before releasing the remaining budget. Attribution does not prove incrementality. |
| 7. Enter actual seats | The calculator accepts a forecast from leads or a direct planned/actual purchase count; the 22-seat loss is checked. A known refund count must be translated to a percentage. |
| 8. Calculate break-even | Each whole purchase count is evaluated with rounded refunds through the disclosed bound, including zero when fixed costs are zero. Fixed acquisition is assumed. |
| 9. Fund commitments before receipts | The cash table separates acquisition, setup and educator advance from enrolment deposits; it exposes the ₹5,000 opening-cash shortfall in the 24-seat example. Actual daily timing can require more. |
| 10. Reconcile unit economics | The worked offer traces receipts, refunds, assumed included tax, fees, revenue share, variable and fixed costs to contribution and result; 23- and 22-seat cases show sensitivity. |
| 11. Decide to launch, change, stop and scale | The plan sets specific purchase, delivery, refund, cash and capacity rules, with a five-interview learning trigger and a two-cohort scale condition. These are illustrative, not benchmarks. |
| 12. Specify educator obligations | Both founder scenarios state an illustrative guarantee, timing, service scope, continuity and recording/handout rights to agree. Actual Unacademy contracts are private. |
| 13. Match capacity to the promise | The ₹5,900 plan budgets teaching and support time; the separate ₹2,360 scenario calculates assistant hours and caps paid seats before refunds. Actual workload and substitutions need measurement. |
| 14. Follow outcomes and company cash | Weekly learner measures, missing assessment pairs, refund denominators and operating responses are explicit. Each scenario bridges cohort result to an illustrative company overhead and financing need. |
| 15. Compare alternatives and make a decision | The book records dated free, subject and subscription alternatives, their comparability limits, and a founder decision sheet. Current matched prices and real buyer choices require fresh research. |

Source-link matching found no reader URL missing from the source register. RT-0009 records a separate challenge search by the same investigator. None of the invented cohort prices, conversion rates, educator terms, learning outcomes or thresholds are represented as historical results. The model cannot directly enter partial refunds, installment defaults, daily cash timing, multiple overlapping cohorts or corporate overhead. Those remain founder inputs outside this simplified tool.

## Seat-count revision — site integration and validation

Registered the three additional founder chapters within the Unacademy sidebar and aligned the introduction and manual Next link with the sequence. `npm run typecheck` passed. `npm run check:library` now runs 16 library tests, 12 Unacademy model tests, the production build and 55-page navigation verification, all passed. The sandbox could not write the existing navigation report; a narrowly escalated rerun succeeded. An earlier build overlapped other workspace activity and its verifier briefly saw an incomplete generated page; the later full check passed. No permissions were changed.

In a local browser, the home card, company/sidebar expansion, lessons-to-founder navigation and final chapter pagination were inspected through the accessibility tree. Entering the ₹5,900 assumptions displayed 24 purchases, ₹4,568 result, ₹55,000 minimum financing and ₹5,000 additional cash; switching to 22 planned purchases displayed a ₹3,596 loss. The browser check preceded the final explanatory prose changes. This was not a full visual, responsive or accessibility audit. No deployment was performed.

## Practical GTM expansion — twelve-gap review

This review covers the combined manuscript, including the separately labeled ₹5,900 and ₹2,360 examples. The latter is developed across [buyer and offer](book/part-01-the-case/08-buyer-and-offer.md), [acquisition and sales](book/part-01-the-case/09-acquisition-and-sales.md), and [delivery and decisions](book/part-01-the-case/10-delivery-and-decisions.md). Both are invented scenarios. This is an author review, not an independent founder usability study.

| Founder decision | Passage that addresses the gap | Remaining evidence needed |
|---|---|---|
| 1. Select an initial market | Buyer chapter compares three segments and sizes a reachable working-professional segment. | Actual teacher reach, segment counts and eligibility. |
| 2. Understand buyer and payer | Buyer chapter uses the historical student's question and gives interview prompts, objections and family roles. | Representative interviews and actual buying decisions. |
| 3. Design and price the offer | The dated 2018–19 subject and subscription offers lead to explicit teaching, practice, exclusions and refund terms in the simulated module. | Real prices, willingness to pay, delivery cost and terms. |
| 4. Recruit and retain educators | Delivery chapter sets out work, guarantee, share alternative, continuity and a replacement-cost scenario. | Negotiated terms and teacher availability. |
| 5. Find early learners | Acquisition chapter compares an educator invitation with one capped paid-search test. | A real partner's reach and actual qualified leads. |
| 6. Follow the sale | The ledger defines unique qualified leads, multiple touches, purchases and refunds, and the referral comparison distinguishes attribution from incremental effect. | Matched event records and a sufficiently informative test. |
| 7. Fund and price a batch | Delivery chapter reconciles 30 purchases to refunds, contribution and pre-enrolment cash; calculator accepts a seat count. | Actual tax, costs, payment timing and company overhead. |
| 8. Diagnose learner activity | Delivery dashboard tracks live or recorded participation, practice and reasons for nonparticipation. | The founder's learner-level event records. |
| 9. Support learning outcomes | Matched baseline and endline examples keep missing learners visible and preserve attribution limits. | Comparable assessments, follow-up and a credible comparison. |
| 10. Compare alternatives | Buyer chapter documents dated Unacademy and PW offers and provides a same-date comparison grid. | Current local quotes and the actual prospect's alternative. |
| 11. Check expansion risks | Delivery chapter uses Relevel's different free and paid populations, and requires a separate capacity and cash test for classrooms or a second teacher. | Employer interview capacity, paid-learner outcomes and site-level economics. |
| 12. Choose the next action | The sample decision table connects enrolment, cash, service and repeat/stop choices. | Observed results and the founder's own thresholds. |

**Coverage and strategic depth.** The original commercial chapter remains the whole-company account. The new chapters show how the specific change from an individual UPSC course to a bundle affected the buying proposition and teaching commitment, then trace a separate, fully specified startup experiment. A school or employer sale receives a buyer-map adaptation; institutional purchasing remains outside the researched case.

**Evidence and counterevidence.** The 2019 promotion, historical course listing, PW promotion, referral help and grievance report are recorded as SRC-0067–0073. RT-0008 separately challenged claims about teacher trust, bundles, channel attribution and offline demand. Public sources do not establish the actual student's purchase, conversion, comparable course margin, teacher contract or causal exam improvement. The two prices in the founder scenarios are assumptions rather than recommendations.

**Reader and editorial review.** The introduction identifies both scenarios, the next links connect the ten ordered chapters, and the ₹2,360 calculation keeps its own 30-purchase and 28-retained denominators throughout. The monthly cash schedule is a simplified teaching example. Actual tax, refunds and intra-period cash need verification by the founder.

The staged ₹5,900 campaign permits early payments before the full marketing budget is spent, while the calculator assumes all marketing is paid first. The text now shows both timelines and the unresolved refund obligation. It also distinguishes the loss from delivering an underfilled class from cancellation with a full refund, including alternative educator cancellation terms. The ₹2,360 example receives the same delivery-versus-cancellation treatment. The stated arithmetic was checked separately.

### Site integration and verification

The library registry places the three new chapters under the Unacademy company root and retains the existing historical routes. Thirteen cohort and scenario tests and TypeScript typecheck passed. The library's 16 navigation tests and production build passed. The sandboxed navigation verifier could not write its existing report; a narrowly escalated npm run verify:library passed all 55 generated pages. The browser accessibility tree showed the home card, expanded Unacademy root and founder section, middle-chapter Previous/Next links and the final chapter's terminal boundary. The ₹2,360 preset reproduced 18 educator-route and 12 paid-route purchasers, 28 retained learners, 27 break-even purchases, ₹6,184 cohort result and ₹19,000 pre-enrolment funding. Entering 26 purchasers produced the expected ₹427 loss. This was an interaction check, not a screenshot-based visual or full accessibility audit.

## Founder GTM revision — fifteen-gap review

The prior reviewer identified 15 remaining founder-usefulness gaps. The following maps each to the revised reader text. This is the same investigator's coverage, strategic-depth, evidence and editorial review, not an independent founder usability study.

| Gap | Revision and remaining qualification |
|---|---|
| 1. Segment | Origins defines an illustrative bilingual working-professional UPSC segment, and makes clear that it is a test hypothesis, not verified Unacademy targeting. |
| 2. Real offer | Origins follows Mrunal's December 2018 individual course and June 2019 subscription offer, with a specific March 2019 free lesson by the same educator. A single actual buyer's journey remains unobserved. |
| 3. Free/paid proposition | Origins compares free instruction, current material, scheduling, choice of teachers and coverage. Advertised benefits and conversion remain distinct. |
| 4. Channels | Lessons compares educator audience, paid channels, referral and mass reach, and explains source attribution versus incrementality. |
| 5. Cohort/cash budget | Interactive tool computes acquisition-led leads, conversion, discounts, full refunds, inclusive tax, guarantee plus share, monthly cash and end-of-month funding need. Actual contracts and cash timing must replace assumptions. |
| 6. Economics definitions | Tool and prose distinguish net revenue, variable contribution, cohort result and excluded company overhead. Break-even is an estimate because refund counts are rounded. |
| 7. Purchase workflow | Origins documents the advertised registration and a separately undated checkout illustration. Lessons supplies an explicitly illustrative follow-up and measurement workflow. |
| 8. Educator operations | Lessons explains screening, syllabus, sample teaching, compensation types, rights and continuity. Actual Unacademy contracts remain private. |
| 9. Learner outcomes | Lessons defines first-class activation, practice, refunds, owners, weekly review and limits of exam pass attribution. |
| 10. First experiment | Seven-week example sets target, costs, owners, observations and explicit launch, repeat, change, stop and two-cohort scale rules. Thresholds are illustrative. |
| 11. Expansion | Lessons compares educators, languages, exams and centres with new capabilities and separate economics. |
| 12. Positioning | Origins presents contemporaneous educator claims about alternatives; lessons compares a later PW UPSC launch with explicit date and comparability limits. |
| 13. Cost sequence | Reversal links FY22/FY23 educator charges and financial stages, then relates commitment risk to the small cohort without asserting causality. |
| 14. Buyout decisions | Buyout compares independent funding, another buyer and share swap, and adds a clearly hypothetical dilution and ownership example. Actual preference waterfall remains unknown. |
| 15. Structure | Empty questions heading moved to its list and duplicated competitor and generic exercise prose reduced. |

Source review located SRC-0047–0053, including the educator's original promotional account, its later offer and the free lesson. Historical Unacademy course and subscription checkout URLs did not open when tried. The platform PDF's extracted text was inspectable, but screenshots failed. The separate counter-search in RT-0006 qualifies causal claims. The calculator is a scenario aid using simplified, disclosed cash and tax timing; it does not provide accounting, legal or tax advice. The model rounds refund counts and its break-even output is an estimate. Month-end netting can understate intra-month funding needs. Model data is not saved.

Validation: `npm run typecheck` passed, three independent model-calculation tests passed, and `npm run check:library` passed 16 library tests, production build and 52-page generated navigation verification. The sandbox initially denied the verifier write to its existing report, so the full check was rerun with normal user permissions. Browser accessibility-tree interaction changed conversion from 10% to 20% and observed purchases and cash results update. The final minor result-label and contribution display change was covered by typecheck, model tests and build, but was not retested in the browser. No full responsive or accessibility audit is claimed. The previous manuscript is preserved in [snapshot](book-before-founder-gtm-revision.json).

## Founder-usefulness revision

The user identified ten gaps in the original case. The revision follows an illustrative UPSC aspirant through discovery and subscription, adds the contemporaneous founder account of separate-course friction and the 2019 launch, distinguishes active educator supply from registration, and explains channel attribution limits. A hypothetical cohort model calculates contribution, break-even and sensitivity to lower enrolment and higher teacher guarantees. It includes cash timing, learner outcomes, a launch exercise and a comparison of four expansion bets. The reversal now traces cost pressure before the FY24 revenue decline and uses the existing competitor counterexample. The sale chapter compares independence, another buyer and share swap, and corrects the November 2026 leadership transition.

The model's assumptions are invented for instruction and explicitly labeled. Historical UPSC cohort conversion, educator contracts, causal exam outcomes and buyer-specific returns remain unavailable. The exercise supplies decision questions and calculations rather than claiming a verified Unacademy playbook. The original eight pages are preserved in [the pre-review snapshot](book-before-depth-review.json). This is a same-author review, not independent founder testing.

Validation: 16 library tests passed and production build succeeded. Sandboxed verifier could not write its generated report; a normal-user rerun passed all 52 pages. The build reported a webpack cache permission warning. No browser visual inspection was performed for this revision.

All four reviews and the distinct source-seeking challenge were performed by the same investigator; no independent reviewer or user acceptance is implied. Review concerns the current manuscript, not a claim that the underlying company outcomes are audited.

## Coverage review

| Reader question | Actual answer in manuscript | Assessment |
|---|---|---|
| How did it start and find traction? | Origins: 2010 channel, founders, Saini's exam audience, educator platform and WiFiStudy; distinguishes 2019 Plus from possible earlier paid classes. | Addressed; first paying customer and acquisition cohorts unknown. |
| How did growth work and what was peak? | Commercial-system chapter follows learner and educator from discovery through payment, delivery and renewal; growth chapter explains capital, acquisition and 2021 valuation. | Addressed; channel ROI and learning outcomes not available. |
| Why did the decline begin? | Reversal chapter uses consistent financial definitions, reopening, competition, costs and management overextension, and a PW counterexample. | Addressed as interacting factors, not a quantified causal attribution. |
| What did they try and what worked or failed? | Bets chapter reconstructs Relevel's two-sided job model, claims and complaints, its pivot, offline build/exit, cost reduction and surviving products. | Addressed with unknown cohort/site outcomes visible. |
| What led to the buyout? | Buyout chapter separates failed 2024/January discussions, March announcement, July approval, reported close and buyer/seller rationale. It explains proposed share-swap structure and cash exception. | Addressed; board deliberations, waterfall and final merger unverified. |
| Current products, users and direction | Commercial system and bets identify test prep, PrepLadder, Graphy, Airlearn and reported 2026 online-first/franchise direction. | Addressed at public-offer level; post-close results unknown. |

## Strategic-depth review

The draft reconstructs the free-to-paid choice and educator incentives, the financing/marketing/acquisition loop, the FY22 cost and cash distinction, the move to offline, Relevel's service and employer constraints, and the different acquisition structures. Alternatives are concrete: remain a publisher, build versus buy, own centres versus franchise, stand alone versus combine. Results are differentiated from intentions. A sharper exact causal answer would require private cohorts and decision records, not a stronger assertion.

## Evidence review

All 36 issued source records carry accessible URLs and access/provenance qualifications. Main financial figures reconcile SRC-0010–0013/0025 to the book's table; FY25 is a reported internal-document total, not an inferred operating number. The competitor's prospectus (SRC-0027) is an issuer disclosure and the requested screenshot failed, while extracted relevant text was inspected. CCI proposed terms (SRC-0020) are separate from counsel and close accounts (SRC-0021/0022). Allocations CLM-0007–0012 remain reserved and unused. Automated URL matching found all reader URLs in the registry and no missing local Markdown links; this does not prove external links remain online or sources' claims are true. Four major targets received separate counter-searches and qualified adjudication in [red team](red-team.md).

## Reader/editorial review

The introduction supplies a timeline, thesis, route and definitions; each chapter answers a different question and transitions to the next. The financial table labels FY, rupee units, operating/total and loss; the sale section explains private valuation versus consideration and shareholder return. The final scorecard presents partial results alongside limits. Manual reading links match registry order under the automated verifier. A reader can answer the requested story without opening operational files. This was a same-author review, not a usability test or independent expert review.

## Local site integration — separate from substance

Registered the company once in `research-library.json`, with its reader introduction as company root and seven chapters in a separate sidebar. `npm run check:library` passed 16 tests, production build and 39-page generated/HTML verifier; 8 pages are Unacademy's. The first sandboxed build could not unlink an existing generated `build/sitemap.xml`; the same required check succeeded using normal user permissions. No ACL change or deployment. Generated metadata inspected introduction (no Previous), reversal (correct neighbors) and final chapter (no Next). A local browser accessibility-tree inspection reached the home card, expanded the company chapter group, and checked introduction, middle and final pagination. No screenshot-based visual, responsive or accessibility audit is claimed. Existing three company roots and boundaries passed the generated verifier.
