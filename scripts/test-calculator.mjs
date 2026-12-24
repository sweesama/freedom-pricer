import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import test from "node:test";

const context = createContext({ window: {} });
for (const name of ["data", "calculator"]) {
  const file = new URL(`../js/${name}.js`, import.meta.url);
  runInContext(readFileSync(file, "utf8"), context);
}
const calc = context.window.FreedomCalculator;
const plan = {
  formulaMode: "custom", customNominalReturn: 4.5,
  currentSavingsWan: 36, currentAge: 35, lifeExpectancy: 85,
  housingMode: "rent", monthlyExpense: 4000, monthlyRent: 2000,
  rentCalcMode: "months", groupId: "cn_new_tier1", cityId: "chengdu"
};

test("custom inflation preserves zero from sliders and shared plans", () => {
  for (const input of [0, "0", "0.0"]) {
    const result = calc.compute({ ...plan, customInflation: input });
    assert.equal(result.multInfo.realReturnPct, 4.5);
    assert.equal(result.M_ult, 267);
    assert.equal(result.breakdown[0].amountWan, 106.8);
    assert.equal(result.runway.investDays, 2073);
  }
});

test("nonzero rates, net rate floor and missing inputs keep their behavior", () => {
  for (const [rate, expected] of [[0.1, 4.4], [2, 2.5], [3, 1.5], [4, 0.5], [8, 0.5]]) {
    assert.equal(calc.calculateMultiplier({ ...plan, customInflation: rate }).realReturnPct, expected);
  }
  for (const rate of [undefined, null, "", "  ", "invalid", Infinity]) {
    assert.equal(calc.calculateMultiplier({ ...plan, customInflation: rate }).realReturnPct, 2.5);
  }
});

test("rent is counted once for renters and ignored for owners", () => {
  for (const [change, monthly, days] of [[{}, 6000, 1826], [{ monthlyRent: 1000 }, 5000, 2191],
    [{ housingMode: "own_paid", monthlyExpense: 6000 }, 6000, 1826]]) {
    const { runway } = calc.compute({ ...plan, ...change, customInflation: 0 });
    assert.equal(runway.monthlyBurn, monthly);
    assert.equal(runway.rawDays, days);
  }
});
