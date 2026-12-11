import React, {useMemo, useState} from 'react';

type Inputs = {
  adSpend: number; costPerLead: number; organicLeads: number; conversion: number; organicConversion?: number;
  price: number; discount: number; refunds: number; tax: number; deposit: number;
  guarantee: number; advance: number; share: number; setup: number;
  support: number; variable: number; processing: number; months: number; openingCash: number;
  overhead?: number; capacity?: number; cancellationOwed?: number;
};

const defaults: Inputs = {
  adSpend: 30000, costPerLead: 300, organicLeads: 0, conversion: 24, organicConversion: 24,
  price: 5900, discount: 0, refunds: 10, tax: 18, deposit: 100,
  guarantee: 40000, advance: 50, share: 10, setup: 5000,
  support: 10000, variable: 300, processing: 2, months: 1, openingCash: 50000,
  overhead: 40000, capacity: 30, cancellationOwed: 0,
};

const twoChannelExample: Inputs = {
  adSpend: 6000, costPerLead: 60, organicLeads: 140, conversion: 12, organicConversion: 18 / 140 * 100,
  price: 2360, discount: 0, refunds: 7, tax: 18, deposit: 100,
  guarantee: 24000, advance: 100 / 3, share: 0, setup: 5000,
  support: 5000, variable: 300, processing: 2, months: 1, openingCash: 0,
  overhead: 10000, capacity: 30, cancellationOwed: 0,
};

type Field = {key: keyof Inputs; label: string; min: number; max: number; step?: number | 'any'};
const fields: Field[] = [
  {key: 'adSpend', label: 'Paid acquisition spend (₹)', min: 0, max: 100000000},
  {key: 'costPerLead', label: 'Cost per paid lead (₹)', min: 1, max: 1000000},
  {key: 'organicLeads', label: 'Qualified organic leads', min: 0, max: 1000000},
  {key: 'conversion', label: 'Paid lead-to-purchase conversion (%)', min: 0, max: 100, step: 'any'},
  {key: 'organicConversion', label: 'Organic lead-to-purchase conversion (%)', min: 0, max: 100, step: 'any'},
  {key: 'price', label: 'Listed price per learner, tax-inclusive (₹)', min: 0, max: 10000000},
  {key: 'discount', label: 'Average discount (%)', min: 0, max: 100, step: 'any'},
  {key: 'refunds', label: 'Learners fully refunded (%)', min: 0, max: 100, step: 'any'},
  {key: 'tax', label: 'Tax included in price (%)', min: 0, max: 100, step: 'any'},
  {key: 'deposit', label: 'Price collected at enrolment (%)', min: 0, max: 100, step: 'any'},
  {key: 'guarantee', label: 'Educator guarantee for cohort (₹)', min: 0, max: 100000000},
  {key: 'advance', label: 'Guarantee paid before launch (%)', min: 0, max: 100, step: 'any'},
  {key: 'share', label: 'Educator share of retained net revenue, in addition to guarantee (%)', min: 0, max: 100, step: 'any'},
  {key: 'setup', label: 'One-time content and setup cost (₹)', min: 0, max: 100000000},
  {key: 'support', label: 'Monthly platform and support cost (₹)', min: 0, max: 10000000},
  {key: 'variable', label: 'Delivery cost per retained learner (₹)', min: 0, max: 10000000},
  {key: 'processing', label: 'Payment processing on gross collections (%)', min: 0, max: 100, step: 'any'},
  {key: 'months', label: 'Delivery duration (months)', min: 1, max: 24},
  {key: 'openingCash', label: 'Cash available before launch (₹)', min: 0, max: 100000000},
  {key: 'overhead', label: 'Company overhead for this period (₹)', min: 0, max: 100000000},
  {key: 'capacity', label: 'Maximum paid seats', min: 0, max: 1000000},
  {key: 'cancellationOwed', label: 'Additional educator payment if cancelled (₹)', min: 0, max: 100000000},
];

export function calculateCohort(x: Inputs & {plannedPurchases?: number}) {
  const months = Math.round(x.months);
  const paidLeads = Math.floor(x.adSpend / x.costPerLead);
  const organicLeads = Math.floor(x.organicLeads);
  const leads = paidLeads + organicLeads;
  const paidBuyers = Math.round(paidLeads * x.conversion / 100);
  const organicBuyers = x.organicConversion === undefined
    ? Math.round(leads * x.conversion / 100) - paidBuyers
    : Math.round(organicLeads * x.organicConversion / 100);
  const buyers = x.plannedPurchases === undefined
    ? paidBuyers + organicBuyers
    : Math.max(0, Math.round(x.plannedPurchases));
  const refunded = Math.min(buyers, Math.round(buyers * x.refunds / 100));
  const retained = buyers - refunded;
  const price = roundMoney(x.price * (1 - x.discount / 100));
  const grossSales = buyers * price;
  const grossRefunds = refunded * price;
  const netRevenue = (grossSales - grossRefunds) / (1 + x.tax / 100);
  const taxDue = grossSales - grossRefunds - netRevenue;
  const educatorShare = netRevenue * x.share / 100;
  const fees = grossSales * x.processing / 100;
  const variableCost = retained * x.variable;
  const fixed = x.adSpend + x.setup + x.guarantee + months * x.support;
  const result = netRevenue - educatorShare - fees - variableCost - fixed;
  const companyResult = result - (x.overhead ?? 0);
  const cancellationResult = -x.adSpend - x.setup - x.guarantee * x.advance / 100 - fees - (x.cancellationOwed ?? 0);
  const retainedContribution = price / (1 + x.tax / 100) * (1 - x.share / 100) - x.variable;
  const feePerBuyer = price * x.processing / 100;
  let breakEven: number | null = fixed === 0 ? 0 : null;
  let companyBreakEven: number | null = fixed + (x.overhead ?? 0) === 0 ? 0 : null;
  for (let candidate = 1; candidate <= 1000000 && (breakEven === null || companyBreakEven === null); candidate += 1) {
    const candidateRefunds = Math.round(candidate * x.refunds / 100);
    const candidateContribution =
      (candidate - candidateRefunds) * retainedContribution - candidate * feePerBuyer;
    if (breakEven === null && candidateContribution >= fixed - 0.000001) {
      breakEven = candidate;
    }
    if (companyBreakEven === null && candidateContribution >= fixed + (x.overhead ?? 0) - 0.000001) companyBreakEven = candidate;
  }
  const maxAcquisition = buyers ? (netRevenue - educatorShare - fees - variableCost -
    x.setup - x.guarantee - months * x.support) / buyers : null;

  let cumulative = 0;
  let minimum = 0;
  const rows = Array.from({length: months + 2}, (_, index) => {
    const month = index - 1;
    const period = index === 0 ? 'Before enrolment' : index === 1 ? 'Enrolment' : `Month ${month}`;
    const collected = month === 0 ? grossSales * x.deposit / 100 : month === 1 ? grossSales * (1 - x.deposit / 100) : 0;
    const refunds = month === 1 ? grossRefunds : 0;
    // Assume all invoiced sales are settled and refunds processed in month 1.
    const tax = month === 1 ? taxDue : 0;
    const marketing = month === -1 ? x.adSpend + x.setup : 0;
    const educators = month === -1 ? x.guarantee * x.advance / 100 : month === 0 ? 0 :
      (x.guarantee * (1 - x.advance / 100) + educatorShare) / months;
    const operating = month <= 0 ? 0 : x.support + variableCost / months;
    const processing = collected * x.processing / 100;
    const net = collected - refunds - tax - marketing - educators - operating - processing;
    cumulative += net;
    minimum = Math.min(minimum, cumulative);
    return {period, collected, refunds, tax, marketing, educators, operating, processing, net, cumulative};
  });
  return {leads, paidLeads, organicLeads, paidBuyers, organicBuyers, buyers, refunded, retained, netRevenue, educatorShare, fees, variableCost,
    contribution: netRevenue - educatorShare - fees - variableCost,
    fixed, result, companyResult, cancellationResult, breakEven, companyBreakEven, maxAcquisition, rows, minimumFunding: -minimum,
    cashShortfall: Math.max(0, -minimum - x.openingCash)};
}

const money = (n: number) => {
  const rounded = Math.round(n);
  return `₹${(Object.is(rounded, -0) ? 0 : rounded).toLocaleString('en-IN')}`;
};
const moneyExact = (n: number) => `₹${roundMoney(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

const toPaise = (amount: number) => {
  const paise = Math.round((amount + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(paise)) throw new Error('Amount is outside the supported currency range.');
  return paise;
};
const fromPaise = (paise: number) => paise / 100;
const roundMoney = (amount: number) => fromPaise(toPaise(amount));

type CashEvent = {date: string; cohort: string; kind: string; amount: number; reference?: string};
type BuyerEvent = {buyer: string; cohort?: string; transaction: string; kind: string; amount: number; reference?: string; date?:string};

export function parseCashEvents(input: string): CashEvent[] {
  return input.split(/\r?\n/).filter(line => line.trim()).map(line => {
    const parts = line.split('|').map(part => part.trim());
    if (![4, 5].includes(parts.length) || !/^\d+(\.\d{1,2})?$/.test(parts[3] ?? '')) throw new Error('Use date | cohort | type | amount | optional settlement or refund reference.');
    return {date: parts[0], cohort: parts[1], kind: parts[2].toLowerCase(), amount: Number(parts[3]), reference: parts[4] ?? ''};
  });
}

export function parseBuyerEvents(input: string): BuyerEvent[] {
  return input.split(/\r?\n/).filter(line => line.trim()).map(line => {
    const parts = line.split('|').map(part => part.trim());
    if (parts.length === 4 && /^\d+(\.\d{1,2})?$/.test(parts[3])) {
      return {buyer: parts[0], transaction: parts[1], kind: parts[2].toLowerCase(), amount: Number(parts[3]), cohort: 'Unassigned', reference: ''};
    }
    if (parts.length !== 7 || !/^\d+(\.\d{1,2})?$/.test(parts[4] ?? '') || !/^\d{4}-\d{2}-\d{2}$/.test(parts[5] ?? '') || new Date(`${parts[5]}T00:00:00Z`).toISOString().slice(0,10) !== parts[5]) throw new Error('Use buyer | cohort | unique transaction ID | type | amount | event date | settlement or refund reference.');
    return {buyer: parts[0], cohort: parts[1], transaction: parts[2], kind: parts[3].toLowerCase(), amount: Number(parts[4]), date:parts[5], reference: parts[6]};
  });
}

export function reconcileBuyers(events: BuyerEvent[], beforeDate?:string) {
  const buyers: Record<string, {cohort: string; invoiced: number; collected: number; refunded: number; waived: number; refundExposure: number; refundReleased: number; failed: number}> = Object.create(null);
  const ids = new Set<string>();
  for (const event of events.filter(item=>!beforeDate || Boolean(item.date) && item.date! < beforeDate)) {
    if (!event.buyer.trim() || !event.transaction.trim() || !['invoice','collection','refund','waiver','refund exposure','refund release','failed instalment'].includes(event.kind) || !Number.isFinite(event.amount) || event.amount < 0) throw new Error('Each buyer event needs a buyer, unique transaction ID, valid type and non-negative amount.');
    if (ids.has(event.transaction)) throw new Error(`Duplicate transaction ID: ${event.transaction}`);
    ids.add(event.transaction);
    const row = buyers[event.buyer] ??= {cohort:event.cohort?.trim() || 'Unassigned', invoiced:0, collected:0, refunded:0, waived:0, refundExposure:0, refundReleased:0, failed:0};
    if (row.cohort !== (event.cohort?.trim() || 'Unassigned')) throw new Error(`Buyer ${event.buyer} appears in more than one cohort.`);
    if (event.kind === 'invoice') row.invoiced += event.amount;
    if (event.kind === 'collection') row.collected += event.amount;
    if (event.kind === 'refund') row.refunded += event.amount;
    if (event.kind === 'waiver') row.waived += event.amount;
    if (event.kind === 'refund exposure') row.refundExposure += event.amount;
    if (event.kind === 'refund release') row.refundReleased += event.amount;
    if (event.kind === 'failed instalment') row.failed += event.amount;
  }
  return Object.entries(buyers).map(([buyer, row]) => {
    const refundExposureRemaining = row.refundExposure - row.refunded - row.refundReleased;
    const warning = row.refunded > row.collected ? 'Refund exceeds collections' : refundExposureRemaining < -0.01 ? 'Refunds and releases exceed stated refund exposure' : row.invoiced - row.collected + row.refunded - row.waived < -0.01 ? 'Credit or overpayment requires review' : '';
    return {buyer, ...row, refundExposureRemaining: Math.max(0, refundExposureRemaining), outstanding: row.invoiced - row.collected + row.refunded - row.waived, warning};
  });
}

export function calculateDatedCash(events: CashEvent[], opening: number) {
  const allowed = ['collection', 'refund', 'expense', 'tax', 'failed instalment', 'hold', 'release'];
  const ordered = events.map((event, index) => ({...event, index})).sort((a, b) => a.date.localeCompare(b.date) || a.index - b.index);
  let balance = toPaise(opening), minimum = balance, failed = 0, held = 0;
  const totals: Record<string, number> = Object.create(null);
  const heldByCohort: Record<string, number> = Object.create(null);
  const rows = ordered.map(event => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date) || Number.isNaN(Date.parse(`${event.date}T00:00:00Z`)) || new Date(`${event.date}T00:00:00Z`).toISOString().slice(0, 10) !== event.date || !event.cohort.trim() || !allowed.includes(event.kind) || !Number.isFinite(event.amount) || event.amount < 0) throw new Error('Each row needs a valid date, cohort, type and non-negative amount.');
    const amount = toPaise(event.amount);
    if (event.kind === 'release' && amount > (heldByCohort[event.cohort] ?? 0)) throw new Error('A release cannot exceed the amount held for that cohort.');
    if (event.kind === 'hold') {held += amount; heldByCohort[event.cohort] = (heldByCohort[event.cohort] ?? 0) + amount;}
    if (event.kind === 'release') {held -= amount; heldByCohort[event.cohort] -= amount;}
    const movement = event.kind === 'collection' ? amount : ['failed instalment', 'hold', 'release'].includes(event.kind) ? 0 : -amount;
    if (event.kind === 'failed instalment') failed += amount;
    balance += movement;
    minimum = Math.min(minimum, balance - held);
    totals[event.cohort] = (totals[event.cohort] ?? 0) + movement;
    return {...event, amount:fromPaise(amount), movement:fromPaise(movement), balance:fromPaise(balance), held:fromPaise(held), available:fromPaise(balance - held)};
  });
  return {rows, totals:Object.fromEntries(Object.entries(totals).map(([key,value]) => [key, fromPaise(value)])), failed:fromPaise(failed), ending:fromPaise(balance), held:fromPaise(held), heldByCohort:Object.fromEntries(Object.entries(heldByCohort).map(([key,value]) => [key,fromPaise(value)])), available:fromPaise(balance - held), additionalFunding:fromPaise(Math.max(0, -minimum))};
}

export function reconcileBuyerCash(buyerEvents: BuyerEvent[], cashEvents: CashEvent[], beforeDate?:string) {
  buyerEvents=buyerEvents.filter(event=>!beforeDate || Boolean(event.date) && event.date!<beforeDate);
  cashEvents=cashEvents.filter(event=>!beforeDate || event.date<beforeDate);
  const byReference = (events: Array<{cohort: string; reference?: string; amount: number}>) => {
    const result: Record<string, number> = Object.create(null);
    for (const event of events) {
      const ref = event.reference?.trim();
      if (!ref) continue;
      const key = `${event.cohort}\u0000${ref}`;
      result[key] = (result[key] ?? 0) + toPaise(event.amount);
    }
    return result;
  };
  const collected = buyerEvents.filter(event => event.kind === 'collection');
  const settled = cashEvents.filter(event => event.kind === 'collection');
  const refunds = buyerEvents.filter(event => event.kind === 'refund');
  const paidRefunds = cashEvents.filter(event => event.kind === 'refund');
  const grossByRef = byReference(collected.map(event => ({cohort:event.cohort?.trim() || 'Unassigned', reference:event.reference, amount:event.amount})));
  const settledByRef = byReference(settled);
  const refundByRef = byReference(refunds.map(event => ({cohort:event.cohort?.trim() || 'Unassigned', reference:event.reference, amount:event.amount})));
  const cashRefundByRef = byReference(paidRefunds);
  const batchKeys = new Set([...Object.keys(grossByRef), ...Object.keys(settledByRef)]);
  const batches = Array.from(batchKeys).map(key => {
    const [cohort, reference] = key.split('\u0000');
    const gross = grossByRef[key] ?? 0, net = settledByRef[key] ?? 0;
    return {cohort, reference, gross:fromPaise(gross), net:fromPaise(net), impliedFees:gross > 0 && net > 0 ? fromPaise(gross-net) : null, warning:!gross ? 'Cash settlement has no matched buyer collections' : !net ? 'Pending settlement; confirm the gateway status' : net > gross ? 'Cash settlement exceeds gross buyer collections' : ''};
  });
  const refundKeys = new Set([...Object.keys(refundByRef), ...Object.keys(cashRefundByRef)]);
  const refundMatches = Array.from(refundKeys).map(key => {
    const [cohort, reference] = key.split('\u0000');
    const buyerAmount = refundByRef[key] ?? 0, cashAmount = cashRefundByRef[key] ?? 0;
    return {cohort, reference, buyerAmount:fromPaise(buyerAmount), cashAmount:fromPaise(cashAmount), warning:buyerAmount === cashAmount ? '' : buyerAmount === 0 ? 'Cash refund has no matched buyer refund' : cashAmount === 0 ? 'Pending refund; confirm the gateway status and reserve' : 'Buyer refund and cash refund amounts differ'};
  });
  const buyerRows = reconcileBuyers(buyerEvents);
  const ledger = calculateDatedCash(cashEvents, 0);
  const cohorts = new Set([...buyerRows.map(row => row.cohort), ...Object.keys(ledger.heldByCohort)]);
  const reserveCoverage = Array.from(cohorts).map(cohort => {
    const obligation = buyerRows.filter(row => row.cohort === cohort).reduce((sum,row) => sum + toPaise(row.refundExposureRemaining),0);
    const held = toPaise(ledger.heldByCohort[cohort] ?? 0);
    return {cohort, obligation:fromPaise(obligation), held:fromPaise(held), uncovered:fromPaise(Math.max(0, obligation-held)), warning:obligation > held ? 'Refund exposure exceeds cash held' : ''};
  });
  const blockers = [
    ...collected.filter(event => !event.reference?.trim()).map(event => `Buyer payment ${event.transaction} has no settlement reference.`),
    ...settled.filter(event => !event.reference?.trim()).map(() => 'A cash collection has no settlement reference.'),
    ...refunds.filter(event => !event.reference?.trim()).map(event => `Buyer refund ${event.transaction} has no refund reference.`),
    ...paidRefunds.filter(event => !event.reference?.trim()).map(() => 'A cash refund has no refund reference.'),
    ...batches.filter(row => row.warning && row.warning !== 'Pending settlement; confirm the gateway status').map(row => `${row.cohort} / ${row.reference}: ${row.warning}.`),
    ...refundMatches.filter(row => row.warning && row.warning !== 'Pending refund; confirm the gateway status and reserve').map(row => `${row.cohort} / ${row.reference}: ${row.warning}.`),
    ...reserveCoverage.filter(row => row.warning).map(row => `${row.cohort}: ${row.warning} by ${moneyExact(row.uncovered)}.`),
  ];
  const warnings=[...blockers,...batches.filter(row=>row.warning==='Pending settlement; confirm the gateway status').map(row=>`${row.cohort} / ${row.reference}: ${row.warning}.`),...refundMatches.filter(row=>row.warning==='Pending refund; confirm the gateway status and reserve').map(row=>`${row.cohort} / ${row.reference}: ${row.warning}.`)];
  return {batches, refundMatches, reserveCoverage, warnings, blockers};
}

export function calculateActualCohortResult(buyerEvents:BuyerEvent[], cashEvents:CashEvent[], cohort:string, inputs:Inputs, beforeDate:string, unpaidCommitments=0) {
  const buyers=buyerEvents.filter(event=>event.cohort===cohort && Boolean(event.date) && event.date!<beforeDate);
  const cash=cashEvents.filter(event=>event.cohort===cohort && event.date<beforeDate);
  const rows=reconcileBuyers(buyers);
  const audit=reconcileBuyerCash(buyers,cash);
  const ledger=calculateDatedCash(cash,0);
  const captured=buyers.filter(event=>event.kind==='collection').reduce((sum,event)=>sum+toPaise(event.amount),0);
  const refunds=buyers.filter(event=>event.kind==='refund').reduce((sum,event)=>sum+toPaise(event.amount),0);
  const retainedGross=Math.max(0,captured-refunds);
  const netRevenue=fromPaise(Math.round(retainedGross/(1+inputs.tax/100)));
  const matchedGross=audit.batches.filter(row=>row.net>0).reduce((sum,row)=>sum+toPaise(row.gross),0);
  const matchedFees=audit.batches.filter(row=>row.net>0).reduce((sum,row)=>sum+toPaise(Math.max(0,row.impliedFees ?? 0)),0);
  const pendingGross=Math.max(0,captured-matchedGross);
  const feeEstimate=fromPaise(matchedFees+Math.round(pendingGross*inputs.processing/100));
  const paidExpenses=cash.filter(event=>event.kind==='expense').reduce((sum,event)=>sum+toPaise(event.amount),0);
  const taxPaid=cash.filter(event=>event.kind==='tax').reduce((sum,event)=>sum+toPaise(event.amount),0);
  const refundExposure=rows.reduce((sum,row)=>sum+toPaise(row.refundExposureRemaining),0);
  const activeBuyers=rows.filter(row=>row.collected-row.refunded>0).length;
  const outstanding=rows.reduce((sum,row)=>sum+row.outstanding,0);
  const taxIncluded=fromPaise(retainedGross)-netRevenue;
  const resultBeforeUnpaid=netRevenue-feeEstimate-fromPaise(paidExpenses);
  const resultAfterUnpaid=resultBeforeUnpaid-unpaidCommitments;
  return {cohort,activeBuyers,captured:fromPaise(captured),refunds:fromPaise(refunds),retainedGross:fromPaise(retainedGross),netRevenue,taxIncluded,taxPaid:fromPaise(taxPaid),fees:feeEstimate,pendingGross:fromPaise(pendingGross),paidExpenses:fromPaise(paidExpenses),unpaidCommitments,resultBeforeUnpaid,resultAfterUnpaid,refundExposure:fromPaise(refundExposure),resultAfterFullRefundExposure:resultAfterUnpaid-fromPaise(Math.round(refundExposure/(1+inputs.tax/100))),outstanding,cashMovement:ledger.totals[cohort]??0,held:ledger.heldByCohort[cohort]??0,additionalFunding:ledger.additionalFunding,audit};
}

export type GateEvidence = {qualifiedLeads:number; matureLeads:number; paidBuyers:number; checkoutVerified:boolean; offerVerified:boolean; educatorConfirmed:boolean; ledgerVerified:boolean; reconciliationClear:boolean; reconciliationWarnings?:string[]; availableCash:number; unpaidCommitments:number; decisionDate?:string};
export function evaluateCampaignGate(evidence: GateEvidence, remainingAdSpend: number) {
  const blockers:string[] = [];
  if (evidence.decisionDate && (!/^\d{4}-\d{2}-\d{2}$/.test(evidence.decisionDate) || Number.isNaN(Date.parse(`${evidence.decisionDate}T00:00:00Z`)) || new Date(`${evidence.decisionDate}T00:00:00Z`).toISOString().slice(0,10)!==evidence.decisionDate)) blockers.push('The gate decision date is invalid.');
  if (evidence.qualifiedLeads < 20) blockers.push('At least 20 qualified leads have not been recorded.');
  if (evidence.matureLeads < 20 || evidence.matureLeads > evidence.qualifiedLeads) blockers.push('At least 20 qualified leads have not completed the 48-hour offer window.');
  if (evidence.paidBuyers < 5) blockers.push('Fewer than five unique buyers have paid.');
  if (!evidence.checkoutVerified) blockers.push('Checkout has not been verified.');
  if (!evidence.offerVerified) blockers.push('The written offer and refund terms have not been checked.');
  if (!evidence.educatorConfirmed) blockers.push('Educator availability and delivery cover are not confirmed.');
  if (!evidence.ledgerVerified) blockers.push('Buyer payments and cash rows have not been reconciled to gateway and bank records.');
  if (!evidence.reconciliationClear || (evidence.reconciliationWarnings?.length ?? 0) > 0) blockers.push('Buyer, settlement, refund and reserve checks contain unresolved differences or pending items.');
  const requiredCash = toPaise(remainingAdSpend) + toPaise(evidence.unpaidCommitments);
  if (toPaise(evidence.availableCash) < requiredCash) blockers.push('Available cash after refund holds does not cover remaining spend and unpaid commitments.');
  return {passed:blockers.length === 0, blockers, requiredCash:fromPaise(requiredCash), cashAfterCommitments:fromPaise(toPaise(evidence.availableCash)-requiredCash)};
}

export function calculateDecisionScenarios(events: CashEvent[], opening: number, decisionDate: string, cohort: string, deliveryPlan: CashEvent[], cancellationPlan: CashEvent[]) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(decisionDate) || Number.isNaN(Date.parse(`${decisionDate}T00:00:00Z`)) || new Date(`${decisionDate}T00:00:00Z`).toISOString().slice(0, 10) !== decisionDate || !cohort.trim()) throw new Error('Enter a valid decision date and cohort.');
  for (const event of [...deliveryPlan, ...cancellationPlan]) if (event.cohort !== cohort || event.date <= decisionDate) throw new Error('Scenario rows must use the selected cohort and a date after the decision date.');
  const past = events.filter(event => event.date <= decisionDate);
  const otherFuture = events.filter(event => event.date > decisionDate && event.cohort !== cohort);
  const asOf = calculateDatedCash(past, opening);
  const delivery = calculateDatedCash([...past, ...otherFuture, ...deliveryPlan], opening);
  const cancellation = calculateDatedCash([...past, ...otherFuture, ...cancellationPlan], opening);
  return {asOf, delivery, cancellation};
}

export function forecastEvents(x: Inputs, buyers: number, start: string, staged = false, gatePassed = false, earlyPaidBuyers = 0): CashEvent[] {
  const date = new Date(`${start}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== start) throw new Error('Enter a valid start date.');
  const at = (days: number) => new Date(date.getTime() + days * 86400000).toISOString().slice(0, 10);
  const price = roundMoney(x.price * (1 - x.discount / 100));
  const earlyBuyers = staged ? Math.min(buyers, Math.max(0, Math.round(earlyPaidBuyers))) : buyers;
  const launch = !staged || gatePassed;
  const modeledBuyers = staged && !launch ? earlyBuyers : buyers;
  const pricePaise = toPaise(price);
  const refunded = Math.min(modeledBuyers, Math.round(modeledBuyers * x.refunds / 100));
  const depositPerBuyerPaise = Math.round(pricePaise * x.deposit / 100);
  const earlyDepositPaise = depositPerBuyerPaise * earlyBuyers;
  const laterDepositPaise = depositPerBuyerPaise * Math.max(0, launch && staged ? buyers-earlyBuyers : staged ? 0 : buyers-earlyBuyers);
  const totalDepositPaise = depositPerBuyerPaise * (staged ? modeledBuyers : buyers);
  const grossPaise = staged && !launch ? totalDepositPaise : pricePaise * modeledBuyers;
  const refundPaise = staged && !launch ? totalDepositPaise : pricePaise * refunded;
  const netPaise = Math.round((grossPaise-refundPaise)/(1+x.tax/100));
  const refundsPaise = staged && !launch ? totalDepositPaise : refundPaise;
  const earlySpend = staged ? Math.min(6000, x.adSpend) : x.adSpend;
  const restSpend = staged && !launch ? 0 : x.adSpend - earlySpend;
  const events: CashEvent[] = [
    {date:at(0),cohort:'Forecast',kind:'expense',amount:roundMoney(earlySpend + x.setup + x.guarantee * x.advance / 100)},
    {date:at(5),cohort:'Forecast',kind:'collection',amount:fromPaise(Math.round(earlyDepositPaise * (1-x.processing/100)))},
    {date:at(5),cohort:'Forecast',kind:'hold',amount:fromPaise(earlyDepositPaise)},
    {date:at(6),cohort:'Forecast',kind:'expense',amount:roundMoney(restSpend)},
    {date:at(13),cohort:'Forecast',kind:'collection',amount:fromPaise(Math.round(laterDepositPaise * (1-x.processing/100)))},
    {date:at(13),cohort:'Forecast',kind:'hold',amount:fromPaise(laterDepositPaise)},
    {date:at(37),cohort:'Forecast',kind:'collection',amount:fromPaise(Math.round((grossPaise-totalDepositPaise) * (1-x.processing/100)))},
    {date:at(37),cohort:'Forecast',kind:'release',amount:fromPaise(totalDepositPaise)},
    {date:at(37),cohort:'Forecast',kind:'refund',amount:fromPaise(refundsPaise)},
    {date:at(37),cohort:'Forecast',kind:'tax',amount:fromPaise(Math.max(0,grossPaise-refundPaise-netPaise))},
    {date:at(37),cohort:'Forecast',kind:'expense',amount:roundMoney((x.overhead ?? 0) + (staged && !launch ? (x.cancellationOwed ?? 0) : 0))},
  ];
  if (!staged || launch) for (let m = 1; m <= Math.round(x.months); m++) events.push({date:at(7 + 30*m),cohort:'Forecast',kind:'expense',amount:roundMoney((x.guarantee * (1 - x.advance / 100) + fromPaise(netPaise) * x.share / 100 + (modeledBuyers-refunded)*x.variable)/Math.round(x.months) + x.support)});
  return events;
}

const exampleLedger = `2027-03-01 | UPSC A | expense | 6000
2027-03-01 | UPSC A | expense | 5000
2027-03-02 | UPSC A | expense | 20000
2027-03-06 | UPSC A | collection | 28910 | GATEWAY-EARLY
2027-03-06 | UPSC A | hold | 29500
2027-03-07 | UPSC A | expense | 24000
2027-03-14 | UPSC A | collection | 109858 | GATEWAY-LATE
2027-03-14 | UPSC A | hold | 112100
2027-03-21 | UPSC A | release | 141600
2027-03-21 | UPSC A | refund | 11800 | REFUND-BATCH
2027-04-01 | UPSC A | tax | 19800
2027-04-01 | UPSC A | expense | 47600`;
const exampleBuyerEvents = Array.from({length:24},(_,index)=>{
  const id=`U-${String(index+1).padStart(3,'0')}`, early=index<5, eventDate=early?'2027-03-05':'2027-03-13';
  const records=[`${id} | UPSC A | INV-${id} | invoice | 5900 | ${eventDate} |`,`${id} | UPSC A | PAY-${id} | collection | 5900 | ${eventDate} | ${early?'GATEWAY-EARLY':'GATEWAY-LATE'}`,`${id} | UPSC A | EXP-${id} | refund exposure | 5900 | ${eventDate} |`];
  if(index<2) records.push(`${id} | UPSC A | REF-${id} | refund | 5900 | 2027-03-21 | REFUND-BATCH`,`${id} | UPSC A | VOID-${id} | waiver | 5900 | 2027-03-21 |`);
  else records.push(`${id} | UPSC A | EXP-RELEASE-${id} | refund release | 5900 | 2027-03-21 |`);
  return records.join('\n');
}).join('\n');

type GateControls = {cohort:string; decisionDate:string; qualifiedLeads:number; matureLeads:number; checkoutVerified:boolean; offerVerified:boolean; educatorConfirmed:boolean; ledgerVerified:boolean; unpaidCommitments:number};
type DecisionScenarioState = {decisionDate:string; cohort:string; deliveryPlan:string; cancellationPlan:string};
const decisionExamplePast = `2027-03-01 | UPSC A | expense | 6000
2027-03-01 | UPSC A | expense | 5000
2027-03-02 | UPSC A | expense | 20000
2027-03-08 | UPSC A | expense | 24000
2027-03-08 | UPSC A | collection | 127204 | GATEWAY-ALL
2027-03-08 | UPSC A | hold | 129800`;
const decisionExampleDelivery = `2027-03-20 | UPSC A | release | 129800
2027-03-20 | UPSC A | refund | 11800 | REFUND-2
2027-03-20 | UPSC A | tax | 18000
2027-03-20 | UPSC A | expense | 46000`;
const decisionExampleCancellation = `2027-03-20 | UPSC A | release | 129800
2027-03-20 | UPSC A | refund | 129800 | REFUND-ALL`;
const decisionExampleBuyers = Array.from({length:22},(_,index)=>{
  const id=`D-${String(index+1).padStart(3,'0')}`;
  return [`${id} | UPSC A | INV-${id} | invoice | 5900 | 2027-03-08 |`,
    `${id} | UPSC A | PAY-${id} | collection | 5900 | 2027-03-08 | GATEWAY-ALL`,
    `${id} | UPSC A | EXP-${id} | refund exposure | 5900 | 2027-03-08 |`].join('\n');
}).join('\n');

function DatedCashLedger({opening, values, buyers, buyerInput, input, setInput, start, setStart, source, setSource, staged, setStaged, gate, setGate}: {opening: number; values: Inputs; buyers: number; buyerInput:string; input: string; setInput: React.Dispatch<React.SetStateAction<string>>; start: string; setStart: React.Dispatch<React.SetStateAction<string>>; source: string; setSource: React.Dispatch<React.SetStateAction<string>>; staged: boolean; setStaged: React.Dispatch<React.SetStateAction<boolean>>; gate:GateControls; setGate:React.Dispatch<React.SetStateAction<GateControls>>}) {
  const fingerprint = JSON.stringify({values, buyers, start, staged, gate:{...gate,ledgerVerified:false}});
  const gateResult = useMemo(() => {
    try {
      const cashEvents = parseCashEvents(input);
      const buyerEvents = parseBuyerEvents(buyerInput);
      const paidBuyers = reconcileBuyers(buyerEvents,gate.decisionDate).filter(row => row.cohort === gate.cohort && row.collected-row.refunded > 0).length;
      const asOf = calculateDatedCash(cashEvents.filter(event => event.date < gate.decisionDate), opening);
      const audit = reconcileBuyerCash(buyerEvents, cashEvents, gate.decisionDate);
      const remainingSpend = Math.max(0, values.adSpend-Math.min(6000,values.adSpend));
      const generatedSchedule = source.startsWith('generated:');
      return {result:evaluateCampaignGate({...gate, paidBuyers, availableCash:asOf.available, reconciliationClear:audit.blockers.length === 0, reconciliationWarnings:audit.warnings, ledgerVerified:gate.ledgerVerified && !generatedSchedule}, remainingSpend), paidBuyers, availableCash:asOf.available, audit, error:''};
    } catch (error) {return {result:evaluateCampaignGate({...gate, paidBuyers:0, availableCash:-1000000000, reconciliationClear:false, ledgerVerified:false}, Math.max(0,values.adSpend-Math.min(6000,values.adSpend))), paidBuyers:0, availableCash:0, audit:null, error:error instanceof Error ? error.message : 'Invalid gate records'};}
  }, [input, buyerInput, opening, gate, values, source]);
  const calculation = useMemo(() => {
    try {
      const events = parseCashEvents(input);
      return {value: calculateDatedCash(events, opening), error: ''};
    } catch (error) {return {value: null, error: error instanceof Error ? error.message : 'Invalid ledger'};}
  }, [input, opening]);
  return <section aria-label="Dated cash ledger">
    <h3>Dated cash ledger for multiple cohorts</h3>
    <p>Enter date | cohort | type | amount | optional settlement or refund reference. Types: collection, refund, expense, tax, failed instalment, hold, release. Record tax payments as tax so the actual result does not count tax twice. Holds reserve cash; release the relevant hold before entering a refund. Failed instalments do not add cash. Enter collections at the net amount shown by the bank or gateway settlement.</p>
    <p>Generated forecasts are illustrative. The staged schedule now releases later advertising only when the evidence gate below passes; if it fails, the schedule stops the campaign and refunds early buyers. It uses the buyer count in the buyer records, a simplified settlement schedule, and a conservative refund hold. Verify actual payments, dates, contracts, other cohorts and obligations. Copy the text to retain a scenario; it is not saved automatically.</p>
    <label>Forecast schedule start date <input type="date" value={start} onChange={event => setStart(event.target.value)} /></label>
    <label><input type="checkbox" checked={staged} onChange={event => setStaged(event.target.checked)} /> Stage first ₹6,000 and up to five buyers before remaining spend</label>
    {staged && <fieldset style={{marginTop:'1rem'}}><legend>Evidence required before releasing the remaining campaign spend</legend>
      <p>Count qualified prospects for the named source, and count those who completed the 48-hour offer window before the gate date. Paid buyers are unique buyer records with a positive net captured amount dated before that date. Cash availability uses dated bank activity and refund holds through the previous day.</p>
      <label>Gate cohort or channel <input value={gate.cohort} onChange={event=>setGate(current=>({...current,cohort:event.target.value}))}/></label>
      <label>Decision date <input type="date" value={gate.decisionDate} onChange={event=>setGate(current=>({...current,decisionDate:event.target.value}))}/></label>
      <label>Qualified leads <input type="number" min="0" value={gate.qualifiedLeads} onChange={event=>setGate(current=>({...current,qualifiedLeads:Math.max(0,Math.floor(Number(event.target.value)||0))}))}/></label>
      <label>Qualified leads with a complete 48-hour offer window <input type="number" min="0" value={gate.matureLeads} onChange={event=>setGate(current=>({...current,matureLeads:Math.max(0,Math.floor(Number(event.target.value)||0))}))}/></label>
      <label>Unpaid costs and commitments not already in the ledger (₹; use zero only after checking) <input type="number" min="0" step="0.01" value={gate.unpaidCommitments} onChange={event=>setGate(current=>({...current,unpaidCommitments:Math.max(0,Number(event.target.value)||0)}))}/></label>
      <label><input type="checkbox" checked={gate.checkoutVerified} onChange={event=>setGate(current=>({...current,checkoutVerified:event.target.checked}))}/> Checkout tested successfully</label>
      <label><input type="checkbox" checked={gate.offerVerified} onChange={event=>setGate(current=>({...current,offerVerified:event.target.checked}))}/> Written offer and refund terms checked</label>
      <label><input type="checkbox" checked={gate.educatorConfirmed} onChange={event=>setGate(current=>({...current,educatorConfirmed:event.target.checked}))}/> Educator, schedule and replacement cover confirmed</label>
      <label><input type="checkbox" checked={gate.ledgerVerified} onChange={event=>setGate(current=>({...current,ledgerVerified:event.target.checked}))}/> Buyer, gateway and bank records checked by a person</label>
      <p>Unique paid buyers in this cohort: <strong>{gateResult.paidBuyers}</strong>. Available cash on {gate.decisionDate}: <strong>{money(gateResult.availableCash)}</strong>. Remaining ad spend plus unpaid commitments: <strong>{money(gateResult.result.requiredCash)}</strong>.</p>
      {gateResult.audit && gateResult.audit.warnings.length>0 && <p role="status">Review pending items before deciding: {gateResult.audit.warnings.join(' ')}</p>}
    {gateResult.error && <p role="alert">Gate inputs need correction: {gateResult.error}</p>}
      {gateResult.result.passed ? <p role="status"><strong>Gate passed.</strong> The remaining spend may be included in a scenario schedule; the founder still authorizes the actual payment.</p> : <p role="alert"><strong>Gate not passed.</strong> {gateResult.result.blockers.join(' ')}</p>}
    </fieldset>}
    <button type="button" onClick={() => {try {const rows = forecastEvents(values, buyers, start, staged, gateResult.result.passed, gateResult.paidBuyers); setInput(rows.map(row => `${row.date} | ${row.cohort} | ${row.kind} | ${row.amount.toFixed(2)} | ${row.reference ?? ''}`).join('\n')); setSource(`generated:${fingerprint}`); setGate(current=>({...current,ledgerVerified:false}));} catch {setSource('invalid');}}}>Replace ledger with forecast schedule</button>
    {source === 'invalid' && <p role="alert">Enter a valid forecast start date.</p>}
    {!source && <p role="status">This example or manually restored ledger is not linked to the current forecast. Check the event totals or generate a new schedule.</p>}
    {source.startsWith('generated:') && source !== `generated:${fingerprint}` && <p role="alert">Forecast inputs changed after this schedule was generated. The ledger has not changed; review it or generate a new schedule.</p>}
    {source === `generated:${fingerprint}` && <p role="status">This is a generated forecast schedule, not verified bank activity. Edit it against actual records before using it to pass the campaign gate.</p>}
    <label>Cash events<textarea value={input} onChange={event => {setInput(event.target.value); setSource(''); setGate(current=>({...current,ledgerVerified:false}));}} rows={10} style={{display: 'block', width: '100%', fontFamily: 'monospace'}} /></label>
    <button type="button" onClick={() => {setInput(exampleLedger); setSource(''); setGate(current=>({...current,ledgerVerified:false}));}}>Restore example ledger</button>
    {calculation.error && <p role="alert">{calculation.error}</p>}
    {calculation.value && <><p>Ending cash: <strong>{money(calculation.value.ending)}</strong>; held: <strong>{money(calculation.value.held)}</strong>; available: <strong>{money(calculation.value.available)}</strong>. Additional funding needed at the lowest available balance: <strong>{money(calculation.value.additionalFunding)}</strong>. Failed instalments recorded: <strong>{money(calculation.value.failed)}</strong>; later recovery requires a separate collection row.</p>
      <p>Net cash movements by cohort: {Object.entries(calculation.value.totals).map(([name, amount]) => `${name}: ${money(amount)}`).join('; ')}.</p>
      <p>Actual cash movement across the named cohorts is <strong>{money(Object.values(calculation.value.totals).reduce((a, b) => a + b, 0))}</strong>. The current single-cohort forecast after overhead is <strong>{money(calculateCohort({...values, plannedPurchases: buyers}).companyResult)}</strong>. These figures cover different periods and measures; the difference is not profit. Use the buyer, settlement, reserve and cohort cash report below to update the forecast with observed results and outstanding obligations.</p>
      <div style={{overflowX: 'auto'}}><table><thead><tr><th>Date</th><th>Cohort</th><th>Event</th><th>Amount</th><th>Reference</th><th>Cash movement</th><th>Balance</th><th>Held</th><th>Available</th></tr></thead><tbody>{calculation.value.rows.map(row => <tr key={row.index}><td>{row.date}</td><td>{row.cohort}</td><td>{row.kind}</td><td>{money(row.amount)}</td><td>{row.reference}</td><td>{money(row.movement)}</td><td>{money(row.balance)}</td><td>{money(row.held)}</td><td>{money(row.available)}</td></tr>)}</tbody></table></div></>}
  </section>;
}

function BuyerReconciliation({input, setInput, cashInput, inputs, cohort, cutoffDate, unpaidCommitments, illustrativeLedger, onEdit}: {input: string; setInput: React.Dispatch<React.SetStateAction<string>>; cashInput:string; inputs:Inputs; cohort:string; cutoffDate:string; unpaidCommitments:number; illustrativeLedger:boolean; onEdit:()=>void}) {
  const result = useMemo(() => {try {const events=parseBuyerEvents(input), cashEvents=parseCashEvents(cashInput), rows=reconcileBuyers(events), audit=reconcileBuyerCash(events,cashEvents), cash=calculateDatedCash(cashEvents,0); const cohorts=new Set([...rows.map(row=>row.cohort),...Object.keys(cash.totals)]); const actual=Array.from(cohorts).map(cohort=>({cohort,grossCaptured:rows.filter(row=>row.cohort===cohort).reduce((sum,row)=>sum+row.collected,0),refunds:rows.filter(row=>row.cohort===cohort).reduce((sum,row)=>sum+row.refunded,0),refundExposure:rows.filter(row=>row.cohort===cohort).reduce((sum,row)=>sum+row.refundExposureRemaining,0),outstanding:rows.filter(row=>row.cohort===cohort).reduce((sum,row)=>sum+row.outstanding,0),netSettlements:audit.batches.filter(row=>row.cohort===cohort).reduce((sum,row)=>sum+row.net,0),cashRefunds:cash.rows.filter(row=>row.cohort===cohort&&row.kind==='refund').reduce((sum,row)=>sum+row.amount,0),cashMovement:cash.totals[cohort]??0,held:cash.heldByCohort[cohort]??0})); return {rows,audit,actual,error:''};} catch (e) {return {rows:[], audit:null, actual:[], error:e instanceof Error ? e.message : 'Invalid buyer events'};}}, [input,cashInput]);
  const updated = useMemo(()=>{try{return calculateActualCohortResult(parseBuyerEvents(input),parseCashEvents(cashInput),cohort,inputs,cutoffDate,unpaidCommitments);}catch{return null;}},[input,cashInput,cohort,inputs,cutoffDate,unpaidCommitments]);
  return <section aria-label="Buyer reconciliation"><h3>Reconcile buyers, settlements and refund reserves</h3><p>Use anonymous IDs. Enter buyer | cohort | unique transaction ID | type | gross amount | event date | gateway settlement or refund reference. Types: invoice, collection, refund, waiver, refund exposure, refund release, failed instalment. Record a refund exposure when a learner could still request money back; add refund release after that entitlement expires. Collections are captured gross payments, even before bank settlement. The cash ledger records net gateway settlements and actual refund outflows with matching references. A hold is a cohort cash reserve. Data is not saved automatically.</p><label>Buyer events<textarea value={input} onChange={event => {setInput(event.target.value);onEdit();}} rows={7} style={{display:'block', width:'100%', fontFamily:'monospace'}} /></label>{result.error && <p role="alert">{result.error}</p>}{!result.error && <><div style={{overflowX:'auto'}}><table><thead><tr><th>Buyer</th><th>Cohort</th><th>Invoiced</th><th>Collected</th><th>Refunded</th><th>Refund exposure left</th><th>Waived</th><th>Failed attempts</th><th>Outstanding</th><th>Review</th></tr></thead><tbody>{result.rows.map(row => <tr key={row.buyer}><td>{row.buyer}</td><td>{row.cohort}</td><td>{money(row.invoiced)}</td><td>{money(row.collected)}</td><td>{money(row.refunded)}</td><td>{money(row.refundExposureRemaining)}</td><td>{money(row.waived)}</td><td>{money(row.failed)}</td><td>{money(row.outstanding)}</td><td>{row.warning}</td></tr>)}</tbody></table></div>
    {updated && <><h4>Updated result from dated buyer and cash records</h4><p>For {cohort}, this uses transactions dated before {cutoffDate}, the current included-tax assumption, matched gateway fees, and cash rows typed as expenses. It uses the model fee rate for captured payments still awaiting settlement. Tax payments typed as tax are excluded from costs because included tax is already removed from revenue. Enter only costs that are not already in the ledger as unpaid commitments. {illustrativeLedger?'The current ledger is illustrative or forecast-generated, so this is scenario math rather than a real cohort result.':'This calculation reflects the dated records entered; verify their completeness before relying on it.'}</p><p>Captured {moneyExact(updated.captured)}; buyer refunds {moneyExact(updated.refunds)}; tax-exclusive retained revenue {moneyExact(updated.netRevenue)}; included tax estimate {moneyExact(updated.taxIncluded)}; processing-fee estimate {moneyExact(updated.fees)}; paid non-tax costs {moneyExact(updated.paidExpenses)}.</p><p>Updated result before unpaid commitments: <strong>{moneyExact(updated.resultBeforeUnpaid)}</strong>. After {moneyExact(unpaidCommitments)} of unpaid costs: <strong>{moneyExact(updated.resultAfterUnpaid)}</strong>. If all remaining refundable exposure is returned, the result falls to approximately <strong>{moneyExact(updated.resultAfterFullRefundExposure)}</strong> before any refund-processing charge. Captured payments awaiting settlement: {moneyExact(updated.pendingGross)}; outstanding buyer balances: {moneyExact(updated.outstanding)}; cash movement to date: {moneyExact(updated.cashMovement)}; held: {moneyExact(updated.held)}.</p></>}
    {result.audit && <><h4>Actual cash and buyer position by cohort</h4><p>This reports all rows entered in the ledger, including future scenario events if present. It is cash movement, not a complete profit or tax calculation. Compare it with the updated result above and explain the difference with timing, taxes, unrecorded costs, pending settlement and refunds.</p><div style={{overflowX:'auto'}}><table><thead><tr><th>Cohort</th><th>Gross captured</th><th>Buyer refunds</th><th>Net settlements matched</th><th>Cash refunds</th><th>Cash movement</th><th>Refund exposure</th><th>Cash held</th><th>Buyer balance</th></tr></thead><tbody>{result.actual.map(row=><tr key={row.cohort}><td>{row.cohort}</td><td>{moneyExact(row.grossCaptured)}</td><td>{moneyExact(row.refunds)}</td><td>{moneyExact(row.netSettlements)}</td><td>{moneyExact(row.cashRefunds)}</td><td>{moneyExact(row.cashMovement)}</td><td>{moneyExact(row.refundExposure)}</td><td>{moneyExact(row.held)}</td><td>{moneyExact(row.outstanding)}</td></tr>)}</tbody></table></div><h4>Settlement and refund matches</h4>{result.audit.batches.length > 0 && <ul>{result.audit.batches.map(row=><li key={`${row.cohort}-${row.reference}`}>{row.cohort} / {row.reference}: gross {moneyExact(row.gross)}, bank or gateway settlement {moneyExact(row.net)}, implied fees {row.impliedFees === null ? 'pending' : moneyExact(row.impliedFees)}. {row.warning}</li>)}</ul>}{result.audit.refundMatches.length > 0 && <ul>{result.audit.refundMatches.map(row=><li key={`${row.cohort}-${row.reference}`}>{row.cohort} / {row.reference}: buyer refunds {moneyExact(row.buyerAmount)}, cash refunds {moneyExact(row.cashAmount)}. {row.warning}</li>)}</ul>}<h4>Refund reserve coverage</h4><ul>{result.audit.reserveCoverage.map(row=><li key={row.cohort}>{row.cohort}: exposure {moneyExact(row.obligation)}, held {moneyExact(row.held)}, uncovered {moneyExact(row.uncovered)}. {row.warning}</li>)}</ul>{result.audit.blockers.length > 0 ? <p role="alert"><strong>Reconciliation errors:</strong> {result.audit.blockers.join(' ')}</p> : result.audit.warnings.length > 0 ? <p role="status"><strong>Reconciliation pending:</strong> {result.audit.warnings.join(' ')}</p> : <p role="status">Buyer collections, settlement references, refunds and stated reserve exposure reconcile to the entered cash ledger.</p>}</>}
  </>}</section>;
}

function DecisionScenarioPlanner({events, opening, state, setState, onLoadExample, inputError}: {events:CashEvent[]; opening:number; state:DecisionScenarioState; setState:React.Dispatch<React.SetStateAction<DecisionScenarioState>>; onLoadExample:()=>void; inputError:string}) {
  const result = useMemo(()=>{
    try {const delivery=parseCashEvents(state.deliveryPlan), cancellation=parseCashEvents(state.cancellationPlan); return {value:calculateDecisionScenarios(events,opening,state.decisionDate,state.cohort,delivery,cancellation),error:''};}
    catch(error){return {value:null,error:error instanceof Error?error.message:'Invalid scenario rows'};}
  },[events,opening,state]);
  return <section aria-label="Decision-date scenarios"><h3>Compare delivery and cancellation from a decision date</h3><p>Copy the verified cash ledger through the decision date, then enter only future target-cohort events for each path. Future rows for other cohorts stay in both paths. Existing target-cohort rows after the decision date are replaced by the two scenario plans. Use the same opening cash and decision position for both. Record every refund, tax, fee, teacher commitment and delivery cost on its expected date.</p>
    <label>Decision date <input type="date" value={state.decisionDate} onChange={event=>setState(current=>({...current,decisionDate:event.target.value}))}/></label><label>Target cohort <input value={state.cohort} onChange={event=>setState(current=>({...current,cohort:event.target.value}))}/></label><button type="button" onClick={onLoadExample}>Load the worked 22-buyer decision example</button>
    <label>Delivery plan: date | cohort | type | amount | optional reference<textarea value={state.deliveryPlan} onChange={event=>setState(current=>({...current,deliveryPlan:event.target.value}))} rows={5} style={{display:'block',width:'100%',fontFamily:'monospace'}}/></label>
    <label>Cancellation plan: date | cohort | type | amount | optional reference<textarea value={state.cancellationPlan} onChange={event=>setState(current=>({...current,cancellationPlan:event.target.value}))} rows={5} style={{display:'block',width:'100%',fontFamily:'monospace'}}/></label>
    {inputError && <p role="alert">Fix the dated ledger before comparing scenarios: {inputError}</p>}{result.error && <p role="alert">{result.error}</p>}{!inputError && result.value && <><p>As of {state.decisionDate}: bank cash {money(result.value.asOf.ending)}, held {money(result.value.asOf.held)}, available {money(result.value.asOf.available)}. The as-of position needs {money(result.value.asOf.additionalFunding)} to cover all prior dated cash rows and holds.</p><div style={{overflowX:'auto'}}><table><thead><tr><th>Path</th><th>Ending bank cash</th><th>Ending refund holds</th><th>Ending available</th><th>Lowest-balance funding need</th><th>Difference from decision cash</th></tr></thead><tbody><tr><th>Deliver</th><td>{money(result.value.delivery.ending)}</td><td>{money(result.value.delivery.held)}</td><td>{money(result.value.delivery.available)}</td><td>{money(result.value.delivery.additionalFunding)}</td><td>{money(result.value.delivery.ending-result.value.asOf.ending)}</td></tr><tr><th>Cancel</th><td>{money(result.value.cancellation.ending)}</td><td>{money(result.value.cancellation.held)}</td><td>{money(result.value.cancellation.available)}</td><td>{money(result.value.cancellation.additionalFunding)}</td><td>{money(result.value.cancellation.ending-result.value.asOf.ending)}</td></tr></tbody></table></div>{(!state.deliveryPlan.trim() || !state.cancellationPlan.trim()) && <p role="status">One or both future paths are empty. The result repeats the as-of cash for that path; it is not a complete operating decision until you enter every remaining event.</p>}</>}
  </section>;
}

export default function UnacademyCohortModel() {
  const [values, setValues] = useState<Inputs>(defaults);
  const [ledger, setLedger] = useState(exampleLedger);
  const [buyerEvents, setBuyerEvents] = useState(exampleBuyerEvents);
  const [scheduleStart, setScheduleStart] = useState('2027-03-01');
  const [scheduleSource, setScheduleSource] = useState('');
  const [staged, setStaged] = useState(true);
  const [gate, setGate] = useState<GateControls>({cohort:'UPSC A',decisionDate:'2027-03-07',qualifiedLeads:0,matureLeads:0,checkoutVerified:false,offerVerified:false,educatorConfirmed:false,ledgerVerified:false,unpaidCommitments:0});
  const [decisionScenario, setDecisionScenario] = useState<DecisionScenarioState>({decisionDate:'2027-03-08',cohort:'UPSC A',deliveryPlan:'',cancellationPlan:''});
  const [snapshot, setSnapshot] = useState('');
  const [snapshotError, setSnapshotError] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [purchaseMode, setPurchaseMode] = useState<'forecast' | 'planned'>('forecast');
  const [plannedPurchases, setPlannedPurchases] = useState(100);
  const [plannedDraft, setPlannedDraft] = useState<string | null>(null);
  const result = useMemo(() => calculateCohort({
    ...values,
    plannedPurchases: purchaseMode === 'planned' ? plannedPurchases : undefined,
  }), [values, purchaseMode, plannedPurchases]);
  const decisionEvents = useMemo(()=>{try{return {events:parseCashEvents(ledger),error:''};}catch(error){return {events:[],error:error instanceof Error?error.message:'Invalid cash rows'};}},[ledger]);
  const commit = (field: Field, raw: string) => {
    const parsed = Number(raw);
    if (raw.trim() && Number.isFinite(parsed)) {
      const limited = Math.min(field.max, Math.max(field.min, parsed));
      setValues(current => ({...current, [field.key]: field.key === 'months' ? Math.round(limited) : limited}));
    }
    setDrafts(current => {const next = {...current}; delete next[field.key]; return next;});
  };
  const loadExample = (example: Inputs) => {
    setValues({...example});
    setDrafts({});
    setPurchaseMode('forecast');
    setPlannedPurchases(100);
    setPlannedDraft(null);
  };
  return <section aria-label="Adjustable cohort and cash model" style={{border: '1px solid var(--ifm-color-emphasis-300)', borderRadius: 8, padding: '1rem', margin: '1.5rem 0'}}>
    <h3>Adjust the cohort assumptions</h3>
    <p>Illustrative only. Change an input and leave the field to recalculate. Amounts are rupees; no learner or Unacademy data is stored.</p>
    <label>Purchase count
      <select value={purchaseMode} onChange={event => setPurchaseMode(event.target.value as 'forecast' | 'planned')} style={{marginLeft: '0.5rem'}}>
        <option value="forecast">Forecast from leads and conversion</option>
        <option value="planned">Enter planned or actual purchases</option>
      </select>
    </label>
    {purchaseMode === 'planned' && <label style={{display: 'block', marginTop: '0.8rem'}}>Planned or actual purchases
      <input type="number" min="0" max="1000000" value={plannedDraft ?? plannedPurchases}
        onChange={event => setPlannedDraft(event.target.value)}
        onBlur={() => {
          const parsed = Number(plannedDraft);
          if (plannedDraft?.trim() && Number.isFinite(parsed)) {
            setPlannedPurchases(Math.min(1000000, Math.max(0, Math.round(parsed))));
          }
          setPlannedDraft(null);
        }}
        onKeyDown={event => {if (event.key === 'Enter') event.currentTarget.blur();}}
        style={{marginLeft: '0.5rem', padding: '0.35rem', maxWidth: '8rem'}} />
    </label>}
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.8rem'}}>
      {fields.map(field => <label key={field.key} style={{display: 'flex', flexDirection: 'column', gap: '0.2rem'}}>
        <span>{field.label}</span>
        <input type="number" min={field.min} max={field.max} step={field.step ?? 1}
          value={drafts[field.key] ?? values[field.key]} onChange={event => setDrafts(current => ({...current, [field.key]: event.target.value}))}
          onBlur={event => commit(field, event.target.value)}
          onKeyDown={event => {if (event.key === 'Enter') event.currentTarget.blur();}}
          style={{padding: '0.35rem', maxWidth: '100%'}} />
      </label>)}
    </div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem'}}>
      <button type="button" onClick={() => loadExample(defaults)}>Load 24-purchase example</button>
      <button type="button" onClick={() => loadExample(twoChannelExample)}>Load 30-purchase example</button>
    </div>
    <h3>Results</h3>
    <p aria-live="polite">{purchaseMode === 'forecast' ? `${result.leads} qualified leads → ` : 'Entered purchase count → '}{result.buyers} purchases → {result.retained} retained after {result.refunded} full refunds.</p>
    {purchaseMode === 'forecast' && <p>Paid: {result.paidLeads} leads and {result.paidBuyers} purchases. Organic: {result.organicLeads} leads and {result.organicBuyers} purchases. Each route is rounded separately; refunds use one cohort-wide assumption.</p>}
    <p>Net revenue after modeled refunds and included tax: <strong>{money(result.netRevenue)}</strong>. Contribution after variable delivery, processing and educator share: <strong>{money(result.contribution)}</strong>. Cohort result after the stated fixed costs: <strong>{money(result.result)}</strong>.</p>
    <p>Result after the entered company overhead: <strong>{money(result.companyResult)}</strong>. {values.capacity !== undefined && result.buyers > values.capacity ? 'The entered purchases exceed the seat capacity. ' : ''}If cancelled before teaching, the illustrative result is <strong>{money(result.cancellationResult)}</strong>, assuming all buyers paid the full price and are fully refunded, acquisition and setup are spent, processing fees are retained and only the educator advance plus the entered additional cancellation payment are owed. This comparison does not model partial deposits, refund fees or overhead. Compare delivery and cancellation obligations and cash before deciding.</p>
    <p>First break-even purchase count under the model assumptions: <strong>{result.breakEven === null ? 'None found through 1,000,000 purchases' : result.breakEven}</strong>. Each candidate count uses rounded full refunds and the stated fixed acquisition spend.</p>
    <p>Company break-even including entered overhead: <strong>{result.companyBreakEven === null ? 'None found through 1,000,000 purchases' : result.companyBreakEven}</strong>. {result.companyBreakEven !== null && values.capacity !== undefined && result.companyBreakEven > values.capacity ? 'This exceeds the entered seat capacity.' : ''} Acquisition spend is fixed and demand is not guaranteed.</p>
    <p>Maximum blended acquisition spend per purchase at break-even, holding the other assumptions fixed: <strong>{result.maxAcquisition === null ? 'Unavailable with zero purchases' : money(result.maxAcquisition)}</strong>. The denominator includes paid and organic buyers. A negative amount means other costs already exceed revenue. This is a spending ceiling, not a forecast.</p>
    <p>Minimum financing at the modeled period boundaries: <strong>{money(result.minimumFunding)}</strong>. Additional cash needed after opening cash: <strong>{money(result.cashShortfall)}</strong>. Earlier payments within a period can require more cash.</p>
    <div style={{overflowX: 'auto'}}><table><thead><tr><th>Period</th><th>Collections</th><th>Refunds</th><th>Tax</th><th>Acquisition + setup</th><th>Educators</th><th>Delivery + fees</th><th>Net cash</th><th>Cumulative cash</th></tr></thead>
      <tbody>{result.rows.map(row => <tr key={row.period}><td>{row.period}</td><td>{money(row.collected)}</td><td>{money(row.refunds)}</td><td>{money(row.tax)}</td><td>{money(row.marketing)}</td><td>{money(row.educators)}</td><td>{money(row.operating + row.processing)}</td><td>{money(row.net)}</td><td>{money(row.cumulative)}</td></tr>)}</tbody>
    </table></div>
    <p>Schedule assumptions: acquisition, setup and the educator advance are paid before enrolment. Buyers then pay the chosen deposit; remaining instalments, full refunds and included tax on retained sales settle in month 1. Processing fees apply to all gross collections. The balance of the guarantee, additional revenue share, support and delivery costs are spread evenly over teaching months. Within each teaching month, the table nets inflows and outflows without modeling their order. These are illustrative timing choices. The model excludes corporate overhead, debt and future cohorts.</p>
    <DatedCashLedger opening={values.openingCash} values={values} buyers={result.buyers} buyerInput={buyerEvents} input={ledger} setInput={setLedger} start={scheduleStart} setStart={setScheduleStart} source={scheduleSource} setSource={setScheduleSource} staged={staged} setStaged={setStaged} gate={gate} setGate={setGate} />
    <BuyerReconciliation input={buyerEvents} setInput={setBuyerEvents} cashInput={ledger} inputs={values} cohort={gate.cohort} cutoffDate={gate.decisionDate} unpaidCommitments={gate.unpaidCommitments} illustrativeLedger={!gate.ledgerVerified||scheduleSource.startsWith('generated:')} onEdit={()=>setGate(current=>({...current,ledgerVerified:false}))} />
    <DecisionScenarioPlanner events={decisionEvents.events} opening={values.openingCash} state={decisionScenario} setState={setDecisionScenario} inputError={decisionEvents.error} onLoadExample={()=>{setLedger(decisionExamplePast); setBuyerEvents(decisionExampleBuyers); setScheduleSource(''); setGate(current=>({...current,ledgerVerified:false})); setValues(current=>({...current,openingCash:50000})); setDecisionScenario({decisionDate:'2027-03-08',cohort:'UPSC A',deliveryPlan:decisionExampleDelivery,cancellationPlan:decisionExampleCancellation});}} />
    <details><summary>Copy or restore a scenario</summary>
      <p>Create a snapshot and copy the text somewhere you control. To restore, paste it below and choose Restore. Nothing is saved or transmitted automatically; do not include personal information in cohort names.</p>
      <button type="button" onClick={() => {setSnapshot(JSON.stringify({version:2, values, purchaseMode, plannedPurchases, ledger, buyerEvents, scheduleStart, scheduleSource, staged, gate, decisionScenario}, null, 2)); setSnapshotError('');}}>Create snapshot</button>
      <label>Scenario snapshot<textarea value={snapshot} onChange={event => setSnapshot(event.target.value)} rows={8} style={{display:'block', width:'100%', fontFamily:'monospace'}} /></label>
      <button type="button" onClick={() => {try {
        const parsed = JSON.parse(snapshot);
        if (![1,2].includes(parsed.version) || !parsed.values || !['forecast','planned'].includes(parsed.purchaseMode) || !Number.isInteger(parsed.plannedPurchases) || parsed.plannedPurchases < 0 || parsed.plannedPurchases > 1000000 || typeof parsed.ledger !== 'string' || parsed.ledger.length > 200000) throw new Error('Invalid scenario.');
        const restored: Inputs = {...defaults};
        for (const field of fields) {const value = parsed.values[field.key]; if (typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max) throw new Error(`Invalid value: ${field.label}`); restored[field.key] = value;}
        if (parsed.buyerEvents !== undefined && (typeof parsed.buyerEvents !== 'string' || parsed.buyerEvents.length > 200000)) throw new Error('Invalid buyer events.');
        if (parsed.scheduleStart !== undefined && (typeof parsed.scheduleStart !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(parsed.scheduleStart))) throw new Error('Invalid schedule date.');
        if (parsed.scheduleSource !== undefined && (typeof parsed.scheduleSource !== 'string' || parsed.scheduleSource.length > 10000)) throw new Error('Invalid schedule source.');
        if (parsed.staged !== undefined && typeof parsed.staged !== 'boolean') throw new Error('Invalid staging setting.');
        const restoredGate:GateControls = parsed.gate ?? {cohort:'UPSC A',decisionDate:'2027-03-07',qualifiedLeads:0,matureLeads:0,checkoutVerified:false,offerVerified:false,educatorConfirmed:false,ledgerVerified:false,unpaidCommitments:0};
        if (typeof restoredGate.cohort !== 'string' || typeof restoredGate.decisionDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(restoredGate.decisionDate) || !Number.isInteger(restoredGate.qualifiedLeads) || !Number.isInteger(restoredGate.matureLeads) || !['checkoutVerified','offerVerified','educatorConfirmed','ledgerVerified'].every(key=>typeof (restoredGate as any)[key]==='boolean') || !Number.isFinite(restoredGate.unpaidCommitments) || restoredGate.unpaidCommitments<0) throw new Error('Invalid campaign gate.');
        const restoredDecision:DecisionScenarioState = parsed.decisionScenario ?? {decisionDate:'2027-03-08',cohort:'UPSC A',deliveryPlan:'',cancellationPlan:''};
        if (typeof restoredDecision.decisionDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(restoredDecision.decisionDate) || typeof restoredDecision.cohort !== 'string' || typeof restoredDecision.deliveryPlan !== 'string' || typeof restoredDecision.cancellationPlan !== 'string' || restoredDecision.deliveryPlan.length>200000 || restoredDecision.cancellationPlan.length>200000) throw new Error('Invalid decision scenarios.');
        setValues(restored); setPurchaseMode(parsed.purchaseMode); setPlannedPurchases(parsed.plannedPurchases); setLedger(parsed.ledger); setBuyerEvents(parsed.buyerEvents ?? ''); setScheduleStart(parsed.scheduleStart ?? '2027-03-01'); setScheduleSource(parsed.scheduleSource ?? 'unverified'); setStaged(parsed.staged ?? true); setGate(restoredGate); setDecisionScenario(restoredDecision); setDrafts({}); setPlannedDraft(null); setSnapshotError('');
      } catch (error) {setSnapshotError(error instanceof Error ? error.message : 'Invalid scenario.');}}}>Restore snapshot</button>
      {snapshotError && <p role="alert">{snapshotError}</p>}
    </details>
  </section>;
}
