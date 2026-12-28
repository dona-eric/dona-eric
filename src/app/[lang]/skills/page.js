import Link from "next/link";
import Section from "@/components/Section";
import { SKILL_FAMILIES, TAUGHT, TOOLS } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { alternates, localePath, makeT } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("Methods & tools", "Méthodes & outils"),
    description: tr(
      "Statistics, machine learning, LLM/RAG agents and MLOps: the methods and tools Dona Eric KOULODJI uses to ship AI systems.",
      "Statistique, machine learning, agents LLM/RAG et MLOps : les méthodes et outils qu'utilise Dona Eric KOULODJI pour livrer des systèmes IA."
    ),
    alternates: alternates(lang, "/skills"),
  };
}

export default async function Skills({ params }) {
  const { lang } = await params;
  const { tr, tx } = makeT(lang);
  // How often each tool appears in a project stack: evidence, not self-assessment.
  const usage = TOOLS.map((tool) => ({
    tool,
    n: PROJECTS.filter((p) => p.stack.some((s) => s.toLowerCase().includes(tool.toLowerCase()))).length,
  })).filter((u) => u.n > 0).sort((a, b) => b.n - a.n);
  const max = Math.max(...usage.map((u) => u.n), 1);

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ {tr("Methods", "Méthodes")}</p>
        <h1 className="display">{tr("Methods & tools, from inference to production.", "Méthodes & outils, de l'inférence à la production.")}</h1>
        <p className="lead">
          {tr("Beyond algorithms: the tools that turn a research prototype into a product that stays available to its users.",
            "Au-delà des algorithmes : les outils qui transforment un prototype de recherche en produit qui reste disponible pour ses utilisateurs.")}
        </p>
      </header>

      <Section num={1} name={tr("Skill families", "Familles de compétences")} id="families" flush>
        <div className="tbl-wrap">
          <table className="tbl">
            <caption><b>{tr("Table 4.", "Tableau 4.")}</b> {tr("What I ship with, by family.", "Ce avec quoi je livre, par famille.")}</caption>
            <thead><tr><th style={{ width: "28%" }}>{tr("Family", "Famille")}</th><th>{tr("Methods and tools", "Méthodes et outils")}</th></tr></thead>
            <tbody>
              {SKILL_FAMILIES.map((f, i) => (
                <tr key={f.id}>
                  <td><span className="sec-num">{String.fromCharCode(97 + i)})</span> <strong>{tx(f.title)}</strong></td>
                  <td>{f.skills.map(tx).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section num={2} name={tr("Evidence", "Preuves")} id="evidence">
        <h2 className="title">{tr("Tools, counted in shipped projects.", "Des outils, comptés dans les projets livrés.")}</h2>
        <p className="sec-intro">
          {tr("Rather than self-rated skill bars: how many portfolio projects use each tool.",
            "Plutôt que des barres de compétence auto-évaluées : le nombre de projets du portfolio qui utilisent chaque outil.")}
        </p>
        <figure className="fig">
          <ul className="sk-bars">
            {usage.map((u) => (
              <li key={u.tool}>
                <span className="sans">{u.tool}</span>
                <span className="sk-bar" style={{ "--w": `${(u.n / max) * 100}%` }} />
                <span className="num small">{u.n}</span>
              </li>
            ))}
          </ul>
          <figcaption className="fig-cap">
            <b>Fig. 1.</b> {tr(`Number of projects (out of ${PROJECTS.length}) whose stack includes each tool.`, `Nombre de projets (sur ${PROJECTS.length}) dont la stack inclut chaque outil.`)}
          </figcaption>
        </figure>
        <p className="small" style={{ marginTop: 28 }}>
          <b className="sans">{tr("Also used:", "Utilisés aussi :")}</b>{" "}
          <span className="kw">{TOOLS.filter((t) => !usage.some((u) => u.tool === t)).join(" · ")}</span>
        </p>
      </Section>

      <Section num={3} name={tr("Teaching", "Enseignement")} id="teaching">
        <h2 className="title">{tr("What I teach.", "Ce que j'enseigne.")}</h2>
        <p className="sec-intro">
          {tr("The same tools, taught hands-on through MLAcademy masterclasses and bootcamps.",
            "Les mêmes outils, enseignés par la pratique dans les masterclasses et bootcamps MLAcademy.")}
        </p>
        <ul className="kw-list" style={{ fontSize: "1rem" }}>{TAUGHT.map((t) => <li key={t}>{t}</li>)}</ul>
        <p style={{ marginTop: 28 }}>
          <Link href={localePath(lang, "/academy")} className="link-arrow">MLAcademy →</Link>
        </p>
      </Section>
      <style>{`
        .sk-bars { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; max-width: 720px; }
        .sk-bars li { display: grid; grid-template-columns: 140px 1fr 28px; gap: 14px; align-items: center; font-size: 0.92rem; }
        .sk-bar { height: 12px; background: linear-gradient(90deg, var(--blue) var(--w), var(--paper-3) var(--w)); border-radius: 1px; }
      `}</style>
    </>
  );
}
