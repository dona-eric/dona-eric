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
  const { t } = makeT(lang);
  return {
    title: t("MLAcademy — formations IA & data science"),
    description: t("MLAcademy : bootcamps pratiques, masterclasses et webinaires gratuits en data science, machine learning et IA."),
    alternates: alternates(lang, "/academy"),
  };
}

export default async function Academy({ params }) {
  const { lang } = await params;
  const { t } = makeT(lang);
  const { ACADEMY, INSTRUCTOR } = academyContent(lang);
  const { upcoming, past } = await getEvents({ pastLimit: 5 });
  const events = [...upcoming, ...past];
  const date = (e) => (e.startsAt ? new Date(e.startsAt).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric", timeZone: EVENT_TIME_ZONE }) : t("Date à venir"));
  const state = (e) =>
    e.isCancelled ? ["status--wip", t("Annulée")]
      : e.isPast ? ["", t("Passée")]
        : e.isFull ? ["status--wip", t("Complète")]
          : e.isOpen ? ["status--live", t("Ouverte")]
            : ["status--wip", t("Date à venir")];

  return (
    <>
      <header className="wrap page-head ac-head">
        <div>
          <p className="label">§ MLAcademy · {t("Hub de formation")}</p>
          <h1 className="display">{t("Apprendre l'IA en la livrant.")}</h1>
          <p className="lead">
            {t("Des parcours intensifs, des masterclasses ciblées et des webinaires gratuits, en français, construits autour de vrais projets déployés en production.")}
          </p>
        </div>
        <CohortStatus />
      </header>

      <Section num={1} name={t("Parcours", { context: "programmes" })} id="programmes" flush>
        <div className="ac-cards">
          <article className="ac-card">
            <div className="ac-card-top"><span className="status status--live">{ACADEMY.cohort.name}</span><span className="label">{ACADEMY.cohort.duration}</span></div>
            <h2 className="subtitle">{t("Road to Data Science Moderne")}</h2>
            <p>{t("La formation intensive de 90 jours pour passer de zéro à Data Scientist : 10 projets réels et le cycle de vie complet d'un projet IA.")}</p>
            <ul className="kw-list"><li>Python</li><li>Machine Learning</li><li>Docker</li><li>MLOps</li></ul>
            <Link href={localePath(lang, "/academy/bootcamp")} className="btn btn--ink">{t("Voir le programme")} <span className="arrow">→</span></Link>
          </article>
          <article className="ac-card ac-card--soon">
            <div className="ac-card-top"><span className="status">{t("À venir")}</span><span className="label">{t("4 semaines")}</span></div>
            <h2 className="subtitle">LLM & Agentic AI Architect</h2>
            <p>{t("Concevoir, évaluer et déployer des systèmes multi-agents et des architectures RAG avancées pour les entreprises.")}</p>
            <ul className="kw-list"><li>LangGraph</li><li>RAG</li><li>Vector DB</li></ul>
            <span className="btn" aria-disabled="true">{t("Bientôt disponible")}</span>
          </article>
        </div>
      </Section>

      <Section num={2} name={t("Masterclasses")} id="masterclasses">
        <h2 className="title">{t("Masterclasses & webinaires.")}</h2>
        <p className="sec-intro">
          {t("Des sessions en direct sur un sujet technique, gratuites et en français. ")}
          <Link href={localePath(lang, "/webinars")} className="link-arrow">{t("Toutes les sessions")} →</Link>
        </p>
        {events.length ? (
          <div className="tbl-wrap">
            <table className="tbl">
              <caption><b>{t("Tableau 1.")}</b> {t("Sessions à venir, puis les plus récentes.")}</caption>
              <thead><tr><th>Date</th><th>{t("Session")}</th><th>{t("Statut")}</th><th className="r" /></tr></thead>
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
                        <span className="pj-sub">{[e.type === "webinaire" ? t("Webinaire") : "Masterclass", e.subtitle].filter(Boolean).join(" · ")}</span>
                      </td>
                      <td><span className={`status ${cls}`}>{label}</span></td>
                      <td className="r">
                        <Link href={href} className="link-arrow" style={{ whiteSpace: "nowrap" }}>{canRegister ? t("S'inscrire") : t("Détails")} →</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">
            {t("La liste des sessions est momentanément indisponible. Les replays sont sur YouTube.")}{" "}
            <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </p>
        )}
      </Section>

      <Section num={3} name={t("Restez informé")} id="news">
        <h2 className="title">{t("Prochaine cohorte, prochain webinaire.")}</h2>
        <p className="sec-intro">
          {t("Pré-inscrivez-vous à la cohorte pour recevoir les dates et les webinaires gratuits par email, ou suivez les replays sur YouTube.")}
        </p>
        <div className="btns">
          <Link href={localePath(lang, "/academy/bootcamp#inscription")} className="btn btn--ink">{t("Pré-inscription")} <span className="arrow">→</span></Link>
          <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer" className="btn">YouTube ↗</a>
        </div>
      </Section>
    </>
  );
}
