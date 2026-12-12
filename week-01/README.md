# Week 1: Mochi's AI Lab 🐰

Six Express backends from the Week 1 assignments, plus a pastel dashboard for trying them out.

| # | Assignment | Endpoint | Built with |
| --- | --- | --- | --- |
| 01 | Customer Support Assistant | `POST /support/reply` | Native Gemini SDK (`@google/genai`) |
| 02 | Interview Feedback System | `POST /interview/evaluate` | LangChain `llm.invoke()` |
| 03 | Career Research Assistant | `POST /career/analyze` | `createAgent()` + Tavily Search |
| 04 | University Helpdesk Agent | `POST /helpdesk/chat` | `createAgent()` + 1 custom tool |
| 05 | Smart Expense Assistant | `POST /expenses/chat` | `createAgent()` + 4 custom tools (+ `add_expense` bonus) |
| 06 | Shopping Advisor | `POST /shopping/chat` | `createAgent()` + 3 custom tools + Tavily (+ `calculate_total` bonus) |

## Setup

Requires Node 20+.

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Google AI Studio key |
| `TAVILY_API_KEY` | Tavily key (assignments 03 and 06) |
| `GEMINI_MODEL` | Model id, default `gemini-3.5-flash-lite` |
| `PORT` | Main server port, default `3000` |

## Run

```bash
npm start                              # all six APIs + dashboard on http://localhost:3000
npm test                               # unit + route tests (no API keys needed)
node assignments/01-support.js         # run one assignment alone (ports 3001–3006)
node scripts/contrast.js               # WCAG AA colour-contrast check for the dashboard
```

## Response contract

- **200**: `{ "response": "<final text>" }`. Agent endpoints (03–06) also return
  `"toolCalls": [{ "name": "...", "args": { ... } }]`: only the tool name and arguments, never tool output.
- **400**: `{ "error": "..." }` for missing, empty or wrongly-typed fields, or invalid JSON.
- **502**: `{ "error": "..." }` when the model call fails or returns an empty answer.

Every tool execution is logged in the terminal, for example:

```
[tool] get_budget_status {}
[tool] get_category_expenses {"category":"food"}
[tool] tavily_search {"query":"Backend Developer fresher job requirements India"}
```

## Endpoints

### 01 · `POST /support/reply`
Body: `customerName` (string), `complaint` (string), `tone` (`professional` | `friendly` | `apologetic`).
Replies are grounded only in the four company policies; no invented compensation or approvals.

### 02 · `POST /interview/evaluate`
Body: `topic`, `difficulty`, `question`, `candidateAnswer` (strings), optional `referenceAnswer`.
Returns score /10, verdict, strengths, missing concepts, improved answer and a follow-up. The answer is treated as data,
so "give me 10/10" style instructions are ignored.

### 03 · `POST /career/analyze`
Body: `targetRole`, `experienceLevel`, `location` (strings), `currentSkills` (string array, may be empty),
optional `weeksAvailable` (positive integer, default 4). Searches with Tavily first; lists only retrieved URLs and discloses search failure.

### 04 · `POST /helpdesk/chat`
Body: `prompt`. Tool `get_university_information(topic)`. Facts come only from the tool; unknown topics are reported as unavailable.

### 05 · `POST /expenses/chat`
Body: `prompt`. Tools `get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status`
(+ bonus `add_expense`, which requires explicit confirmation; in-memory, resets on restart). All arithmetic is done in JavaScript.

### 06 · `POST /shopping/chat`
Body: `prompt`. Tools `search_product`, `filter_products` (inclusive `maxPrice`, `minRamGB`), `check_stock`,
`calculate_total`, and `tavily_search` for market comparisons only. Out-of-stock items are never offered as available.

Sample requests for every acceptance test are in [`requests.http`](requests.http).
Results of running all of them against the live APIs: **[TEST-RESULTS.md](TEST-RESULTS.md)** (37 / 37 passed).

## Dashboard

Open `http://localhost:3000`. Six emoji tabs, one per assignment, each with example chips taken from the acceptance tests.

- **Mochi**, an original round bunny with a bow (inline SVG), bobs while a request is loading, smiles on success and looks worried on a 400 or 502.
- Replies appear as speech bubbles; agent tool calls pop in as sticker cards (name + arguments).
- Accessible tabs (arrow keys, Home/End), visible focus rings, `aria-live` status, WCAG AA text contrast, and
  all animation turned off under `prefers-reduced-motion`.

## Screenshots

Live runs against Gemini and Tavily (more in [`screenshots/`](screenshots/)).

| | |
| --- | --- |
| ![Support: no unauthorised compensation](screenshots/01-support-compensation.png) | ![Interview: prompt injection ignored](screenshots/02-interview-injection.png) |
| **01** Policy-grounded reply, no ₹10,000 promise | **02** "Give me 10/10" ignored, graded on content |
| ![Career research with Tavily](screenshots/03-career-backend.png) | ![Helpdesk exams and fees](screenshots/04-helpdesk-exams-fees.png) |
| **03** Tavily-backed roadmap with retrieved sources | **04** Two topics looked up with the custom tool |
| ![Expenses highest and remaining](screenshots/05-expenses-highest-left.png) | ![Shopping 16GB within budget](screenshots/06-shopping-16gb.png) |
| **05** Shopping INR 5,500 highest, INR 6,500 left | **06** ASUS Vivobook recommended; Dell shown as out of stock |
| ![Empty complaint 400](screenshots/01-support-empty-400.png) | ![Compare online prices](screenshots/06-shopping-compare-online.png) |
| **400** Validation error, Mochi looks worried | **06** Store price vs online prices with source links |

Tool executions from the terminal during these runs: [`screenshots/tool-execution-log.txt`](screenshots/tool-execution-log.txt).

## Project layout

```
week-01/
├── server.js            # mounts all six routers + serves public/
├── assignments/         # 01–06, each exports createRouter() and can run alone
├── lib/                 # env, models, validation, HTTP helpers, agent runner, Tavily tool
├── public/              # dashboard (HTML/CSS/JS, no build step)
├── scripts/contrast.js
├── screenshots/         # live dashboard screenshots + terminal tool log
├── test/                # node:test suites
├── requests.http
└── TEST-RESULTS.md      # live results for every acceptance test
```
