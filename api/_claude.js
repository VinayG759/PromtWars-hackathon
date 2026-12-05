// Shared Claude call: one forced tool call, returns the tool input. Files starting with "_"
// are not exposed as Vercel routes.

export const MODEL = "claude-haiku-5-5";

export async function callTool({ system, tool, content, maxTokens = 600, apiKey = process.env.ANTHROPIC_API_KEY, fetchImpl = fetch }) {
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      tools: [tool],
      tool_choice: { type: "tool", name: tool.name },
      messages: [{ role: "user", content }],
    }),
  });
  if (!res.ok) throw new Error(`Claude request failed: ${res.status}`);
  const data = await res.json();
  const call = (data.content || []).find((block) => block.type === "tool_use");
  if (!call) throw new Error("Claude returned no answer");
  return call.input;
}
