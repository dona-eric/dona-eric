import express from "express";
import { getMasterclasses, getMasterclassById } from "../services/notionService.js";
import { countRegistrations, countRegistrationsByEvent, getStorytellingTexts, saveStorytelling } from "../database.js";
import { generateText, geminiConfigured } from "../services/geminiService.js";
import { eventStart, isCancelled, isOpen, isPastEvent } from "../../src/config/masterclasses.config.js";

const router = express.Router();

// ── Storytelling of past events ──────────────────────────────────
// Generated once per event with Gemini, stored in Turso, and never awaited by a request:
// a missing text is queued and the default text is served until it is ready.
const FALLBACK_STORIES = {
  "MLOps Blueprint : Industrialiser et Déployer des Pipelines IA Reproductibles avec DVC et FastAPI":
    "Le passage de la recherche au déploiement en production est le grand défi des ingénieurs IA. Cette masterclass a été conçue comme un véritable guide de survie, montrant comment automatiser, versionner et sécuriser les pipelines.<br/><br/>Une formidable opportunité pour notre communauté de s'approprier les standards industriels actuels et de propulser leurs projets IA vers des sommets de fiabilité et de performance.",
  "Décoder l'Intelligence Artificielle : Les Clés de l'Explicabilité (XAI) pour des Modèles de Confiance":
    "Nous ne pouvons plus nous permettre d'utiliser des modèles 'boîtes noires' dans des secteurs aussi critiques que la santé ou la finance. Ce webinaire a réuni des esprits curieux et exigeants, désireux de comprendre et maîtriser les rouages internes des algorithmes.<br/><br/>En vulgarisant les concepts clés de l'explicabilité (XAI), nous redonnons le contrôle aux humains et posons les jalons d'une intelligence artificielle éthique, transparente et responsable sur le continent.",
};

const defaultStory = (mc) =>
  FALLBACK_STORIES[mc.title] ||
  mc.description ||
  `Une session d'apprentissage intensive dédiée au thème "${mc.title}". Notre communauté s'est largement mobilisée pour explorer ces concepts clés et acquérir des compétences concrètes.<br/><br/>Grâce à des cas pratiques issus de la production, les participants sont désormais parés pour implémenter ces méthodologies de pointe dans leurs projets respectifs.`;

let stories = null; // { [eventId]: text }, loaded from Turso on first use
const queue = new Map(); // eventId → event waiting for generation
let generating = false;

async function loadStories() {
  if (!stories) {
    try {
      stories = await getStorytellingTexts();
    } catch (err) {
      console.error("Storytelling: lecture Turso impossible:", err.message);
      stories = {};
    }
  }
  return stories;
}

async function drainQueue() {
  if (generating || !geminiConfigured()) return;
  generating = true;
  try {
    for (const [id, mc] of queue) {
      queue.delete(id);
      try {
        const text = await generateText({
          maxTokens: 400,
          system: "Tu es un copywriter expert en technologie pour la marque DTech-Africa. Rédige un court récit d'impact inspirant de exactement deux paragraphes (environ 80-120 mots au total) en français pour illustrer la réussite d'un webinaire ou d'une masterclass portant sur le thème fourni. Le ton doit être professionnel, dynamique et axé sur l'Afrique, l'acquisition de compétences réelles et la communauté. Sépare impérativement les deux paragraphes par la balise HTML <br/><br/>. Ne renvoie que le texte du post, sans guillemets autour.",
          messages: [{
            role: "user",
            content: `Titre : "${mc.title}". Thème : "${mc.theme}". Subtitle : "${mc.subtitle}". Nombre d'inscrits : ${mc.registrantsCount || 10}.`,
          }],
        });
        const clean = String(text || "").replace(/^"|"$/g, "").trim();
        if (clean) {
          stories[id] = clean;
          await saveStorytelling(id, clean).catch((e) => console.error("Storytelling: écriture Turso:", e.message));
        }
      } catch (err) {
        console.error(`Storytelling Gemini (${mc.title}):`, err.message);
      }
    }
  } finally {
    generating = false;
  }
}

async function storyFor(mc) {
  const all = await loadStories();
  if (all[mc.id]) return all[mc.id];
  if (geminiConfigured() && !queue.has(mc.id)) {
    queue.set(mc.id, mc);
    setImmediate(drainQueue);
  }
  return defaultStory(mc);
}

// ── Public view of an event ──────────────────────────────────────
/**
 * Adds the computed flags and removes what must stay private: the meeting link is
 * only sent by email to registrants, never exposed on the public API.
 */
function publicView(mc, registrantsCount, now) {
  const { emailContent } = mc;
  const rest = { ...mc };
  delete rest.link;
  delete rest.emailContent;
  const isPast = isPastEvent(mc, now);
  const seats = Number(mc.seats) || 0;
  return {
    ...rest,
    isPast,
    isOpen: isOpen(mc, now),
    isLocked: false, // kept for older clients: events no longer wait for the previous one
    isCancelled: isCancelled(mc),
    registrantsCount,
    isFull: seats > 0 && registrantsCount >= seats,
    emailContent: { contact: emailContent?.contact || "" },
  };
}

const byStart = (a, b) => (eventStart(a)?.getTime() ?? Infinity) - (eventStart(b)?.getTime() ?? Infinity);

/**
 * GET /api/masterclasses[?scope=upcoming|past|all][&limit=N]
 * Upcoming events come first (soonest first), then past events (latest first).
 * `limit` caps the past events only, so no upcoming event is ever hidden.
 */
router.get("/", async (req, res) => {
  try {
    const scope = ["upcoming", "past"].includes(req.query.scope) ? req.query.scope : "all";
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 0, 0), 500);
    const now = new Date();

    const [events, counts] = await Promise.all([getMasterclasses(), countRegistrationsByEvent()]);
    const upcoming = events.filter((mc) => !isPastEvent(mc, now)).sort(byStart);
    let past = events.filter((mc) => isPastEvent(mc, now)).sort((a, b) => byStart(b, a));
    if (limit) past = past.slice(0, limit);

    const selected = scope === "upcoming" ? upcoming : scope === "past" ? past : [...upcoming, ...past];
    const out = await Promise.all(
      selected.map(async (mc) => {
        const view = publicView(mc, counts[mc.id] || 0, now);
        if (view.isPast) view.storytelling = await storyFor(view);
        return view;
      })
    );
    res.set("Cache-Control", "public, max-age=60");
    res.json(out);
  } catch (error) {
    console.error("Erreur GET /api/masterclasses:", error);
    res.status(500).json({ error: "Erreur lors de la récupération des événements" });
  }
});

/** GET /api/masterclasses/:idOrSlug */
router.get("/:id", async (req, res) => {
  try {
    const masterclass = await getMasterclassById(req.params.id);
    if (!masterclass) return res.status(404).json({ error: "Événement non trouvé" });

    const view = publicView(masterclass, await countRegistrations(masterclass.id), new Date());
    if (view.isPast) view.storytelling = await storyFor(view);
    res.set("Cache-Control", "public, max-age=60");
    res.json(view);
  } catch (error) {
    console.error(`Erreur GET /api/masterclasses/${req.params.id}:`, error);
    res.status(500).json({ error: "Erreur lors de la récupération des détails" });
  }
});

export default router;
