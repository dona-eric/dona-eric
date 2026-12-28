import Section from "@/components/Section";
import ProjectsTable from "@/components/ProjectsTable";
import { PROJECTS, CATEGORIES, STATUS } from "@/data/projects";
import { alternates, makeT } from "@/lib/i18n";
import "../work.css";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { tr } = makeT(lang);
  return {
    title: tr("Work — projects & case studies", "Travaux — projets & études de cas"),
    description: tr(
      "Statistics, machine learning, LLM agents and MLOps projects by Dona Eric KOULODJI: problem, method, results and public code for each one.",
      "Projets de statistique, machine learning, agents LLM et MLOps de Dona Eric KOULODJI : problème, méthode, résultats et code public pour chacun."
    ),
    alternates: alternates(lang, "/projects"),
  };
}

export default async function Projects({ params }) {
  const { lang } = await params;
  const { tr, tx } = makeT(lang);
  const inProd = PROJECTS.filter((p) => p.status === "production").length;
  const withDemo = PROJECTS.filter((p) => p.demo).length;

  // Plain, serialisable rows for the client-side filter.
  const rows = PROJECTS.map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: tx(p.subtitle),
    category: p.category,
    status: p.status,
    statusLabel: tx((STATUS[p.status] || STATUS.done).label),
    stack: p.stack.slice(0, 4),
    github: p.github,
    demo: p.demo,
  }));
  const categories = CATEGORIES.map((c) => ({ id: c.id, label: tx(c.label) }));

  return (
    <>
      <header className="wrap page-head">
        <p className="label">§ {tr("Work", "Travaux")}</p>
        <h1 className="display">{tr("Projects & case studies.", "Projets & études de cas.")}</h1>
        <p className="lead">
          {tr(
            `${PROJECTS.length} projects, ${inProd} in production and ${withDemo} with a live demo. Each one documents its problem, method and results, with the code on GitHub.`,
            `${PROJECTS.length} projets, dont ${inProd} en production et ${withDemo} avec une démo en ligne. Chacun documente son problème, sa méthode et ses résultats, avec le code sur GitHub.`
          )}
        </p>
      </header>
      <Section num={1} name={tr("Index", "Index")} id="index" flush>
        <ProjectsTable rows={rows} categories={categories} lang={lang} />
      </Section>
    </>
  );
}
