import "dotenv/config";

export const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const PORT = Number(process.env.PORT) || 3000;
