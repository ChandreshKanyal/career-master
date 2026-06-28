export type JobListing = {
  id: string;
  title: string;
  company: string;
  location: string;
  postedAt: string;
  applyUrl: string;
  snippet: string;
  description: string;
  tags: string[];
  salaryMin?: number;
  salaryMax?: number;
};

export type JobsResponse = {
  jobs: JobListing[];
  total: number;
  page: number;
};

// Whitelisted timeframe → max_days_old values (validated server-side)
export const TIMEFRAME_DAYS: Record<string, number> = {
  today: 1,
  yesterday: 2,
  "3days": 3,
  week: 7,
  "2weeks": 14,
  month: 30,
};

// Whitelisted role → Adzuna query mapping (validated server-side; client sends role value only)
export const ROLE_QUERIES: Record<string, string> = {
  all: "machine learning artificial intelligence",
  "ml-engineer": "machine learning engineer",
  "data-scientist": "data scientist",
  "ai-engineer": "AI engineer",
  mlops: "MLOps machine learning operations",
  "data-engineer": "data engineer",
  "nlp-cv": "NLP computer vision deep learning",
  "ai-research": "AI research scientist",
};

// Tech keywords to extract from job descriptions for skill matching
export const TECH_TAGS = [
  "Python", "R", "SQL", "Java", "Scala", "C++", "Julia", "Go",
  "TensorFlow", "PyTorch", "Keras", "scikit-learn", "XGBoost", "LightGBM",
  "Spark", "Hadoop", "Kafka", "Airflow", "dbt", "Flink", "Databricks",
  "AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform",
  "LangChain", "RAG", "Hugging Face", "OpenAI", "GPT", "BERT",
  "MLflow", "Kubeflow", "Vertex AI", "SageMaker",
  "Pandas", "NumPy", "Matplotlib", "Seaborn", "Plotly",
  "NLP", "Computer Vision", "Reinforcement Learning", "Generative AI",
  "PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "BigQuery",
  "FastAPI", "Flask", "Django",
  "Git", "GitHub", "CI/CD", "Linux",
  "Tableau", "Power BI", "Looker",
  "Deep Learning", "Machine Learning", "Neural Networks",
  "Transformers", "Fine-tuning", "Prompt Engineering",
  "Statistics", "Probability",
  "Pinecone", "Weaviate", "Chroma", "FAISS",
];

type AdzunaResult = {
  id: string;
  title: string;
  company?: { display_name: string };
  location?: { display_name: string };
  created: string;
  redirect_url: string;
  description?: string;
  salary_min?: number;
  salary_max?: number;
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.lastIndexOf(" ", max);
  return (cut > 0 ? text.slice(0, cut) : text.slice(0, max)) + "…";
}

export function extractTags(text: string): string[] {
  const lower = text.toLowerCase();
  return TECH_TAGS.filter((tag) => {
    // match whole-word to avoid "R" matching "Research", etc.
    const pattern = new RegExp(`\\b${tag.toLowerCase().replace(/[+.]/g, "\\$&")}\\b`);
    return pattern.test(lower);
  });
}

export async function fetchJobs(
  city: string,
  roleValue: string,
  page: number,
  noCache = false,
  timeframe = "month",
  keywords = ""
): Promise<JobsResponse> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error("ADZUNA_APP_ID and ADZUNA_APP_KEY must be set in .env");
  }

  const roleQuery = ROLE_QUERIES[roleValue] ?? ROLE_QUERIES["all"];
  const maxDays = TIMEFRAME_DAYS[timeframe] ?? TIMEFRAME_DAYS["month"];

  const url = new URL(`https://api.adzuna.com/v1/api/jobs/in/search/${page}`);
  url.searchParams.set("app_id", appId);
  url.searchParams.set("app_key", appKey);
  url.searchParams.set("results_per_page", "20");
  url.searchParams.set("content-type", "application/json");
  url.searchParams.set("category", "it-jobs");
  url.searchParams.set("sort_by", "date");
  url.searchParams.set("max_days_old", String(maxDays));

  if (city === "remote") {
    url.searchParams.set("what", roleQuery + " remote");
  } else {
    url.searchParams.set("what", roleQuery);
    url.searchParams.set("where", city);
  }

  if (keywords.trim()) {
    url.searchParams.set("what_and", keywords.trim());
  }

  const fetchOpts: RequestInit = noCache
    ? { cache: "no-store" }
    : { next: { revalidate: 3600 } };

  const res = await fetch(url.toString(), fetchOpts);

  if (!res.ok) {
    throw new Error(`Adzuna API error: ${res.status} ${res.statusText}`);
  }

  const data = (await res.json()) as { count?: number; results?: AdzunaResult[] };

  const jobs: JobListing[] = (data.results ?? []).map((r) => {
    const fullText = stripHtml(r.description ?? "");
    return {
      id: r.id,
      title: r.title,
      company: r.company?.display_name ?? "Unknown company",
      location: r.location?.display_name ?? city,
      postedAt: r.created,
      applyUrl: r.redirect_url,
      snippet: truncateAtWord(fullText, 300),
      description: truncateAtWord(fullText, 2000),
      tags: extractTags(fullText),
      salaryMin: r.salary_min,
      salaryMax: r.salary_max,
    };
  });

  return { jobs, total: data.count ?? 0, page };
}
