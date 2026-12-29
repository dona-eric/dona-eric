import Image from "next/image";
import Section from "@/components/Section";
import CohortStatus from "@/components/CohortStatus";
import BootcampForm from "@/components/BootcampForm";
import { academyContent, COHORT_DATES } from "@/config/academy.config";
import { alternates, dateLocale, makeT } from "@/lib/i18n";
import "../academy.css";

// The journey's current step depends on today's date.
export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const { t } = makeT(lang);
  return {
    title: t("Road to Data Science Moderne — bootcamp de 90 jours"),
    description: t("De zéro à Data Scientist en 90 jours grâce à des projets réels : Python, machine learning, LLM/RAG, Docker, Kubernetes et MLOps. En live, en français, 25 places."),
    alternates: alternates(lang, "/academy/bootcamp"),
  };
}

// Index of the current step in TIMELINE_STEPS: pre-registration, then interviews, then the programme itself.
function journeyStep(deadline, start) {
  const now = Date.now();
  return now < deadline.getTime() ? 0 : now < start.getTime() ? 1 : 3;
}

export default async function Bootcamp({ params }) {
  const { lang } = await params;
  const { t } = makeT(lang);
  const { ACADEMY, TRACKS, MISSION, ADVANTAGES, DELIVERABLES, TIMELINE_STEPS, TARGET_AUDIENCE, SKILLS_OUTCOME, VALUES, FAQ, INSTRUCTOR, COMMUNITY } =
    academyContent(lang);

  const deadline = new Date(COHORT_DATES.deadline);
  const start = new Date(COHORT_DATES.start);
  const step = journeyStep(deadline, start);
  const fmt = (d) => d.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });

  const course = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: t("Road to Data Science Moderne"),
    description: ACADEMY.subtitle,
    inLanguage: "fr",
    provider: { "@type": "Organization", name: "MLAcademy" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", startDate: COHORT_DATES.start },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(course) }} />
      <header className="wrap page-head ac-head">
        <div>
          <p className="label">§ MLAcademy · {ACADEMY.cohort.name}</p>
          <h1 className="display">
            {t("Road to Data Science Moderne, ")}
            <em>{t("en 90 jours")}</em>.
          </h1>
          <p className="lead">{ACADEMY.subtitle}</p>
          <ul className="kw-list" style={{ margin: "18px 0 26px" }}>{ACADEMY.badges.map((b) => <li key={b}>{b}</li>)}</ul>
          <div className="btns">
            <a href="#inscription" className="btn btn--ink">{t("Pré-inscription")} <span className="arrow">→</span></a>
            <a href="#roadmap" className="btn">{t("Voir le programme")}</a>
          </div>
        </div>
        <CohortStatus />
      </header>

      <div className="wrap">
        <div className="bc-figures">
          {ACADEMY.stats.map((s) => (
            <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
          ))}
        </div>
      </div>

      <Section num={1} name={t("Motivation")} id="story">
        <h2 className="title">{MISSION.title}</h2>
        <div className="bc-story measure">
          <p>{MISSION.problem}</p>
          <p className="note">{MISSION.vision}</p>
        </div>
        <div className="bc-contrast">
          <div className="card bad">
            <p className="label">{t("Ce qu'enseignent la plupart des cours")}</p>
            <ul>{[t("Modèles isolés"), "Jupyter notebooks", t("Datasets parfaits")].map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="card good">
            <p className="label">{t("Ce que vous pratiquerez")}</p>
            <ul>{[t("Déploiement cloud"), "Kubernetes", t("Systèmes temps réel"), "CI/CD"].map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section num={2} name={t("Public")} id="audience">
        <h2 className="title">{t("Pour qui ?")}</h2>
        <p className="sec-intro">{t("Toute personne motivée, avec ou sans expérience préalable en data science.")}</p>
        <ul className="bc-list">{TARGET_AUDIENCE.map((a) => <li key={a.label}>{a.label}</li>)}</ul>
      </Section>

      <Section num={3} name={t("Parcours")} id="journey">
        <h2 className="title">{t("Le parcours en un coup d'œil.")}</h2>
        <ol className="bc-steps">
          {TIMELINE_STEPS.map((s, i) => (
            <li key={s.title} className={i === step ? "is-active" : undefined}>
              <span>
                <b>{s.title}</b> <span className="muted">— {s.desc}</span>
                {i === step && <span className="status status--live" style={{ marginLeft: 12 }}>{t("En cours", { context: "étape" })}</span>}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section num={4} name={t("Programme", { context: "section" })} id="roadmap">
        <h2 className="title">{t("La roadmap : {duration}.", { duration: ACADEMY.cohort.duration })}</h2>
        <p className="sec-intro">{t("Des modules progressifs, du débutant à l'ingénieur IA opérationnel. Chacun se termine par un projet concret.")}</p>
        <div className="bc-modules">
          {TRACKS.map((track) => (
            <article key={track.id} className="bc-module">
              <div className="bc-module-n">
                <span>MODULE {track.id}</span>
                <span>{track.duration}</span>
                {track.free && <span className="label label--red">{t("Gratuit")}</span>}
              </div>
              <div>
                <h3>{track.title}</h3>
                <ul className="kw-list">{track.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="bc-module-cols">
                  <div>
                    <p className="label">{t("Vous saurez")}</p>
                    <ul>{track.learningOutcomes.map((o) => <li key={o}>{o}</li>)}</ul>
                  </div>
                  {track.projects.length > 0 && (
                    <div>
                      <p className="label">{t("Projets")}</p>
                      <ul>{track.projects.map((p) => <li key={p}>{p}</li>)}</ul>
                    </div>
                  )}
                </div>
                {track.certification && <p className="small muted" style={{ marginTop: 12 }}>{t("Certificat :")} <i>{track.certification}</i></p>}
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section num={5} name={t("Acquis")} id="outcomes">
        <h2 className="title">{t("Ce que vous saurez faire.")}</h2>
        <ul className="bc-list">{SKILLS_OUTCOME.map((s) => <li key={s}>✓ {s}</li>)}</ul>
      </Section>

      <Section num={6} name={t("Ce que vous obtenez")} id="features">
        <h2 className="title">{t("Pensé pour l'impact, pas pour le volume.")}</h2>
        <div className="bc-grid">
          {ADVANTAGES.map((a) => <div key={a.title}><h3>{a.title}</h3><p>{a.desc}</p></div>)}
        </div>
        <h3 className="subtitle" style={{ margin: "56px 0 20px" }}>{t("8 projets que vous construirez")}</h3>
        <div className="bc-grid">
          {DELIVERABLES.map((d) => <div key={d.title}><h3>{d.title}</h3><p>{d.desc}</p></div>)}
        </div>
      </Section>

      <Section num={7} name={t("Instructeur")} id="instructor">
        <div className="bc-instructor">
          <div className="plate-frame">
            <Image src={INSTRUCTOR.avatar} alt={INSTRUCTOR.name} width={320} height={400} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div className="measure">
            <h2 className="title" style={{ marginBottom: 6 }}>{INSTRUCTOR.name}</h2>
            <p className="sans muted">{INSTRUCTOR.title}</p>
            <p style={{ marginTop: 18 }}>{INSTRUCTOR.bio}</p>
            <div className="btns">
              <a href={INSTRUCTOR.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn--sm">LinkedIn ↗</a>
              <a href={INSTRUCTOR.socials.github} target="_blank" rel="noopener noreferrer" className="btn btn--sm">GitHub ↗</a>
              <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer" className="btn btn--sm">YouTube ↗</a>
            </div>
          </div>
        </div>
      </Section>

      <Section num={8} name={t("Valeurs")} id="values">
        <h2 className="title">{t("Pourquoi seulement {seats} places ?", { seats: ACADEMY.cohort.seats })}</h2>
        <p className="sec-intro">{t("Cette première cohorte est volontairement limitée : la qualité de l'accompagnement passe avant tout.")}</p>
        <div className="bc-grid">
          {VALUES.map((v) => <div key={v.title}><h3>{v.title}</h3><p>{v.desc}</p></div>)}
        </div>
        <ul className="kw-list" style={{ marginTop: 40 }}>
          {COMMUNITY.filter((c) => c.url !== "#").map((c) => (
            <li key={c.name}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.name} ↗</a></li>
          ))}
        </ul>
      </Section>

      <Section num={9} name="FAQ" id="faq">
        <h2 className="title">{t("Questions fréquentes.")}</h2>
        <div>
          {FAQ.map((f) => (
            <details key={f.q} className="qa">
              <summary>{f.q}</summary>
              <div className="qa-body">{f.a}</div>
            </details>
          ))}
        </div>
      </Section>

      <Section num={10} name={t("Pré-inscription")} id="inscription">
        <h2 className="title">{t("Pré-inscription")} — {ACADEMY.cohort.name}</h2>
        <p className="sec-intro">
          {t("Ouvertes jusqu'au {deadline} · démarrage le {start}. Aucun paiement à ce stade.", { deadline: fmt(deadline), start: fmt(start) })}
        </p>
        <div style={{ maxWidth: 720 }}>
          <BootcampForm />
        </div>
      </Section>
    </>
  );
}
