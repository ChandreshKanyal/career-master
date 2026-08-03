import https from "https";
import { prisma } from "@/lib/db";

// Forces IPv4 to avoid Happy Eyeballs ETIMEDOUT on this host (IPv4+IPv6 parallel breaks).
function fetchIPv4(
  urlStr: string,
  headers: Record<string, string> = {}
): Promise<{ ok: boolean; status: number; statusText: string; json: () => Promise<unknown> }> {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const req = https.get(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        family: 4,
        autoSelectFamily: false,
        headers,
      } as any,
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const body = Buffer.concat(chunks).toString();
          resolve({
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            status: res.statusCode ?? 0,
            statusText: res.statusMessage ?? "",
            json: () => Promise.resolve(JSON.parse(body)),
          });
        });
        res.on("error", reject);
      }
    );
    req.on("error", reject);
    req.setTimeout(15000, () => { req.destroy(new Error("timeout")); });
  });
}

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
  source: "adzuna" | "jsearch" | "linkedin" | "indeed" | "naukri";
};

export type JobsResponse = {
  jobs: JobListing[];
  total: number;
  page: number;
};

// Whitelisted timeframe → Adzuna max_days_old
export const TIMEFRAME_DAYS: Record<string, number> = {
  today: 1,
  yesterday: 2,
  "3days": 3,
  week: 7,
  "2weeks": 14,
  month: 30,
};


// Whitelisted role → query strings (client sends role key only; never raw strings to APIs)
export const ROLE_QUERIES: Record<string, string> = {
  all: "machine learning OR artificial intelligence OR AI engineer OR data scientist OR MLOps",
  "ml-engineer": "machine learning engineer",
  "data-scientist": "data scientist",
  "ai-engineer": "AI engineer generative AI",
  mlops: "MLOps machine learning operations DevOps",
  "data-engineer": "data engineer ETL pipeline",
  "nlp-cv": "NLP natural language processing computer vision deep learning",
  "ai-research": "AI research scientist deep learning",
};

// Adzuna `what` param: all words must appear (AND). Keep phrases tight for accuracy.
const ADZUNA_QUERIES: Record<string, string> = {
  all: "machine learning",
  "ml-engineer": "machine learning engineer",
  "data-scientist": "data scientist",
  "ai-engineer": "AI engineer",
  mlops: "MLOps",
  "data-engineer": "data engineer",
  "nlp-cv": "deep learning NLP",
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

type RemoteOkResult = {
  id: number;
  epoch: number;
  position: string;
  company: string;
  location?: string;
  url: string;
  description?: string;
  tags?: string[];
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
    const pattern = new RegExp(`\\b${tag.toLowerCase().replace(/[+.]/g, "\\$&")}\\b`);
    return pattern.test(lower);
  });
}

// Dedup key: normalised title + company slug
function dedupKey(title: string, company: string): string {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
  return `${norm(title)}|${norm(company)}`;
}

// ── Adzuna ────────────────────────────────────────────────────────────────────

async function fetchJobsAdzuna(
  city: string,
  roleValue: string,
  page: number,
  timeframe: string,
  keywords: string
): Promise<{ jobs: JobListing[]; total: number }> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) throw new Error("ADZUNA_APP_ID / ADZUNA_APP_KEY missing");

  const roleQuery = ADZUNA_QUERIES[roleValue] ?? ADZUNA_QUERIES["all"];
  const maxDays = TIMEFRAME_DAYS[timeframe] ?? TIMEFRAME_DAYS["month"];

  const url = new URL(`https://api.adzuna.com/v1/api/jobs/in/search/${page}`);
  url.searchParams.set("app_id", appId);
  url.searchParams.set("app_key", appKey);
  url.searchParams.set("results_per_page", "50"); // max on free tier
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
  if (keywords.trim()) url.searchParams.set("what_and", keywords.trim());

  const res = await fetchIPv4(url.toString());
  if (!res.ok) throw new Error(`Adzuna error: ${res.status} ${res.statusText}`);

  const data = (await res.json()) as { count?: number; results?: AdzunaResult[] };

  const jobs: JobListing[] = (data.results ?? []).map((r) => {
    const fullText = stripHtml(r.description ?? "");
    return {
      id: `az_${r.id}`,
      title: r.title,
      company: r.company?.display_name ?? "Unknown",
      location: r.location?.display_name ?? city,
      postedAt: r.created,
      applyUrl: r.redirect_url,
      snippet: truncateAtWord(fullText, 300),
      description: truncateAtWord(fullText, 2000),
      tags: extractTags(fullText),
      salaryMin: r.salary_min,
      salaryMax: r.salary_max,
      source: "adzuna",
    };
  });

  return { jobs, total: data.count ?? 0 };
}

// ── Remote OK (free, no key — remote ML/AI jobs globally) ────────────────────

// Role → best RemoteOK tag (single tag gives most results; comma = AND which reduces count)
const REMOTEOK_TAGS: Record<string, string> = {
  all: "machine-learning",
  "ml-engineer": "machine-learning",
  "data-scientist": "data-science",
  "ai-engineer": "ai",
  mlops: "machine-learning",
  "data-engineer": "data-science",
  "nlp-cv": "machine-learning",
  "ai-research": "ai",
};

async function fetchJobsRemoteOk(
  roleValue: string,
  page: number,
  keywords: string
): Promise<{ jobs: JobListing[]; total: number }> {
  // RemoteOK returns all results at once (no pagination); slice by page client-side
  const tag = REMOTEOK_TAGS[roleValue] ?? "machine-learning";
  const url = `https://remoteok.com/api?tags=${tag}`;

  const res = await fetchIPv4(url, { "User-Agent": "career-master-app/1.0" });
  if (!res.ok) {
    console.warn(`RemoteOK error: ${res.status}`);
    return { jobs: [], total: 0 };
  }

  const raw = (await res.json()) as (RemoteOkResult | { legal: string })[];
  let results = (raw as RemoteOkResult[]).filter((r) => r.id && r.position);

  // Keyword filter (client-side since RemoteOK has no keyword param)
  if (keywords.trim()) {
    const kw = keywords.trim().toLowerCase();
    results = results.filter(
      (r) =>
        r.position.toLowerCase().includes(kw) ||
        (r.description ?? "").toLowerCase().includes(kw)
    );
  }

  // Paginate: RemoteOK returns up to 100; show 10 per page alongside Adzuna
  const pageSize = 10;
  const slice = results.slice((page - 1) * pageSize, page * pageSize);

  const jobs: JobListing[] = slice.map((r) => {
    const fullText = stripHtml(r.description ?? "");
    return {
      id: `ro_${r.id}`,
      title: r.position,
      company: r.company,
      location: r.location?.trim() || "Remote",
      postedAt: new Date(r.epoch * 1000).toISOString(),
      applyUrl: r.url,
      snippet: truncateAtWord(fullText, 300),
      description: truncateAtWord(fullText, 2000),
      tags: [...(r.tags ?? []).slice(0, 6), ...extractTags(fullText)].filter(
        (v, i, a) => a.indexOf(v) === i
      ),
      source: "jsearch" as const, // reusing existing source label for UI compatibility
    };
  });

  return { jobs, total: results.length };
}

// ── Scraped-job cache reader ───────────────────────────────────────────────────

async function fetchJobsFromCache(
  city: string,
  roleValue: string,
  keywords: string
): Promise<{ jobs: JobListing[]; total: number }> {
  const now = new Date();
  const records = await prisma.scrapedJob.findMany({
    where: { city, expiresAt: { gt: now } },
    orderBy: { scrapedAt: "desc" },
    take: 200,
  });

  if (records.length === 0) return { jobs: [], total: 0 };

  const kwTokens = keywords
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = records.filter((r) => {
    // Role filter — skip only if a specific role was requested and tags/title don't mention it
    if (roleValue !== "all" && r.role !== "all" && r.role !== roleValue) return false;
    // Keyword filter
    if (kwTokens.length > 0) {
      const haystack = `${r.title} ${r.company} ${r.snippet} ${r.tags}`.toLowerCase();
      if (!kwTokens.every((kw) => haystack.includes(kw))) return false;
    }
    return true;
  });

  const jobs: JobListing[] = filtered.map((r) => {
    let tags: string[] = [];
    try { tags = JSON.parse(r.tags); } catch { /* ignore */ }
    return {
      id: r.id,
      title: r.title,
      company: r.company,
      location: r.location,
      postedAt: r.postedAt,
      applyUrl: r.applyUrl,
      snippet: r.snippet,
      description: r.description,
      tags,
      salaryMin: r.salaryMin ?? undefined,
      salaryMax: r.salaryMax ?? undefined,
      source: r.source as JobListing["source"],
    };
  });

  return { jobs, total: jobs.length };
}

// ── Merged fetch ──────────────────────────────────────────────────────────────

export async function fetchAllJobs(
  city: string,
  roleValue: string,
  page: number,
  _noCache = false,
  timeframe = "month",
  keywords = ""
): Promise<JobsResponse> {
  const [adzunaResult, remoteOkResult, cacheResult] = await Promise.allSettled([
    fetchJobsAdzuna(city, roleValue, page, timeframe, keywords),
    fetchJobsRemoteOk(roleValue, page, keywords),
    fetchJobsFromCache(city, roleValue, keywords),
  ]);

  if (
    adzunaResult.status === "rejected" &&
    remoteOkResult.status === "rejected" &&
    cacheResult.status === "rejected"
  ) {
    throw adzunaResult.reason;
  }

  const adzuna = adzunaResult.status === "fulfilled" ? adzunaResult.value : { jobs: [], total: 0 };
  const remoteOk = remoteOkResult.status === "fulfilled" ? remoteOkResult.value : { jobs: [], total: 0 };
  const cached = cacheResult.status === "fulfilled" ? cacheResult.value : { jobs: [], total: 0 };

  // Deduplicate: Adzuna → RemoteOK → scraped cache
  const seen = new Set<string>();
  const merged: JobListing[] = [];
  for (const job of [...adzuna.jobs, ...remoteOk.jobs, ...cached.jobs]) {
    const key = dedupKey(job.title, job.company);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(job);
    }
  }

  // Sort newest first
  merged.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());

  return {
    jobs: merged,
    total: adzuna.total + remoteOk.total + cached.total,
    page,
  };
}

// Keep old export name as alias so any other callers don't break
export const fetchJobs = fetchAllJobs;
