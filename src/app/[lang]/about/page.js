import Link from "next/link";
import Section from "@/components/Section";
import Portrait from "@/components/Portrait";
import { EXPERIENCES, EDUCATION } from "@/data/profile";
import { alternates, localePath, makeT } from "@/lib/i18n";
import { AUTHOR, CV_URL, EMAIL, SITE_URL, PORTRAIT } from "@/lib/site";
import { SOCIALS } from "@/data/profile";
import "./about.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("About — background & experience", "À propos — parcours & expériences"),
    description: tr(
      "Statistician & AI Engineer at Becotrac (Re) Assurances, Master's student in Applied Statistics, former contributor to CNES and Datum Africa. Experience, education and CV.",
      "Statisticien & AI Engineer chez Becotrac (Re) Assurances, étudiant en Master de Statistiques Appliquées, ancien contributeur au CNES et à Datum Africa. Expériences, formation et CV."
    ),
    alternates: alternates(lang, "/about"),
  };
}

export default async function About({ params }) {
  const { lang } = await params;
  const { tr, tx } = makeT(lang);

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR,
    jobTitle: tr("Statistician & AI Engineer", "Statisticien & AI Engineer"),
    worksFor: { "@type": "Organization", name: "Becotrac (Re) Assurances" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Université d'Abomey-Calavi" },
    address: { "@type": "PostalAddress", addressLocality: "Cotonou", addressCountry: "BJ" },
    email: `mailto:${EMAIL}`,
    url: SITE_URL,
    image: `${SITE_URL}${PORTRAIT}`,
    sameAs: SOCIALS.filter((s) => s.href.startsWith("http")).map((s) => s.href),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <header className="wrap page-head ab-head">
        <div>
          <p className="label">§ {tr("About the author", "À propos de l'auteur")}</p>
          <h1 className="display">
            {tr("Statistician by method, ", "Statisticien par la méthode, ")}
            <em>{tr("engineer", "ingénieur")}</em>
            {tr(" by delivery.", " par la livraison.")}
          </h1>
          <p className="lead">
            {tr("I turn data into reliable decisions: rigorous statistical models and AI systems that run in production.",
              "Je transforme les données en décisions fiables : des modèles statistiques rigoureux et des systèmes d'IA qui tournent en production.")}
          </p>
        </div>
        <figure className="plate ab-plate">
          <Portrait alt={tr("Portrait of Dona Eric KOULODJI", "Portrait de Dona Eric KOULODJI")} priority />
          <figcaption className="fig-cap"><b>{tr("Plate I.", "Planche I.")}</b> Dona Eric KOULODJI, Cotonou.</figcaption>
        </figure>
      </header>

      <Section num={1} name={tr("Biography", "Biographie")} id="bio">
        <div className="ab-bio measure">
          <p>
            {tr("I currently work as a Statistician & AI Engineer at ", "Je suis aujourd'hui Statisticien & AI Engineer chez ")}
            <b>Becotrac (Re) Assurances</b>
            {tr(", applying statistics and artificial intelligence to insurance and reinsurance. Alongside this, I am completing a ",
              ", où je mets la statistique et l'intelligence artificielle au service de l'assurance et de la réassurance. En parallèle, je poursuis un ")}
            <b>{tr("first-year Master's in Applied Statistics for Life Sciences", "Master 1 en Statistiques Appliquées au Vivant")}</b>.
          </p>
          <p>
            {tr("My background in theoretical physics (University of Abomey-Calavi) taught me to model, and to trust only what can be measured. I document my projects, publish the code, and teach applied machine learning through MLAcademy.",
              "Ma formation initiale en physique théorique (Université d'Abomey-Calavi) m'a appris à modéliser et à ne croire que ce qui se mesure. Je documente mes projets, je publie le code, et je transmets via MLAcademy, où je forme des apprenants au machine learning appliqué.")}
          </p>
          <div className="btns" style={{ marginTop: 28 }}>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ink">{tr("Download CV (PDF)", "Télécharger le CV (PDF)")}</a>
            <Link href={localePath(lang, "/projects")} className="btn">{tr("See the work", "Voir les travaux")} <span className="arrow">→</span></Link>
          </div>
        </div>
      </Section>

      <Section num={2} name={tr("Experience", "Expériences")} id="experience">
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

      <Section num={3} name={tr("Education", "Formation")} id="education">
        <div className="tbl-wrap">
          <table className="tbl">
            <caption><b>{tr("Table 3.", "Tableau 3.")}</b> {tr("Degrees and certifications.", "Diplômes et certifications.")}</caption>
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
