import { test } from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformation } from "../assignments/04-helpdesk.js";
import * as exp from "../assignments/05-expenses.js";
import { searchProduct, filterProducts, checkStock, calculateTotal } from "../assignments/06-shopping.js";

test("04: university lookup by topic, case-insensitive, with not-found", () => {
  assert.match(getUniversityInformation(" Fees ").information, /December 5/);
  assert.match(getUniversityInformation("attendance").information, /75%/);
  assert.equal(getUniversityInformation("wifi").found, false);
});

test("05: expense tools match the reference values", () => {
  exp.resetExpenses();
  assert.equal(exp.getTotalExpenses().total, 13500);
  assert.equal(exp.getCategoryExpenses("Food ").total, 2200);
  assert.equal(exp.getCategoryExpenses("rent").found, false);
  const b = Object.fromEntries(exp.getExpenseBreakdown().breakdown.map((r) => [r.category, r.total]));
  assert.deepEqual(b, { shopping: 5500, food: 2200, entertainment: 2200, travel: 1800, utilities: 1800 });
  assert.equal(exp.getExpenseBreakdown().highest.category, "shopping");
  assert.deepEqual(exp.getBudgetStatus(), { currency: "INR", budget: 20000, total: 13500, remaining: 6500 });
});

test("05 bonus: add_expense needs confirmation and a positive amount", () => {
  exp.resetExpenses();
  assert.equal(exp.addExpense({ category: "food", amount: 100, userConfirmed: false }).added, false);
  assert.equal(exp.addExpense({ category: "food", amount: -5, userConfirmed: true }).added, false);
  assert.equal(exp.addExpense({ category: "food", amount: 100, userConfirmed: true }).added, true);
  assert.equal(exp.getTotalExpenses().total, 13600);
  exp.resetExpenses();
});

test("06: store tools", () => {
  assert.equal(searchProduct("macbook air").product.price, 90000);
  assert.equal(searchProduct("iPhone").found, false);
  assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000 }).products.map((p) => p.id), [1, 2, 4]);
  assert.deepEqual(filterProducts({ category: "Laptop", maxPrice: 60000, minRamGB: 16 }).products.map((p) => p.id), [2, 4]);
  assert.equal(checkStock("Dell Inspiron").inStock, false);
  assert.equal(checkStock("ASUS Vivobook").inStock, true);
  const t = calculateTotal({ productNames: ["ASUS Vivobook", "Logitech Mouse"], budget: 60000 });
  assert.equal(t.total, 56500);
  assert.equal(t.withinBudget, true);
});

test("tool schemas avoid JSON-schema keywords Gemini rejects", async () => {
  const { toJsonSchema } = await import("@langchain/core/utils/json_schema");
  const { universityTool } = await import("../assignments/04-helpdesk.js");
  const { makeTavilyTool } = await import("../lib/tavily.js");
  const all = [universityTool, ...exp.expenseTools, ...(await import("../assignments/06-shopping.js")).shoppingTools, makeTavilyTool()];
  for (const t of all) {
    const json = JSON.stringify(toJsonSchema(t.schema));
    assert.doesNotMatch(json, /exclusiveMinimum|exclusiveMaximum/, t.name);
  }
});
