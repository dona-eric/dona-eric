import { msg } from "@/lib/i18n";
// Profile content shared by Home and About.
// Localised fields are { en, fr } objects, resolved with `tx()` from useLanguage().

export const STATS = [
  {
    value: 3,
    label: msg("Systèmes en prod"),
    note: msg("Déployés & accessibles"),
  },
  {
    value: 8,
    label: msg("Projets"),
    note: msg("Dont 7 livrés, 1 en cours"),
  },
  {
    value: 3,
    label: msg("Pays touchés"),
    note: msg("Bénin · Nigeria · France"),
  },
  {
    value: 50,
    suffix: "+",
    label: msg("Personnes formées & mentorées"),
    note: msg("DSA Ibadan · Communalthon · MLAcademy"),
  },
];

// Recognisable names, shown right under the hero.
export const CREDENTIALS = [
  {
    name: msg("1er prix"),
    detail: msg("Hack2Hire TechTech · hackathon Data Science"),
  },
  {
    name: "CNES",
    detail: msg("Agence spatiale française · pipelines de données satellites"),
  },
  {
    name: "DSA 2025",
    detail: msg("Intervenant · Université d'Ibadan, Nigeria"),
  },
  {
    name: "Becotrac",
    detail: msg("(Ré) Assurances · Statisticien & AI Engineer"),
  },
];

export const VALUES = [
  {
    tag: "01",
    title: msg("Livraison concrète"),
    desc: msg("Pas de réunions infinies. Un besoin, un délai, un système qui tourne. Je livre des projets testables, pas des slides."),
    proof: msg("8 projets · code public sur GitHub"),
  },
  {
    tag: "02",
    title: msg("Production-first"),
    desc: msg("Chaque ligne de code est pensée pour le cloud, le monitoring et le scaling dès le départ, pas ajoutée après coup."),
    proof: msg("Docker · MLflow · CI/CD · FastAPI"),
  },
  {
    tag: "03",
    title: msg("Interlocuteur unique"),
    desc: msg("Data, ML, déploiement, agents IA : je gère l'ensemble de la chaîne. Vous parlez à une seule personne, vous recevez un système complet."),
    proof: msg("Du notebook à l'endpoint en production"),
  },
];

export const EXPERIENCES = [
  {
    role: msg("Statisticien & AI Engineer"),
    type: msg("CDD"),
    company: "Becotrac (Re) Assurances",
    location: msg("Remote · Bénin"),
    period: msg("Depuis le 11 nov. 2026"),
    current: true,
    tasks: [
      {
        tag: msg("Statistique"),
        desc: msg("Analyses statistiques et modélisation au service de l'assurance et de la réassurance"),
      },
      {
        tag: msg("IA"),
        desc: msg("Conception et intégration de solutions d'intelligence artificielle pour les équipes métier"),
      },
    ],
  },
  {
    role: msg("Facilitateur, Mentor technique"),
    type: msg("Bénévolat"),
    company: "Impact Hub Cotonou",
    location: msg("Cotonou · Bénin"),
    period: msg("28 – 30 août 2026"),
    tasks: [
      {
        tag: "Communalthon",
        desc: msg("Accompagnement de plus de 30 jeunes diplômés et développeurs dans la création de solutions numériques innovantes liées à l'économie verte, lors du hackathon Communalthon."),
      },
    ],
  },
  {
    role: msg("AI & Data Engineer"),
    type: msg("Bénévolat"),
    company: "Datum Africa",
    location: msg("À distance"),
    period: msg("Sept 2025 – Fév 2026"),
    tasks: [
      {
        tag: msg("Architecture"),
        desc: msg("Modèles de bases de données (UML/PostgreSQL) pour systèmes scalables"),
      },
      {
        tag: msg("Pipelines"),
        desc: msg("Collecte et traitement de corpus africains (Igbo, Hausa) via PySpark"),
      },
      {
        tag: msg("Collaboration"),
        desc: msg("Workflows d'équipe et versioning via GitHub"),
      },
    ],
  },
  {
    role: msg("Data Developer"),
    type: msg("Bénévolat"),
    company: msg("CNES — Centre National d'Études Spatiales"),
    location: msg("À distance · France"),
    period: msg("Juil – Oct 2025"),
    tasks: [
      {
        tag: msg("Qualité data"),
        desc: msg("Pipelines de contrôle qualité de datasets satellites (> 10 Go)"),
      },
      {
        tag: msg("Modélisation"),
        desc: msg("Random Forest pour la prédiction agricole sur données spatiales"),
      },
      {
        tag: "MLOps",
        desc: msg("Suivi et production avec DVC, MLflow et OpenTelemetry"),
      },
    ],
  },
  {
    role: msg("Data Scientist"),
    type: msg("Mission courte"),
    company: "Sirius Club Association",
    location: msg("Présentiel · Bénin"),
    period: msg("04 – 06 Oct 2025"),
    tasks: [
      {
        tag: "Data",
        desc: msg("Collecte de données qualité de l'air et météo (NASA)"),
      },
      {
        tag: msg("Pipeline ML"),
        desc: msg("Pipeline d'ingestion et d'inférence via FastAPI"),
      },
      {
        tag: msg("Modélisation"),
        desc: msg("Benchmark XGBoost vs Random Forest avec contrôle du surapprentissage"),
      },
    ],
  },
  {
    role: msg("Intervenant & participant"),
    type: msg("Intervenant"),
    company: msg("DSA 2025 Summer School — Université d'Ibadan"),
    location: "Nigeria",
    period: msg("02 – 05 Mai 2025"),
    tasks: [
      {
        tag: "Discovery",
        desc: msg("École d'été Data Science Africa 2025 : masterclasses sur le machine learning, le federated learning et le fonctionnement des réseaux de neurones et des LLMs."),
      },
      {
        tag: msg("Prédiction"),
        desc: msg("Projet de prédiction du rendement du riz (unsupervised learning & séries temporelles)"),
      },
      {
        tag: msg("Formation", "enseignement"),
        desc: msg("20+ étudiants internationaux formés en ML et Python"),
      },
    ],
  },
];

export const EDUCATION = [
  {
    year: msg("En cours", "année"),
    title: msg("Master 1 Statistiques Appliquées"),
    org: "",
    field: msg("Statistique appliquée"),
  },
  { year: "2026", title: "AI Researcher", org: "AIMS South Africa & Google DeepMind", field: "Research Student" },
  { year: "2026", title: "Build RAG Agentic", org: "NVIDIA", field: "Agentic RAG · Vector Search" },
  { year: "2026", title: "Machine Learning Engineer", org: "Isheero & DataCamp", field: "ML Engineering" },
  {
    year: "2025",
    title: msg("Licence en Physique"),
    org: msg("Université d'Abomey-Calavi"),
    field: msg("Physique Fondamentale"),
  },
  { year: "2024", title: "Data Science", org: "IBM / Africa TechUp Tour", field: "Data Science" },
  { year: "2024", title: "ML Specialization", org: "Coursera", field: "Supervised & Unsupervised ML" },
  { year: "2024", title: "DL Specialization", org: "DeepLearning.AI", field: "CNN · RNN · NLP" },
];

export const SOCIALS = [
  { label: "Email", value: "donaerickoulodji@gmail.com", href: "mailto:donaerickoulodji@gmail.com" },
  { label: "WhatsApp", value: "+229 01 51 34 42 89", href: "https://wa.me/2290151344289" },
  { label: "LinkedIn", value: "in/dona-erick", href: "https://linkedin.com/in/dona-erick" },
  { label: "GitHub", value: "dona-eric", href: "https://github.com/dona-eric" },
  { label: "Medium", value: "@koulodjiric", href: "https://medium.com/@koulodjiric" },
];

// Communities, shown on the About page. Add `href` to link a community's page.
export const COMMUNITIES = [
  {
    name: "Ambassadeur des IndabaX Machine Learning Clubs du Bénin.",
    role: msg("Ambassadeur bénévole"),
    desc: msg("Le club béninois d'IndabaX, les éditions locales du Deep Learning Indaba qui font grandir la communauté du machine learning en Afrique."),
  },
  {
    name: "Quantum Africa",
    role: msg("Membre"),
    desc: msg("Une communauté africaine autour des sciences et technologies quantiques. Physicien de formation, j'y garde un pied dans le quantique."),
  },
  {
    name: "TekBot Robotics",
    role: msg("Membre actif"),
    desc: msg("Une communauté béninoise de robotique et d'électronique, là où l'IA rencontre le matériel."),
  },
];

// Communities I took part in before (details in EXPERIENCES).
export const PAST_COMMUNITIES = [
  {
    name: "Data Science Africa",
    role: msg("Intervenant, école d'été 2025 (Ibadan)"),
  },
  {
    name: "Datum Africa",
    role: msg("AI & Data Engineer bénévole, 2025–2026"),
  },
  {
    name: "Impact Hub Cotonou",
    role: msg("Mentor au hackathon Communalthon, 2026"),
  },
];
