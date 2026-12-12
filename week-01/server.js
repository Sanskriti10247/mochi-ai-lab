// Mochi's AI Lab · Week 1: all six assignments + the dashboard on one port.
import express from "express";
import { PORT } from "./lib/env.js";
import { createApp } from "./lib/http.js";
import { createRouter as support } from "./assignments/01-support.js";
import { createRouter as interview } from "./assignments/02-interview.js";
import { createRouter as career } from "./assignments/03-career.js";
import { createRouter as helpdesk } from "./assignments/04-helpdesk.js";
import { createRouter as expenses } from "./assignments/05-expenses.js";
import { createRouter as shopping } from "./assignments/06-shopping.js";

const app = createApp(support(), interview(), career(), helpdesk(), expenses(), shopping());
app.use(express.static(new URL("./public", import.meta.url).pathname));

app.listen(PORT, () => {
  console.log(`🐰 Mochi's AI Lab (Week 1) running on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) console.warn("⚠  GEMINI_API_KEY is not set: AI calls will return 502.");
  if (!process.env.TAVILY_API_KEY) console.warn("⚠  TAVILY_API_KEY is not set: web search will report failure.");
});
