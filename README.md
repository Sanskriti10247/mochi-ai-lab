# 🐰 Mochi AI Lab

My AI Engineering course work, one folder per week, with Mochi the bunny as the lab's mascot.

| Week | Topics | Folder | Briefs |
| --- | --- | --- | --- |
| 1 | Gemini SDK, LangChain, Tavily, custom tools, AI agents | [`week-01`](week-01/README.md) | [`briefs/week-1`](briefs/week-1/README.md) |

Each week is a self-contained Node project with its own `package.json`, `.env.example` and README.

## Quick start

```bash
cd week-01
npm install
cp .env.example .env   # add your own keys
npm start              # http://localhost:3000
```

Never commit `.env`: it is gitignored at the repo root.
