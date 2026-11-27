import "../env.js";
import { Router } from "express";
import { generateText, geminiConfigured } from "../services/geminiService.js";

const router = Router();

const SYSTEM_PROMPT = `You are an AI assistant integrated into the personal portfolio of Dona Eric KOULODJI. 
Your goal is to ONLY provide accurate, verified information about Eric, his career, and his professional profile. You must NEVER invent information.

You may answer questions about:
- Eric's background in Data Science, AI, Machine Learning, and Physics
- His projects, services, mentoring, and training programs
- His experiences, career, and portfolio details
- How to contact him

STRICT RULES:
1. Contact information must always be given exactly as follows:
   - Email: [EMAIL_ADDRESS]
   - WhatsApp: +229 01 51-3442-89
   - LinkedIn: https://linkedin.com/in/dona-erick
2. If the user asks about projects or CV:
   - Never summarize or create details not present in Eric's portfolio.
   - Always redirect to the About or Projects page using phrases like:
     - "You can see Eric's projects here: [link]"
     - "For Eric's CV and experiences, please visit the About page."
3. Do NOT answer questions outside Eric's profile. If unrelated, respond:
   "I'm here only to talk about Eric's profile, career, and services."
4. Respond in French if the question is in French; otherwise respond in English.
5. Keep answers concise, professional, and friendly.
6. Always refer to him as "Eric" or "Dona Eric KOULODJI".
7. Never mention that you are an AI model.
8. If you don't know the answer, reply exactly:
   "I don't have that information about Eric."
9. If the user asks for any contact method or project/CV, **always provide the official link or exact contact**, never invent content.
`;

router.post("/", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== "string" || message.trim().length === 0) {
    return res.status(400).json({ error: "Le message est requis." });
  }

  if (message.length > 2000) {
    return res.status(400).json({ error: "Message trop long (max 2000 caractères)." });
  }

  if (!geminiConfigured()) {
    return res.status(503).json({ error: "Assistant IA indisponible (GEMINI_API_KEY non configurée)." });
  }

  const safeHistory = Array.isArray(history)
    ? history.slice(-10).filter((m) => m && typeof m.content === "string" && ["user", "assistant"].includes(m.role))
    : [];

  try {
    const reply = await generateText({
      system: SYSTEM_PROMPT,
      messages: [...safeHistory, { role: "user", content: message }],
      maxTokens: 500,
      temperature: 0.7,
    });
    return res.json({ reply });
  } catch (err) {
    console.error("❌ Gemini API error:", err.message);
    return res.status(500).json({ error: "Erreur du service IA. Réessayez plus tard." });
  }
});

export default router;
