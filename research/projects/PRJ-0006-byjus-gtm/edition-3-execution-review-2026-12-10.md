# BYJU’S edition 3: execution-readiness review

Review date: 10 December 2026. The user requested remaining gaps that would prevent a new edtech company from building and executing its GTM. This is a **same-author** review of the revised case and playbook, not independent usability testing or evidence from a real launch. It credits the earlier improvements: a buyer comparison, dated public alternatives, interview prompts, campaign and sales scripts, a complete fictional funnel, learning tasks, expanded cohort economics, an overlapping cash scenario, decision gates and an institutional pathway are already present.

The strongest remaining issue is not that the example uses assumptions: it labels them. It is that a few instructions or handoffs can still produce an invalid decision, and several implementation details must be resolved before collecting money. Distinguish **repairs to the playbook** from **facts the new company must establish**. The arithmetic sensitivities below are conditional examples, not findings about BYJU’S or a real startup.

## Before choosing a price and admitting customers

### 1. The three-card price question has a dominated-choice problem

The [market chapter](book/part-02-founder-playbook/10-market-and-customer-discovery.md) proposes showing the same four-week service simultaneously at ₹1,500, ₹2,000 and ₹2,500, alongside other options. It correctly says stated preference is not a demand curve and recommends a later paid test. Even so, when the services and terms are identical, a buyer who wants the offer and prefers to pay less has no reason to select either higher price. Choosing ₹1,500 rather than no purchase does not reveal whether that buyer would have accepted ₹2,000 or ₹2,500.

**Consequence:** The first research step can make the team think ₹1,500 is the best or maximum price even though the question does not measure that. **Needed:** Ask whether a single clearly specified price is acceptable compared with the real alternative, then ask separate, explicitly counterfactual follow-ups at other prices. For actual prices, use transparent, appropriate offers with defined comparability and record real purchase and refund behaviour. A tiny pilot is exploratory, not a statistically reliable demand curve. A [2014 J-PAL evaluation in low-income Delhi](https://www.povertyactionlab.org/evaluation/impact-private-tutoring-prices-student-attendance-and-performance-india) used randomly assigned tutoring offers and found different enrolment and dropout responses; its historical offline setting and prices do not predict this online offer.

### 2. The buyer, order and learner need separate identities

The fictional funnel counts adult leads and paid buyers, while the [cohort model](book/part-01-the-case/09-cohort-and-decisions.md) moves from 20 families or purchases to 18 retained learners. The arithmetic is coherent if each buyer purchases exactly one learner seat, but that assumption and its data structure are not explicit. One guardian may buy for two children or make more than one purchase; one institutional buyer can cover many learners.

**Consequence:** CAC by buyer, revenue by order, class-capacity limits, feedback hours and learner-outcome denominators can diverge. **Needed:** An explicit one-buyer/one-seat assumption for the toy example and a practical record joining `adult/buyer ID → order and paid/refunded line item → learner/seat ID → cohort and service record`. Explain how multi-seat orders, partial refunds and duplicates affect each count. Example: one parent buying two learner seats is one buyer, potentially one order and two service obligations. Do not infer two new buyers from two seats.

### 3. First-cohort downside cash depends on an unresolved teacher commitment

The [cash chapter](book/part-02-founder-playbook/13-economics-and-cash.md) correctly marks the ₹15,000 opening balance and the ₹4,500 low point as a successful-enrolment scenario; it also asks the reader to test low enrolment. It does not compute what happens to the first cohort if those purchases fail to arrive or if a teacher contract is already binding. Its separate B-cohort example explicitly assumes a teacher guarantee; the A-cohort contract is not specified.

**Consequence:** A reader could mistake ₹15,000 for sufficient startup cash. With the playbook's assumptions, ₹15,000 − ₹10,500 pre-enrolment spending leaves ₹4,500. **If** A's ₹12,000 teacher fee remains payable even at zero sales, the shortfall is ₹7,500 before any other commitments. If the agreement is genuinely conditional or cancellable without that charge, the result changes; the book does not establish which applies.

**Needed:** Show zero sales, partial enrolment, cancellation and refund timing under explicit conditional versus guaranteed teacher contracts. List actual due dates, minimum viable enrolment, refund exposure and available funding before committing. The existing positive cash sequence is not an error; it answers a narrower case.

### 4. The model is not converted into a maximum acquisition budget

The [expanded cost example](book/part-02-founder-playbook/13-economics-and-cash.md) and [repeat gate](book/part-02-founder-playbook/14-repeat-and-operating-plan.md) show an economic remainder of ₹1,350 against a chosen ₹2,000 buffer. The campaign plan proposes an acquisition cap, but does not demonstrate how to derive that cap or a maximum cost per retained buyer from the economics.

**Consequence:** A founder can spend within a marketing budget while still missing the intended cohort buffer. Under the **fictional** assumptions of 18 retained buyers, ₹1,760 contribution per retained buyer before fixed costs, ₹21,330 of fixed non-acquisition costs including the stress additions, and a ₹2,000 desired buffer, the acquisition-spend boundary is `18 × ₹1,760 − ₹21,330 − ₹2,000 = ₹8,350`, or about ₹464 per retained buyer. At exactly ₹8,350 the remainder equals ₹2,000; because the playbook says the result should **exceed** the buffer, spending must be strictly less than that boundary. The example spends ₹9,000, ₹650 above the boundary, and yields the stated ₹1,350.

**Needed:** A formula and fillable example for the allowable acquisition spend and per-buyer cost under several seat/refund scenarios. A reduced budget does not guarantee the same 18 buyers; those numbers remain hypothetical. A founder may consciously spend more to learn, provided the additional test loss and funding are explicit.

### 5. Discovery and assessment work are not assigned unambiguously to paid hours

The [discovery plan](book/part-02-founder-playbook/10-market-and-customer-discovery.md) proposes 12 parent and two educator conversations, plus up to four learner conversations. The [expanded model](book/part-02-founder-playbook/13-economics-and-cash.md) values eight founder-management hours outside acquisition, while the campaign includes 15 paid follow-up hours. It does not say which budget owns recruiting, conducting and synthesising the interviews, nor how the work fits around weekly management.

If the 14 parent/educator conversations each took an illustrative 30 minutes, that would be seven hours before recruiting and synthesis. If all are included in the eight management hours, only one remains for everything else in that line. If they are already part of paid acquisition time, do not add them again; identify the allocation and check the remaining capacity. Actual times are unmeasured.

The [learning chapter](book/part-02-founder-playbook/12-delivery-and-learning.md) also adds four baseline and four follow-up tasks per learner, but does not state whether marking, quality checks and missing-follow-up work fit inside the 18-hour feedback allowance or the extra teacher hours. Full baseline and follow-up for 18 learners means 144 item responses; at an **assumed** minute each that is 2.4 hours. If this work were truly additional at ₹200/hour, it would cost ₹480 and reduce the example's ₹1,350 economic remainder to ₹870. This is a sensitivity, not an assertion that the work was omitted or really takes one minute.

**Needed:** One role-by-week work plan and cost ledger covering discovery, recruitment, sample, sales, baseline, teaching, feedback, endline, support and management. Explicitly allocate work to an existing line or add it once, time real tasks, and compare paid and unpaid hours against available people.

### 6. The promised course needs a delivery-ready syllabus and contingency

The [service chapter](book/part-02-founder-playbook/12-delivery-and-learning.md) has a four-week calendar, a teacher audition, a rubric and useful sample tasks. It says it is not an eight-hour lesson script. The offer nevertheless promises eight lessons and four practice sets; no lesson-by-lesson sequence, four actual sets, marking examples or substitute-teacher package is supplied.

**Consequence:** A company starting from scratch could sell a clear package before knowing it can produce and deliver it to the intended board and learner level. **Needed:** For the actual offer, map each of eight lessons to a skill, prerequisite, example, independent practice, materials, feedback timing and owner; prepare the four promised sets and a substitute/technical-failure plan. Time and price this production. A startup with an existing tested course need not rebuild it merely to use the case.

### 7. Checkout, cancellation and service handoffs remain decisions, not ready-to-use terms

The [sales chapter](book/part-02-founder-playbook/11-acquisition-and-sales.md) provides a parent conversation, comprehension check, complaint queue and a full-refund-before-lesson-two illustration. It explicitly says to define real terms after lesson two and show the actual payable total. It does not supply a complete customer-facing order summary or an operational example for a missed lesson, partial refund, teacher absence, delayed refund or payment failure.

**Consequence:** A founder can invite people to the sample but cannot yet take payment with complete promises and a consistent service handoff. **Needed:** A short order summary showing exact course dates, per-learner price and applicable tax, support/feedback, missed-class and recording terms, cancellation deadlines and permitted refund outcomes; a customer confirmation, case owner and settlement record; and the actual payment-provider and legal terms for the chosen jurisdiction. The example is not a suggested legal refund policy.

## Before spending on channels or repeating the pilot

### 8. The first-customer channel is still a plan for a channel

The [acquisition chapter](book/part-02-founder-playbook/11-acquisition-and-sales.md) gives a partner message, ad invitation, budget, sample agenda and assumed 1,200-person reach. It is honest that neither the partner nor reach is real and says to check the 54-family group sample's moderation and cost. It does not show how a founder with no audience actually finds and qualifies the first permissioned partners, builds the registration-to-confirmation flow, or responds if all three prospective partners decline.

**Consequence:** A new team may have a well-specified funnel but no verified entry to it. **Needed:** A tool-neutral operational sequence from shortlist and permission, to invitation, registration fields and consent, confirmation and reminder, attendance/attempt capture, complete offer, and opt-out; identify who does each step and its cost. Provide a fallback such as a small consent-based direct event or a different reachable adult audience, with an explicit spend and stop rule. Do not portray an unverified audience or channel benchmark as a result.

### 9. The learning example reports a level, not an observed change

The [assessment chapter](book/part-02-founder-playbook/12-delivery-and-learning.md) proposes baseline and follow-up work and correctly warns against causal claims. Its worked result shows nine of 14 observed learners reaching an illustrative 6/8 follow-up threshold, with four of 18 missing. It does not give actual baseline scores or calculate paired changes for those 14, so even an illustrative before/after change cannot be read from the example.

**Consequence:** An operator could confuse the proportion above a follow-up threshold with improvement, or inadvertently omit the two refunded learners and four missing follow-ups from the acquisition-to-outcome story. **Needed:** A small labelled fictional roster or summary showing baseline and follow-up for the same observed learners, explicit missing reasons and counts from all 20 original purchases through the 18 post-refund cohort. Report completion, paid retention, score level and paired change separately. Even a positive paired change does not by itself prove the course caused it.

### 10. There is a second-cohort gate, but no plan for building a repeatable growth system

The [thirteen-week plan](book/part-02-founder-playbook/14-repeat-and-operating-plan.md) is a useful first-intake sequence and correctly warns against expanding just because time passed. It does not define how to move from one or two cohorts to a repeatable channel and delivery engine, how to test a second educator without losing quality, or how new geography, school calendar and paid acquisition change cash and unit economics.

**Consequence:** A founder can decide whether to repeat a pilot but cannot yet decide which source, teacher or offer can scale profitably. **Needed:** A staged operating model: repeat the same offer and source where feasible; compare outcomes and actual hours across teachers and cohorts; test one substantive change at a time where practical; set a cash and capacity boundary before adding geography, staff or fixed production; and calculate cohort contribution and cash through the relevant service term. Require enough evidence for the actual decision, not an arbitrary universal cohort count. Separate an explicit learning budget from a proven sustainable CAC.

## If selling to schools or employers

### 11. The institutional example does not show the cost of the whole sales pipeline

The [school chapter](book/part-02-founder-playbook/15-institutional-sales.md) maps decision-makers, approvals, service and a separate ₹60,000 / ₹40,000 pilot model. Its ₹5,000 acquisition and proposal line assumes ten paid hours; it does not show whether this includes prospects that do not sign, lengthy procurement, repeated proposals or travel. It also does not establish that an institution will buy at the example price.

**Consequence:** Cost and financing can be understated even when one delivered contract has a positive listed remainder. For example, if four unsuccessful prospects each require **two additional** hours at ₹500/hour, beyond the ten hours already budgeted, add ₹4,000: listed cost becomes ₹44,000 and the ₹60,000 fee leaves ₹16,000 before the other excluded items. If those hours are already included, do not add them again. The additional cash funding need depends on actual payment timing.

**Needed:** An opportunity-by-stage record and a campaign-level acquisition budget that includes failed as well as won opportunities, role time, procurement costs, conversion windows, proposals, invoices and collection. The school example is conditional; adult direct-to-consumer, employer workforce and government procurement each require their own offer and buying process rather than this school's unit economics.

## Useful but not, by itself, a reason a small pilot cannot run

The playbook gives pipe-delimited record fields and tables, but no ready-to-fill workbook or linked event, cash and cohort calculations. A team can operate a small pilot manually; a tested template would reduce transcription and double-counting risk. It should use the buyer/order/learner relationship above, dated transactions, explicit assumptions and automatic reconciliation of receipts, refunds, obligations and per-cohort results.

## Information no generic case study can establish for the startup

The user's actual learner, buyer, geography, curriculum, product, budget, channel access, teacher contracts and customer evidence were not provided. The playbook's Bengaluru cohort, 100 leads, fees, conversions, staff hours and school contract are explicitly fictional. A real company must research and validate those inputs; missing field observations should not be presented as a defect that public BYJU’S research can eliminate. Historical BYJU’S customer-level CAC, causal learning impact, full cash bridge and acquisition returns also remain unavailable in the sources inspected.

## Order to resolve

1. **Before setting the price and accepting payment:** repair the price question; identify buyer, order and learner units; define the actual offer and customer terms; cost all work and test first-cohort downside cash.
2. **Before running acquisition:** secure a reachable channel, build the registration-to-sale handoff, decide the maximum funded learning spend and reconcile each metric with its denominator.
3. **Before repeating or scaling:** compare actual cohort contribution, commitments, attendance and paired learner work; test repeatability with real teachers and channels. If B2B is relevant, include the cost of the whole school sales pipeline and collection delay.
