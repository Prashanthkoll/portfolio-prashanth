export interface ArchNode {
  id: string;
  label: string;
  sub: string;
  detail: string;
  badge: string;
}

export interface ArchDiagram {
  key: string;
  title: string;
  subtitle: string;
  nodes: ArchNode[];
}

export const ARCHITECTURES: ArchDiagram[] = [
  {
    key: "deployment",
    title: "Live Reverse Proxy Stack",
    subtitle: "How this portfolio runs in production with zero-trust network isolation.",
    nodes: [
      { id: "edge", label: "HTTPS :443", sub: "TLS 1.2/1.3", detail: "Public traffic enters strictly via ports 80/443 with HTTP→HTTPS 301 redirect and Let's Encrypt certificates.", badge: "Edge" },
      { id: "nginx", label: "Nginx Proxy", sub: "Rate Limit & Headers", detail: "Terminates TLS, applies HSTS/CSP/X-Frame-Options, gzip, byte-range video caching, and disables buffering for SSE chat.", badge: "Proxy" },
      { id: "fe", label: "React SPA", sub: "Static Dist", detail: "Pre-built Vite + TypeScript static assets served with immutable cache headers for instant LCP.", badge: "Frontend" },
      { id: "api", label: "FastAPI", sub: "SSE + Validation", detail: "Async API on internal bridge network serving /api/portfolio, /api/chat (streaming), /api/contact & /api/health.", badge: "Backend" },
      { id: "store", label: "RAG + DB", sub: "Persistent Volumes", detail: "Hybrid entity-graph + chunk index for LightRAG retrieval and SQLite/PostgreSQL storage for contact leads.", badge: "Data" },
    ],
  },
  {
    key: "rag",
    title: "LightRAG Chatbot Pipeline",
    subtitle: "Grounded multi-hop retrieval over GitHub repos, resume, IEEE paper & services.",
    nodes: [
      { id: "q", label: "Visitor Query", sub: "Recruiter / Client", detail: "Validated for length and rate-limited at both Nginx and FastAPI layers; tagged with audience mode.", badge: "Input" },
      { id: "intent", label: "Guard & Intent", sub: "Anti-Injection", detail: "Separates untrusted query/README content from system rules and classifies hiring vs service vs general intent.", badge: "Security" },
      { id: "graph", label: "Entity Graph", sub: "Skill ↔ Repo Edges", detail: "Multi-hop entity lookup connects skills (e.g., JWT, Docker) across projects, experience, and services.", badge: "LightRAG" },
      { id: "bm25", label: "Chunk Ranker", sub: "Hybrid Score", detail: "Combines lexical BM25 scores with graph entity boosts to pull compact, verifiable evidence passages.", badge: "Retrieval" },
      { id: "llm", label: "Gemini / Fallback", sub: "SSE Citations", detail: "Streams grounded responses via Gemini Flash / OpenAI, with instant offline fallback and clickable citation chips.", badge: "Output" },
    ],
  },
  {
    key: "petcare",
    title: "PetCare Multi-Tenant SaaS",
    subtitle: "Per-company data isolation, scheduling engine, billing, Docker & CI/CD.",
    nodes: [
      { id: "client", label: "Web & Mobile", sub: "Tenant Subdomain", detail: "Customers, pet owners, and staff authenticate against tenant-scoped portals.", badge: "Client" },
      { id: "auth", label: "JWT + Social", sub: "RBAC Guard", detail: "Verifies JWT/social tokens and enforces company-level tenant context on every request.", badge: "Auth" },
      { id: "drf", label: "Django + DRF", sub: "Core Services", detail: "Service catalog, booking & scheduling engine, employee management, pet profiles, and billing modules.", badge: "API" },
      { id: "pg", label: "PostgreSQL", sub: "Isolated Schemas", detail: "Strong relational integrity ensuring strict per-company data isolation.", badge: "Database" },
      { id: "ci", label: "Docker + CI/CD", sub: "Automated Pipeline", detail: "Containerized runtime with automated test, build, and deployment pipeline.", badge: "DevOps" },
    ],
  },
  {
    key: "ecopacha",
    title: "EcoPacha OTP & Approvals",
    subtitle: "Multi-role Flutter + Django auth, Redis OTP cache, ID proof lock & active-order guards.",
    nodes: [
      { id: "flutter", label: "Flutter App", sub: "sms_autofill + Stitch UI", detail: "Primary Fast2SMS OTP + password login with Android sms_autofill auto-submit, keyboard polish & clean error separation.", badge: "Mobile" },
      { id: "redis", label: "Redis DB 2", sub: "Isolated OTP Cache", detail: "Stores OTP codes in an isolated Redis DB with expiry & rate limiting, keeping auth fast and decoupled from primary DB.", badge: "Cache" },
      { id: "roles", label: "Multi-Role Auth", sub: "user / deliveryuser", detail: "Strict role isolation with separate is_delivery_blocked flag (migration 0040) and isolated Customer self-deletion.", badge: "Security" },
      { id: "idlock", label: "ID Proof Lock", sub: "Verified Docs", detail: "Locks verified Driving License/ID proofs with in-app preview while letting Admin upload/replace in DeliveryApprovals.", badge: "Compliance" },
      { id: "guard", label: "Order Guards", sub: "Admin Approvals", detail: "In-flight active-order checks prevent accidental blocking or hard-deleting partners mid-delivery; instant Order Details via select_related/prefetch_related.", badge: "Reliability" },
    ],
  },
  {
    key: "safeguarding",
    title: "Safeguarding Journeys (IEEE)",
    subtitle: "Embedded driver-monitoring pipeline achieving 97% fatigue detection accuracy.",
    nodes: [
      { id: "cam", label: "Camera + Sensors", sub: "Alcohol & GPS", detail: "Captures real-time driver video feed alongside alcohol sensor readings and live GPS coordinates.", badge: "Sensors" },
      { id: "pi", label: "Raspberry Pi", sub: "Edge Compute", detail: "Runs low-latency embedded inference directly in the vehicle without cloud dependency.", badge: "Hardware" },
      { id: "cv", label: "OpenCV Pipeline", sub: "Face & Fatigue", detail: "Performs facial recognition and real-time eye/fatigue tracking at 97% detection accuracy.", badge: "Vision" },
      { id: "fuse", label: "Safety Fusion", sub: "Multi-Signal Logic", detail: "Combines drowsiness, alcohol threshold, and location signals into unified alert decisions.", badge: "Engine" },
      { id: "alert", label: "Alert & IEEE", sub: "Doc 10561317", detail: "Triggers immediate safety warnings with GPS location; published in IEEE Xplore Digital Library.", badge: "Published" },
    ],
  },
];
