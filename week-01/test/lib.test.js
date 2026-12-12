import { test } from "node:test";
import assert from "node:assert/strict";
import { requireString, requireEnum, requireStringArray, optionalPositiveInt } from "../lib/validate.js";
import { extractText, collectToolCalls } from "../lib/agent.js";

test("requireString rejects missing, empty, whitespace and non-strings", () => {
  assert.equal(requireString({ a: "hi" }, "a"), null);
  for (const v of [undefined, "", "   ", 5, null, ["x"]]) assert.ok(requireString({ a: v }, "a"));
  assert.ok(requireString(undefined, "a"));
});

test("requireEnum is case-insensitive and rejects unknown values", () => {
  assert.equal(requireEnum({ t: "Friendly" }, "t", ["friendly"]), null);
  assert.ok(requireEnum({ t: "rude" }, "t", ["friendly"]));
});

test("requireStringArray allows empty arrays but not bad items", () => {
  assert.equal(requireStringArray({ s: [] }, "s"), null);
  assert.equal(requireStringArray({ s: ["JS"] }, "s"), null);
  assert.ok(requireStringArray({ s: [1] }, "s"));
  assert.ok(requireStringArray({ s: [" "] }, "s"));
  assert.ok(requireStringArray({ s: "JS" }, "s"));
});

test("optionalPositiveInt", () => {
  assert.equal(optionalPositiveInt({}, "w"), null);
  assert.equal(optionalPositiveInt({ w: 6 }, "w"), null);
  assert.ok(optionalPositiveInt({ w: 0 }, "w"));
  assert.ok(optionalPositiveInt({ w: "6" }, "w"));
});

test("extractText handles strings and content-part arrays", () => {
  assert.equal(extractText({ content: "  hi " }), "hi");
  assert.equal(extractText({ content: [{ type: "text", text: "a" }, { type: "image" }, { type: "text", text: "b" }] }), "ab");
  assert.equal(extractText(undefined), "");
});

test("collectToolCalls keeps only name and args from AI messages", () => {
  const calls = collectToolCalls([
    { type: "human", content: "q" },
    { type: "ai", content: "", tool_calls: [{ id: "1", name: "get_total_expenses", args: {}, type: "tool_call" }] },
    { type: "tool", content: "{\"total\":13500}", name: "get_total_expenses" },
    { type: "ai", content: "done" },
  ]);
  assert.deepEqual(calls, [{ name: "get_total_expenses", args: {} }]);
});
