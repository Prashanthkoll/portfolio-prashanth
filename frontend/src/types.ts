export type AudienceMode = "recruiter" | "client";

export interface Profile {
  name: string;
  headline: string;
  subheadline: string;
  location: string;
  availability: string;
  immediate_joiner?: boolean;
  resume_url?: string;
  email: string;
  phone?: string;
  show_phone_publicly?: boolean;
  avatar: string;
  links: {
    portfolio?: string;
    github: string;
    linkedin: string;
    ieee_publication: string;
  };
  github_username: string;
  summary: string;
  skills: Record<string, string[]>;
  experience: ExperienceItem[];
  publication: {
    title: string;
    venue: string;
    context: string;
    media_feature?: string;
    newspaper_url?: string;
    url: string;
  };
  education: EducationItem[];
  certifications?: CertificationItem[];
  verification_note?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  last_working_day?: string;
  certificate_url?: string;
  cert_label?: string;
  paid?: boolean;
  docs_on_request?: boolean;
  focus_tags?: string[];
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  score: string;
  year: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
  type: string;
  certificate_url?: string;
}

export interface ProjectItem {
  id: string;
  repo_name: string;
  title: string;
  description: string;
  category: string;
  featured: boolean;
  language: string;
  topics: string[];
  stack: string[];
  stars: number;
  forks: number;
  url: string;
  homepage: string;
  video_url: string;
  highlights: string[];
  metrics: string[];
  architecture_key: string;
  updated_at: string;
  readme_excerpt: string;
  private_or_external?: boolean;
}

export interface VideoItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  url: string;
  poster: string;
  related_skills: string[];
  description: string;
  published: boolean;
}

export interface ServiceItem {
  id: string;
  key: string;
  title: string;
  tagline: string;
  deliverables: string[];
  stack: string[];
  accent: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  detail: string;
}

export interface PortfolioBundle {
  version?: string;
  profile: Profile;
  projects_meta: {
    username: string;
    synced_at: string;
    github_repo_count: number;
    total_repos: number;
  };
  projects: ProjectItem[];
  videos: VideoItem[];
  services?: ServiceItem[];
  process_steps?: ProcessStep[];
  services_md: string;
}

export interface HealthStatus {
  status: string;
  env: string;
  llm_provider: string;
  rag: {
    mode: string;
    chunks: number;
    entities: number;
    persisted_index: boolean;
  };
  github_synced_at: string;
  total_projects: number;
}

export interface ChatCitation {
  id: string;
  kind: string;
  title: string;
  url: string;
  section: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
  intent?: "hiring" | "services" | "general";
  provider?: string;
}
