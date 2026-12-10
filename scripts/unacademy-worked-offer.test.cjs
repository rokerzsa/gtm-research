const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/data/UnacademyCohortModel.tsx');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
}}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded._compile(compiled, filename);
const {calculateCohort, calculateDatedCash, forecastEvents, reconcileBuyers, reconcileBuyerCash,
  evaluateCampaignGate, calculateDecisionScenarios, calculateActualCohortResult, parseBuyerEvents, parseCashEvents} = loaded.exports;

const offer = {
  adSpend: 30000, costPerLead: 300, organicLeads: 0, conversion: 24,
  price: 5900, discount: 0, refunds: 10, tax: 18, deposit: 100,
  guarantee: 40000, advance: 50, share: 10, setup: 5000,
  support: 10000, variable: 300, processing: 2, months: 1, openingCash: 50000,
};

test('published worked offer reconciles forecast, profit and cash', () => {
  const x = calculateCohort(offer);
  assert.equal(x.leads, 100);
  assert.equal(x.buyers, 24);
  assert.equal(x.refunded, 2);
  assert.equal(x.netRevenue, 110000);
  assert.equal(x.contribution, 89568);
  assert.equal(x.result, 4568);
  assert.equal(x.breakEven, 23);
  assert.equal(x.rows[0].period, 'Before enrolment');
  assert.equal(x.rows[0].net, -55000);
  assert.equal(x.cashShortfall, 5000);
  assert.equal(x.rows.at(-1).cumulative, 4568);
});

test('actual 22 paid seats override the forecast and lose money', () => {
  const x = calculateCohort({...offer, plannedPurchases: 22});
  assert.equal(x.leads, 100);
  assert.equal(x.buyers, 22);
  assert.equal(x.result, -3596);
  assert.equal(x.minimumFunding, 55000);
});

test('zero upfront deposit does not conceal pre-enrolment funding', () => {
  const x = calculateCohort({...offer, deposit: 0, plannedPurchases: 24});
  assert.equal(x.rows[0].net, -55000);
  assert.equal(x.rows[1].collected, 0);
  assert.ok(x.minimumFunding >= 55000);
  assert.equal(x.rows.at(-1).cumulative, x.result);
});

test('a cohort with no fixed commitments breaks even at zero purchases', () => {
  const x = calculateCohort({...offer, adSpend: 0, guarantee: 0, setup: 0, support: 0,
    plannedPurchases: 0, refunds: 100});
  assert.equal(x.result, 0);
  assert.equal(x.breakEven, 0);
});

test('company overhead and cancellation are separate from the delivery result', () => {
  const x = calculateCohort({...offer, plannedPurchases: 22, overhead: 40000, capacity: 30, cancellationOwed: 0});
  assert.equal(x.result, -3596);
  assert.equal(x.companyResult, -43596);
  assert.equal(x.cancellationResult, -57596);
  assert.equal(x.companyBreakEven, 34);
});

test('held refund obligations reduce available funding without spending cash', () => {
  const x = calculateDatedCash([
    {date:'2027-03-01',cohort:'A',kind:'collection',amount:28910},
    {date:'2027-03-02',cohort:'A',kind:'hold',amount:29500},
    {date:'2027-03-03',cohort:'A',kind:'release',amount:29500},
    {date:'2027-03-03',cohort:'A',kind:'refund',amount:29500},
  ], 23910);
  assert.equal(x.additionalFunding, 0);
  assert.equal(x.ending, 23320);
  assert.equal(x.held, 0);
  assert.throws(() => calculateDatedCash([{date:'2027-03-01',cohort:'A',kind:'release',amount:1}], 0));
  assert.throws(() => calculateDatedCash([{date:'2027-03-01',cohort:'A',kind:'hold',amount:100}, {date:'2027-03-02',cohort:'B',kind:'release',amount:100}], 100));
});

test('forecast schedule includes overhead and reconciles company result', () => {
  const inputs = {...offer, overhead:40000};
  const forecast = calculateCohort(inputs);
  const cash = calculateDatedCash(forecastEvents(inputs, forecast.buyers, '2027-03-01'), inputs.openingCash);
  assert.equal(cash.ending, inputs.openingCash + forecast.companyResult);
  assert.ok(cash.additionalFunding > 0);
  assert.throws(() => forecastEvents(inputs, forecast.buyers, '2027-02-30'));
});

test('dated ledger combines overlapping cohorts without counting failed instalments as cash', () => {
  const x = calculateDatedCash([
    {date:'2027-03-03', cohort:'B', kind:'expense', amount:5000},
    {date:'2027-03-01', cohort:'A', kind:'expense', amount:10000},
    {date:'2027-03-02', cohort:'A', kind:'collection', amount:6000},
    {date:'2027-03-04', cohort:'A', kind:'failed instalment', amount:2000},
    {date:'2027-03-05', cohort:'A', kind:'refund', amount:1000},
    {date:'2027-03-06', cohort:'B', kind:'collection', amount:8000},
  ], 3000);
  assert.equal(x.additionalFunding, 7000);
  assert.equal(x.failed, 2000);
  assert.equal(x.ending, 1000);
  assert.equal(x.totals.A, -5000);
  assert.equal(x.totals.B, 3000);
});

test('dated ledger respects same-day order and rejects invalid dates', () => {
  const x = calculateDatedCash([{date:'2027-02-01',cohort:'A',kind:'expense',amount:100}, {date:'2027-02-01',cohort:'A',kind:'collection',amount:100}], 0);
  assert.equal(x.additionalFunding, 100);
  assert.throws(() => calculateDatedCash([{date:'2027-02-30',cohort:'A',kind:'refund',amount:1}], 0));
});

test('staged first-cohort ledger reconciles to the published offer', () => {
  const events = [
    ['2027-03-01','expense',6000], ['2027-03-01','expense',5000],
    ['2027-03-02','expense',20000], ['2027-03-06','collection',28910],
    ['2027-03-07','expense',24000], ['2027-03-14','collection',109858],
    ['2027-03-21','refund',11800], ['2027-04-01','expense',67400],
  ].map(([date,kind,amount]) => ({date,cohort:'UPSC A',kind,amount}));
  const x = calculateDatedCash(events, 50000);
  assert.equal(x.ending, 54568);
  assert.equal(x.additionalFunding, 0);
  assert.equal(Math.min(...x.rows.map(row => row.balance)), 19000);
  assert.equal(x.totals['UPSC A'], 4568);
});

test('staged forecast reserves early buyer deposits before remaining ad spend', () => {
  const x = calculateDatedCash(forecastEvents(offer, 24, '2027-03-01', true, true, 5), 50000);
  const afterAd = x.rows.find(row => row.date === '2027-03-07');
  assert.equal(afterAd.balance, 23910);
  assert.equal(afterAd.held, 29500);
  assert.equal(afterAd.available, -5590);
  assert.equal(x.additionalFunding, 7832);
  assert.equal(x.ending, 54568);
  const failedGate = calculateDatedCash(forecastEvents(offer, 24, '2027-03-01', true, false, 4), 50000);
  assert.equal(failedGate.rows.find(row => row.date === '2027-03-07').amount, 0);
  assert.equal(failedGate.rows.find(row => row.kind === 'refund').amount, 23600);
});

test('buyer reconciliation flags duplicates and excessive refunds', () => {
  const x = reconcileBuyers([{buyer:'A',transaction:'i',kind:'invoice',amount:5900}, {buyer:'A',transaction:'p',kind:'collection',amount:2000}, {buyer:'A',transaction:'r',kind:'refund',amount:1000}]);
  assert.equal(x[0].outstanding, 4900);
  assert.throws(() => reconcileBuyers([{buyer:'A',transaction:'x',kind:'invoice',amount:1},{buyer:'B',transaction:'x',kind:'invoice',amount:1}]));
  assert.equal(reconcileBuyers([{buyer:'A',transaction:'r',kind:'refund',amount:1}])[0].warning, 'Refund exceeds collections');
});

test('higher-priced thirty-seat sensitivity covers illustrative overhead', () => {
  const inputs = {...offer, price:6700, overhead:40000, plannedPurchases:30};
  const x = calculateCohort(inputs);
  assert.equal(x.refunded, 3);
  assert.ok(Math.abs(x.companyResult - 854.5762711864) < 0.001);
  const cash = calculateDatedCash(forecastEvents(inputs, 30, '2027-03-01', true, true, 5), 50000);
  assert.equal(cash.additionalFunding, 9020);
  assert.equal(cash.ending,50854.57);
});

test('dated cancellation and delivery share the same 22-buyer decision position', () => {
  const pre = [{date:'2027-03-01',cohort:'A',kind:'expense',amount:55000},{date:'2027-03-08',cohort:'A',kind:'collection',amount:127204},{date:'2027-03-08',cohort:'A',kind:'hold',amount:129800}];
  const release = {date:'2027-03-20',cohort:'A',kind:'release',amount:129800};
  const cancel = calculateDatedCash([...pre,release,{date:'2027-03-20',cohort:'A',kind:'refund',amount:129800}],50000);
  const deliver = calculateDatedCash([...pre,release,{date:'2027-03-20',cohort:'A',kind:'refund',amount:11800},{date:'2027-03-20',cohort:'A',kind:'expense',amount:64000}],50000);
  assert.equal(cancel.ending,-7596);
  assert.equal(deliver.ending,46404);
});

test('paise accounting accepts its own rounded staged refund release', () => {
  const fractional = {...offer, discount:0.21};
  const events = forecastEvents(fractional, 24, '2027-03-01', true, true, 5);
  const holds = events.filter(event=>event.kind==='hold').reduce((sum,event)=>sum+Math.round(event.amount*100),0);
  const release = events.find(event=>event.kind==='release');
  assert.equal(Math.round(release.amount*100), holds);
  assert.doesNotThrow(()=>calculateDatedCash(events,50000));
});

test('buyer, settlement, refund and reserve records reconcile by reference and cohort', () => {
  const buyerEvents = [
    {buyer:'A-001',cohort:'UPSC A',transaction:'INV-1',kind:'invoice',amount:5900,date:'2027-03-01'},
    {buyer:'A-001',cohort:'UPSC A',transaction:'PAY-1',kind:'collection',amount:5900,date:'2027-03-01',reference:'SET-1'},
    {buyer:'A-001',cohort:'UPSC A',transaction:'EXP-1',kind:'refund exposure',amount:5900,date:'2027-03-01'},
    {buyer:'A-001',cohort:'UPSC A',transaction:'REF-1',kind:'refund',amount:1000,date:'2027-03-02',reference:'REF-1'},
    {buyer:'A-001',cohort:'UPSC A',transaction:'FAIL-1',kind:'failed instalment',amount:2000,date:'2027-03-02'},
  ];
  const cashEvents = [
    {date:'2027-03-01',cohort:'UPSC A',kind:'collection',amount:5782,reference:'SET-1'},
    {date:'2027-03-01',cohort:'UPSC A',kind:'hold',amount:5900},
    {date:'2027-03-02',cohort:'UPSC A',kind:'release',amount:1000},
    {date:'2027-03-02',cohort:'UPSC A',kind:'refund',amount:1000,reference:'REF-1'},
  ];
  const audit = reconcileBuyerCash(buyerEvents,cashEvents,'2027-03-03');
  assert.deepEqual(audit.blockers,[]);
  assert.equal(audit.batches[0].impliedFees,118);
  assert.equal(audit.refundMatches[0].buyerAmount,audit.refundMatches[0].cashAmount);
  assert.equal(audit.reserveCoverage[0].obligation,4900);
  assert.equal(audit.reserveCoverage[0].held,4900);
  assert.equal(reconcileBuyers(buyerEvents)[0].failed,2000);
  const uncovered = reconcileBuyerCash(buyerEvents,[...cashEvents.filter(row=>row.kind!=='hold'),{date:'2027-03-01',cohort:'UPSC A',kind:'hold',amount:5000}]);
  assert.ok(uncovered.blockers.some(message=>message.includes('exceeds cash held by ₹900')));
});

test('campaign gate uses observed matured leads, unique paid buyers, readiness and cash', () => {
  const base = {qualifiedLeads:20,matureLeads:20,paidBuyers:5,checkoutVerified:true,offerVerified:true,educatorConfirmed:true,ledgerVerified:true,reconciliationClear:true,availableCash:30000,unpaidCommitments:1000};
  assert.equal(evaluateCampaignGate(base,24000).passed,true);
  assert.equal(evaluateCampaignGate({...base,matureLeads:19},24000).passed,false);
  assert.equal(evaluateCampaignGate({...base,paidBuyers:4},24000).passed,false);
  assert.equal(evaluateCampaignGate({...base,availableCash:24999},24000).passed,false);
  assert.equal(evaluateCampaignGate({...base,reconciliationClear:false},24000).passed,false);
});

test('pending settlement or refund reconciliation blocks the staged spend gate', () => {
  const base = {qualifiedLeads:20,matureLeads:20,paidBuyers:5,checkoutVerified:true,offerVerified:true,educatorConfirmed:true,ledgerVerified:true,reconciliationClear:true,availableCash:100000,unpaidCommitments:0};
  const buyerEvents = [
    {buyer:'A-001',cohort:'UPSC A',transaction:'PAY-1',kind:'collection',amount:5900,date:'2027-03-01',reference:'SET-PENDING'},
    {buyer:'A-001',cohort:'UPSC A',transaction:'EXP-1',kind:'refund exposure',amount:5900,date:'2027-03-01'},
  ];
  const audit = reconcileBuyerCash(buyerEvents,[{date:'2027-03-01',cohort:'UPSC A',kind:'hold',amount:5900}],'2027-03-02');
  assert.deepEqual(audit.blockers,[]);
  assert.ok(audit.warnings.some(message=>message.includes('Pending settlement')));
  assert.equal(audit.batches[0].impliedFees,null);
  assert.equal(evaluateCampaignGate({...base,reconciliationWarnings:audit.warnings},24000).passed,false);
});

test('dated records update the result for partial refunds, matched fees and unpaid commitments', () => {
  const inputs={...offer,tax:18,processing:2,variable:0,share:0};
  const buyerEvents=parseBuyerEvents([
    'A-001 | UPSC A | INV-1 | invoice | 5900 | 2027-03-01 |',
    'A-001 | UPSC A | PAY-1 | collection | 5900 | 2027-03-01 | SET-1',
    'A-001 | UPSC A | EXP-1 | refund exposure | 5900 | 2027-03-01 |',
    'A-001 | UPSC A | REF-1 | refund | 1000 | 2027-03-02 | REF-1',
  ].join('\n'));
  const cashEvents=parseCashEvents([
    '2027-03-01 | UPSC A | collection | 5782 | SET-1',
    '2027-03-01 | UPSC A | hold | 5900',
    '2027-03-02 | UPSC A | release | 1000',
    '2027-03-02 | UPSC A | refund | 1000 | REF-1',
    '2027-03-02 | UPSC A | expense | 1000',
    '2027-03-02 | UPSC A | tax | 50',
  ].join('\n'));
  const result=calculateActualCohortResult(buyerEvents,cashEvents,'UPSC A',inputs,'2027-03-03',500);
  assert.equal(result.captured,5900);
  assert.equal(result.refunds,1000);
  assert.equal(result.fees,118);
  assert.equal(result.taxPaid,50);
  assert.equal(result.paidExpenses,1000);
  assert.equal(result.refundExposure,4900);
  assert.equal(result.resultBeforeUnpaid,3034.54);
  assert.equal(result.resultAfterUnpaid,2534.54);
  assert.equal(result.resultAfterFullRefundExposure,-1618);
  assert.throws(()=>parseBuyerEvents('A | UPSC A | P | collection | 1 | 2027-02-30 | B'));
});

test('decision date compares delivery and cancellation from one cash position', () => {
  const past = [
    {date:'2027-03-01',cohort:'UPSC A',kind:'expense',amount:31000},
    {date:'2027-03-08',cohort:'UPSC A',kind:'expense',amount:24000},
    {date:'2027-03-08',cohort:'UPSC A',kind:'collection',amount:127204,reference:'SET-ALL'},
    {date:'2027-03-08',cohort:'UPSC A',kind:'hold',amount:129800},
  ];
  const delivery = [
    {date:'2027-03-20',cohort:'UPSC A',kind:'release',amount:129800},
    {date:'2027-03-20',cohort:'UPSC A',kind:'refund',amount:11800,reference:'REF-2'},
    {date:'2027-03-20',cohort:'UPSC A',kind:'expense',amount:64000},
  ];
  const cancellation = [
    {date:'2027-03-20',cohort:'UPSC A',kind:'release',amount:129800},
    {date:'2027-03-20',cohort:'UPSC A',kind:'refund',amount:129800,reference:'REF-ALL'},
  ];
  const result = calculateDecisionScenarios(past,50000,'2027-03-08','UPSC A',delivery,cancellation);
  assert.equal(result.asOf.ending,122204);
  assert.equal(result.asOf.available,-7596);
  assert.equal(result.delivery.ending,46404);
  assert.equal(result.cancellation.ending,-7596);
  assert.throws(()=>calculateDecisionScenarios(past,50000,'2027-03-08','UPSC A',[{...delivery[0],date:'2027-03-08'}],cancellation));
});

test('the higher-price case exposes one-sale, refund and acquisition downside', () => {
  const base={...offer,price:6700,overhead:40000,capacity:30,plannedPurchases:30};
  assert.ok(Math.abs(calculateCohort(base).companyResult-854.5762711864)<0.001);
  assert.ok(Math.abs(calculateCohort({...base,plannedPurchases:29}).companyResult+3821.593220339)<0.001);
  assert.ok(Math.abs(calculateCohort({...base,refunds:100/30*4}).companyResult+3955.593220339)<0.001);
  assert.ok(Math.abs(calculateCohort({...base,adSpend:35000}).companyResult+4145.423728814)<0.001);
});
