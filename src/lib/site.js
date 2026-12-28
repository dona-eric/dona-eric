export const SITE_URL = "https://donerick.vercel.app";
export const AUTHOR = "Dona Eric KOULODJI";
export const EMAIL = "donaerickoulodji@gmail.com";
export const CV_URL = "/cv_dona_eric.pdf";
// Portrait used in the header block, About and the share card. Replace the file in /public to update it.
export const PORTRAIT = "/eric-donerick.jpg";
export const GTM_ID = "GTM-KRC3N5QR";
export const FORMSPREE_URL = "https://formspree.io/f/xovkejww";

export const ROLE = { en: "Statistician & AI Engineer", fr: "Statisticien & AI Engineer" };

export const NAV = [
  { path: "/projects", label: { en: "Work", fr: "Travaux" } },
  { path: "/about", label: { en: "About", fr: "À propos" } },
  { path: "/skills", label: { en: "Methods", fr: "Méthodes" } },
  { path: "/blog", label: { en: "Writing", fr: "Écrits" } },
  // Webinar and masterclass pages belong to the Academy section.
  { path: "/academy", label: { en: "Academy", fr: "Academy" }, also: ["/webinars", "/masterclass"] },
  { path: "/contact", label: { en: "Contact", fr: "Contact" } },
];
