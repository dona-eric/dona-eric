// Skill families (Home §3, Methods page). Localised fields are { en, fr }.
export const SKILL_FAMILIES = [
  {
    id: "stats",
    title: { en: "Statistics & data", fr: "Statistique & data" },
    skills: [
      { en: "Statistical modelling", fr: "Modélisation statistique" },
      { en: "Inference · testing · A/B testing", fr: "Inférence · tests · A/B testing" },
      "R · Python · Pandas",
      "SQL · PostgreSQL",
      "Plotly · Streamlit · Spark",
    ],
  },
  {
    id: "ml",
    title: "ML & deep learning",
    skills: ["Scikit-Learn · XGBoost", "PyTorch", "TensorFlow / Keras", { en: "Time series", fr: "Séries temporelles" }, "Computer vision (YOLO, SAM)"],
  },
  {
    id: "llm",
    title: "LLM & GenAI",
    skills: ["Fine-tuning (Llama 3)", "RAG · ChromaDB · Qdrant", "LangChain · LangGraph · LlamaIndex", "Prompt engineering", "Groq · Hugging Face"],
  },
  {
    id: "mlops",
    title: "MLOps & infra",
    skills: ["Docker · Kubernetes", "MLflow · DVC", "FastAPI · REST APIs", "CI/CD (GitHub Actions)", "GCP · AWS · Vercel"],
  },
];

export const TAUGHT = ["Scikit-Learn", "PyTorch", "RAG", "LangChain", "Docker", "MLflow", "FastAPI", "Python", "SQL"];

export const TOOLS = [
  "Python", "R", "SQL", "PyTorch", "TensorFlow", "Scikit-Learn", "XGBoost", "LangChain", "LangGraph", "LlamaIndex",
  "Qdrant", "ChromaDB", "FastAPI", "Streamlit", "Docker", "Kubernetes", "MLflow", "DVC", "Airflow", "Spark",
  "PostgreSQL", "Git", "GCP", "Azure", "Vercel", "Next.js", "React", "Bash", "Fortran",
];
