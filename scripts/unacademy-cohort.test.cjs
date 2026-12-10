const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const filename = path.resolve(__dirname, '../src/data/UnacademyCohortModel.tsx');
const source = fs.readFileSync(filename, 'utf8');
const compiled = ts.transpileModule(source, {compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
}}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded._compile(compiled, filename);
const {calculateCohort} = loaded.exports;

const baseline = {
  adSpend: 2000, costPerLead: 100, organicLeads: 80, conversion: 50,
  price: 1000, discount: 0, refunds: 20, tax: 0, deposit: 50,
  guarantee: 4000, advance: 25, share: 10, setup: 1000,
  support: 500, variable: 100, processing: 2, months: 2, openingCash: 0,
};
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} != ${expected}`);

test('paid and organic routes can have distinct conversion rates', () => {
  const result = calculateCohort({...baseline, organicConversion: 25});
  assert.equal(result.paidLeads, 20);
  assert.equal(result.organicLeads, 80);
  assert.equal(result.paidBuyers, 10);
  assert.equal(result.organicBuyers, 20);
  assert.equal(result.buyers, 30);
});

test('the two-channel worked example reconciles purchases and cohort cash', () => {
  const result = calculateCohort({
    adSpend: 6000, costPerLead: 60, organicLeads: 140, conversion: 12,
    organicConversion: 18 / 140 * 100, price: 2360, discount: 0, refunds: 7,
    tax: 18, deposit: 100, guarantee: 24000, advance: 100 / 3, share: 0,
    setup: 5000, support: 5000, variable: 300, processing: 2, months: 1, openingCash: 0,
  });
  assert.equal(result.paidBuyers, 12);
  assert.equal(result.organicBuyers, 18);
  assert.equal(result.buyers, 30);
  assert.equal(result.refunded, 2);
  near(result.result, 6184);
  near(result.minimumFunding, 19000);
});

test('cohort counts, additive revenue share and refunds reconcile to cash', () => {
  const result = calculateCohort(baseline);
  assert.equal(result.leads, 100);
  assert.equal(result.buyers, 50);
  assert.equal(result.refunded, 10);
  assert.equal(result.retained, 40);
  near(result.netRevenue, 40000);
  near(result.educatorShare, 4000);
  near(result.fees, 1000);
  near(result.result, 23000);
  near(result.rows.at(-1).cumulative, result.result);
  near(result.rows.reduce((sum, row) => sum + row.refunds, 0), 10000);
});

test('late payments and advance create a financing need before collections', () => {
  const result = calculateCohort({...baseline, deposit: 0, openingCash: 1000});
  near(result.minimumFunding, 4000);
  near(result.cashShortfall, 3000);
  near(result.rows.at(-1).cumulative, result.result);
});

test('tax-inclusive sales, zero buyers and nonpositive margins remain bounded', () => {
  const taxed = calculateCohort({...baseline, tax: 25});
  near(taxed.netRevenue, 32000);
  near(taxed.rows.reduce((sum, row) => sum + row.tax, 0), 8000);
  near(taxed.rows.at(-1).cumulative, taxed.result);
  const empty = calculateCohort({...baseline, conversion: 0});
  assert.equal(empty.buyers, 0);
  assert.equal(empty.maxAcquisition, null);
  const unviable = calculateCohort({...baseline, variable: 2000});
  assert.equal(unviable.breakEven, null);
});

test('a planned purchase count overrides the forecast without changing its lead estimate', () => {
  const result = calculateCohort({...baseline, plannedPurchases: 12});
  assert.equal(result.leads, 100);
  assert.equal(result.buyers, 12);
  assert.equal(result.refunded, 2);
  assert.equal(result.retained, 10);
  near(result.rows.at(-1).cumulative, result.result);
});

test('break-even checks each whole purchase count with rounded refunds', () => {
  const inputs = {...baseline, adSpend: 0, setup: 0, guarantee: 500, support: 0,
    price: 1000, refunds: 50, tax: 0, share: 0, variable: 0, processing: 0,
    months: 1, plannedPurchases: 1};
  const oneBuyer = calculateCohort(inputs);
  assert.equal(oneBuyer.refunded, 1);
  assert.equal(oneBuyer.breakEven, 2);
  assert.ok(oneBuyer.result < 0);
  assert.ok(calculateCohort({...inputs, plannedPurchases: 2}).result >= 0);
});

test('cash spent before enrolment requires financing even when deposits arrive later', () => {
  const result = calculateCohort({...baseline, deposit: 100, openingCash: 1000});
  assert.equal(result.rows[0].period, 'Before enrolment');
  assert.equal(result.rows[1].period, 'Enrolment');
  near(result.rows[0].cumulative, -4000);
  near(result.minimumFunding, 4000);
  near(result.cashShortfall, 3000);
  near(result.rows.at(-1).cumulative, result.result);
});

test('the four-week founder example reconciles purchases, refunds and cash', () => {
  const inputs = {adSpend: 6000, costPerLead: 60, organicLeads: 140, conversion: 12.5,
    price: 2360, discount: 0, refunds: 100 / 15, tax: 18, deposit: 100,
    guarantee: 24000, advance: 100 / 3, share: 0, setup: 5000, support: 5000,
    variable: 300, processing: 2, months: 1, openingCash: 0, plannedPurchases: 30};
  const result = calculateCohort(inputs);
  assert.equal(result.buyers, 30);
  assert.equal(result.refunded, 2);
  assert.equal(result.retained, 28);
  assert.equal(result.breakEven, 27);
  near(result.result, 6184);
  near(result.minimumFunding, 19000);
  near(result.rows.at(-1).cumulative, 6184);
  near(calculateCohort({...inputs, plannedPurchases: 26}).result, -427.2);
});

