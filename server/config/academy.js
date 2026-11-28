/*
  MLAcademy — cohort settings used by the automatic emails.
  Edit this file (or the env vars) when the next cohort or the interview slots change.
*/

export const COHORT = {
  name: "Cohorte #1",
  seats: 25,
  price: "100.000 Fcfa",
  // Last day to pre-register (inclusive, Cotonou time)
  registrationDeadline: new Date("2026-12-20T23:59:59+01:00"),
  startDate: new Date("2027-01-06T09:00:00+01:00"),
  contact: "dtech.afrik@gmail.com",
  site: "https://donerick.vercel.app/academy/bootcamp",
};

/*
  Profile interview slots (Google Meet). New registrants are invited to the next
  upcoming slots only; slots in the past are ignored automatically.
  ACADEMY_MEET_URL (env) overrides the link of every slot.
*/
const MEET_URL = process.env.ACADEMY_MEET_URL || "";

export const MEET_SLOTS = [
  { id: "2026-12-02", start: new Date("2026-12-02T20:00:00+01:00"), meetUrl: MEET_URL },
  { id: "2026-12-05", start: new Date("2026-12-05T20:00:00+01:00"), meetUrl: MEET_URL },
  // Add slots up to the deadline, e.g.:
  // { id: "2026-12-12", start: new Date("2026-12-12T20:00:00+01:00"), meetUrl: MEET_URL },
];

// Interviews need at least this much notice to be offered to a new registrant.
const MIN_NOTICE_MS = 12 * 3600 * 1000;

const fmtDay = (d) =>
  d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Porto-Novo" });
const fmtTime = (d) =>
  d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Porto-Novo" }).replace(":", "h");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const formatDay = (d) => cap(fmtDay(d));

/** Up to `max` upcoming slots with a Meet link, formatted for the templates. */
export function upcomingSlots(now = new Date(), max = 2) {
  return MEET_SLOTS.filter((s) => s.meetUrl && s.start.getTime() - now.getTime() > MIN_NOTICE_MS)
    .sort((a, b) => a.start - b.start)
    .slice(0, max)
    .map((s) => ({ ...s, label: formatDay(s.start), time: fmtTime(s.start) }));
}

export const registrationOpen = (now = new Date()) => now <= COHORT.registrationDeadline;
