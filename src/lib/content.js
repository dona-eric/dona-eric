import "server-only";
import { fetchApi } from "./api";
import { eventStart, isCancelled, isOpen, isPastEvent, slugify } from "@/config/masterclasses.config";
import { FALLBACK_POSTS, FALLBACK_PRODUCTS } from "@/data/fallbacks";

/** Medium posts, best first. */
export async function getPosts() {
  const data = await fetchApi("posts?source=all&limit=20", { revalidate: 3600 });
  return Array.isArray(data?.posts) && data.posts.length ? data.posts : FALLBACK_POSTS;
}

/** Digital products and books from the Chariow store. */
export async function getProducts() {
  const data = await fetchApi("products", { revalidate: 3600 });
  return Array.isArray(data?.products) && data.products.length ? data.products : FALLBACK_PRODUCTS;
}

/**
 * Flags recomputed here from the start time, so the site stays right even when the
 * API is an older version (no startsAt / slug / scope support).
 */
function normalizeEvent(mc, now) {
  const start = eventStart(mc);
  return {
    ...mc,
    slug: mc.slug || slugify(mc.title) || mc.id,
    startsAt: start ? start.toISOString() : null,
    isPast: isPastEvent(mc, now),
    isOpen: isOpen(mc, now),
    isCancelled: mc.isCancelled ?? isCancelled(mc),
    isLocked: false,
  };
}

const startTime = (mc) => (mc.startsAt ? Date.parse(mc.startsAt) : Infinity);

/**
 * Masterclasses and webinars from Notion: upcoming (soonest first), then past (latest first).
 * `pastLimit` caps past events only, so an upcoming event is never hidden.
 */
export async function getEvents({ pastLimit = 0, revalidate = 300 } = {}) {
  const query = pastLimit ? `masterclasses?limit=${pastLimit}` : "masterclasses";
  const list = await fetchApi(query, { revalidate, fallback: [] });
  if (!Array.isArray(list)) return { upcoming: [], past: [] };
  const now = new Date();
  const events = list.filter((mc) => mc?.id).map((mc) => normalizeEvent(mc, now));
  const upcoming = events.filter((mc) => !mc.isPast).sort((a, b) => startTime(a) - startTime(b));
  let past = events.filter((mc) => mc.isPast).sort((a, b) => startTime(b) - startTime(a));
  if (pastLimit) past = past.slice(0, pastLimit);
  return { upcoming, past };
}

/** One event by slug or Notion id, or null. */
export async function getEvent(idOrSlug) {
  const mc = await fetchApi(`masterclasses/${encodeURIComponent(idOrSlug)}`, { revalidate: 300 });
  if (mc?.id) return normalizeEvent(mc, new Date());
  // Older API without slug lookup: search the list.
  const { upcoming, past } = await getEvents();
  return [...upcoming, ...past].find((e) => e.slug === idOrSlug || e.id === idOrSlug) || null;
}

/** Published reviews. No placeholder reviews: an empty list hides the section. */
export async function getReviews() {
  const data = await fetchApi("reviews", { revalidate: 600 });
  return Array.isArray(data?.reviews) ? data.reviews : [];
}
