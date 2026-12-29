import Link from "next/link";
import Section from "@/components/Section";
import Portrait from "@/components/Portrait";
import ProjectVisual from "@/components/ProjectVisual";
import ReviewForm from "@/components/ReviewForm";
import { BayesPlot, figureText } from "@/components/Figures";
import { PROJECTS, STATUS } from "@/data/projects";
import { STATS, CREDENTIALS, VALUES } from "@/data/profile";
import { SKILL_FAMILIES } from "@/data/skills";
import { getReviews } from "@/lib/content";
import { alternates, dateLocale, localePath, makeT } from "@/lib/i18n";
import { CV_URL, EMAIL } from "@/lib/site";
import "./home.css";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { alternates: alternates(lang, "/") };
}

export default async function Home({ params }) {
  const { lang } = await params;
  const { t, tx } = makeT(lang);
  const featured = PROJECTS.filter((p) => p.featured);
  const figs = figureText(t);
  const reviews = await getReviews();
  const revised = new Date().toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      {/* ── Title block ─────────────────────────────────────── */}
      <header className="wrap hm-title">
        <div className="hm-title-text">
          <p className="label">
            {t("Document de travail")} · {t("révisé le")} {revised}
          </p>
          <h1 className="display">
            {t("Transformer la donnée en ")}
            <em>{t("décisions")}</em>
            {t(", et les décisions en systèmes déployés.")}
          </h1>

          <p className="hm-author">
            Dona Eric KOULODJI<sup>1</sup>
          </p>
          <p className="hm-affil">
            <sup>1</sup> {t("Statisticien & AI Engineer, Becotrac (Re) Assurances")} ·{" "}
            {t("Étudiant en Master de Statistiques Appliquées")} · Cotonou, {t("Bénin")}
          </p>

          <div className="hm-abstract">
            <p className="label">{t("Résumé")}</p>
            <p>
              {t("Je conçois des modèles statistiques et des systèmes d'IA pour des décisions critiques : poser les hypothèses, quantifier l'incertitude, déployer en production. ")}
            </p>
            <p className="hm-keywords">
              <b>{t("Mots-clés :")}</b> {t("modélisation statistique")} · machine learning · {t("agents LLM")} · RAG · MLOps
            </p>
          </div>

          <div className="btns">
            <Link href={localePath(lang, "/projects")} className="btn btn--ink">
              {t("Lire les travaux")} <span className="arrow">→</span>
            </Link>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn">
              {t("CV (PDF)")}
            </a>
            <Link href={localePath(lang, "/contact")} className="btn">
              {t("Correspondance")}
            </Link>
          </div>
        </div>

        <figure className="plate hm-plate">
          <Portrait alt={t("Portrait de Dona Eric KOULODJI")} priority />
          <figcaption className="fig-cap">
            <b>{t("")}</b> {t("Dona Eric, Réponse sous 24 heures.")}
          </figcaption>
        </figure>
      </header>

      {/* ── Fig. 1: the method ──────────────────────────────── */}
      <div className="wrap hm-fig1">
        <figure className="fig">
          <div className="fig-frame">
            <BayesPlot
              labels={{
                title: t("Distributions a priori, vraisemblance et a posteriori"),
                prior: t("a priori : hypothèses"),
                likelihood: t("vraisemblance : données"),
                posterior: t("a posteriori : la décision"),
              }}
            />
          </div>
          <figcaption className="fig-cap">
            <b>{t("Ma méthode:")}</b>{" "}
            {t("Partir d'hypothèses explicites, les confronter aux données, puis livrer la croyance mise à jour avec son incertitude. Chaque projet ci-dessous suit cette boucle.")}
          </figcaption>
        </figure>
      </div>

      {/* ── §1 Selected work ───────────────────────────────── */}
      <Section num={1} name={t("Travaux choisis")} id="work">
        <h2 className="title">{t("Du modèle au produit.")}</h2>
        <p className="sec-intro">
          {t("Cinq études de cas, chacune avec son problème, sa méthode et ce qui a réellement été livré. Le code de chacune est public.")}
        </p>
        <ol className="hm-work">
          {featured.map((p, i) => {
            const status = STATUS[p.status] || STATUS.done;
            return (
              <li key={p.id} className={`hm-case${i === 0 ? " hm-case--lead" : ""}`}>
                <Link href={localePath(lang, `/projects/${p.id}`)} className="hm-case-fig" aria-label={p.title}>
                  <div className="fig-frame">
                    <ProjectVisual project={p} labels={figs[p.figure]} />
                  </div>
                </Link>
                <div className="hm-case-text">
                  <p className="fig-cap">
                    <b>Fig. {i + 2}.</b> {figs[p.figure]?.title} <span className="muted">({t("schéma")})</span>
                  </p>
                  <div className="hm-case-meta">
                    <span className={`status status--${p.status}`}>{tx(status.label)}</span>
                    <span className="label">{p.category.toUpperCase()}</span>
                  </div>
                  <h3 className="subtitle">
                    <Link href={localePath(lang, `/projects/${p.id}`)}>{p.title}</Link>
                  </h3>
                  <p className="hm-case-sub">{tx(p.subtitle)}</p>
                  <p className="small muted">{tx(p.results)}</p>
                  <ul className="kw-list">
                    {p.stack.slice(0, 5).map((s) => <li key={s}>{s}</li>)}
                  </ul>
                  <div className="hm-case-links">
                    <Link href={localePath(lang, `/projects/${p.id}`)} className="link-arrow">{t("Étude de cas")} →</Link>
                    <a href={p.github} target="_blank" rel="noopener noreferrer" className="link-arrow">Code ↗</a>
                    {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" className="link-arrow">{t("Démo")} ↗</a>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <p style={{ marginTop: 40 }}>
          <Link href={localePath(lang, "/projects")} className="btn">
            {t("Les {count} projets", { count: PROJECTS.length })} <span className="arrow">→</span>
          </Link>
        </p>
      </Section>

      {/* ── §2 Track record ────────────────────────────────── */}
      <Section num={2} name={t("Références")} id="record">
        <h2 className="title">{t("Des résultats, en chiffres et en noms.")}</h2>
        <dl className="hm-stats">
          {STATS.map((s) => (
            <div key={tx(s.label)} className="hm-stat">
              <dt className="label">{tx(s.label)}</dt>
              <dd>
                <span className="hm-stat-n num">{s.value}{s.suffix || ""}</span>
                <span className="small muted">{tx(s.note)}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="tbl-wrap" style={{ marginTop: 48 }}>
          <table className="tbl">
            <caption><b>{t("Tableau 1.")}</b> {t("Distinctions et affiliations choisies.")}</caption>
            <thead>
              <tr><th>{t("Où")}</th><th>{t("Quoi")}</th></tr>
            </thead>
            <tbody>
              {CREDENTIALS.map((c) => (
                <tr key={tx(c.name)}>
                  <td><strong>{tx(c.name)}</strong></td>
                  <td>{tx(c.detail)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 28 }}>
          <Link href={localePath(lang, "/about")} className="link-arrow">{t("Parcours complet")} →</Link>
        </p>
      </Section>

      {/* ── §3 Methods ─────────────────────────────────────── */}
      <Section num={3} name={t("Méthodes")} id="methods">
        <h2 className="title">{t("Toute la chaîne, une seule personne.")}</h2>
        <div className="hm-methods">
          {SKILL_FAMILIES.map((f, i) => (
            <div key={f.id} className="hm-method">
              <p className="sec-num">{String.fromCharCode(97 + i)})</p>
              <h3>{tx(f.title)}</h3>
              <ul>
                {f.skills.map((s) => <li key={tx(s)}>{tx(s)}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 28 }}>
          <Link href={localePath(lang, "/skills")} className="link-arrow">{t("Méthodes & outils en détail")} →</Link>
        </p>
      </Section>

      {/* ── §4 Axioms ──────────────────────────────────────── */}
      <Section num={4} name={t("Principes")} id="principles">
        <h2 className="title">{t("Trois axiomes.")}</h2>
        <ol className="hm-axioms">
          {VALUES.map((v, i) => (
            <li key={v.tag}>
              <p>
                <b className="smallcaps">{t("Axiome")} {i + 1}</b> <em>({tx(v.title)})</em>. {tx(v.desc)}
              </p>
              <p className="kw">{t("Preuve :")} {tx(v.proof)}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── §5 Peer review ─────────────────────────────────── */}
      <Section num={5} name={t("Avis des pairs")} id="reviews">
        <h2 className="title">{t("Ce qu'en disent apprenants et pairs.")}</h2>
        {reviews.length > 0 ? (
          <ol className="hm-reviews">
            {reviews.slice(0, 6).map((r, i) => (
              <li key={r.id || i}>
                <p className="label">{t("Rapporteur")} {i + 1}</p>
                <blockquote>“{r.comment}”</blockquote>
                <p className="small">
                  <b>{r.name}</b>
                  {r.role ? <span className="muted"> · {r.role}</span> : null}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="sec-intro">
            {t("Vous avez suivi une masterclass ou la MLAcademy ? Votre avis apparaîtra ici une fois publié.")}
          </p>
        )}
        <ReviewForm />
      </Section>

      {/* ── §6 Correspondence ──────────────────────────────── */}
      <Section num={6} name={t("Correspondance")} id="contact">
        <h2 className="display hm-cta-title">
          {t("Un problème qui mérite ")}
          <em>{t("d'être modélisé")}</em>
          {t(" ?")}
        </h2>
        <p className="lead measure">
          {t("Un besoin data ou IA, une collaboration, un poste ? Décrivez le problème : vous recevez une première approche sous 24 heures.")}
        </p>
        <div className="btns" style={{ marginTop: 28 }}>
          <Link href={localePath(lang, "/contact")} className="btn btn--ink">
            {t("M'écrire")} <span className="arrow">→</span>
          </Link>
          <a href={`mailto:${EMAIL}`} className="btn">{EMAIL}</a>
        </div>
      </Section>
    </>
  );
}
