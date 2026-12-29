import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectVisual from "@/components/ProjectVisual";
import { figureText } from "@/components/Figures";
import { PROJECTS, STATUS } from "@/data/projects";
import { alternates, localePath, makeT } from "@/lib/i18n";
import { AUTHOR, SITE_URL } from "@/lib/site";
import "../../work.css";

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ id: p.id }));

const find = (id) => PROJECTS.find((p) => p.id === id);

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const p = find(id);
  if (!p) return {};
  const { tx } = makeT(lang);
  return {
    title: `${p.title} — ${tx(p.subtitle)}`,
    description: tx(p.problem),
    alternates: alternates(lang, `/projects/${id}`),
  };
}

export default async function ProjectPage({ params }) {
  const { lang, id } = await params;
  const p = find(id);
  if (!p) notFound();
  const { t, tx } = makeT(lang);
  const i = PROJECTS.indexOf(p);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const labels = figureText(t)[p.figure];
  const status = STATUS[p.status] || STATUS.done;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.title,
    description: tx(p.solution),
    codeRepository: p.github,
    author: { "@type": "Person", name: AUTHOR, url: SITE_URL },
    keywords: p.stack.join(", "),
    ...(p.demo ? { url: p.demo } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="wrap page-head pj-head">
        <nav className="crumbs" aria-label={t("Fil d'Ariane")}>
          <Link href={localePath(lang, "/projects")}>{t("Travaux")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.title}</span>
        </nav>
        <h1 className="display">{p.title}</h1>
        <p className="lead pj-lead">{tx(p.subtitle)}</p>

        <dl className="pj-meta">
          <div><dt className="label">{t("Statut")}</dt><dd><span className={`status status--${p.status}`}>{tx(status.label)}</span></dd></div>
          <div><dt className="label">{t("Domaine", { context: "projet" })}</dt><dd className="sans">{p.category.toUpperCase()} · {tx(p.impactDetail)}</dd></div>
          <div><dt className="label">Stack</dt><dd className="kw">{p.stack.join(" · ")}</dd></div>
          <div>
            <dt className="label">{t("Disponibilité")}</dt>
            <dd className="btns">
              <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn--sm">Code ↗</a>
              {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" className="btn btn--sm btn--ink">{t("Démo en ligne")} ↗</a>}
            </dd>
          </div>
        </dl>
      </header>

      <div className="wrap">
        <figure className="fig pj-fig">
          <div className="fig-frame">
            <ProjectVisual project={p} labels={labels} priority />
          </div>
          <figcaption className="fig-cap">
            <b>Fig. 1.</b> {p.image ? p.title : <>{labels?.title} <span className="muted">({t("schéma, pas des résultats mesurés")})</span></>}
          </figcaption>
        </figure>
      </div>

      <div className="wrap pj-body">
        {[
          { n: 1, h: t("Problème"), body: tx(p.problem) },
          { n: 2, h: t("Méthode"), body: tx(p.solution) },
          { n: 3, h: t("Résultats"), body: tx(p.results) },
        ].map((s) => (
          <section key={s.n} className="pj-part">
            <h2><span className="sec-num">§{s.n}</span> {s.h}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <section className="pj-part">
          <h2><span className="sec-num">§4</span> {t("Disponibilité du code")}</h2>
          <p>
            {t("Le code source est public sur ")}
            <a href={p.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            {p.demo ? (
              <>
                {t(", et une démo tourne en ligne sur ")}
                <a href={p.demo} target="_blank" rel="noopener noreferrer">{new URL(p.demo).host}</a>.
              </>
            ) : "."}
          </p>
        </section>
      </div>

      <nav className="wrap pj-pager" aria-label={t("Autres projets")}>
        <Link href={localePath(lang, `/projects/${prev.id}`)}>
          <span className="label">← {t("Précédent")}</span>
          <span className="subtitle">{prev.title}</span>
        </Link>
        <Link href={localePath(lang, `/projects/${next.id}`)} className="pj-pager-next">
          <span className="label">{t("Suivant")} →</span>
          <span className="subtitle">{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
