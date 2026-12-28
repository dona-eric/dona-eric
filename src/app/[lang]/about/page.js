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
  const { tr } = makeT(lang);
  return {
    title: tr("About — who I am, what I build, my communities", "À propos — qui je suis, ce que je construis, mes communautés"),
    description: tr(
      "Dona Eric KOULODJI, Statistician & AI Engineer in Cotonou: AI systems for real decisions, MLAcademy, and the communities I belong to (ML IndabaX Benin, Quantum Africa, TekBot Robotics).",
      "Dona Eric KOULODJI, Statisticien & AI Engineer à Cotonou : des systèmes d'IA au service de vraies décisions, MLAcademy, et les communautés dont je fais partie (ML IndabaX Bénin, Quantum Africa, TekBot Robotics)."
    ),
    alternates: alternates(lang, "/about"),
  };
}

const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export default async function About({ params }) {
  const { lang } = await params;
  const { tr, tx } = makeT(lang);

  const building = PROJECTS.filter((p) => p.status === "wip");
  const live = PROJECTS.filter((p) => p.status === "production");
  const { upcoming } = await getEvents({ pastLimit: 1, revalidate: 600 });
  const next = upcoming.find((e) => e.isOpen) || null;

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR,
    jobTitle: tr("Statistician & AI Engineer", "Statisticien & AI Engineer"),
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
          <p className="label">§ {tr("About", "À propos")}</p>
          <h1 className="display">
            {tr("I build with data, and I ", "Je construis avec la donnée, et je la ")}
            <em>{tr("pass it on.", "transmets.")}</em>
          </h1>
          <p className="lead">
            {tr("I'm Dona Eric KOULODJI, a statistician and AI engineer in Cotonou. I design AI systems that support real decisions, then share what I learn with the African tech community.",
              "Je m'appelle Dona Eric KOULODJI. Statisticien et AI engineer à Cotonou, je conçois des systèmes d'IA qui aident à prendre de vraies décisions, puis je partage ce que j'apprends avec la communauté tech africaine.")}
          </p>
        </div>
        <figure className="plate ab-plate">
          <Portrait alt={tr("Portrait of Dona Eric KOULODJI", "Portrait de Dona Eric KOULODJI")} priority />
          <figcaption className="fig-cap"><b>{tr("Plate I.", "Planche I.")}</b> Dona Eric KOULODJI, Cotonou.</figcaption>
        </figure>
      </header>

      <Section num={1} name={tr("Who I am", "Qui je suis")} id="bio">
        <div className="ab-bio measure">
          <p>
            {tr("I'm a physicist by training. My BSc in fundamental physics at the University of Abomey-Calavi taught me to model, and to trust only what can be measured. That standard led me to statistics and artificial intelligence.",
              "Je suis physicien de formation. Ma licence en physique fondamentale à l'Université d'Abomey-Calavi m'a appris à modéliser, et à ne croire que ce qui se mesure. Cette exigence m'a mené vers la statistique et l'intelligence artificielle.")}
          </p>
          <p>
            {tr("Today I'm a Statistician & AI Engineer at ", "Aujourd'hui, je suis Statisticien & AI Engineer chez ")}
            <b>Becotrac (Re) Assurances</b>
            {tr(" and a student in a ", " et je poursuis un ")}
            <b>{tr("first-year Master's in Applied Statistics for Life Sciences", "Master 1 en Statistiques Appliquées au Vivant")}</b>.
            {tr(" Along the way, I built quality pipelines for satellite data with the French Space Agency (CNES), processed African-language corpora with Datum Africa, and trained students at the Data Science Africa summer school in Ibadan.",
              " En chemin, j'ai construit des pipelines qualité sur des données satellites pour le CNES, traité des corpus en langues africaines avec Datum Africa, et formé des étudiants à l'école d'été Data Science Africa, à Ibadan.")}
          </p>
          <p>
            {tr("I founded MLAcademy because too many African students know the theory but have never deployed a model to production. My goal: help them build real, end-to-end systems.",
              "J'ai fondé MLAcademy parce que trop d'apprenants africains connaissent la théorie sans avoir jamais déployé un modèle en production. Mon objectif : les aider à construire de vrais systèmes, de bout en bout.")}
          </p>
          <div className="btns" style={{ marginTop: 28 }}>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ink">{tr("Download CV (PDF)", "Télécharger le CV (PDF)")}</a>
            <Link href={localePath(lang, "/contact")} className="btn">{tr("Get in touch", "Me contacter")} <span className="arrow">→</span></Link>
          </div>
        </div>
      </Section>

      <Section num={2} name={tr("Day to day", "Au quotidien")} id="daily">
        <h2 className="title">{tr("What I build, every day.", "Ce que je construis, chaque jour.")}</h2>
        <div className="ab-daily">
          <article className="ab-day">
            <p className="label">{tr("At work", "Au travail")}</p>
            <h3 className="subtitle">Becotrac (Re) Assurances</h3>
            <p>
              {tr("Statistical models for insurance and reinsurance, and AI tools that business teams use every day.",
                "Des modèles statistiques pour l'assurance et la réassurance, et des outils d'IA que les équipes métier utilisent au quotidien.")}
            </p>
          </article>

          <article className="ab-day">
            <p className="label">{tr("On my projects", "Sur mes projets")}</p>
            <h3 className="subtitle">{tr("Systems I ship", "Des systèmes que je livre")}</h3>
            {building.length > 0 && (
              <p>
                {tr("In progress: ", "En ce moment : ")}
                {building.map((p, i) => <span key={p.id}>{i > 0 && ", "}{projectLink(p)} ({tx(p.subtitle)})</span>)}.
              </p>
            )}
            {live.length > 0 && (
              <p>
                {tr("In production: ", "En production : ")}
                {live.map((p, i) => <span key={p.id}>{i > 0 && " · "}{projectLink(p)}</span>)}.
              </p>
            )}
            <Link href={localePath(lang, "/projects")} className="link-arrow">{tr("All projects", "Tous les projets")} →</Link>
          </article>

          <article className="ab-day">
            <p className="label">{tr("Passing it on", "En transmission")}</p>
            <h3 className="subtitle">MLAcademy</h3>
            <p>
              {tr("A 90-day bootcamp built around real projects, free live webinars, and articles on what I learn along the way.",
                "Un bootcamp de 90 jours construit autour de vrais projets, des webinaires gratuits en direct, et des articles sur ce que j'apprends en chemin.")}
            </p>
            {next && (
              <p className="ab-next">
                <span className="status status--live">{tr("Next live", "Prochain direct")}</span>{" "}
                <Link href={localePath(lang, eventPath(next))}>{next.title}</Link>
                <span className="muted small"> · {capitalize(formatDate(next.date, lang))}{next.time ? `, ${next.time}` : ""}</span>
              </p>
            )}
            <p className="ab-links">
              <Link href={localePath(lang, "/webinars")} className="link-arrow">{tr("Webinars", "Webinaires")} →</Link>
              <Link href={localePath(lang, "/academy")} className="link-arrow">MLAcademy →</Link>
              <Link href={localePath(lang, "/blog")} className="link-arrow">{tr("Writing", "Écrits")} →</Link>
            </p>
          </article>
        </div>
      </Section>

      <Section num={3} name={tr("Communities", "Communautés")} id="communities">
        <h2 className="title">{tr("I don't build alone.", "Je ne construis pas seul.")}</h2>
        <p className="sec-intro">
          {tr("The communities where I learn, contribute and give back.", "Les communautés où j'apprends, où je contribue et où je rends ce que j'ai reçu.")}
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
            <p className="label label--red">{tr("Founder", "Fondateur")}</p>
            <h3 className="subtitle">MLAcademy & DTech-Africa</h3>
            <p>
              {tr("The community I lead: French-speaking learners, cohorts, live webinars and replays on YouTube.",
                "La communauté que j'anime : des apprenants francophones, des cohortes, des webinaires en direct et des replays sur YouTube.")}
            </p>
          </li>
        </ul>
        <div className="ab-past">
          <p className="label">{tr("Also part of my path", "Ont aussi marqué mon parcours")}</p>
          <ul>
            {PAST_COMMUNITIES.map((c) => (
              <li key={c.name}><b>{c.name}</b> <span className="muted">· {tx(c.role)}</span></li>
            ))}
          </ul>
        </div>
      </Section>

      <Section num={4} name={tr("Experience", "Expériences")} id="experience">
        <ol className="ab-xp">
          {EXPERIENCES.map((x, i) => (
            <li key={i} className="ab-xp-item">
              <div className="ab-xp-when">
                <span className="num">{tx(x.period)}</span>
                {x.current && <span className="status status--live">{tr("Current", "En cours")}</span>}
              </div>
              <div>
                <h3 className="subtitle">{tx(x.role)}</h3>
                <p className="ab-xp-org">
                  {tx(x.company)} <span className="muted">· {tx(x.location)} · {tx(x.type)}</span>
                </p>
                <ul className="ab-xp-tasks">
                  {x.tasks.map((t, k) => (
                    <li key={k}><span className="label">{tx(t.tag)}</span> {tx(t.desc)}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section num={5} name={tr("Education", "Formation")} id="education">
        <div className="tbl-wrap">
          <table className="tbl">
            <caption><b>{tr("Table 1.", "Tableau 1.")}</b> {tr("Degrees and certifications.", "Diplômes et certifications.")}</caption>
            <thead>
              <tr><th>{tr("Year", "Année")}</th><th>{tr("Programme", "Programme")}</th><th>{tr("Institution", "Établissement")}</th><th className="pj-hide">{tr("Field", "Domaine")}</th></tr>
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
