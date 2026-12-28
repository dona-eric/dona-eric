import Link from "next/link";
import Section from "@/components/Section";
import { getEvents } from "@/lib/content";
import { EVENT_TIME_ZONE, eventPath } from "@/config/masterclasses.config";
import { academyContent } from "@/config/academy.config";
import { alternates, dateLocale, localePath, makeT } from "@/lib/i18n";
import "../academy/academy.css";

// New Notion events show up within 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("Live sessions — webinars & masterclasses", "Sessions en direct — webinaires & masterclasses"),
    description: tr(
      "Free MLAcademy webinars and masterclasses on data science, machine learning and AI, in French. Register in one minute.",
      "Webinaires et masterclasses MLAcademy gratuits en data science, machine learning et IA, en français. Inscription en une minute."
    ),
    alternates: alternates(lang, "/webinars"),
  };
}

export default async function Webinars({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  const { INSTRUCTOR } = academyContent(lang);
  const { upcoming, past } = await getEvents({ pastLimit: 12 });

  const part = (mc, opts) =>
    mc.startsAt ? new Date(mc.startsAt).toLocaleDateString(dateLocale(lang), { timeZone: EVENT_TIME_ZONE, ...opts }).replace(".", "") : "";
  const type = (mc) => (mc.type === "webinaire" ? tr("Webinar", "Webinaire") : "Masterclass");
  const status = (mc) =>
    mc.isCancelled ? { cls: "status--wip", text: tr("Cancelled", "Annulé") }
      : mc.isFull ? { cls: "status--wip", text: tr("Full", "Complet") }
        : mc.isOpen ? { cls: "status--live", text: tr("Open", "Ouvert") }
          : { cls: "status--wip", text: tr("Date to be announced", "Date à venir") };

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ MLAcademy · {tr("Live sessions", "Sessions en direct")}</p>
        <h1 className="display">{tr("Upcoming ", "Les prochains ")}<em>{tr("live sessions.", "directs.")}</em></h1>
        <p className="lead">
          {tr("Free webinars and masterclasses on data science, machine learning and AI, in French. Register in one minute: the access link arrives by email, with a reminder before it starts.",
            "Webinaires et masterclasses gratuits en data science, machine learning et IA, en français. Inscrivez-vous en une minute : le lien d'accès arrive par email, avec un rappel avant le début.")}
        </p>
      </header>

      <Section num={1} name={tr("Upcoming", "À venir")} id="upcoming" flush>
        {upcoming.length ? (
          <ol className="wb-list">
            {upcoming.map((mc) => {
              const s = status(mc);
              const href = localePath(lang, eventPath(mc));
              return (
                <li key={mc.id} className="wb-item">
                  <time className="wb-date" dateTime={mc.startsAt || undefined}>
                    {mc.startsAt ? (
                      <>
                        <span className="wb-wd">{part(mc, { weekday: "short" })}</span>
                        <span className="wb-d">{part(mc, { day: "numeric" })}</span>
                        <span className="wb-m">{part(mc, { month: "short" })}</span>
                      </>
                    ) : <span className="wb-wd">{tr("TBA", "À venir")}</span>}
                  </time>
                  <div className="wb-body">
                    <p className="label">{[type(mc), mc.time && `${mc.time} (Cotonou)`, mc.duration].filter(Boolean).join(" · ")}</p>
                    <h2 className="subtitle"><Link href={href}>{mc.title}</Link></h2>
                    {mc.subtitle && <p className="muted wb-sub">{mc.subtitle}</p>}
                  </div>
                  <div className="wb-cta">
                    <span className={`status ${s.cls}`}>{s.text}</span>
                    <Link href={href} className={`btn btn--sm${mc.isOpen && !mc.isFull ? " btn--ink" : ""}`}>
                      {mc.isOpen && !mc.isFull ? tr("Register", "S'inscrire") : tr("Details", "Détails")} <span className="arrow">→</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="empty">
            {tr("No session is scheduled right now. Replays of past sessions are on YouTube.", "Aucune session n'est programmée pour le moment. Les replays des sessions passées sont sur YouTube.")}{" "}
            <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </p>
        )}
      </Section>

      {past.length > 0 && (
        <Section num={2} name={tr("Past", "Passées")} id="past">
          <div className="tbl-wrap">
            <table className="tbl">
              <caption><b>{tr("Table 1.", "Tableau 1.")}</b> {tr("Latest sessions.", "Dernières sessions.")}</caption>
              <thead><tr><th>Date</th><th>Session</th><th className="r">{tr("Participants", "Participants")}</th></tr></thead>
              <tbody>
                {past.map((mc) => (
                  <tr key={mc.id}>
                    <td className="num small">{part(mc, { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td>
                      <Link href={localePath(lang, eventPath(mc))}><strong>{mc.title}</strong></Link>
                      <span className="pj-sub">{type(mc)}</span>
                    </td>
                    <td className="r num small">{mc.registrantsCount || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <style>{`
        .wb-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }
        .wb-item { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto; gap: 28px; align-items: center; padding: 26px 0; border-bottom: 1px solid var(--rule); }
        .wb-date { display: flex; flex-direction: column; align-items: center; padding: 10px 0; border: 1px solid var(--ink); font-family: var(--mono); line-height: 1.1; text-transform: uppercase; }
        .wb-wd, .wb-m { font-size: 0.72rem; letter-spacing: 0.08em; color: var(--ink-3); }
        .wb-d { font-size: 1.9rem; font-family: var(--serif); margin: 2px 0; }
        .wb-body .label { margin: 0 0 6px; }
        .wb-body .subtitle { margin: 0; }
        .wb-body .subtitle a { text-decoration: none; }
        .wb-body .subtitle a:hover { text-decoration: underline; }
        .wb-sub { margin: 6px 0 0; }
        .wb-cta { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
        @media (max-width: 720px) {
          .wb-item { grid-template-columns: 64px minmax(0, 1fr); gap: 18px; }
          .wb-cta { grid-column: 2; flex-direction: row; align-items: center; justify-content: space-between; }
        }
      `}</style>
    </>
  );
}
