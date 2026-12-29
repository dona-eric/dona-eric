import { makeT, msg } from "@/lib/i18n";
// ─────────────────────────────────────────────────────────────────
// MLAcademy — Configuration & content
// Every user-facing string is wrapped in msg() and written in French; `academyContent(lang)`
// returns the whole tree resolved for one language (see src/lib/i18n.js).
// Form option `value`s stay in French so stored registrations stay consistent.
// ─────────────────────────────────────────────────────────────────

const CONTENT = {
  ACADEMY: {
    name: "MLAcademy",
    tagline: msg("Construisez des solutions d'IA.<br/>Et faites-en votre carrière."),
    subtitle: msg("De Zéro à Data Scientist en 90 jours. Grâce à des projets réels."),
    badges: [msg("100% Live"), msg("100% Projet"), msg("100% Francophone")],
    cohort: {
      name: msg("Cohorte #1"),
      seats: 25,
      duration: msg("90 jours"),
      status: "pre-registration", // pre-registration | open | closed
    },
    stats: [
      { value: "90", label: msg("jours") },
      { value: "40", label: msg("TP") },
      { value: "+10", label: msg("projets réels") },
      { value: "1", label: msg("Certificat de fin de parcours") },
    ],
  },

  MISSION: {
    title: msg("L'Histoire Derrière MLAcademy"),
    problem: msg("Pendant longtemps, j'ai vu des étudiants et des professionnels africains suivre des centaines d'heures de tutoriels sur YouTube ou Coursera. Ils maîtrisaient la théorie, connaissaient les algorithmes par cœur, mais face à un problème d'entreprise réel, tout s'effondrait. Pourquoi ? Parce qu'on leur a appris à entraîner des modèles dans des Jupyter Notebooks isolés, avec des jeux de données parfaits, mais jamais à les déployer en production."),
    vision: msg("J'ai créé MLAcademy pour combler ce vide. Mon objectif est de bâtir une nouvelle élite africaine en IA. En 90 jours, vous sortirez avec une bonne capacité de construire, déployer et présenter de vrais projets Data/ML/IA. Vous saurez comment construire un système de bout en bout, de l'idée jusqu'au déploiement sur un serveur cloud, prêt à encaisser des milliers de requêtes. Prêt à impacter le monde réel."),
  },

  TRACKS: [
    {
      id: 0,
      title: "Orientation Track",
      icon: "🧭",
      duration: msg("1 semaine"),
      color: "#94a3b8",
      free: true,
      topics: [
        msg("Comment apprendre efficacement"),
        msg("Installer son environnement de travail"),
        msg("Les métiers de la Data (Analyst, Scientist, Engineer, ML/AI/MLOps)"),
        msg("Choisir sa spécialisation"),
      ],
      stack: ["Notion", "Discord", "GitHub"],
      learningOutcomes: [
        msg("Comprendre l'écosystème Data & IA"),
        msg("Configurer son environnement de dev professionnel"),
        msg("Choisir la bonne spécialisation selon son profil"),
      ],
      projects: [],
      certification: null,
    },
    {
      id: 1,
      title: "Foundation Track",
      icon: "🏗️",
      duration: msg("3 semaines"),
      color: "#5ee6ff",
      free: false,
      topics: ["Python", "SQL", "Git", "Linux", msg("Statistiques"), "Pandas", "NumPy", msg("Visualisation")],
      stack: ["Python", "Pandas", "NumPy", "Git", "SQL", "Matplotlib"],
      learningOutcomes: [
        msg("Maîtriser la programmation Python pour la Data"),
        msg("Manipuler et nettoyer de grands jeux de données"),
        msg("Versionner son code avec Git comme un pro"),
        msg("Créer des visualisations de données impactantes"),
      ],
      projects: [
        msg("Analyse complète d'un dataset e-commerce"),
        msg("Script d'automatisation d'extraction de données"),
      ],
      certification: "Python & Data Foundations",
    },
    {
      id: 2,
      title: "Data Science Track",
      icon: "🧪",
      duration: msg("3 semaines"),
      color: "#8f7dff",
      free: false,
      topics: ["Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Feature Engineering"],
      stack: ["Scikit-Learn", "PyTorch", "XGBoost", "Jupyter", "Hugging Face"],
      learningOutcomes: [
        msg("Entraîner et évaluer des modèles prédictifs"),
        msg("Construire un réseau de neurones avec PyTorch"),
        msg("Traiter des données textuelles (NLP)"),
        msg("Optimiser les hyperparamètres d'un modèle"),
      ],
      projects: [msg("Modèle de prédiction"), msg("Vision par Ordinateur avec Pytorch")],
      certification: "Machine Learning Practitioner",
    },
    {
      id: 3,
      title: "AI Engineering Track",
      icon: "🧠",
      duration: msg("3 semaines"),
      color: "#ff7a45",
      free: false,
      topics: ["LLM", "Prompt Engineering", "Fine-Tuning (LoRA)", "LangChain", msg("Agents IA"), "RAG"],
      stack: ["LangChain", "LlamaIndex", "OpenAI", "Ollama", "ChromaDB", "FastAPI"],
      learningOutcomes: [
        msg("Développer des applications basées sur les LLMs"),
        msg("Construire un système RAG robuste"),
        msg("Créer des Agents IA autonomes"),
        msg("Exposer des modèles via des APIs REST (FastAPI)"),
      ],
      projects: [
        msg("Assistant conversationnel métier (RAG)"),
        msg("API d'extraction d'informations par IA"),
      ],
      certification: "Generative AI Engineer",
    },
    {
      id: 4,
      title: "Production & MLOps Track",
      icon: "🚀",
      duration: msg("2 semaines"),
      color: "#ffc94a",
      free: false,
      topics: ["Docker", "Kubernetes", "CI/CD", "MLflow", "DVC", "Monitoring"],
      stack: ["Docker", "Kubernetes", "MLflow", "DVC", "GitHub Actions", "AWS"],
      learningOutcomes: [
        msg("Containeriser une application avec Docker"),
        msg("Orchestrer le déploiement sur Kubernetes"),
        msg("Créer un pipeline CI/CD automatisé"),
        msg("Tracker et versionner les modèles avec MLflow"),
      ],
      projects: [
        msg("Déploiement d'une API ML sur un cluster K8s"),
        msg("Pipeline CI/CD complet de l'entraînement au déploiement"),
      ],
      certification: "MLOps Engineer",
    },
    {
      id: 5,
      title: "Career Track",
      icon: "💼",
      duration: msg("1 semaine"),
      color: "#d4ff3a",
      free: false,
      topics: [
        msg("Comment répondre aux recruteurs"),
        msg("Simulation entretien"),
        "Freelance",
        msg("Construire LinkedIn"),
        "GitHub",
        "CV",
        "Portfolio",
      ],
      stack: ["LinkedIn", "GitHub", "Notion", "Figma"],
      learningOutcomes: [
        msg("Construire un Portfolio qui prouve vos compétences"),
        msg("Optimiser son profil LinkedIn et GitHub"),
        msg("Réussir les entretiens techniques (simulations)"),
        msg("Savoir se vendre en tant que Freelance ou Employé"),
      ],
      projects: [
        msg("Portfolio public déployé en ligne"),
        msg("CV Data Scientist/MLOps optimisé"),
      ],
      certification: "MLAcademy Graduate",
    },
  ],

  ADVANTAGES: [
    { icon: "⚡", title: msg("100% Pratique"), desc: msg("Chaque concept est appliqué immédiatement sur un projet réel.") },
    { icon: "📹", title: msg("Meet en direct"), desc: msg("Sessions live hebdomadaires avec Q&A en temps réel.") },
    { icon: "▶️", title: msg("Replay YouTube"), desc: msg("Toutes les sessions enregistrées, accessibles à vie.") },
    { icon: "💬", title: msg("Communauté Discord"), desc: msg("Entraide permanente avec les autres apprenants et les mentors.") },
    { icon: "🛠️", title: msg("Support technique"), desc: msg("Aide personnalisée sur vos blocages de code et de projet.") },
    { icon: "📂", title: msg("+10 Projets concrets"), desc: msg("Du dashboard BI au déploiement Kubernetes, vous construisez tout.") },
    { icon: "🌐", title: msg("Portfolio déployé"), desc: msg("Repartez avec un portfolio professionnel en ligne.") },
    { icon: "🤝", title: msg("Réseau Alumni"), desc: msg("Rejoignez une communauté de professionnels de la Data en Afrique.") },
  ],

  DELIVERABLES: [
    { icon: "📊", title: msg("Dashboard BI"), desc: msg("Visualisation de données interactive") },
    { icon: "🤖", title: msg("Modèle ML"), desc: msg("Classification, régression, clustering") },
    { icon: "🧠", title: msg("Réseau de neurones"), desc: msg("Deep Learning avec PyTorch") },
    { icon: "⚡", title: "API FastAPI", desc: msg("Endpoint de prédiction en production") },
    { icon: "🐳", title: msg("Application Docker"), desc: msg("Containerisation complète") },
    { icon: "☸️", title: msg("Déploiement K8s"), desc: msg("Orchestration Kubernetes") },
    { icon: "🔎", title: msg("Système RAG"), desc: "Retrieval-Augmented Generation" },
    { icon: "☁️", title: "Cloud Deploy", desc: msg("Déploiement AWS / GCP / Azure") },
  ],

  TIMELINE_STEPS: [
    { icon: "📝", title: msg("Pré-inscriptions"), desc: msg("Jusqu'au 20 décembre 2026"), status: "active" },
    { icon: "🎯", title: msg("Entretien de profil"), desc: msg("Visio de 30 minutes"), status: "upcoming" },
    { icon: "🚀", title: msg("Ouverture officielle"), desc: msg("6 janvier 2027"), status: "upcoming" },
    { icon: "💻", title: msg("90 jours intensifs"), desc: msg("7 modules, 8 projets, support continu"), status: "upcoming" },
    { icon: "🏆", title: msg("Projet Final"), desc: msg("Présentation devant un jury"), status: "upcoming" },
    { icon: "📜", title: "Certification", desc: "MLAcademy Data Scientist", status: "upcoming" },
    { icon: "🌍", title: msg("Communauté Alumni"), desc: msg("Accès à vie au réseau MLAcademy"), status: "upcoming" },
  ],

  TARGET_AUDIENCE: [
    { icon: "🎓", label: msg("Étudiants en informatique ou sciences") },
    { icon: "💻", label: msg("Développeurs souhaitant se spécialiser en IA") },
    { icon: "📊", label: msg("Data Analysts voulant passer au Machine Learning") },
    { icon: "🔧", label: msg("Ingénieurs en reconversion vers la Data Science") },
    { icon: "🔄", label: msg("Professionnels en reconversion technologique") },
    { icon: "📚", label: msg("Autodidactes motivés avec des bases en programmation") },
  ],

  SKILLS_OUTCOME: [
    msg("Analyser un dataset et en extraire des insights actionnables"),
    msg("Entraîner et évaluer un modèle de Machine Learning"),
    msg("Construire une API de prédiction avec FastAPI"),
    msg("Versionner son code et ses données avec Git et DVC"),
    msg("Containeriser une application avec Docker"),
    msg("Déployer sur Kubernetes en production"),
    msg("Construire un système RAG avec LangChain"),
    msg("Créer un portfolio professionnel qui décroche des entretiens"),
  ],

  VALUES: [
    { icon: "⚡", title: msg("La pratique avant tout"), desc: msg("On code dès le premier jour. Pas de théorie sans application.") },
    { icon: "🤝", title: msg("Le partage"), desc: msg("Apprendre ensemble, grandir ensemble. Aucune question n'est stupide.") },
    { icon: "🔓", title: msg("L'Open Source"), desc: msg("Tous les projets sont open-source. Contribuer, c'est apprendre.") },
    { icon: "🧭", title: msg("Le mentorat"), desc: msg("Chaque étudiant bénéficie d'un accompagnement personnalisé.") },
    { icon: "🏗️", title: msg("Les projets réels"), desc: msg("Pas de datasets jouets. Des problèmes business concrets.") },
  ],

  FAQ: [
    {
      q: msg("Combien de temps dure la formation ?"),
      a: msg("La formation complète dure 90 jours (environ 3 mois). Chaque semaine comprend des sessions live, des TP et un projet à rendre."),
    },
    {
      q: msg("Faut-il savoir programmer pour s'inscrire ?"),
      a: msg("Des bases en programmation sont recommandées, mais le Niveau 0 (Orientation) est conçu pour vous mettre à niveau. Si vous savez écrire une boucle for, vous êtes prêt."),
    },
    {
      q: msg("Les sessions live seront-elles enregistrées ?"),
      a: msg("Oui, 100% des sessions seront enregistrées et disponibles en replay sur YouTube. Vous pouvez suivre à votre rythme."),
    },
    {
      q: msg("Combien coûte la formation ?"),
      a: msg("Le prix sera communiqué à l'ouverture officielle des inscriptions. Le Niveau 0 (Orientation) est entièrement gratuit."),
    },
    {
      q: msg("Y aura-t-il un certificat ?"),
      a: msg("Oui. Un certificat est délivré à la fin de chaque module, et une certification finale \"MLAcademy Data Scientist\" est remise après validation du projet final."),
    },
    {
      q: msg("Quel est le format des cours ?"),
      a: msg("Sessions live hebdomadaires (Meet/Zoom), TP guidés, projets individuels avec review de code, support continu sur Discord."),
    },
    {
      q: msg("Pourquoi seulement 25 places ?"),
      a: msg("Pour garantir un accompagnement de qualité. Chaque projet est relu, chaque question reçoit une réponse personnalisée. La qualité prime sur la quantité."),
    },
  ],

  INSTRUCTOR: {
    name: "Eric KOULODJI",
    title: msg("Statisticien & AI Engineer · Fondateur de MLAcademy"),
    bio: msg("Physicien de formation, aujourd'hui Statisticien & AI Engineer et étudiant en Master de Statistiques Appliquées. Ancien AI & Data Engineer (bénévolat) chez Datum Africa, contributeur au Centre National d'Études Spatiales (CNES), intervenant à la DSA Summer School et fondateur de DTech-Africa / MLAcademy. Spécialisé dans les systèmes IA mesurables et déployés."),
    avatar: "/eric-dona.jpg",
    stats: [
      { value: "3", label: msg("Systèmes IA en prod") },
      { value: "8", label: msg("Projets livrés") },
      { value: "6+", label: msg("Étudiants formés") },
    ],
    socials: {
      linkedin: "https://linkedin.com/in/dona-erick",
      github: "https://github.com/dona-eric",
      youtube: "https://www.youtube.com/@mlacademie",
    },
  },

  COMMUNITY: [
    { icon: "💬", name: "Discord", desc: msg("Entraide et discussions en temps réel"), url: "#" },
    { icon: "🐙", name: "GitHub", desc: msg("Projets open-source et code reviews"), url: "https://github.com/dona-eric" },
    { icon: "📺", name: "YouTube", desc: msg("Cours, tutoriels et replays"), url: "https://www.youtube.com/@mlacademie" },
    { icon: "💼", name: "LinkedIn", desc: msg("Réseau professionnel et opportunités"), url: "https://linkedin.com/in/dona-erick" },
  ],

  FORM_OPTIONS: {
    countries: [
      { value: "Bénin", label: msg("Bénin") },
      { value: "Togo", label: "Togo" },
      { value: "Côte d'Ivoire", label: msg("Côte d'Ivoire") },
      { value: "Sénégal", label: msg("Sénégal") },
      { value: "Cameroun", label: msg("Cameroun") },
      { value: "Mali", label: "Mali" },
      { value: "Burkina Faso", label: "Burkina Faso" },
      { value: "Niger", label: "Niger" },
      { value: "Guinée", label: msg("Guinée") },
      { value: "Congo", label: "Congo" },
      { value: "Gabon", label: "Gabon" },
      { value: "Madagascar", label: "Madagascar" },
      { value: "France", label: "France" },
      { value: "Belgique", label: msg("Belgique") },
      { value: "Canada", label: "Canada" },
      { value: "Suisse", label: msg("Suisse") },
      { value: "Autre", label: msg("Autre") },
    ],
    levels: [
      { value: "Débutant complet (aucune expérience en programmation)", label: msg("Débutant complet (aucune expérience en programmation)") },
      { value: "Débutant (quelques notions de Python/SQL)", label: msg("Débutant (quelques notions de Python/SQL)") },
      { value: "Intermédiaire (à l'aise avec Python et les bases du ML)", label: msg("Intermédiaire (à l'aise avec Python et les bases du ML)") },
      { value: "Avancé (expérience professionnelle en Data Science)", label: msg("Avancé (expérience professionnelle en Data Science)") },
    ],
    objectives: [
      { value: "Devenir Data Scientist", label: msg("Devenir Data Scientist") },
      { value: "Devenir AI / ML Engineer", label: msg("Devenir AI / ML Engineer") },
      { value: "Devenir MLOps Engineer", label: msg("Devenir MLOps Engineer") },
      { value: "Monter en compétences (reconversion)", label: msg("Monter en compétences (reconversion)") },
      { value: "Renforcer mes compétences actuelles", label: msg("Renforcer mes compétences actuelles") },
      { value: "Créer ma propre startup IA", label: msg("Créer ma propre startup IA") },
      { value: "Autre", label: msg("Autre") },
    ],
  },
};

// msg() values are { fr } or { fr, context }: no other object in the tree has an `fr` key.
const isMsg = (v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.fr === "string";

function localize(node, tx) {
  if (isMsg(node)) return tx(node);
  if (Array.isArray(node)) return node.map((n) => localize(n, tx));
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = localize(v, tx);
    return out;
  }
  return node;
}

const cache = {};
export function academyContent(lang) {
  const key = lang === "fr" ? "fr" : "en";
  if (!cache[key]) cache[key] = localize(CONTENT, makeT(key).tx);
  return cache[key];
}

// Cohort dates (Cotonou time). Keep in sync with server/config/academy.js.
// Pre-registration closes automatically after `deadline`; move it to reopen the form.
export const COHORT_DATES = {
  deadline: "2026-12-20T23:59:59+01:00",
  start: "2027-01-06T09:00:00+01:00",
};
