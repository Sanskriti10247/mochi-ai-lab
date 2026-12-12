import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";

export class ValidationError extends Error {}
export class UpstreamError extends Error {}

// Throws a ValidationError (→ 400) when any check failed.
export function assertValid(error) {
  if (error) throw new ValidationError(error);
}

// Wraps a route: validation problems → 400, everything else → 502.
export function handle(fn) {
  return async (req, res) => {
    try {
      const result = await fn(req.body ?? {});
      return res.status(200).json(result);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);
      return res.status(502).json({ error: "The AI service failed or returned an empty answer. Please try again." });
    }
  };
}

// Malformed JSON bodies → 400 instead of Express's default HTML 400.
export function jsonErrorHandler(err, req, res, next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  return next(err);
}

export function createApp(...routers) {
  const app = express();
  app.use(express.json({ limit: "100kb" }));
  for (const router of routers) app.use(router);
  app.use(jsonErrorHandler);
  return app;
}

// Lets each assignment file run on its own: `node assignments/01-support.js`.
export function startIfMain(importMetaUrl, router, port, label) {
  if (path.resolve(process.argv[1] ?? "") !== fileURLToPath(importMetaUrl)) return;
  createApp(router).listen(port, () => console.log(`${label} running on http://localhost:${port}`));
}
