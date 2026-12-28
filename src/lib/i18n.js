// Two locales. English lives at the root (/projects), French under /fr (/fr/projects).
// The proxy rewrites unprefixed URLs to /en/... internally, so pages always receive `lang`.
export const LOCALES = ["en", "fr"];
export const DEFAULT_LOCALE = "en";

export const hasLocale = (value) => LOCALES.includes(value);

/** Translation helpers bound to one language.
 *  tr("English", "Français") for inline copy, tx({ en, fr }) for data values. */
export function makeT(lang) {
  const fr = lang === "fr";
  const tr = (en, frText) => (fr && frText !== undefined ? frText : en);
  const tx = (value) => {
    if (value == null) return "";
    if (typeof value !== "object") return value;
    return value[lang] ?? value.en ?? value.fr ?? "";
  };
  return { lang, tr, tx };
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
