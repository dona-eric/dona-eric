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
  const { tr, tx } = makeT(lang);
  const featured = PROJECTS.filter((p) => p.featured);
  const figs = figureText(tr);
  const reviews = await getReviews();
  const revised = new Date().toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      {/* ── Title block ─────────────────────────────────────── */}
      <header className="wrap hm-title">
        <div className="hm-title-text">
          <p className="label">
            {tr("Working paper", "Document de travail")} · {tr("revised", "révisé le")} {revised}
          </p>
          <h1 className="display">
            {tr("Turning data into ", "Transformer la donnée en ")}
            <em>{tr("decisions", "décisions")}</em>
            {tr(", and decisions into deployed systems.", ", et les décisions en systèmes déployés.")}
          </h1>

          <p className="hm-author">
            Dona Eric KOULODJI<sup>1</sup>
          </p>
          <p className="hm-affil">
            <sup>1</sup> {tr("Statistician & AI Engineer, Becotrac (Re) Assurances", "Statisticien & AI Engineer, Becotrac (Re) Assurances")} ·{" "}
            {tr("Master's student in Applied Statistics", "Étudiant en Master de Statistiques Appliquées")} · Cotonou, {tr("Benin", "Bénin")}
          </p>

          <div className="hm-abstract">
            <p className="label">{tr("Abstract", "Résumé")}</p>
            <p>
              {tr(
                "I build statistical models and AI systems for decisions that matter: credit, insurance, air quality, public information. I state the assumptions, quantify the uncertainty, then ship the result as a service that runs in production.",
                "Je construis des modèles statistiques et des systèmes d'IA pour des décisions qui comptent : crédit, assurance, qualité de l'air, information publique. Je pose les hypothèses, je quantifie l'incertitude, puis je livre le résultat comme un service qui tourne en production."
              )}
            </p>
            <p className="hm-keywords">
              <b>{tr("Keywords:", "Mots-clés :")}</b> {tr("statistical modelling", "modélisation statistique")} · machine learning · {tr("LLM agents", "agents LLM")} · RAG · MLOps
            </p>
          </div>

          <div className="btns">
            <Link href={localePath(lang, "/projects")} className="btn btn--ink">
              {tr("Read the work", "Lire les travaux")} <span className="arrow">→</span>
            </Link>
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="btn">
              {tr("CV (PDF)", "CV (PDF)")}
            </a>
            <Link href={localePath(lang, "/contact")} className="btn">
              {tr("Correspondence", "Correspondance")}
            </Link>
          </div>
        </div>

        <figure className="plate hm-plate">
          <Portrait alt={tr("Portrait of Dona Eric KOULODJI", "Portrait de Dona Eric KOULODJI")} priority />
          <figcaption className="fig-cap">
            <b>{tr("Plate I.", "Planche I.")}</b> {tr("The author, Cotonou. Replies within 24 hours.", "L'auteur, Cotonou. Réponse sous 24 heures.")}
          </figcaption>
        </figure>
      </header>

      {/* ── Fig. 1: the method ──────────────────────────────── */}
      <div className="wrap hm-fig1">
        <figure className="fig">
          <div className="fig-frame">
            <BayesPlot
              labels={{
                title: tr("Prior, likelihood and posterior distributions", "Distributions a priori, vraisemblance et a posteriori"),
                prior: tr("prior: assumptions", "a priori : hypothèses"),
                likelihood: tr("likelihood: data", "vraisemblance : données"),
                posterior: tr("posterior: the decision", "a posteriori : la décision"),
              }}
            />
          </div>
          <figcaption className="fig-cap">
            <b>{tr("Fig. 1 — How I work.", "Fig. 1 — Ma méthode.")}</b>{" "}
            {tr(
              "Start from explicit assumptions (dashed), confront them with the data (red), and ship the updated belief together with its uncertainty (blue). Every project below follows this loop.",
              "Partir d'hypothèses explicites (pointillés), les confronter aux données (rouge), puis livrer la croyance mise à jour avec son incertitude (bleu). Chaque projet ci-dessous suit cette boucle."
            )}
          </figcaption>
        </figure>
      </div>

      {/* ── §1 Selected work ───────────────────────────────── */}
      <Section num={1} name={tr("Selected work", "Travaux choisis")} id="work">
        <h2 className="title">{tr("From model to product.", "Du modèle au produit.")}</h2>
        <p className="sec-intro">
          {tr(
            "Five case studies, each with its problem, its method and what was actually delivered. Code is public for all of them.",
            "Cinq études de cas, chacune avec son problème, sa méthode et ce qui a réellement été livré. Le code de chacune est public."
          )}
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
                    <b>Fig. {i + 2}.</b> {figs[p.figure]?.title} <span className="muted">({tr("schematic", "schéma")})</span>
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
                    <Link href={localePath(lang, `/projects/${p.id}`)} className="link-arrow">{tr("Case study", "Étude de cas")} →</Link>
                    <a href={p.github} target="_blank" rel="noopener noreferrer" className="link-arrow">Code ↗</a>
                    {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" className="link-arrow">{tr("Live demo", "Démo")} ↗</a>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <p style={{ marginTop: 40 }}>
          <Link href={localePath(lang, "/projects")} className="btn">
            {tr(`All ${PROJECTS.length} projects`, `Les ${PROJECTS.length} projets`)} <span className="arrow">→</span>
          </Link>
        </p>
      </Section>

      {/* ── §2 Track record ────────────────────────────────── */}
      <Section num={2} name={tr("Track record", "Références")} id="record">
        <h2 className="title">{tr("Results, in numbers and names.", "Des résultats, en chiffres et en noms.")}</h2>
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
            <caption><b>{tr("Table 1.", "Tableau 1.")}</b> {tr("Selected distinctions and affiliations.", "Distinctions et affiliations choisies.")}</caption>
            <thead>
              <tr><th>{tr("Where", "Où")}</th><th>{tr("What", "Quoi")}</th></tr>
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
          <Link href={localePath(lang, "/about")} className="link-arrow">{tr("Full background", "Parcours complet")} →</Link>
        </p>
      </Section>

      {/* ── §3 Methods ─────────────────────────────────────── */}
      <Section num={3} name={tr("Methods", "Méthodes")} id="methods">
        <h2 className="title">{tr("The whole chain, one person.", "Toute la chaîne, une seule personne.")}</h2>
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
          <Link href={localePath(lang, "/skills")} className="link-arrow">{tr("Methods & tools in detail", "Méthodes & outils en détail")} →</Link>
        </p>
      </Section>

      {/* ── §4 Axioms ──────────────────────────────────────── */}
      <Section num={4} name={tr("Principles", "Principes")} id="principles">
        <h2 className="title">{tr("Three axioms.", "Trois axiomes.")}</h2>
        <ol className="hm-axioms">
          {VALUES.map((v, i) => (
            <li key={v.tag}>
              <p>
                <b className="smallcaps">{tr("Axiom", "Axiome")} {i + 1}</b> <em>({tx(v.title)})</em>. {tx(v.desc)}
              </p>
              <p className="kw">{tr("Proof:", "Preuve :")} {tx(v.proof)}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── §5 Peer review ─────────────────────────────────── */}
      <Section num={5} name={tr("Peer review", "Avis des pairs")} id="reviews">
        <h2 className="title">{tr("What learners and peers say.", "Ce qu'en disent apprenants et pairs.")}</h2>
        {reviews.length > 0 ? (
          <ol className="hm-reviews">
            {reviews.slice(0, 6).map((r, i) => (
              <li key={r.id || i}>
                <p className="label">{tr("Referee", "Rapporteur")} {i + 1}</p>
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
            {tr(
              "Followed a masterclass or the MLAcademy? Your review will appear here once published.",
              "Vous avez suivi une masterclass ou la MLAcademy ? Votre avis apparaîtra ici une fois publié."
            )}
          </p>
        )}
        <ReviewForm />
      </Section>

      {/* ── §6 Correspondence ──────────────────────────────── */}
      <Section num={6} name={tr("Correspondence", "Correspondance")} id="contact">
        <h2 className="display hm-cta-title">
          {tr("A problem worth ", "Un problème qui mérite ")}
          <em>{tr("modelling", "d'être modélisé")}</em>
          {tr("?", " ?")}
        </h2>
        <p className="lead measure">
          {tr(
            "A data or AI need, a collaboration, a role? Describe the problem: you get a first approach within 24 hours.",
            "Un besoin data ou IA, une collaboration, un poste ? Décrivez le problème : vous recevez une première approche sous 24 heures."
          )}
        </p>
        <div className="btns" style={{ marginTop: 28 }}>
          <Link href={localePath(lang, "/contact")} className="btn btn--ink">
            {tr("Write to me", "M'écrire")} <span className="arrow">→</span>
          </Link>
          <a href={`mailto:${EMAIL}`} className="btn">{EMAIL}</a>
        </div>
      </Section>
    </>
  );
}
