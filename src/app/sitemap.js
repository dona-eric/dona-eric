import { PROJECTS } from "@/data/projects";
import { localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

const PAGES = [
  ["/", 1, "weekly"], ["/projects", 0.9, "monthly"], ["/about", 0.8, "monthly"], ["/skills", 0.7, "monthly"],
  ["/blog", 0.8, "weekly"], ["/academy", 0.7, "weekly"], ["/academy/bootcamp", 0.7, "monthly"], ["/contact", 0.8, "yearly"],
  ...PROJECTS.map((p) => [`/projects/${p.id}`, 0.7, "monthly"]),
];

export default function sitemap() {
  const lastModified = new Date();
  return PAGES.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${localePath("en", path)}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages: { en: `${SITE_URL}${localePath("en", path)}`, fr: `${SITE_URL}${localePath("fr", path)}` } },
  }));
}
