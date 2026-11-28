/*
  Email 2/3 — invitation to the profile interview (Google Meet) before the cohort.
  slots: [{ id, label, time, start: Date, meetUrl }]  (see config/academy.js → upcomingSlots)
  Choosing a slot = a pre-filled reply to the organiser mailbox.
*/
import { COHORT, formatDay } from "../config/academy.js";
import { C, esc, layout, p, signature } from "./academyLayout.js";

const ORGANISER = COHORT.contact;

function choiceLink(slot, fullName) {
  const subject = `Entretien de profil MLAcademy — ${slot.label} à ${slot.time}`;
  const body = `Bonjour,\n\nJe confirme ma présence à l'entretien de profil du ${slot.label} à ${slot.time} (heure de Cotonou).\n\n${fullName}`;
  return `mailto:${ORGANISER}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const academyMeetInviteSubject = () => "🗓️ MLAcademy — Votre entretien de profil avant la cohorte";

export function generateMeetInviteHTML({ fullName, slots }) {
  const cards = slots
    .map(
      (s) => `
          <tr><td style="padding:0 0 12px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.line};border-radius:12px;background-color:${C.soft};">
              <tr>
                <td style="padding:16px 18px;">
                  <p style="margin:0;font-size:15px;font-weight:800;color:${C.ink};">📅 ${esc(s.label)}</p>
                  <p style="margin:4px 0 0;font-size:14px;color:#475569;">🕗 ${esc(s.time)} (heure de Cotonou, GMT+1) · environ 30 minutes</p>
                </td>
                <td align="right" style="padding:16px 18px;white-space:nowrap;">
                  <a href="${choiceLink(s, fullName)}" style="display:inline-block;background-color:${C.brand};color:#ffffff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:700;font-size:13px;">Je choisis ce créneau</a>
                </td>
              </tr>
            </table>
          </td></tr>`
    )
    .join("");

  const links = [...new Set(slots.map((s) => s.meetUrl))];
  const meetLine =
    links.length === 1
      ? `<a href="${esc(links[0])}" style="color:${C.brand};font-weight:700;text-decoration:none;">${esc(links[0])}</a>`
      : slots.map((s) => `${esc(s.label)} : <a href="${esc(s.meetUrl)}" style="color:${C.brand};font-weight:700;text-decoration:none;">${esc(s.meetUrl)}</a>`).join("<br/>");

  const body = `
              ${p(`Bonjour ${esc(fullName)},`)}
              ${p(`Suite à votre pré-inscription, je vous invite à un <strong>entretien de profil en visioconférence</strong>. L'objectif : étudier votre parcours, comprendre précisément vos objectifs et vérifier ensemble que le programme répond à vos attentes avant le démarrage de la cohorte le <strong>${esc(formatDay(COHORT.startDate))}</strong>.`)}
              ${p(`Choisissez le créneau qui vous convient en cliquant sur le bouton, ou répondez simplement à cet email en indiquant votre choix.`)}
              <table width="100%" cellpadding="0" cellspacing="0">${cards}</table>
              <div style="margin:12px 0 24px;padding:16px 18px;border-radius:12px;background-color:#eef2ff;border:1px solid #c7d2fe;">
                <p style="margin:0 0 6px;font-size:14px;font-weight:700;color:#3730a3;">🎥 Lien de la visioconférence (Google Meet)</p>
                <p style="margin:0;font-size:14px;color:#3730a3;line-height:1.6;">${meetLine}</p>
              </div>
              <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:${C.ink};">Pour préparer l'échange :</p>
              <ul style="margin:0 0 24px;padding-left:20px;font-size:14px;color:#475569;line-height:1.7;">
                <li>votre parcours et votre niveau actuel en programmation et en data ;</li>
                <li>ce que vous attendez de la formation et le métier que vous visez ;</li>
                <li>vos disponibilités hebdomadaires pendant les 90 jours.</li>
              </ul>
              ${signature(ORGANISER)}`;

  return layout({
    title: "Entretien de profil MLAcademy",
    kicker: `MLAcademy · ${COHORT.name}`,
    heading: "Faisons connaissance avant le lancement",
    subheading: "Étape 2 sur 3 : l'entretien de profil",
    body,
  });
}

export function generateMeetInviteText({ fullName, slots }) {
  return `Bonjour ${fullName},

Suite à votre pré-inscription à MLAcademy, je vous invite à un entretien de profil en visioconférence : étudier votre parcours, comprendre vos objectifs et vérifier ensemble que le programme répond à vos attentes avant le démarrage de la cohorte le ${formatDay(COHORT.startDate)}.

Créneaux disponibles (heure de Cotonou, GMT+1, environ 30 minutes) :
${slots.map((s) => `- ${s.label} à ${s.time} — ${s.meetUrl}`).join("\n")}

Répondez à cet email en indiquant le créneau choisi.

Pour préparer l'échange : votre parcours et votre niveau actuel, ce que vous attendez de la formation, vos disponibilités pendant les 90 jours.

Dona Eric KOULODJI
Fondateur de MLAcademy & DTech-Africa · Statisticien & AI Engineer
Contact : ${ORGANISER}`;
}

/* ── Calendar invitation (.ics) for the organiser, with reminders J-1 and H-1 ── */
const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEscape = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function buildSlotIcs({ slot, attendees, attendeeEmail, organiser = ORGANISER, durationMin = 60 }) {
  const end = new Date(slot.start.getTime() + durationMin * 60000);
  return [
    "BEGIN:VCALENDAR",
    "PRODID:-//MLAcademy//Entretiens de profil//FR",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:mlacademy-profil-${slot.id}-${attendeeEmail}@donerick.vercel.app`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(slot.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(`MLAcademy — Entretiens de profil (${slot.label})`)}`,
    `DESCRIPTION:${icsEscape(`Entretiens de profil avant la ${COHORT.name}.\nLien : ${slot.meetUrl}\nInscrits invités : ${attendees.join(", ")}`)}`,
    `LOCATION:${icsEscape(slot.meetUrl)}`,
    `URL:${slot.meetUrl}`,
    `ORGANIZER;CN=MLAcademy:mailto:${organiser}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${attendeeEmail}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Entretiens de profil MLAcademy demain", "TRIGGER:-P1D", "END:VALARM",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Entretiens de profil MLAcademy dans 1 heure", "TRIGGER:-PT1H", "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
