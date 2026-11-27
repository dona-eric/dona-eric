import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import CountdownTimer from "../components/CountdownTimer";
import { AcademyService } from "../services/academyService";
import { useLanguage } from "../context/LanguageContext";
import { academyContent } from "../config/academy.config";
import { Magnetic, Reveal, Roll, SectionHead, SplitText } from "../quantum/primitives";
import "../styles/Academy.css";
import "../styles/AcademyPolish.css";

function Card({ live, status, duration, title, desc, tags, cta }) {
  return (
    <Reveal className={`ac-card ${live ? "ac-card--live" : "ac-card--soon"}`}>
      <div className="ac-card-top">
        <span className={`q-chip ${live ? "ac-card-status" : ""}`}>
          <i aria-hidden="true" />
          {status}
        </span>
        {duration && <span className="q-label">{duration}</span>}
      </div>
      <h3>{title}</h3>
      <p>{desc}</p>
      <div className="ac-card-tags">
        {tags.map((t) => (
          <span key={t} className="q-chip">{t}</span>
        ))}
      </div>
      <div className="ac-card-cta">{cta}</div>
    </Reveal>
  );
}

export default function Academy() {
  const { lang, tr } = useLanguage();
  const { INSTRUCTOR } = academyContent(lang);
  const [preRegCount, setPreRegCount] = useState(0);

  useEffect(() => {
    AcademyService.getCount()
      .then((data) => {
        if (data && data.count > 0) setPreRegCount(data.count);
      })
      .catch(() => {});
  }, []);

  const soon = (label) => (
    <span className="q-btn q-btn--sm" aria-disabled="true">
      {label}
    </span>
  );

  return (
    <div className="ac">
      <Helmet>
        <title>MLAcademy — {tr("AI & Data Science training", "Formations IA & Data Science")} | Dona Eric KOULODJI</title>
        <meta
          name="description"
          content={tr(
            "MLAcademy: hands-on bootcamps, masterclasses and free webinars in data science, machine learning and AI, taught in French.",
            "MLAcademy : bootcamps pratiques, masterclasses et webinaires gratuits en data science, machine learning et IA."
          )}
        />
      </Helmet>

      {/* ══════════ HERO ══════════ */}
      <header className="q-container ac-hero">
        <span className="q-label">
          <span className="q-dot" /> MLAcademy — {tr("Training hub", "Hub de formation")}
        </span>
        <h1 className="ac-title">
          <SplitText as="span">{tr("Master AI.", "Maîtrisez l'IA.")}</SplitText>
          <SplitText as="span" className="q-serif q-accent" delay={0.15}>
            {tr("From zero to advanced.", "De zéro à avancé.")}
          </SplitText>
        </h1>
        <div className="ac-hero-foot">
          <Reveal>
            <p className="q-lead">
              {tr(
                "Intensive programmes, in-depth masterclasses and free webinars to prepare you for real-world AI challenges in business.",
                "Des parcours intensifs, des masterclasses pointues et des webinaires gratuits pour vous armer face aux défis réels de l'Intelligence Artificielle en entreprise."
              )}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="ac-countdown">
            <span className="q-label">⏳ {tr("Pre-registration closes in", "Fermeture des pré-inscriptions dans")}</span>
            <CountdownTimer />
            <span className="ac-seats">
              <span className="q-dot" />
              {preRegCount > 0
                ? tr(`${preRegCount} people already pre-registered`, `${preRegCount} personnes déjà pré-inscrites`)
                : tr("Registration open — limited seats", "Inscriptions ouvertes — places limitées")}
            </span>
          </Reveal>
        </div>
      </header>

      {/* ══════════ BOOTCAMPS ══════════ */}
      <section className="q-container ac-section">
        <SectionHead index="01" label={tr("Intensive programmes", "Parcours intensifs")} />
        <h2 className="q-title">
          <SplitText>Bootcamps &</SplitText>{" "}
          <SplitText className="q-serif" delay={0.1}>{tr("long programmes.", "formations longues.")}</SplitText>
        </h2>
        <div className="ac-cards">
          <Card
            live
            status={tr("Pre-registration open", "Pré-inscriptions ouvertes")}
            duration={tr("90 days", "90 jours")}
            title={tr("Road to Modern Data Science", "Road to Data Science Moderne")}
            desc={tr(
              "The 90-day intensive programme to go from zero to Data Scientist. Build 10 real projects and master the full lifecycle of an AI or machine learning project.",
              "La formation intensive de 90 jours pour passer de Zéro à Data Scientist. Construisez 10 projets réels et maîtrisez le cycle de vie complet d'un projet IA ou Machine Learning."
            )}
            tags={["Python", "Machine Learning", "Docker", "MLOps"]}
            cta={
              <Magnetic strength={0.25}>
                <Link to="/academy/bootcamp" className="q-btn q-btn--accent">
                  <Roll>{tr("Discover the programme", "Découvrir le programme")}</Roll>
                  <span className="q-btn-arrow">→</span>
                </Link>
              </Magnetic>
            }
          />
          <Card
            status={tr("Coming soon", "À venir")}
            duration={tr("4 weeks", "4 semaines")}
            title="LLM & Agentic AI Architect"
            desc={tr(
              "Learn to design, evaluate and deploy complex multi-agent systems and advanced RAG architectures for businesses.",
              "Apprenez à concevoir, évaluer et déployer des systèmes multi-agents complexes et des architectures RAG avancées pour les entreprises."
            )}
            tags={["LangGraph", "RAG", "Vector DB"]}
            cta={soon(tr("Available soon", "Bientôt disponible"))}
          />
        </div>
      </section>

      {/* ══════════ MASTERCLASSES ══════════ */}
      <section className="q-container ac-section">
        <SectionHead index="02" label={tr("Deep dives", "Sessions ciblées")} />
        <h2 className="q-title">
          <SplitText>Masterclasses &</SplitText>{" "}
          <SplitText className="q-serif" delay={0.1}>{tr("webinars.", "webinaires.")}</SplitText>
        </h2>
        <p className="ac-section-desc">
          {tr(
            "Intensive 2–4 hour sessions on specific technical topics. Focused, hands-on learning.",
            "Des sessions intensives de 2h à 4h sur des sujets techniques spécifiques. Apprentissage ciblé et pratique."
          )}
        </p>
        <div className="ac-cards">
          <Card
            live
            status={tr("Recorded session", "Session enregistrée")}
            duration="≈ 3h"
            title={tr("Deploying an ML model with FastAPI & Docker", "Déployer un modèle ML avec FastAPI & Docker")}
            desc={tr(
              "Go from a Jupyter notebook to a production-ready containerised REST API in under 3 hours.",
              "Passez du notebook Jupyter à une API REST conteneurisée prête pour la production en moins de 3 heures."
            )}
            tags={["FastAPI", "Docker", "REST"]}
            cta={
              <Link to="/masterclass/deploiement-fastapi-docker" className="q-btn">
                <Roll>{tr("Watch the replay", "Accéder au replay")}</Roll>
                <span className="q-btn-arrow">→</span>
              </Link>
            }
          />
          <Card
            status={tr("Next webinar", "Prochain webinaire")}
            title={tr("Introduction to Agentic AI", "Introduction à l'Agentic AI")}
            desc={tr(
              "Discover how LLMs evolve from chat assistants into autonomous agents that carry out tasks.",
              "Découvrez comment les LLMs évoluent d'assistants conversationnels à agents autonomes exécutant des tâches."
            )}
            tags={["LLM", "Agents", "Tools"]}
            cta={soon(tr("Opening soon", "Ouverture prochaine"))}
          />
        </div>
      </section>

      {/* ══════════ STAY INFORMED ══════════ */}
      <section className="q-container">
        <Reveal className="ac-stay">
          <div>
            <h2>{tr("Stay informed.", "Restez informé.")}</h2>
            <p>
              {tr(
                "Pre-register for the next cohort to get the opening date and the free webinars by email, or follow the replays on YouTube.",
                "Pré-inscrivez-vous à la prochaine cohorte pour recevoir la date d'ouverture et les webinaires gratuits par email, ou suivez les replays sur YouTube."
              )}
            </p>
          </div>
          <div className="ac-stay-actions">
            <Magnetic strength={0.25}>
              <Link to="/academy/bootcamp#inscription" className="q-btn q-btn--accent">
                <Roll>{tr("Pre-register", "Me pré-inscrire")}</Roll>
                <span className="q-btn-arrow">→</span>
              </Link>
            </Magnetic>
            <Magnetic strength={0.25}>
              <a href={INSTRUCTOR.socials.youtube} target="_blank" rel="noopener noreferrer" className="q-btn">
                <Roll>YouTube</Roll>
                <span className="q-btn-arrow">↗</span>
              </a>
            </Magnetic>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
