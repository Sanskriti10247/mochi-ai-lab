// Runs the real createAgent loop with LangChain's fake tool-calling model (no API key needed).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createAgent, FakeToolCallingModel } from "langchain";
import { runAgent } from "../lib/agent.js";
import { expenseTools, resetExpenses } from "../assignments/05-expenses.js";
import { universityTool } from "../assignments/04-helpdesk.js";

test("05: agent executes multiple real tools and returns only names/args", async () => {
  resetExpenses();
  const model = new FakeToolCallingModel({
    toolCalls: [[
      { name: "get_budget_status", args: {}, id: "1" },
      { name: "get_category_expenses", args: { category: "food" }, id: "2" },
    ], []],
  });
  const agent = createAgent({ model, tools: expenseTools, systemPrompt: "test" });
  const { response, toolCalls } = await runAgent(agent, "How much is left and how much on food?");
  assert.ok(response.length > 0);
  assert.deepEqual(toolCalls, [
    { name: "get_budget_status", args: {} },
    { name: "get_category_expenses", args: { category: "food" } },
  ]);
});

test("04: helpdesk tool runs inside the agent loop", async () => {
  const model = new FakeToolCallingModel({ toolCalls: [[{ name: "get_university_information", args: { topic: "fees" }, id: "1" }], []] });
  const agent = createAgent({ model, tools: [universityTool], systemPrompt: "test" });
  const { toolCalls } = await runAgent(agent, "When must I pay fees?");
  assert.deepEqual(toolCalls, [{ name: "get_university_information", args: { topic: "fees" } }]);
});
