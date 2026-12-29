import { msg } from "@/lib/i18n";
export const SITE_URL = "https://donerick.vercel.app";
export const AUTHOR = "Dona Eric KOULODJI";
export const EMAIL = "donaerickoulodji@gmail.com";
export const CV_URL = "/cv_dona_eric.pdf";
// Portrait used in the header block, About and the share card. Replace the file in /public to update it.
export const PORTRAIT = "/eric-donerick.jpg";
export const GTM_ID = "GTM-KRC3N5QR";
export const FORMSPREE_URL = "https://formspree.io/f/xovkejww";

export const ROLE = msg("Statisticien & AI Engineer");

export const NAV = [
  { path: "/projects", label: msg("Travaux") },
  { path: "/about", label: msg("À propos") },
  { path: "/skills", label: msg("Méthodes") },
  { path: "/blog", label: msg("Écrits") },
  // Webinar and masterclass pages belong to the Academy section.
  { path: "/academy", label: msg("Academy"), also: ["/webinars", "/masterclass"] },
  { path: "/contact", label: msg("Contact") },
];
