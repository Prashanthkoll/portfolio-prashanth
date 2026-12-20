import rawProfile from "../../../data/profile.json";
import rawProjects from "../../../data/projects.json";
import rawServices from "../../../data/services.json";
import rawVideos from "../../../data/videos.json";
import type { PortfolioBundle, ProcessStep, Profile, ProjectItem, ServiceItem, VideoItem } from "../types";

const sanitizedProfile: Profile = {
  ...(rawProfile as Profile),
  phone: (rawProfile as Profile).show_phone_publicly ? (rawProfile as Profile).phone : "",
};

export const SERVICES: ServiceItem[] = rawServices.services as ServiceItem[];
export const PROCESS_STEPS: ProcessStep[] = rawServices.process_steps as ProcessStep[];

export const fallbackPortfolio: PortfolioBundle = {
  profile: sanitizedProfile,
  projects_meta: {
    username: rawProjects.username,
    synced_at: rawProjects.synced_at,
    github_repo_count: (rawProjects as { github_repo_count?: number }).github_repo_count ?? rawProjects.total_repos,
    total_repos: rawProjects.total_repos,
  },
  projects: rawProjects.projects as ProjectItem[],
  videos: (rawVideos.videos as VideoItem[]).filter((v) => v.published),
  services: SERVICES,
  process_steps: PROCESS_STEPS,
  services_md: "",
};
