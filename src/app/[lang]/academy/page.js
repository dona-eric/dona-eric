import Link from "next/link";
import Section from "@/components/Section";
import CohortStatus from "@/components/CohortStatus";
import { getEvents } from "@/lib/content";
import { EVENT_TIME_ZONE, eventPath } from "@/config/masterclasses.config";
import { academyContent } from "@/config/academy.config";
import { alternates, dateLocale, localePath, makeT } from "@/lib/i18n";
import "./academy.css";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("MLAcademy — AI & data science training", "MLAcademy — formations IA & data science"),
    description: tr(
      "MLAcademy: hands-on bootcamps, masterclasses and free webinars in data science, machine learning and AI, taught in French.",
      "MLAcademy : bootcamps pratiques, masterclasses et webinaires gratuits en data science, machine learning et IA."
    ),
    alternates: alternates(lang, "/academy"),
  };
}

export default async function Academy({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  const { ACADEMY, INSTRUCTOR } = academyContent(lang);
  const { upcoming, past } = await getEvents({ pastLimit: 5 });
  const events = [...upcoming, ...past];
  const date = (e) => (e.startsAt ? new Date(e.startsAt).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric", timeZone: EVENT_TIME_ZONE }) : tr("Date to be announced", "Date à venir"));
  const state = (e) =>
    e.isCancelled ? ["status--wip", tr("Cancelled", "Annulée")]
      : e.isPast ? ["", tr("Past", "Passée")]
        : e.isFull ? ["status--wip", tr("Full", "Complète")]
          : e.isOpen ? ["status--live", tr("Open", "Ouverte")]
            : ["status--wip", tr("Date to be announced", "Date à venir")];

  return (
    <>
      <header className="wrap page-head ac-head">
        <div>
          <p className="label">§ MLAcademy · {tr("Training hub", "Hub de formation")}</p>
          <h1 className="display">{tr("Learn AI by shipping it.", "Apprendre l'IA en la livrant.")}</h1>
          <p className="lead">
            {tr("Intensive programmes, focused masterclasses and free webinars, in French, built around real projects deployed to production.",
              "Des parcours intensifs, des masterclasses ciblées et des webinaires gratuits, en français, construits autour de vrais projets déployés en production.")}
          </p>
        </div>
        <CohortStatus />
      </header>

      <Section num={1} name={tr("Programmes", "Parcours")} id="programmes" flush>
        <div className="ac-cards">
          <article className="ac-card">
            <div className="ac-card-top"><span className="status status--live">{ACADEMY.cohort.name}</span><span className="label">{ACADEMY.cohort.duration}</span></div>
            <h2 className="subtitle">{tr("Road to Modern Data Science", "Road to Data Science Moderne")}</h2>
            <p>{tr("The 90-day intensive programme to go from zero to Data Scientist: 10 real projects and the full lifecycle of an AI project.",
              "La formation intensive de 90 jours pour passer de zéro à Data Scientist : 10 projets réels et le cycle de vie complet d'un projet IA.")}</p>
            <ul className="kw-list"><li>Python</li><li>Machine Learning</li><li>Docker</li><li>MLOps</li></ul>
            <Link href={localePath(lang, "/academy/bootcamp")} className="btn btn--ink">{tr("See the programme", "Voir le programme")} <span className="arrow">→</span></Link>
          </article>
          <article className="ac-card ac-card--soon">
            <div className="ac-card-top"><span className="status">{tr("Coming soon", "À venir")}</span><span className="label">{tr("4 weeks", "4 semaines")}</span></div>
            <h2 className="subtitle">LLM & Agentic AI Architect</h2>
            <p>{tr("Design, evaluate and deploy multi-agent systems and advanced RAG architectures for businesses.",
              "Concevoir, évaluer et déployer des systèmes multi-agents et des architectures RAG avancées pour les entreprises.")}</p>
            <ul className="kw-list"><li>LangGraph</li><li>RAG</li><li>Vector DB</li></ul>
            <span className="btn" aria-disabled="true">{tr("Available soon", "Bientôt disponible")}</span>
          </article>
        </div>
      </Section>

      <Section num={2} name={tr("Masterclasses", "Masterclasses")} id="masterclasses">
        <h2 className="title">{tr("Masterclasses & webinars.", "Masterclasses & webinaires.")}</h2>
        <p className="sec-intro">
          {tr("Live sessions on one technical topic, free and in French. ", "Des sessions en direct sur un sujet technique, gratuites et en français. ")}
          <Link href={localePath(lang, "/webinars")} className="link-arrow">{tr("All sessions", "Toutes les sessions")} →</Link>
        </p>
        {events.length ? (
          <div className="tbl-wrap">
            <table className="tbl">
              <caption><b>{tr("Table 1.", "Tableau 1.")}</b> {tr("Upcoming sessions, then the latest ones.", "Sessions à venir, puis les plus récentes.")}</caption>
              <thead><tr><th>Date</th><th>{tr("Session", "Session")}</th><th>{tr("Status", "Statut")}</th><th className="r" /></tr></thead>
              <tbody>
                {events.map((e) => {
                  const [cls, label] = state(e);
                  const href = localePath(lang, eventPath(e));
                  const canRegister = e.isOpen && !e.isFull;
                  return (
                    <tr key={e.id}>
                      <td className="num small">{date(e)}</td>
                      <td>
                        <Link href={href}><strong>{e.title}</strong></Link>
                        <span className="pj-sub">{[e.type === "webinaire" ? tr("Webinar", "Webinaire") : "Masterclass", e.subtitle].filter(Boolean).join(" · ")}</span>
                      </td>
                      <td><span className={`status ${cls}`}>{label}</span></td>
                      <td className="r">
                        <Link href={href} className="link-arrow" style={{ whiteSpace: "nowrap" }}>{canRegister ? tr("Register", "S'inscrire") : tr("Details", "Détails")} →</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">
            {tr("The session list is temporarily unavailable. Replays are on YouTube.", "La liste des sessions est momentanément indisponible. Les replays sont sur YouTube.")}{" "}
            <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </p>
        )}
      </Section>

      <Section num={3} name={tr("Stay informed", "Restez informé")} id="news">
        <h2 className="title">{tr("Next cohort, next webinar.", "Prochaine cohorte, prochain webinaire.")}</h2>
        <p className="sec-intro">
          {tr("Pre-register for the cohort to get the dates and free webinars by email, or follow the replays on YouTube.",
            "Pré-inscrivez-vous à la cohorte pour recevoir les dates et les webinaires gratuits par email, ou suivez les replays sur YouTube.")}
        </p>
        <div className="btns">
          <Link href={localePath(lang, "/academy/bootcamp#inscription")} className="btn btn--ink">{tr("Pre-registration", "Pré-inscription")} <span className="arrow">→</span></Link>
          <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer" className="btn">YouTube ↗</a>
        </div>
      </Section>
    </>
  );
}
