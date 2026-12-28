// ─────────────────────────────────────────────────────────────────
// Événements MLAcademy (masterclasses & webinaires)
// Shared by the Next.js site and the Express server (server/ imports this file),
// so keep it dependency-free plain JavaScript.
// ─────────────────────────────────────────────────────────────────

/** Benin is UTC+1 all year round (no daylight saving time). */
export const EVENT_TIME_ZONE = "Africa/Porto-Novo";
export const EVENT_TZ_OFFSET = "+01:00";
/** Start time used when Notion gives a date without a time and the Heure column is empty. */
export const DEFAULT_START_TIME = "20:00";

const HOUR = 60 * 60 * 1000;

/** "20h00", "20:00", "20h", "8h30", "20 h 30" → "HH:MM", or null. */
export function parseTime(text) {
  const m = String(text ?? "").match(/(\d{1,2})\s*[hH:]\s*(\d{2})?/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/**
 * Start instant of an event, as a Date (or null without a date).
 * Uses `startsAt` when the server already resolved it; otherwise the Notion date
 * (with its time if it has one), else the date + the Heure column, else 20:00, Cotonou time.
 */
export function eventStart(mc) {
  if (mc?.startsAt) {
    const d = new Date(mc.startsAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const date = mc?.date;
  if (!date) return null;
  if (date.includes("T")) {
    const d = new Date(date);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const time = parseTime(mc.time) || DEFAULT_START_TIME;
  const d = new Date(`${date}T${time}:00${EVENT_TZ_OFFSET}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Duration column ("1h30", "2h", "90 min") in milliseconds; 2 hours when unreadable. */
export function durationMs(text) {
  const s = String(text ?? "");
  const min = s.match(/^\s*(\d+)\s*min/i);
  if (min) return Number(min[1]) * 60 * 1000;
  const h = s.match(/(\d+)\s*h\s*(\d{2})?/i);
  if (h) return Number(h[1]) * HOUR + Number(h[2] ?? 0) * 60 * 1000;
  return 2 * HOUR;
}

/** Calendar date (YYYY-MM-DD) and time (HH:MM) of an instant, in Cotonou. */
export function localParts(date) {
  const shifted = new Date(date.getTime() + HOUR); // UTC+1, no DST
  const iso = shifted.toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Notion "Type" select → "webinaire" | "masterclass". */
export function eventType(raw) {
  return /webinai?re?/.test(norm(raw)) ? "webinaire" : "masterclass";
}

/** Notion "Status" select: Brouillon/Draft hides the event, Annulé/Cancelled closes it. */
export function isDraft(mc) {
  return ["draft", "brouillon"].includes(norm(mc?.status));
}
export function isCancelled(mc) {
  return ["cancelled", "canceled", "annule", "annulee"].includes(norm(mc?.status));
}

/** True once the event has started. */
export function isPastEvent(mc, now = new Date()) {
  const start = eventStart(mc);
  return start ? start <= now : false;
}

/**
 * Registration is open until the event starts, for every upcoming event
 * (several events can be open at the same time). Seat limits are checked separately.
 */
export function isOpen(mc, now = new Date()) {
  if (!mc || isDraft(mc) || isCancelled(mc)) return false;
  const start = eventStart(mc);
  return !!start && start > now;
}

/** "Décoder l'IA : les clés (XAI)" → "decoder-l-ia-les-cles-xai", cut on a word boundary. */
export function slugify(text, max = 60) {
  const s = norm(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut
    .slice(0, cut.lastIndexOf("-") > 20 ? cut.lastIndexOf("-") : max)
    .replace(/(-[a-z0-9])+$/, "") // no dangling one-letter word ("…-de-l")
    .replace(/-+$/, "");
}

/** Public path of an event (without the language prefix). */
export function eventPath(mc) {
  const segment = eventType(mc?.type) === "webinaire" ? "webinars" : "masterclass";
  return `/${segment}/${mc?.slug || mc?.id}`;
}

/**
 * Google Calendar "add event" link. `location` defaults to the public page URL:
 * only pass the meeting link where it is private (emails to registrants).
 */
export function calendarLink(mc, { url = "", location = url } = {}) {
  const start = eventStart(mc);
  if (!start) return null;
  const end = new Date(start.getTime() + durationMs(mc.duration));
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: mc.title || "MLAcademy",
    dates: `${fmt(start)}/${fmt(end)}`,
    details: [mc.subtitle || mc.description || "", url].filter(Boolean).join("\n\n"),
    location: location || "",
    ctz: EVENT_TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/**
 * Formats an event date for the given language, in Cotonou time.
 * Date-only strings are read at noon so no time zone can shift the day.
 */
export const formatDate = (dateStr, lang = "fr") => {
  if (!dateStr) return "";
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? `${dateStr}T12:00:00${EVENT_TZ_OFFSET}` : dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: EVENT_TIME_ZONE,
  });
};
