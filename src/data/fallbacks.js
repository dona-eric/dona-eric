// Static copies served when the API is unreachable (cold start, outage).

export const FALLBACK_POSTS = [
  {
    "id": "https://medium.com/p/1c7a13fe5a4d",
    "title": "EPISODE 7: AGENTIC CHUNKING TECHNIQUES",
    "excerpt": "Welcome at Series Building RAG SYSTEMS TO ZERO-HERO IN 10 DAYS. Après LLM-Based Chunking, on arrive à une approche encore plus intéressante pour structurer vos données...",
    "source": "medium",
    "pub_date": 1787736661,
    "tags": [
      "artificial-intelligence",
      "langchain",
      "llm",
      "python-programming",
      "agentic-workflow"
    ],
    "url": "https://medium.com/@koulodjiric/episode-7-agentic-chunking-techniques-1c7a13fe5a4d"
  },
  {
    "id": "https://medium.com/p/d2091df9c91b",
    "title": "EPISODE 6: SEGEMENTATION AGENTIC OU BASED-LLM CHUNKING",
    "excerpt": "Building RAG Master in 10 Days. Jusqu’ici, nous avons essayé de définir les frontières des chunks avec des règles, puis avec le sens, puis avec la structure...",
    "source": "medium",
    "pub_date": 1787650261,
    "tags": [
      "agentic-rag",
      "artificial-intelligence",
      "llm",
      "rags"
    ],
    "url": "https://medium.com/@koulodjiric/episode-6-segementation-agentic-ou-based-llm-chunking-d2091df9c91b"
  },
  {
    "id": "https://medium.com/p/1f78c6be2e9d",
    "title": "UNDERSTAND DATA ARCHITECTURES MODERNS",
    "excerpt": "À l’ère de l’intelligence artificielle, les données sont comme du carburant pour les moteurs. Sans données, L’IA n’existe pas. Alors une architecture moderne...",
    "source": "medium",
    "pub_date": 1767708427,
    "tags": [
      "data-science",
      "ml-engineer",
      "aws-lambda",
      "kappa-architecture",
      "software-architecture"
    ],
    "url": "https://medium.com/@koulodjiric/understand-data-architectures-moderns-1f78c6be2e9d"
  },
  {
    "id": "https://medium.com/p/02d11c870cbf",
    "title": "Régression Linéaire : Comprendre l'Algorithme de Base du Machine Learning",
    "excerpt": "La régression linéaire est l'un des modèles fondamentaux du Machine Learning pour appréhender la modélisation prédictive...",
    "source": "medium",
    "pub_date": 1739355961,
    "tags": [
      "language",
      "machine-learning",
      "python",
      "data-science",
      "programming"
    ],
    "url": "https://medium.com/@koulodjiric/r%C3%A9gression-lin%C3%A9aire-02d11c870cbf"
  },
  {
    "id": "https://medium.com/p/3eff33c8dde7",
    "title": "OPTIMISATION DES MODÈLES D’APPRENTISSAGE POUR LA PRODUCTION",
    "excerpt": "L’optimisation des modèles d’apprentissage automatique pour la production implique l'automatisation des pipelines d'inférence et de monitoring...",
    "source": "medium",
    "pub_date": 1737632082,
    "tags": [
      "apache-spark",
      "machine-learning",
      "apache-airflow",
      "deployment-pipelines",
      "automation-tools"
    ],
    "url": "https://medium.com/@koulodjiric/optimisation-des-mod%C3%A8les-dapprentissage-pour-la-production-3eff33c8dde7"
  },
  {
    "id": "https://medium.com/p/4fd8685628c8",
    "title": "Avoid Using PCA for Visualisation Unless…",
    "excerpt": "ACP : Analyse en Composantes Principales, de par sa nature est une technique de réduction de dimensionnalité. Parfois utilisée pour la visualisation...",
    "source": "medium",
    "pub_date": 1732554164,
    "tags": [
      "data-science",
      "machine-learning",
      "data-visualization",
      "data-analysis",
      "pca-analysis"
    ],
    "url": "https://medium.com/@koulodjiric/avoid-using-pca-for-visualisation-unless-4fd8685628c8"
  },
  {
    "id": "https://medium.com/p/ffd431c80d49",
    "title": "Enrichissez l’analyse des données manquantes avec des cartes thermiques",
    "excerpt": "En science de données, lors de l’exploration, le nettoyage des données manquantes est une étape clé avant la modélisation...",
    "source": "medium",
    "pub_date": 1729196453,
    "tags": [
      "missforest",
      "knn-algorithm",
      "handling-missing-values",
      "missing-value-treatment",
      "data-analyst"
    ],
    "url": "https://medium.com/@koulodjiric/enrichissez-lanalyse-des-donn%C3%A9es-manquantes-avec-des-cartes-thermiques-ffd431c80d49"
  },
  {
    "id": "https://medium.com/p/a6fbd676f0a0",
    "title": "Modélisation de sujets",
    "excerpt": "La modélisation de sujets avec NLP et LLMs permet d'extraire automatiquement des thématiques à partir d'un grand volume de textes...",
    "source": "medium",
    "pub_date": 1728308062,
    "tags": [
      "modelisation-des-sujets",
      "llms-utilization",
      "data-science",
      "nlp"
    ],
    "url": "https://medium.com/@koulodjiric/mod%C3%A9lisation-de-sujets-a6fbd676f0a0"
  },
  {
    "id": "https://medium.com/p/3d555cdf4074",
    "title": "Sur moi — De la Physique fondamentale à la Data Science",
    "excerpt": "Mon premier article sur Medium : Mon voyage vers l’exploration du monde quantique, de la physique théorique vers l'IA et le Machine Learning.",
    "source": "medium",
    "pub_date": 1727816633,
    "tags": [
      "physique",
      "machine-learning-ai",
      "physique-quantique",
      "data-science"
    ],
    "url": "https://medium.com/@koulodjiric/sur-moi-3d555cdf4074"
  }
];

export const FALLBACK_PRODUCTS = [
  {
    id: "prd_ds_guide",
    name: "Devenir Data Scientist : Le Guide de Référence",
    slug: "data-science",
    description: "De la première ligne de code Python au déploiement de modèles d'Intelligence Artificielle : tout le parcours du Data Scientist moderne dans un seul ouvrage.",
    type: "downloadable",
    category: { value: "education_and_learning", label: "Éducation & Livre" },
    status: "published",
    is_free: false,
    pictures: {
      cover: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_7382zxlal36g/P2JnZvXTEb67qF6eHvnHcG2GNc5v6GYcJI82VodP.png",
      thumbnail: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50/https://assets.chariowcdn.com/assets/store_7382zxlal36g/VIJBlzOKdVbFHtceC9WoDStAVoARGl6fxngxsMKH.png"
    },
    pricing: {
      type: "one_time",
      current_price: { formatted: "F CFA 2,000", value: 2000, currency: "XOF" },
      price: { formatted: "F CFA 10,000", value: 10000, currency: "XOF" },
      price_off: "80%"
    },
    buy_url: "https://cykrhzat.mychariow.shop/data-science"
  },
  {
    id: "prd_f2qmj4",
    name: "Boostez vos Compétences en IA grâce au Prompt Engineering Expert",
    slug: "prompt",
    description: "Cinq (05) techniques infaillibles pour transformer votre compétence en une source de revenus et maîtriser ChatGPT, Gemini et VEO3.",
    type: "downloadable",
    category: { value: "education_and_learning", label: "Guide Pratique" },
    status: "published",
    is_free: false,
    pictures: {
      cover: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50,width=702,height=260/https://assets.chariowcdn.com/cover_pictures/NvifMb8189RPJSr8Hs8pvGqe8AGUmYgabq7xLb6N.jpg",
      thumbnail: "https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,slow-connection-quality=50,width=600,height=600/https://assets.chariowcdn.com/thumbnail_pictures/SmL5ycC4xqomsfw32k5F8CbKEYUkxBPsITB03dQV.png"
    },
    pricing: {
      type: "one_time",
      current_price: { formatted: "F CFA 12,500", value: 12500, currency: "XOF" }
    },
    buy_url: "https://cykrhzat.mychariow.shop/prompt"
  }
];

