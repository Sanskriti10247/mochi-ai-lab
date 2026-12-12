import { UpstreamError } from "./http.js";

// Message content can be a string or an array of content parts.
export function extractText(message) {
  const content = message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.type === "text" ? part.text ?? "" : ""))
      .join("")
      .trim();
  }
  return "";
}

function isAIMessage(message) {
  const type = message?._getType?.() ?? message?.type ?? message?.role;
  return type === "ai" || type === "assistant";
}

// Only the tool name and arguments: tool results are never returned to clients.
export function collectToolCalls(messages = []) {
  return messages
    .filter(isAIMessage)
    .flatMap((m) => m.tool_calls ?? [])
    .map(({ name, args }) => ({ name, args: args ?? {} }));
}

export function logTool(name, args) {
  console.log(`[tool] ${name} ${JSON.stringify(args ?? {})}`);
}

export async function runAgent(agent, prompt) {
  const result = await agent.invoke({ messages: [{ role: "user", content: prompt }] });
  const messages = result?.messages ?? [];
  const finalAI = [...messages].reverse().find(isAIMessage);
  const response = extractText(finalAI);
  if (!response) throw new UpstreamError("Agent returned an empty answer");
  return { response, toolCalls: collectToolCalls(messages) };
}
