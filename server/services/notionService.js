import { Client } from "@notionhq/client";
import dotenv from "dotenv";
import {
  eventStart, eventType, isDraft, localParts, slugify,
} from "../../src/config/masterclasses.config.js";

dotenv.config();

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const databaseId = process.env.NOTION_DATABASE_ID;

/**
 * Mappe une page Notion vers un objet Masterclass
 * Ces noms de propriétés devront correspondre aux noms de tes colonnes dans Notion.
 */
function mapNotionPageToMasterclass(page) {
  const props = page.properties;
  
  // Utilitaires d'extraction
  // A Notion text is split into chunks at every formatting change (bold, link…): join them all.
  const joinText = (chunks) => (Array.isArray(chunks) ? chunks.map((t) => t?.plain_text || "").join("") : "");
  const getText = (prop) => joinText(prop?.rich_text);
  const getTitle = (prop) => joinText(prop?.title);
  const getDate = (prop) => prop?.date?.start || "";
  const getSelect = (prop) => prop?.select?.name || "";
  const getNumber = (prop) => prop?.number || 0;
  
  // Utilitaire pour extraire un tableau depuis un texte (séparé par des sauts de ligne)
  const getArray = (prop) => {
    const text = getText(prop);
    return text.split('\n').map(item => item.replace(/^- /, '').trim()).filter(Boolean);
  };

  // Utilitaire pour le programme (texte structuré "20h00: Titre")
  const getProgram = (prop) => {
    const text = getText(prop);
    try {
      if (text.trim().startsWith('[')) return JSON.parse(text); // Support du JSON direct
    } catch { /* not JSON: fall through to line parsing */ }
    
    return text.split('\n').map(line => {
      const match = line.match(/^(\d{2}h\d{2})\s*[:-]\s*(.+)$/);
      if (match) return { time: match[1], title: match[2].trim() };
      return null;
    }).filter(Boolean);
  };

  return {
    id: page.id,
    createdAt: page.created_time || "",
    type: getSelect(props.Type) || "masterclass",
    status: getSelect(props.Status) || "active",
    // Optional "Slug" column (text): the public link, e.g. "rag-en-production".
    slug: slugify(getText(props.Slug)),
    
    title: getTitle(props.Name || props.Titre || props.Title),
    subtitle: getText(props.Subtitle || props.Sous_titre),
    theme: getSelect(props.Theme || props.Thème),
    themeColor: getText(props.ThemeColor || props.Couleur) || "#6C63FF",
    accentColor: getText(props.AccentColor),
    
    date: getDate(props.Date),
    time: getText(props.Time || props.Heure),
    duration: getText(props.Duration || props.Durée),
    
    image: getText(props.Image) || "/masterclass/dataops_mlops.webp",
    imageAlt: getText(props.ImageAlt),
    
    format: getSelect(props.Format) || "En ligne",
    link: getText(props.Link || props.Lien),
    location: getText(props.Location || props.Lieu),
    
    description: getText(props.Description),
    objectives: getArray(props.Objectives || props.Objectifs),
    program: getProgram(props.Program || props.Programme),
    prerequisites: getArray(props.Prerequisites || props.Prérequis),
    
    price: getText(props.Price || props.Prix) || "Gratuit",
    seats: getNumber(props.Seats || props.Places),
    
    speaker: {
      name: getText(props.SpeakerName || props.Intervenant) || "Eric KOULODJI",
      title: getText(props.SpeakerTitle || props.Titre_Intervenant) || "Data Scientist",
      avatar: getText(props.SpeakerAvatar || props.Avatar_Intervenant) || "/eric-donerick.jpg",
    },
    
    emailContent: {
      subject: getText(props.EmailSubject || props.Email_Objet) || "✅ Inscription confirmée",
      welcomeMessage: getText(props.EmailWelcome || props.Email_Bienvenue) || "Votre place est réservée !",
      sessionLink: getText(props.Link || props.Lien), 
      reminder: getText(props.EmailReminder || props.Email_Rappel) || "Un rappel vous sera envoyé 24h avant la session.",
      contact: getText(props.EmailContact || props.Contact) || "dtech.afrik@gmail.com",
    }
  };
}

const MOCK_EVENTS = [
  {
    id: "c591c17b-fa0b-41a8-9b1a-94941d17fad9",
    type: "masterclass",
    status: "Active",
    title: "MLOps Blueprint : Industrialiser et Déployer des Pipelines IA Reproductibles avec DVC et FastAPI",
    subtitle: "",
    theme: "Data Science",
    themeColor: "#6C63FF",
    accentColor: "",
    date: "2026-06-20",
    time: "20:00",
    duration: "2h",
    image: "/masterclass/dataops_mlops.webp",
    imageAlt: "",
    format: "En ligne",
    link: "",
    location: "",
    description: "Passer du code de recherche (Notebook) à une architecture logicielle de niveau industriel. Repartir avec un template de projet propre, versionné, scalable et prêt pour le déploiement continu (CI/CD).",
    objectives: [
      "Comprendre pourquoi Git ne suffit plus pour gérer données et modèles",
      "Maîtriser DVC pour la traçabilité et la reproductibilité des expériences ML",
      "Développer une API de production performante et documentée avec FastAPI",
      "Structurer son repo GitHub de manière industrielle (prêt CI/CD)"
    ],
    program: [],
    prerequisites: [
      "Comprendre pourquoi Git ne suffit plus pour gérer données et modèles",
      "Maîtriser DVC pour la traçabilité et la reproductibilité des expériences ML",
      "Développer une API de production performante et documentée avec FastAPI",
      "Structurer son repo GitHub de manière industrielle (prêt CI/CD)"
    ],
    price: "Gratuit",
    seats: 100,
    speaker: {
      name: "Eric KOULODJI",
      title: "Data Scientist",
      avatar: "/eric-donerick.jpg"
    },
    emailContent: {
      subject: "✅ Inscription confirmée",
      welcomeMessage: "Votre place est réservée !",
      sessionLink: "",
      reminder: "Un rappel vous sera envoyé 24h avant la session.",
      contact: "dtech.afrik@gmail.com"
    }
  },
  {
    id: "f2d48e72-aad0-4632-86e2-364c4dc9ec4a",
    type: "webinaire",
    status: "Active",
    title: "Décoder l'Intelligence Artificielle : Les Clés de l'Explicabilité (XAI) pour des Modèles de Confiance",
    subtitle: "",
    theme: "IA / Machine Learning",
    themeColor: "#6C63FF",
    accentColor: "",
    date: "2026-06-13",
    time: "20:00",
    duration: "1h30",
    image: "/masterclass/dataops_mlops.webp",
    imageAlt: "",
    format: "En ligne",
    link: "",
    location: "",
    description: "Comprendre pourquoi la précision d'un modèle ne suffit pas et repartir avec une méthode claire pour auditer, interpréter et faire accepter un modèle d'IA dans le monde réel (santé, environnement, finance).",
    objectives: [
      "Comprendre pourquoi la précision d'un modèle ne suffit pas",
      "Repartir avec une méthode claire pour auditer et interpréter un modèle d'IA",
      "Faire accepter un modèle d'IA dans le monde réel (santé, environnement, finance)"
    ],
    program: [],
    prerequisites: [
      "Comprendre pourquoi la précision d'un modèle ne suffit pas",
      "Repartir avec une méthode claire pour auditer et interpréter un modèle d'IA",
      "Faire accepter un modèle d'IA dans le monde réel (santé, environnement, finance)"
    ],
    price: "Gratuit",
    seats: 200,
    speaker: {
      name: "Eric KOULODJI",
      title: "Data Scientist",
      avatar: "/eric-donerick.jpg"
    },
    emailContent: {
      subject: "✅ Inscription confirmée",
      welcomeMessage: "Votre place est réservée !",
      sessionLink: "",
      reminder: "Un rappel vous sera envoyé 24h avant la session.",
      contact: "dtech.afrik@gmail.com"
    }
  }
];

/**
 * Normalises an event: type, start instant (startsAt, ISO) and the Cotonou date/time
 * derived from it, so every consumer (site, reminders, emails) agrees on when it starts.
 */
function normalizeEvent(mc) {
  const out = { ...mc, type: eventType(mc.type) };
  const start = eventStart(out);
  if (start) {
    const local = localParts(start);
    out.startsAt = start.toISOString();
    out.date = local.date;
    out.time = local.time;
  } else {
    out.startsAt = null;
  }
  return out;
}

/**
 * Gives every event a unique, stable slug. The oldest event (by creation time) keeps
 * the plain slug; later events with the same title get the date appended, so creating
 * a new event never changes the link of one already shared.
 */
function assignSlugs(events) {
  const byAge = [...events].sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || "") || a.id.localeCompare(b.id));
  const taken = new Set();
  const slugs = new Map();
  for (const mc of byAge) {
    const base = mc.slug || slugify(mc.title) || mc.id;
    let slug = base;
    if (taken.has(slug)) slug = `${base}-${mc.date || "tba"}`;
    if (taken.has(slug)) slug = `${slug}-${mc.id.replace(/-/g, "").slice(0, 4)}`;
    taken.add(slug);
    slugs.set(mc.id, slug);
  }
  return events.map((mc) => ({ ...mc, slug: slugs.get(mc.id) }));
}

/** All pages of the database (the API returns at most 100 per call). */
async function queryAllPages() {
  const results = [];
  let cursor;
  do {
    const response = await notion.databases.query({ database_id: databaseId, start_cursor: cursor, page_size: 100 });
    results.push(...response.results);
    cursor = response.has_more ? response.next_cursor : undefined;
  } while (cursor && results.length < 5000);
  return results;
}

const notionConfigured = () => Boolean(databaseId && process.env.NOTION_API_KEY);

async function loadEvents() {
  if (!notionConfigured()) {
    console.warn("Identifiants Notion manquants. Utilisation des fallbacks locaux.");
    return MOCK_EVENTS;
  }
  const pages = await queryAllPages();
  return pages.map(mapNotionPageToMasterclass);
}

// The list is cached for a minute: every page view, registration and reminder tick
// reads it, and Notion rate-limits around 3 requests per second.
const CACHE_TTL_MS = 60 * 1000;
const cache = { at: 0, data: null, pending: null };

async function refresh() {
  if (cache.pending) return cache.pending;
  cache.pending = (async () => {
    try {
      const raw = await loadEvents();
      const events = assignSlugs(raw.map(normalizeEvent)).filter((mc) => !isDraft(mc));
      Object.assign(cache, { at: Date.now(), data: events });
      return events;
    } catch (error) {
      console.error("🚨 ERREUR NOTION (getMasterclasses):", error.message);
      if (cache.data) return cache.data; // keep serving the last good list
      return assignSlugs(MOCK_EVENTS.map(normalizeEvent));
    } finally {
      cache.pending = null;
    }
  })();
  return cache.pending;
}

/** Every published event (drafts excluded), each with startsAt and a unique slug. */
export async function getMasterclasses({ fresh = false } = {}) {
  if (!fresh && cache.data && Date.now() - cache.at < CACHE_TTL_MS) return cache.data;
  return refresh();
}

const sameId = (a, b) => String(a).replace(/-/g, "").toLowerCase() === String(b).replace(/-/g, "").toLowerCase();

/**
 * One event by Notion id (with or without dashes) or by slug.
 * An unknown key triggers at most one refresh every 15 s, so an event created
 * a few seconds ago is found without letting random URLs hammer Notion.
 */
let lastMissRefresh = 0;
export async function getMasterclassById(idOrSlug) {
  const key = String(idOrSlug ?? "").trim().toLowerCase();
  if (!key) return null;
  const find = (list) => list.find((mc) => mc.slug === key || sameId(mc.id, key)) || null;

  const hit = find(await getMasterclasses());
  if (hit || Date.now() - lastMissRefresh < 15 * 1000) return hit;
  lastMissRefresh = Date.now();
  return find(await getMasterclasses({ fresh: true }));
}
