import "server-only";
import { fetchApi } from "./api";
import { isOpen } from "@/config/masterclasses.config";
import { FALLBACK_POSTS, FALLBACK_PRODUCTS } from "@/data/fallbacks";

const eventDate = (mc) => (mc.date?.includes("T") ? new Date(mc.date) : new Date(`${mc.date}T16:00:00+01:00`));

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

/** Masterclasses and webinars from Notion, with open / past / locked flags resolved. */
export async function getMasterclasses() {
  const list = await fetchApi("masterclasses", { revalidate: 600, fallback: [] });
  if (!Array.isArray(list)) return [];
  const now = new Date();
  return list
    .filter((mc) => mc?.id)
    .map((mc) => {
      const isPast = mc.isPast ?? (mc.date ? eventDate(mc) <= now : false);
      const open = isOpen(mc, list);
      return { ...mc, isPast, isOpen: open, isLocked: !isPast && !open };
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export async function getMasterclass(id) {
  const [mc, all] = await Promise.all([
    fetchApi(`masterclasses/${encodeURIComponent(id)}`, { revalidate: 300 }),
    getMasterclasses(),
  ]);
  if (!mc?.id) return null;
  const known = all.find((m) => m.id === mc.id);
  const isPast = known?.isPast ?? (mc.date ? eventDate(mc) <= new Date() : false);
  const open = known?.isOpen ?? isOpen(mc, []);
  return { ...mc, isPast, isOpen: open, isLocked: !isPast && !open };
}

/** Published reviews. No placeholder reviews: an empty list hides the section. */
export async function getReviews() {
  const data = await fetchApi("reviews", { revalidate: 600 });
  return Array.isArray(data?.reviews) ? data.reviews : [];
}
