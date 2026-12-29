import Link from "next/link";
import Section from "@/components/Section";
import { SKILL_FAMILIES, TAUGHT, TOOLS } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { alternates, localePath, makeT } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { t } = makeT(lang);
  return {
    title: t("Méthodes & outils"),
    description: t("Statistique, machine learning, agents LLM/RAG et MLOps : les méthodes et outils qu'utilise Dona Eric KOULODJI pour livrer des systèmes IA."),
    alternates: alternates(lang, "/skills"),
  };
}

export default async function Skills({ params }) {
  const { lang } = await params;
  const { t, tx } = makeT(lang);
  // How often each tool appears in a project stack: evidence, not self-assessment.
  const usage = TOOLS.map((tool) => ({
    tool,
    n: PROJECTS.filter((p) => p.stack.some((s) => s.toLowerCase().includes(tool.toLowerCase()))).length,
  })).filter((u) => u.n > 0).sort((a, b) => b.n - a.n);
  const max = Math.max(...usage.map((u) => u.n), 1);

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ {t("Méthodes")}</p>
        <h1 className="display">{t("Méthodes & outils, de l'inférence à la production.")}</h1>
        <p className="lead">
          {t("Au-delà des algorithmes : les outils qui transforment un prototype de recherche en produit qui reste disponible pour ses utilisateurs.")}
        </p>
      </header>

      <Section num={1} name={t("Familles de compétences")} id="families" flush>
        <div className="tbl-wrap">
          <table className="tbl">
            <caption><b>{t("Tableau 4.")}</b> {t("Ce avec quoi je livre, par famille.")}</caption>
            <thead><tr><th style={{ width: "28%" }}>{t("Famille")}</th><th>{t("Méthodes et outils")}</th></tr></thead>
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

      <Section num={2} name={t("Preuves")} id="evidence">
        <h2 className="title">{t("Des outils, comptés dans les projets livrés.")}</h2>
        <p className="sec-intro">
          {t("Plutôt que des barres de compétence auto-évaluées : le nombre de projets du portfolio qui utilisent chaque outil.")}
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
            <b>Fig. 1.</b> {t("Nombre de projets (sur {count}) dont la stack inclut chaque outil.", { count: PROJECTS.length })}
          </figcaption>
        </figure>
        <p className="small" style={{ marginTop: 28 }}>
          <b className="sans">{t("Utilisés aussi :")}</b>{" "}
          <span className="kw">{TOOLS.filter((tool) => !usage.some((u) => u.tool === tool)).join(" · ")}</span>
        </p>
      </Section>

      <Section num={3} name={t("Enseignement")} id="teaching">
        <h2 className="title">{t("Ce que j'enseigne.")}</h2>
        <p className="sec-intro">
          {t("Les mêmes outils, enseignés par la pratique dans les masterclasses et bootcamps MLAcademy.")}
        </p>
        <ul className="kw-list" style={{ fontSize: "1rem" }}>{TAUGHT.map((item) => <li key={item}>{item}</li>)}</ul>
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
