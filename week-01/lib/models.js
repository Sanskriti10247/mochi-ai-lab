import { GoogleGenAI } from "@google/genai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { MODEL } from "./env.js";

let genAI;
let chatModel;

// Native Gemini SDK client (assignment 01).
export function getGenAI() {
  genAI ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return genAI;
}

// LangChain chat model shared by assignments 02–06.
export function getChatModel() {
  chatModel ??= new ChatGoogleGenerativeAI({
    model: MODEL,
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
  });
  return chatModel;
}

export { MODEL };
