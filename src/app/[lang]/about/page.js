import Link from "next/link";
import Section from "@/components/Section";
import Portrait from "@/components/Portrait";
import { COMMUNITIES, EDUCATION, EXPERIENCES, PAST_COMMUNITIES, SOCIALS } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { getEvents } from "@/lib/content";
import { eventPath, formatDate } from "@/config/masterclasses.config";
import { alternates, localePath, makeT } from "@/lib/i18n";
import { AUTHOR, CV_URL, EMAIL, SITE_URL, PORTRAIT } from "@/lib/site";
import "./about.css";

// Refreshed every 10 minutes so the "next live session" stays current.
export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { t } = makeT(lang);
  return {
    title: t("À propos — qui je suis, ce que je construis, mes communautés"),
    description: t("Dona Eric KOULODJI, Statisticien & AI Engineer à Cotonou : des systèmes d'IA au service de vraies décisions, MLAcademy, et les communautés dont je fais partie (ML IndabaX Bénin, Quantum Africa, TekBot Robotics)."),
    alternates: alternates(lang, "/about"),
  };
}

const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export default async function About({ params }) {
  const { lang } = await params;
  const { t, tx } = makeT(lang);

  const building = PROJECTS.filter((p) => p.status === "wip");
  const live = PROJECTS.filter((p) => p.status === "production");
  const { upcoming } = await getEvents({ pastLimit: 1, revalidate: 600 });
  const next = upcoming.find((e) => e.isOpen) || null;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR,
    jobTitle: t("Statisticien & AI Engineer"),
    worksFor: { "@type": "Organization", name: "Becotrac (Re) Assurances" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Université d'Abomey-Calavi" },
    memberOf: COMMUNITIES.map((c) => ({ "@type": "Organization", name: c.name, ...(c.href ? { url: c.href } : {}) })),
    address: { "@type": "PostalAddress", addressLocality: "Cotonou", addressCountry: "BJ" },
    email: `mailto:${EMAIL}`,
    url: SITE_URL,
    image: `${SITE_URL}${PORTRAIT}`,
    sameAs: SOCIALS.filter((s) => s.href.startsWith("http")).map((s) => s.href),
  };

  const projectLink = (p) => (
    <Link key={p.id} href={localePath(lang, `/projects/${p.id}`)}>
      <b>{p.title}</b>
    </Link>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <header className="wrap page-head ab-head">
        <div>
          <p className="label">§ {t("À propos")}</p>
          <h1 className="display">
            {t("Je construis avec la donnée, et je la ")}
            <em>{t("transmets.")}</em>
          </h1>
          <p className="lead">
            {t("Je m'appelle Dona Eric KOULODJI. Statisticien et AI engineer à Cotonou, je conçois des systèmes d'IA qui aident à prendre de vraies décisions, puis je partage ce que j'apprends avec la communauté tech africaine.")}
          </p>
        </div>
        <figure className="plate ab-plate">
          <Portrait alt={t("Portrait de Dona Eric KOULODJI")} priority />
          <figcaption className="fig-cap"><b>{t("Planche I.")}</b> Dona Eric KOULODJI, Cotonou.</figcaption>
        </figure>
      </header>

      <Section num={1} name={t("Qui je suis")} id="bio">
        <div className="ab-bio measure">
          <p>
            {t("Je suis physicien de formation. Ma licence en physique fondamentale à l'Université d'Abomey-Calavi m'a appris à modéliser, et à ne croire que ce qui se mesure. Cette exigence m'a mené vers la statistique et l'intelligence artificielle.")}
          </p>
          <p>
            {t("Aujourd'hui, je suis Statisticien & AI Engineer chez ")}
            <b>Becotrac (Re) Assurances</b>
            {t(" et je poursuis un ")}
            <b>{t("Master 1 en Statistiques Appliquées au Vivant")}</b>.
            {t(" En chemin, j'ai construit des pipelines qualité sur des données satellites pour le CNES, traité des corpus en langues africaines avec Datum Africa, et formé des étudiants à l'école d'été Data Science Africa, à Ibadan.")}
          </p>
          <p>
            {t("J'ai fondé MLAcademy parce que trop d'apprenants africains connaissent la théorie sans avoir jamais déployé un modèle en production. Mon objectif : les aider à construire de vrais systèmes, de bout en bout.")}
          </p>
          <div className="btns" style={{ marginTop: 28 }}>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ink">{t("Télécharger le CV (PDF)")}</a>
            <Link href={localePath(lang, "/contact")} className="btn">{t("Me contacter")} <span className="arrow">→</span></Link>
          </div>
        </div>
      </Section>

      <Section num={2} name={t("Au quotidien")} id="daily">
        <h2 className="title">{t("Ce que je construis, chaque jour.")}</h2>
        <div className="ab-daily">
          <article className="ab-day">
            <p className="label">{t("Au travail")}</p>
            <h3 className="subtitle">Becotrac (Re) Assurances</h3>
            <p>
              {t("Des modèles statistiques pour l'assurance et la réassurance, et des outils d'IA que les équipes métier utilisent au quotidien.")}
            </p>
          </article>

          <article className="ab-day">
            <p className="label">{t("Sur mes projets")}</p>
            <h3 className="subtitle">{t("Des systèmes que je livre")}</h3>
            {building.length > 0 && (
              <p>
                {t("En ce moment : ")}
                {building.map((p, i) => <span key={p.id}>{i > 0 && ", "}{projectLink(p)} ({tx(p.subtitle)})</span>)}.
              </p>
            )}
            {live.length > 0 && (
              <p>
                {t("En production : ")}
                {live.map((p, i) => <span key={p.id}>{i > 0 && " · "}{projectLink(p)}</span>)}.
              </p>
            )}
            <Link href={localePath(lang, "/projects")} className="link-arrow">{t("Tous les projets")} →</Link>
          </article>

          <article className="ab-day">
            <p className="label">{t("En transmission")}</p>
            <h3 className="subtitle">MLAcademy</h3>
            <p>
              {t("Un bootcamp de 90 jours construit autour de vrais projets, des webinaires gratuits en direct, et des articles sur ce que j'apprends en chemin.")}
            </p>
            {next && (
              <p className="ab-next">
                <span className="status status--live">{t("Prochain direct")}</span>{" "}
                <Link href={localePath(lang, eventPath(next))}>{next.title}</Link>
                <span className="muted small"> · {capitalize(formatDate(next.date, lang))}{next.time ? `, ${next.time}` : ""}</span>
              </p>
            )}
            <p className="ab-links">
              <Link href={localePath(lang, "/webinars")} className="link-arrow">{t("Webinaires")} →</Link>
              <Link href={localePath(lang, "/academy")} className="link-arrow">MLAcademy →</Link>
              <Link href={localePath(lang, "/blog")} className="link-arrow">{t("Écrits")} →</Link>
            </p>
          </article>
        </div>
      </Section>

      <Section num={3} name={t("Communautés")} id="communities">
        <h2 className="title">{t("Je ne construis pas seul.")}</h2>
        <p className="sec-intro">
          {t("Là où j'apprends, je contribue et je transmets.")}
        </p>
        <ul className="ab-comm">
          {COMMUNITIES.map((c) => (
            <li key={c.name} className="card ab-comm-card">
              <p className="label label--red">{tx(c.role)}</p>
              <h3 className="subtitle">
                {c.href ? <a href={c.href} target="_blank" rel="noopener noreferrer">{c.name} ↗</a> : c.name}
              </h3>
              <p>{tx(c.desc)}</p>
            </li>
          ))}
          <li className="card ab-comm-card ab-comm-card--own">
            <p className="label label--red">{t("Fondateur")}</p>
            <h3 className="subtitle">MLAcademy & DTech-Africa</h3>
            <p>
              {t("La communauté que j'anime : des apprenants francophones, des cohortes, des webinaires en direct et des replays sur YouTube.")}
            </p>
          </li>
        </ul>
        <div className="ab-past">
          <p className="label">{t("Ont aussi marqué mon parcours")}</p>
          <ul>
            {PAST_COMMUNITIES.map((c) => (
              <li key={c.name}><b>{c.name}</b> <span className="muted">· {tx(c.role)}</span></li>
            ))}
          </ul>
        </div>
      </Section>

      <Section num={4} name={t("Expériences")} id="experience">
        <ol className="ab-xp">
          {EXPERIENCES.map((x, i) => (
            <li key={i} className="ab-xp-item">
              <div className="ab-xp-when">
                <span className="num">{tx(x.period)}</span>
                {x.current && <span className="status status--live">{t("En cours")}</span>}
              </div>
              <div>
                <h3 className="subtitle">{tx(x.role)}</h3>
                <p className="ab-xp-org">
                  {tx(x.company)} <span className="muted">· {tx(x.location)} · {tx(x.type)}</span>
                </p>
                <ul className="ab-xp-tasks">
                  {x.tasks.map((task, k) => (
                    <li key={k}><span className="label">{tx(task.tag)}</span> {tx(task.desc)}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section num={5} name={t("Formation")} id="education">
        <div className="tbl-wrap">
          <table className="tbl">
            <caption><b>{t("Tableau 1.")}</b> {t("Diplômes et certifications.")}</caption>
            <thead>
              <tr><th>{t("Année")}</th><th>{t("Programme")}</th><th>{t("Établissement")}</th><th className="pj-hide">{t("Domaine")}</th></tr>
            </thead>
            <tbody>
              {EDUCATION.map((e, i) => (
                <tr key={i}>
                  <td className="num">{tx(e.year)}</td>
                  <td><strong>{tx(e.title)}</strong></td>
                  <td>{tx(e.org) || "—"}</td>
                  <td className="pj-hide muted">{tx(e.field)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
