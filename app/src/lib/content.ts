/**
 * Editorial / static content for the Market page (from Jobs Report_9503.html).
 * Non-queried prose and chart datasets live here in code, per the plan.
 */

export const KEY_STATS = [
  { fig: "92", unit: "M", label: "jobs projected to be displaced by 2030 — offset by 170M new roles, for a net +78M.", src: "WEF · Future of Jobs 2025" },
  { fig: "57", unit: "%", label: "of U.S. work hours are technically automatable with today's AI — though far fewer jobs disappear outright.", src: "McKinsey MGI · Nov 2025" },
  { fig: "14", unit: "%", label: "drop in job-finding rates for U.S. workers aged 22–25 in high-exposure occupations since ChatGPT launched.", src: "Anthropic Econ. Index · 2026" },
  { fig: "39", unit: "%", label: "of every worker's core skill set is expected to be transformed or made obsolete by 2030.", src: "WEF · Future of Jobs 2025" },
];

export const NET_JOBS = {
  labels: ["Displaced", "Created", "Net change"],
  values: [-92, 170, 78],
};

export const SECTOR_DATA = [
  { s: "Office & Admin Support", v: 46 },
  { s: "Manufacturing", v: 45 },
  { s: "Customer Service", v: 41 },
  { s: "Data Processing", v: 38 },
  { s: "Financial Services (basic)", v: 37 },
  { s: "Legal Services", v: 44 },
  { s: "Media & Creative", v: 32 },
  { s: "Sales", v: 30 },
  { s: "Education", v: 22 },
  { s: "Healthcare", v: 17 },
  { s: "Skilled Trades", v: 6 },
  { s: "Installation & Repair", v: 4 },
];

export const COUNTRY_DATA = [
  { c: "Sweden", v: 88 },
  { c: "Austria", v: 80 },
  { c: "Finland", v: 80 },
  { c: "Germany", v: 51 },
  { c: "OECD avg (ICT)", v: 57 },
  { c: "United States", v: 54 },
  { c: "United Kingdom", v: 48 },
  { c: "France", v: 42 },
  { c: "Korea", v: 31 },
  { c: "Japan", v: 27 },
];

export const TOP_PAYING_AI = [
  { role: "ML Research Scientist (frontier lab)", pay: "$520K+" },
  { role: "Staff ML Engineer (FAANG)", pay: "$457K" },
  { role: "ML Engineer", pay: "$161K" },
  { role: "NLP Engineer", pay: "$156K" },
  { role: "GenAI / Applied AI Engineer", pay: "$150K" },
  { role: "Computer Vision Engineer", pay: "$127K" },
];

export const TIMELINE = [
  {
    year: "'27",
    label: "1 year — Already happening",
    items: [
      { who: "Data-entry clerks", pct: "99%", safe: false },
      { who: "Telemarketers", pct: "95%", safe: false },
      { who: "Basic L1 customer support", pct: "85%", safe: false },
      { who: "Manual QA testers", pct: "80%", safe: false },
      { who: "Medical transcriptionists", pct: "99%", safe: false },
      { who: "Junior copywriters", pct: "70%", safe: false },
      { who: "Bookkeepers (basic)", pct: "75%", safe: false },
    ],
  },
  {
    year: "'30",
    label: "5 years — Building wave",
    items: [
      { who: "Paralegals & legal assistants", pct: "65%", safe: false },
      { who: "Junior software engineers", pct: "55%", safe: false },
      { who: "Graphic designers (production)", pct: "60%", safe: false },
      { who: "Junior financial analysts", pct: "55%", safe: false },
      { who: "Tax preparers", pct: "60%", safe: false },
      { who: "Radiology (routine reads)", pct: "50%", safe: false },
      { who: "Translators (non-literary)", pct: "75%", safe: false },
    ],
  },
  {
    year: "'35",
    label: "10 years — Long tail",
    items: [
      { who: "Truck & delivery drivers", pct: "45%", safe: false },
      { who: "Surgeons (assistive)", pct: "15%", safe: true },
      { who: "K–12 teachers", pct: "25%", safe: true },
      { who: "Therapists & counselors", pct: "10%", safe: true },
      { who: "Skilled trades", pct: "8%", safe: true },
      { who: "Senior managers", pct: "20%", safe: true },
      { who: "AI safety researchers", pct: "5%", safe: true },
    ],
  },
];

export const REGIONS = [
  {
    name: "Advanced economies",
    exposure: "~60%",
    body: "U.S., Western Europe, Japan, South Korea, Australia. High concentration of cognitive, knowledge-economy work. Highest urban-metro exposure: San Jose, San Francisco, Seattle, Austin, Boulder.",
    points: ["Most at risk: white-collar entry-level", "AI adoption in ICT firms: 57% (OECD avg)", "Sweden ICT sector: 88% AI adoption"],
  },
  {
    name: "Emerging markets",
    exposure: "~40%",
    body: "India, Brazil, Mexico, China, much of Southeast Asia. Mixed cognitive/manual labor profile. India leads global GenAI training enrollment alongside the U.S.; Israel and Singapore top per-capita Claude usage.",
    points: ["Most at risk: BPO & outsourced support", "Most resilient: services tied to local language & trust", "Net effect uncertain: could accelerate leap-frogging"],
  },
  {
    name: "Low-income countries",
    exposure: "~26%",
    body: "Sub-Saharan Africa, parts of South Asia. Less exposed in the short term because of agricultural/informal-sector employment, but also less positioned to capture the productivity gains from AI.",
    points: ["Risk: widening global productivity gap", "Workforce expanding while OECD workforces shrink", "Driver of demand for global education exports"],
  },
];

export const RESKILL = [
  { from: "Paralegal", to: "Legal Operations / AI-Tooling Specialist", h: "Move from doing the document review to running the system that does it", p: "Law firms are deploying Harvey, CoCounsel and similar tools — and need humans who understand both legal workflow and AI tooling. Adjacent skill cost: low. Salary uplift: 30–60%.", skills: ["Legal-tech ops", "Prompt design", "Contract lifecycle", "Risk review"], target: false },
  { from: "Customer Service Rep", to: "CX Designer / Voice-of-Customer Analyst", h: "The phone work goes to AI; the strategy work needs a human who knows customers", p: "The 4.8% YoY decline in CS rep employment (BLS) is being offset by growth in CX design and customer-insight roles. Domain knowledge transfers directly.", skills: ["CX strategy", "Journey mapping", "Survey/NPS analytics", "AI agent QA"], target: false },
  { from: "Graphic Designer", to: "Art Director / Brand System Designer", h: "Production is automated. Direction, taste, and brand system thinking are not.", p: "WEF lists graphic designers among declining roles for the first time in 2025. The roles growing in their place: brand strategists, motion designers, design-systems leads, creative directors.", skills: ["Brand systems", "Creative direction", "Motion / 3D", "Design-tool prompting"], target: false },
  { from: "Junior Software Engineer", to: "ML Engineer / Platform / SRE", h: "Move where AI is the workload, not the competitor", p: "Routine CRUD is being absorbed by AI coding agents. The fast-growing roles use AI heavily but require the kind of system-level reasoning agents still can't reliably provide.", skills: ["MLOps", "Distributed systems", "Eval & agent design", "Cloud / infra"], target: true },
  { from: "Accountant", to: "FP&A / Strategic Finance Partner", h: "Bookkeeping is automated. Interpreting numbers for executives is not.", p: "Financial planning & analysis, controllership, and corporate-strategy roles are growing while transactional accounting shrinks. Add SQL + a forecasting tool and a domain expert is hard to replace.", skills: ["Modeling", "SQL", "Scenario forecasting", "Stakeholder comms"], target: false },
  { from: "Data Entry / Admin", to: "Operations Analyst / Process Designer", h: "The data flows now run themselves. Someone has to design and govern those flows.", p: "One of the largest declining categories globally (WEF), but ops-analyst and process-design roles are absorbing transfers. Domain knowledge of the original workflow is a real advantage.", skills: ["Process mapping", "RPA / workflow tools", "SQL", "Light analytics"], target: false },
  { from: "Truck Driver / Delivery", to: "Skilled Trades / Logistics Operations", h: "Driving is on the long horizon; specialized trades are not", p: "94% of U.S. construction firms cite labor shortages. Plumbing, electrical, HVAC, and skilled-trade apprenticeships have median pay rising faster than inflation, with near-zero AI exposure.", skills: ["Apprenticeship", "Licensure", "Specialized equipment", "Customer trust"], target: false },
  { from: "Anywhere", to: "Healthcare or Care Economy", h: "The single largest hiring sector of the decade", p: "BLS projects healthcare & social assistance as the largest absolute job-growth sector through 2034. Nurse practitioners alone are projected to grow ~46% by 2032. Hands-on care has the lowest AI exposure of any major sector.", skills: ["Nursing", "Allied health", "Mental-health counseling", "Caregiving / aged care"], target: false },
];

// --- Salary explorer copy (from ai-ml-career-hub.html) ---

export const SALARY_MAX = 80; // LPA — full-width of the range bar

export const ROLE_LABELS: Record<string, string> = {
  fresher: "a fresher AI/ML engineer",
  mid: "a mid-level AI/ML engineer",
  senior: "a senior AI/ML engineer",
};

export const SALARY_LEVERS: Record<string, string> = {
  fresher:
    "A strong GitHub portfolio beats a generic degree. Freshers with Python, PyTorch and 3 deployed projects negotiate the top end at product companies.",
  mid: "Production experience is the lever — live models with monitoring and retraining, not notebooks. MLOps + a cloud cert add a measurable bump.",
  senior:
    "LLM fine-tuning, RAG and LLMOps depth command a 20–40% premium over generalist ML. System-design capability puts you in the top band.",
};

export const EMPLOYER_SEGMENTS: { id: string; title: string; note: string }[] = [
  { id: "gcc", title: "Global Capability Centers", note: "Highest, most stable bands" },
  { id: "startup", title: "AI-first startups", note: "Equity upside, frontier work" },
  { id: "mumbai", title: "Mumbai fintech", note: "Your backyard — fraud & risk ML" },
];

export const SOURCES = [
  { org: "McKinsey Global Institute", title: "Agents, Robots and Us: Skill Partnerships in the Age of AI", date: "November 2025 · 57% U.S. task-hour automation potential, $2.9T value, 40% of jobs with high task exposure." },
  { org: "World Economic Forum", title: "The Future of Jobs Report 2025", date: "January 2025 · 1,000+ employers, 14M workers, 55 economies. Net +78M jobs by 2030." },
  { org: "U.S. Bureau of Labor Statistics", title: "Occupational Outlook Handbook · Employment Projections 2024–2034", date: "2025–2026 · BLS now explicitly models AI impact for legal, computer, business, and engineering occupations." },
  { org: "Goldman Sachs Research", title: "How Will AI Affect the Global Workforce", date: "Aug 2025, updated 2026 · 300M FTE global exposure; 6–7% transitory U.S. displacement." },
  { org: "Anthropic", title: "Economic Index Reports (V1 – V4)", date: "Dec 2024 – Mar 2026 · 35% of Claude.ai use in computer & mathematical tasks; 14% drop in young-worker job-finding." },
  { org: "OECD", title: "The Geography of Generative AI", date: "Nov 2024–2026 · Regional exposure analysis; widening urban-rural divide." },
  { org: "IMF", title: "Gen-AI: Artificial Intelligence and the Future of Work", date: "2024 · 40% global exposure; 60% in advanced economies; 26% in low-income economies." },
  { org: "Frey & Osborne (Oxford)", title: "The Future of Employment", date: "2013, updated 2023 · The foundational 47% U.S. occupation-level automation estimate." },
  { org: "Felten, Raj & Seamans", title: "Occupational, Industry & Geographic Exposure to AI", date: "Strategic Management Journal · The primary task-based AI-exposure index used by the OECD." },
  { org: "Microsoft Research", title: "AI Applicability Across Occupations · 2024–2025", date: "Real Bing Copilot usage data ranking 200+ occupations by AI applicability." },
  { org: "PwC", title: "Global AI Jobs Barometer 2025", date: "2025 · 56% wage premium for AI-skilled workers; AI-exposed roles growing 38% since 2019." },
];
