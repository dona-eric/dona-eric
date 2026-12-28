import { PROJECTS } from "@/data/projects";
import { getEvents } from "@/lib/content";
import { eventPath } from "@/config/masterclasses.config";
import { localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

// Rebuilt hourly so new webinars get listed.
export const revalidate = 3600;

const PAGES = [
  ["/", 1, "weekly"], ["/projects", 0.9, "monthly"], ["/about", 0.8, "monthly"], ["/skills", 0.7, "monthly"],
  ["/blog", 0.8, "weekly"], ["/academy", 0.7, "weekly"], ["/academy/bootcamp", 0.7, "monthly"], ["/webinars", 0.8, "daily"],
  ["/contact", 0.8, "yearly"],
  ...PROJECTS.map((p) => [`/projects/${p.id}`, 0.7, "monthly"]),
];

const entry = (path, priority, changeFrequency, lastModified) => ({
  url: `${SITE_URL}${localePath("en", path)}`,
  lastModified,
  changeFrequency,
  priority,
  alternates: { languages: { en: `${SITE_URL}${localePath("en", path)}`, fr: `${SITE_URL}${localePath("fr", path)}` } },
});

export default async function sitemap() {
  const now = new Date();
  const { upcoming, past } = await getEvents({ pastLimit: 50, revalidate: 3600 });
  return [
    ...PAGES.map(([path, priority, freq]) => entry(path, priority, freq, now)),
    ...upcoming.map((mc) => entry(eventPath(mc), 0.7, "daily", now)),
    ...past.map((mc) => entry(eventPath(mc), 0.4, "yearly", mc.startsAt ? new Date(mc.startsAt) : now)),
  ];
}
