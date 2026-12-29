// Two locales. English lives at the root (/projects), French under /fr (/fr/projects).
// The proxy rewrites unprefixed URLs to /en/... internally, so pages always receive `lang`.
import EN from "@/i18n/en.json";

export const LOCALES = ["en", "fr"];
export const DEFAULT_LOCALE = "en";

export const hasLocale = (value) => LOCALES.includes(value);

// French is the source language: write copy in French only, then run `npm run translate`
// to fill src/i18n/en.json (French text -> English) with any missing translations.
//   t("Mon texte")                        in components
//   t("Les {count} projets", { count })   with placeholders
//   t("À venir", { context: "date" })     same French, different English depending on where it is
//   msg("Mon texte")                      in data files, rendered later with tx(value)
// A missing translation falls back to the French text, so nothing breaks.

/** Dictionary key of a French text, with its optional context. */
export const msgKey = (text, context) => (context ? `${text} [${context}]` : text);

/** Marks French copy in data files. Render it with tx(value). */
export const msg = (text, context) => (context ? { fr: text, context } : { fr: text });

const fill = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : text;

/** `text` (French) in `lang`, placeholders filled from `vars`. */
export function translate(lang, text, vars) {
  if (text == null) return "";
  const base = lang === "fr" ? text : (EN[msgKey(text, vars?.context)] ?? text);
  return fill(base, vars);
}

/** Translation helpers bound to one language: t("Texte", vars?) and tx(value) for data values. */
export function makeT(lang) {
  const t = (text, vars) => translate(lang, text, vars);
  const tx = (value) => {
    if (value == null) return "";
    if (typeof value !== "object") return value; // plain strings (names, URLs…) are not translated
    if (lang !== "fr" && value.en) return value.en; // explicit override
    return value.fr != null ? translate(lang, value.fr, value.context && { context: value.context }) : "";
  };
  return { lang, t, tx };
}

/** Public URL of `path` ("/projects") in `lang`. */
export function localePath(lang, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === DEFAULT_LOCALE) return clean;
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

/** Strips the locale prefix from a public pathname: "/fr/about" → "/about". */
export function stripLocale(pathname = "/") {
  const m = pathname.match(/^\/(en|fr)(?=\/|$)/);
  const rest = m ? pathname.slice(m[0].length) : pathname;
  return rest || "/";
}

export const dateLocale = (lang) => (lang === "fr" ? "fr-FR" : "en-GB");

/** Static params shared by every route under app/[lang]. */
export const localeParams = () => LOCALES.map((lang) => ({ lang }));

/** hreflang alternates for generateMetadata. */
export function alternates(lang, path = "/") {
  return {
    canonical: localePath(lang, path),
    languages: {
      en: localePath("en", path),
      fr: localePath("fr", path),
      "x-default": localePath("en", path),
    },
  };
}
