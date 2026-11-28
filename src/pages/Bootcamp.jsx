import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { academyContent } from "../config/academy.config";
import { useLanguage } from "../context/LanguageContext";
import { AcademyService } from "../services/academyService";
import "../styles/Academy.css";
import "../styles/AcademyPolish.css";

export default function Bootcamp() {
  const { lang, tr } = useLanguage();
  const {
    ACADEMY, TRACKS, MISSION, ADVANTAGES, DELIVERABLES, TIMELINE_STEPS,
    TARGET_AUDIENCE, SKILLS_OUTCOME, VALUES, FAQ, INSTRUCTOR, COMMUNITY,
  } = academyContent(lang);
  const [preRegCount, setPreRegCount] = useState(0);
  const { hash } = useLocation();

  // Deep link (e.g. /academy/bootcamp#inscription): wait for the page transition, then scroll.
  useEffect(() => {
    if (!hash) return;
    const id = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 900);
    return () => clearTimeout(id);
  }, [hash]);

  useEffect(() => {
    AcademyService.getCount()
      .then((data) => setPreRegCount(data.count || 0))
      .catch(() => {});
  }, []);

  const content = (
    <div className="academy-main" >

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="academy-hero">
        <div className="academy-hero-content">
          <div className="academy-badge">
            <span className="academy-badge-dot" />
            {tr("Pre-registration open", "Pré-inscriptions ouvertes")} — {ACADEMY.cohort.name}
          </div>

          <h1>
            {tr("Road to Modern Data Science", "Road to Data Science")}
            <br />
            <span className="gradient-text">{tr("in 90 Days", "Moderne en 90 Jours")}</span>
          </h1>

          <p className="academy-hero-sub" style={{ fontSize: "1.2rem", maxWidth: "600px" }}>
            {ACADEMY.subtitle}
          </p>

          <div className="academy-hero-tags">
            {ACADEMY.badges.map((b) => (
              <span key={b} className="academy-hero-tag" style={{ border: "1px solid rgba(143,125,255,0.3)", background: "rgba(143,125,255,0.1)", color: "#b6a8ff" }}>
                ✓ {b}
              </span>
            ))}
          </div>

          <div className="academy-cta-group">
            <a href="#inscription" className="academy-cta-primary">
              🚀 {tr("Book my seat", "Je réserve ma place")}
            </a>
            <a href="#roadmap" className="academy-cta-secondary">
              📋 {tr("See the programme", "Voir le programme")}
            </a>
          </div>

          {preRegCount > 0 && (
            <p className="academy-counter">
              <strong>{preRegCount}</strong> {tr("people already pre-registered", "personnes déjà pré-inscrites")}
            </p>
          )}
        </div>
      </section>

      {/* ══════════════════ STATS / PROGRESSION ══════════════════ */}
      <section style={{ background: "rgba(0,0,0,0.2)", borderTop: "1px solid color-mix(in srgb, var(--q-ink) 5%, transparent)", borderBottom: "1px solid color-mix(in srgb, var(--q-ink) 5%, transparent)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "24px 48px" }}>
          {ACADEMY.stats.map((stat, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--q-ink)", fontFamily: "var(--q-font-display)" }}>{stat.value}</div>
              <div style={{ fontSize: "14px", color: "var(--q-ink-2)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "500" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ POURQUOI MLACADEMY ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// story.begin()</span>
        <h2 className="academy-section-title">
          <span className="gradient-text">{MISSION.title}</span>
        </h2>

        <div className="academy-story-content" style={{ background: "color-mix(in srgb, var(--q-surface) 60%, transparent)", border: "1px solid color-mix(in srgb, var(--q-ink) 5%, transparent)", borderRadius: "24px", padding: "40px", maxWidth: "800px", margin: "0 auto", textAlign: "left", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
          <p style={{ fontSize: "18px", color: "var(--text-secondary)", lineHeight: "1.8", marginBottom: "24px" }}>
            {MISSION.problem}
          </p>
          <div className="academy-why-highlight" style={{ marginBottom: "24px" }}>
            {[tr("Isolated models", "Modèles isolés"), "Jupyter Notebooks", tr("Perfect datasets", "Datasets parfaits")].map((t) => (
              <span key={t} className="academy-why-pill">{t}</span>
            ))}
          </div>
          <p style={{ fontSize: "18px", color: "var(--text-secondary)", lineHeight: "1.8", paddingLeft: "16px", borderLeft: "4px solid #8f7dff" }}>
            {MISSION.vision}
          </p>
          <div className="academy-why-highlight" style={{ marginTop: "24px" }}>
            {[tr("Cloud deployment", "Déploiement Cloud"), "Kubernetes", tr("Real-time systems", "Systèmes temps réel"), "CI/CD"].map((t) => (
              <span key={t} className="academy-why-pill good">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ POUR QUI ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// target.audience()</span>
        <h2 className="academy-section-title">{tr("Who is it for?", "Pour qui ?")}</h2>
        <p className="academy-section-desc">
          {tr("This academy is designed for anyone motivated, with or without prior data-science experience.", "Cette académie est conçue pour toute personne motivée, avec ou sans expérience préalable en Data Science.")}
        </p>
        <div className="academy-audience-grid">
          {TARGET_AUDIENCE.map((item, i) => (
            <div key={i} className="academy-audience-item">
              <span className="academy-audience-icon">{item.icon}</span>
              <span className="academy-audience-label">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ TIMELINE ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// {tr("your.journey()", "votre.parcours()")}</span>
        <h2 className="academy-section-title">{tr("The journey at a glance", "Le parcours en un coup d'œil")}</h2>
        <p className="academy-section-desc">
          {tr("From pre-registration to the alumni community, here are the steps ahead.", "De la pré-inscription à la communauté alumni, voici les étapes qui vous attendent.")}
        </p>
        <div className="academy-timeline">
          {TIMELINE_STEPS.map((step, i) => {
            let currentStatus = "upcoming";
            const cohortStatus = ACADEMY.cohort.status; // pre-registration, selection, open, active, completed
            
            const statusMap = {
              "pre-registration": 0,
              "selection": 1,
              "open": 2,
              "active": 3,
              "completed": 6
            };
            
            const currentStepIdx = statusMap[cohortStatus] || 0;
            
            if (i < currentStepIdx) currentStatus = "done";
            else if (i === currentStepIdx) currentStatus = "active";
            
            return (
              <div key={i} className={`academy-timeline-step ${currentStatus === "active" ? "active" : currentStatus === "done" ? "done" : ""}`}>
                <div className="academy-timeline-dot">{step.icon}</div>
                <div className="academy-timeline-info">
                  <h4>{step.title}</h4>
                  <p>{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ══════════════════ ROADMAP ══════════════════ */}
      <div className="academy-divider" />
      <section id="roadmap" className="academy-section">
        <span className="academy-section-label">// curriculum.load()</span>
        <h2 className="academy-section-title">
          {tr("The roadmap:", "La Roadmap des")} <span className="gradient-text">{ACADEMY.cohort.duration}</span>
        </h2>
        <p className="academy-section-desc">
          {tr("Progressive levels, from beginner to job-ready AI engineer. Each level ends with a concrete project.", "7 niveaux progressifs, du débutant à l'ingénieur IA opérationnel. Chaque niveau se termine par un projet concret.")}
        </p>

        <div className="academy-levels">
          {TRACKS.map((track) => (
            <div key={track.id} className="academy-level-card">
              <div className="academy-level-icon" style={{ background: track.color + "15", border: `1px solid ${track.color}30` }}>
                {track.icon}
              </div>
              <div>
                <div className="academy-level-header">
                  <span className="academy-level-number">MODULE {track.id}</span>
                  <span className="academy-level-title" style={{ color: track.color }}>{track.title}</span>
                  <span className="academy-level-duration">{track.duration}</span>
                  {track.free && <span className="academy-level-free">{tr("FREE", "GRATUIT")}</span>}
                </div>
                
                {/* Tech Stack */}
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "16px" }}>
                  {track.stack.map((tech, idx) => (
                    <span key={idx} style={{ fontSize: "12px", background: "color-mix(in srgb, var(--q-ink) 6%, transparent)", padding: "2px 8px", borderRadius: "4px", color: "var(--text-secondary)" }}>
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="academy-level-body">
                {/* Outcomes */}
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "13px", color: "var(--q-ink-3)", marginBottom: "8px", fontWeight: "600", textTransform: "uppercase" }}>{tr("You will be able to:", "Vous serez capable de :")}</div>
                  <ul style={{ margin: 0, paddingLeft: "16px", color: "var(--q-ink-2)", fontSize: "14px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {track.learningOutcomes.map((outcome, idx) => (
                      <li key={idx}>{outcome}</li>
                    ))}
                  </ul>
                </div>

                {/* Projects */}
                {track.projects.length > 0 && (
                  <div style={{ background: "rgba(143,125,255,0.05)", border: "1px solid rgba(143,125,255,0.15)", borderRadius: "8px", padding: "12px 16px", marginTop: "16px" }}>
                    <div style={{ fontSize: "13px", color: "#8f7dff", marginBottom: "6px", fontWeight: "600" }}>🚀 {tr("PROJECTS:", "PROJETS :")}</div>
                    <ul style={{ margin: 0, paddingLeft: "16px", color: "var(--text-secondary)", fontSize: "14px" }}>
                      {track.projects.map((proj, idx) => (
                        <li key={idx}>{proj}</li>
                      ))}
                    </ul>
                  </div>
                )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ CE QUE VOUS SAUREZ FAIRE ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// skills.acquired()</span>
        <h2 className="academy-section-title">{tr("What you will be able to do", "Ce que vous saurez faire")}</h2>
        <p className="academy-section-desc">
          {tr("By the end of the 90 days, you will be able to:", "À la fin des 90 jours, vous serez capable de :")}
        </p>
        <div className="academy-skills-grid">
          {SKILLS_OUTCOME.map((skill, i) => (
            <div key={i} className="academy-skill-item">
              <span className="academy-skill-check">✓</span>
              {skill}
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ AVANTAGES ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section academy-section-center">
        <span className="academy-section-label">// academy.features()</span>
        <h2 className="academy-section-title">{tr("Why choose MLAcademy?", "Pourquoi choisir MLAcademy ?")}</h2>
        <p className="academy-section-desc">
          {tr("A programme built for impact, not volume.", "Une formation pensée pour l'impact, pas pour le volume.")}
        </p>
        <div className="academy-advantages-grid">
          {ADVANTAGES.map((adv, i) => (
            <div key={i} className="academy-advantage-card">
              <div className="academy-advantage-icon">{adv.icon}</div>
              <div className="academy-advantage-title">{adv.title}</div>
              <div className="academy-advantage-desc">{adv.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ PROJETS LIVRABLES ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section academy-section-center">
        <span className="academy-section-label">// projects.build()</span>
        <h2 className="academy-section-title">
          {tr("8 projects you will", "8 projets que vous")} <span className="gradient-text">{tr("build", "construirez")}</span>
        </h2>
        <p className="academy-section-desc">
          {tr("Every student leaves with a complete portfolio of deployed projects.", "Chaque étudiant repart avec un portfolio complet de projets déployés.")}
        </p>
        <div className="academy-deliverables-grid">
          {DELIVERABLES.map((d, i) => (
            <div key={i} className="academy-deliverable-card">
              <div className="academy-deliverable-icon">{d.icon}</div>
              <div className="academy-deliverable-title">{d.title}</div>
              <div className="academy-deliverable-desc">{d.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ CERTIFICATIONS ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section academy-section-center">
        <span className="academy-section-label">// certifications.earn()</span>
        <h2 className="academy-section-title">Certifications</h2>
        <p className="academy-section-desc">
          {tr("A certificate at the end of each module. A final certification once the project is validated.", "Un certificat à la fin de chaque module. Une certification finale après validation du projet.")}
        </p>
        <div className="academy-deliverables-grid is-certs">
          {TRACKS.filter((t) => t.certification).map((t) => (
            <div key={t.id} className="academy-deliverable-card">
              <div className="academy-deliverable-icon">📜</div>
              <div className="academy-deliverable-title">{t.certification}</div>
              <div className="academy-deliverable-desc">Module {t.id} — {t.title}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ L'INSTRUCTEUR ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// instructor.profile()</span>
        <h2 className="academy-section-title">{tr("Your instructor", "Votre instructeur")}</h2>
        <div className="academy-instructor-card">
          <img
            src={INSTRUCTOR.avatar}
            alt={INSTRUCTOR.name}
            className="academy-instructor-avatar"
          />
          <div>
            <h3 className="academy-instructor-name">{INSTRUCTOR.name}</h3>
            <p className="academy-instructor-title">{INSTRUCTOR.title}</p>
            <p className="academy-instructor-bio">{INSTRUCTOR.bio}</p>
            <div className="academy-instructor-stats">
              {INSTRUCTOR.stats.map((s, i) => (
                <div key={i} className="academy-instructor-stat">
                  <div className="academy-instructor-stat-value">{s.value}</div>
                  <div className="academy-instructor-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ POURQUOI 50 PLACES ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section academy-section-center">
        <div className="academy-scarcity">
          <h3>{tr(`Why only ${ACADEMY.cohort.seats} seats?`, `Pourquoi seulement ${ACADEMY.cohort.seats} places ?`)}</h3>
          <p>
            {tr("This first cohort is deliberately small, because the quality of mentoring is our absolute priority.", "Cette première cohorte sera volontairement limitée. Parce que la qualité d'accompagnement est notre priorité absolue.")}
          </p>
          <div className="academy-scarcity-reasons">
            {[
              tr("Answer every question personally", "Répondre personnellement à chaque question"),
              tr("Review every project individually", "Corriger chaque projet individuellement"),
              tr("Guide each student towards their goal", "Accompagner chaque étudiant vers son objectif"),
              tr("Build a genuinely close-knit community", "Construire une vraie communauté soudée"),
            ].map((r, i) => (
              <div key={i} className="academy-scarcity-reason">
                <span>✓</span> {r}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ NOS VALEURS ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section academy-section-center">
        <span className="academy-section-label">// values.core()</span>
        <h2 className="academy-section-title">{tr("Our values", "Nos valeurs")}</h2>
        <div className="academy-values-grid">
          {VALUES.map((v, i) => (
            <div key={i} className="academy-value-card">
              <div className="academy-value-icon">{v.icon}</div>
              <div className="academy-value-title">{v.title}</div>
              <div className="academy-value-desc">{v.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ COMMUNAUTÉ ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// community.join()</span>
        <h2 className="academy-section-title">{tr("Join the community", "Rejoignez la communauté")}</h2>
        <p className="academy-section-desc">
          {tr("MLAcademy is also a network of enthusiasts. Join us on your favourite platforms.", "MLAcademy, c'est aussi un réseau de passionnés. Rejoignez-nous sur vos plateformes préférées.")}
        </p>
        <div className="academy-community-grid">
          {COMMUNITY.map((c, i) => (
            <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" className="academy-community-card">
              <span className="academy-community-icon">{c.icon}</span>
              <div>
                <div className="academy-community-name">{c.name}</div>
                <div className="academy-community-desc">{c.desc}</div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ══════════════════ FAQ ══════════════════ */}
      <div className="academy-divider" />
      <section className="academy-section">
        <span className="academy-section-label">// faq.answers()</span>
        <h2 className="academy-section-title">{tr("Frequently asked questions", "Questions fréquentes")}</h2>
        <div className="academy-faq-list">
          {FAQ.map((item, i) => (
            <FaqItem key={i} question={item.q} answer={item.a} />
          ))}
        </div>
      </section>

      {/* ══════════════════ FORMULAIRE ══════════════════ */}
      <div className="academy-divider" />
      <section id="inscription" className="academy-form-section">
        <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center", marginBottom: 48 }}>
          <span className="academy-section-label">// register.now()</span>
          <h2 className="academy-section-title">{tr("Pre-registration", "Pré-inscription")} — {ACADEMY.cohort.name}</h2>
          <p className="academy-section-desc" style={{ margin: "0 auto" }}>
            {tr("Open until 20 December 2026 · cohort starts 6 January 2027. No payment required at this stage.", "Ouvertes jusqu'au 20 décembre 2026 · démarrage le 6 janvier 2027. Aucun paiement requis à ce stade.")}
          </p>
        </div>
        <RegistrationForm onSuccess={() => setPreRegCount((c) => c + 1)} />
      </section>
    </div>
  );

  return content;
}

/* ── FAQ Accordion Item ── */
function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`academy-faq-item ${open ? "open" : ""}`}>
      <button className="academy-faq-q" onClick={() => setOpen(!open)}>
        {question}
        <span className="academy-faq-arrow">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="academy-faq-a">{answer}</div>}
    </div>
  );
}

/* ── Registration Form ── */
function RegistrationForm({ onSuccess }) {
  const { lang, tr } = useLanguage();
  const { FORM_OPTIONS } = academyContent(lang);
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", country: "",
    profession: "", current_level: "", objective: "", motivation: "",
  });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(null); // true | false | null (unknown)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Basic validation
    const required = ["first_name", "last_name", "email", "country", "profession", "current_level", "objective"];
    for (const field of required) {
      if (!form[field].trim()) {
        setError(tr("Please fill in all required fields.", "Veuillez remplir tous les champs obligatoires."));
        return;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError(tr("Please enter a valid email address.", "Veuillez entrer une adresse email valide."));
      return;
    }

    setStatus("loading");
    try {
      const res = await AcademyService.register(form);
      setEmailSent(typeof res?.emailSent === "boolean" ? res.emailSent : null);
      setStatus("success");
      if (onSuccess) onSuccess();
    } catch (err) {
      const byCode = {
        DUPLICATE_EMAIL: tr("This email is already pre-registered.", "Cette adresse email est déjà pré-inscrite."),
        TOO_MANY_REQUESTS: tr("Too many attempts. Please try again in a few minutes.", "Trop de tentatives. Réessayez dans quelques minutes."),
        REGISTRATIONS_CLOSED: tr("Pre-registration for this cohort is closed.", "Les pré-inscriptions pour cette cohorte sont closes."),
      };
      setError(
        byCode[err.code] ||
          (err.status === 400 ? tr("Some fields are invalid. Please check the form.", "Certains champs sont invalides. Vérifiez le formulaire.") : null) ||
          err.message ||
          tr("Something went wrong. Please try again.", "Une erreur est survenue. Réessayez.")
      );
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="academy-form-wrapper">
        <div className="academy-form-success">
          <div className="academy-form-success-icon">🎉</div>
          <h3>{tr("Pre-registration confirmed!", "Pré-inscription confirmée !")}</h3>
          {emailSent === false ? (
            <p>
              {tr("Your seat is saved for", "Votre place est bien enregistrée pour")} <strong className="academy-form-email">{form.email}</strong>.<br />
              {tr(
                "The welcome email could not be sent right now: we will send it again shortly. Nothing else to do on your side.",
                "L'email de bienvenue n'a pas pu partir pour l'instant : nous vous le renverrons très vite. Rien d'autre à faire de votre côté."
              )}
            </p>
          ) : (
            <p>
              {tr("A welcome email has been sent to", "Un email de bienvenue a été envoyé à")} <strong className="academy-form-email">{form.email}</strong>.<br />
              {tr(
                "Check your spam folder if it is not in your inbox within a few minutes. Next step: an invitation to a short profile interview by video call. The cohort starts on 6 January 2027.",
                "Vérifiez vos spams s'il n'arrive pas d'ici quelques minutes. Prochaine étape : une invitation à un court entretien de profil en visio. La cohorte démarre le 6 janvier 2027."
              )}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="academy-form-wrapper">
      <form onSubmit={handleSubmit}>
        <div className="academy-form-grid">
          <div className="academy-form-field">
            <label className="academy-form-label">{tr("First name *", "Prénom *")}</label>
            <input name="first_name" value={form.first_name} onChange={handleChange}
              placeholder={tr("Jane", "Jean")} className="academy-form-input" />
          </div>
          <div className="academy-form-field">
            <label className="academy-form-label">{tr("Last name *", "Nom *")}</label>
            <input name="last_name" value={form.last_name} onChange={handleChange}
              placeholder={tr("DOE", "DUPONT")} className="academy-form-input" />
          </div>
          <div className="academy-form-field full">
            <label className="academy-form-label">Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder={tr("jane.doe@email.com", "jean.dupont@email.com")} className="academy-form-input" />
          </div>
          <div className="academy-form-field">
            <label className="academy-form-label">{tr("Country *", "Pays *")}</label>
            <select name="country" value={form.country} onChange={handleChange} className="academy-form-select">
              <option value="">{tr("Select", "Sélectionnez")}</option>
              {FORM_OPTIONS.countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="academy-form-field">
            <label className="academy-form-label">Profession *</label>
            <input name="profession" value={form.profession} onChange={handleChange}
              placeholder={tr("Student, developer…", "Étudiant, Développeur...")} className="academy-form-input" />
          </div>
          <div className="academy-form-field full">
            <label className="academy-form-label">{tr("Current level *", "Niveau actuel *")}</label>
            <select name="current_level" value={form.current_level} onChange={handleChange} className="academy-form-select">
              <option value="">{tr("Select your level", "Sélectionnez votre niveau")}</option>
              {FORM_OPTIONS.levels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
          <div className="academy-form-field full">
            <label className="academy-form-label">{tr("Your goal *", "Votre objectif *")}</label>
            <select name="objective" value={form.objective} onChange={handleChange} className="academy-form-select">
              <option value="">{tr("What do you want to become?", "Que souhaitez-vous devenir ?")}</option>
              {FORM_OPTIONS.objectives.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="academy-form-field full">
            <label className="academy-form-label">{tr("Why do you want to join MLAcademy? (optional)", "Pourquoi souhaitez-vous intégrer MLAcademy ? (optionnel)")}</label>
            <textarea name="motivation" value={form.motivation} onChange={handleChange}
              placeholder={tr("Your motivation, your expectations…", "Votre motivation, vos attentes...")} className="academy-form-textarea" />
          </div>
          {error && <div className="academy-form-error">{error}</div>}
        </div>
        <button type="submit" className="academy-form-submit" disabled={status === "loading"}>
          {status === "loading" ? tr("⏳ Registering…", "⏳ Inscription en cours...") : tr("🚀 Book my seat", "🚀 Je réserve ma place")}
        </button>
      </form>
    </div>
  );
}