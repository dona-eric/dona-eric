/*
  Email 3/3 — seat confirmation, sent by the admin after the profile interview.
  opts.paymentInstructions (optional, plain text) and opts.discount (optional, e.g. "30 %").
*/
import { COHORT, formatDay } from "../config/academy.js";
import { C, esc, infoBox, layout, p, signature, button } from "./academyLayout.js";

export const academySeatSubject = () => `🎉 MLAcademy — Votre place est confirmée (${COHORT.name})`;

const DEFAULT_PAYMENT =
  "Notre équipe vous transmet les instructions de paiement (Mobile Money, virement bancaire ou carte) sous 48 h. Le règlement peut se faire en 2 ou 3 tranches mensuelles, sans frais supplémentaires.";

export function generateSeatConfirmationHTML({ fullName, opts = {} }) {
  const payment = esc(opts.paymentInstructions || DEFAULT_PAYMENT).replace(/\n/g, "<br/>");
  const fees = opts.discount
    ? `${esc(COHORT.price)} · <strong>réduction de ${esc(opts.discount)}</strong> accordée`
    : `${esc(COHORT.price)}, payables en 2 ou 3 tranches`;

  const step = (n, title, text) => `
                <tr>
                  <td style="width:34px;vertical-align:top;padding:0 0 14px;">
                    <span style="display:inline-block;width:26px;height:26px;line-height:26px;border-radius:50%;background-color:${C.brand};color:#fff;text-align:center;font-weight:800;font-size:13px;">${n}</span>
                  </td>
                  <td style="padding:2px 0 14px;font-size:14px;color:${C.text};line-height:1.6;"><strong style="color:${C.ink};">${title}</strong><br/>${text}</td>
                </tr>`;

  const body = `
              ${p(`Bonjour ${esc(fullName)},`)}
              ${p(`Merci pour notre échange. J'ai le plaisir de vous confirmer votre <strong>place dans la ${esc(COHORT.name)}</strong> du Bootcamp <strong>Road to Modern Data Science</strong> : votre profil et vos objectifs correspondent à ce que nous allons construire ensemble pendant 90 jours.`)}
              ${infoBox("📌 Votre cohorte", [
                ["Démarrage", `<strong>${esc(formatDay(COHORT.startDate))}</strong>`],
                ["Durée", "90 jours · sessions live, replays et projets"],
                ["Format", "En ligne · communauté Discord · suivi personnalisé"],
                ["Frais", fees],
              ], { tone: "brand" })}
              <p style="margin:0 0 12px;font-size:15px;font-weight:800;color:${C.ink};">Prochaines étapes</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${step(1, "Finaliser votre inscription", payment)}
                ${step(2, "Rejoindre la communauté", "Le lien d'accès au Discord de la cohorte et le calendrier des sessions vous sont envoyés dès la confirmation du règlement.")}
                ${step(3, "Préparer votre environnement", "Le Niveau 0 (Orientation &amp; Fondations, gratuit) vous aide à installer vos outils avant le premier jour.")}
              </table>
              <div style="margin:6px 0 26px;">${button(COHORT.site, "Revoir le programme")}</div>
              ${p(`Votre place est réservée : en cas d'empêchement, prévenez-nous rapidement pour qu'elle puisse revenir à un autre candidat.`)}
              ${signature(COHORT.contact)}`;

  return layout({
    title: "Place confirmée — MLAcademy",
    kicker: `MLAcademy · ${COHORT.name}`,
    heading: `Bienvenue dans la ${esc(COHORT.name)}, ${esc(fullName)} !`,
    subheading: "Étape 3 sur 3 : votre place est confirmée",
    badge: "✅ Place confirmée",
    body,
    footer: "Vous recevez cet email suite à votre entretien de profil MLAcademy.",
  });
}

export function generateSeatConfirmationText({ fullName, opts = {} }) {
  return `Bonjour ${fullName},

Merci pour notre échange. Votre place est confirmée dans la ${COHORT.name} du Bootcamp Road to Modern Data Science.

- Démarrage : ${formatDay(COHORT.startDate)}
- Durée : 90 jours (sessions live, replays, projets)
- Frais : ${COHORT.price}${opts.discount ? ` — réduction de ${opts.discount} accordée` : ", payables en 2 ou 3 tranches"}

Prochaines étapes :
1. Finaliser votre inscription : ${opts.paymentInstructions || DEFAULT_PAYMENT}
2. Rejoindre la communauté : lien Discord et calendrier envoyés dès la confirmation du règlement.
3. Préparer votre environnement grâce au Niveau 0 (gratuit).

En cas d'empêchement, prévenez-nous rapidement pour libérer votre place.

Dona Eric KOULODJI
Fondateur de MLAcademy & DTech-Africa · Statisticien & AI Engineer
Contact : ${COHORT.contact}`;
}
