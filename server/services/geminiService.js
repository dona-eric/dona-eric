import "../env.js";

/*
  Minimal Gemini client (REST, no SDK).
  Env: GEMINI_API_KEY (required), GEMINI_MODEL (optional, default gemini-2.5-flash).
*/

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const TIMEOUT_MS = 30_000;

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);
const model = () => process.env.GEMINI_MODEL || "gemini-3.8-flash";

/** OpenAI-style messages [{role, content}] → Gemini `contents`. */
function toContents(messages) {
  const contents = [];
  for (const m of messages) {
    if (!m || typeof m.content !== "string" || !m.content.trim()) continue;
    const role = m.role === "assistant" || m.role === "model" ? "model" : "user";
    // Gemini wants the conversation to start with the user…
    if (contents.length === 0 && role === "model") continue;
    // …and consecutive turns of the same role merged.
    const last = contents[contents.length - 1];
    if (last && last.role === role) last.parts[0].text += `\n\n${m.content}`;
    else contents.push({ role, parts: [{ text: m.content }] });
  }
  return contents;
}

/**
 * @param {{ system?: string, messages: {role: string, content: string}[], maxTokens?: number, temperature?: number }} opts
 * @returns {Promise<string>} generated text
 */
export async function generateText({ system, messages, maxTokens = 800, temperature = 0.7 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY manquante.");

  const generationConfig = { maxOutputTokens: maxTokens, temperature };
  // 2.5 models "think" by default and those tokens eat the output budget: off for short replies.
  if (model().includes("2.5")) generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const body = {
    contents: toContents(messages),
    generationConfig,
    ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
  };

  const res = await fetch(`${API_BASE}/${model()}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Gemini ${res.status}: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
  if (!text) {
    const reason = data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || "vide";
    throw new Error(`Gemini: réponse sans texte (${reason}).`);
  }
  return text;
}
