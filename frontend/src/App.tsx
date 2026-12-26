import { useEffect, useState } from "react";
import { AdminPanel } from "./components/AdminPanel";
import { ArchitectureInspector } from "./components/ArchitectureInspector";
import { ChatbotWidget } from "./components/ChatbotWidget";
import { CommandPalette } from "./components/CommandPalette";
import { ContactSection } from "./components/ContactSection";
import { CredentialsSection } from "./components/CredentialsSection";
import { ExperienceSection } from "./components/ExperienceSection";
import { Hero } from "./components/Hero";
import { ImpactHighlights } from "./components/ImpactHighlights";
import { Navbar } from "./components/Navbar";
import { ProjectDrawer } from "./components/ProjectDrawer";
import { ProjectsSection } from "./components/ProjectsSection";
import { ResumeHub } from "./components/ResumeHub";
import { ServicesSection } from "./components/ServicesSection";
import { SkillsSection } from "./components/SkillsSection";
import { VideosSection } from "./components/VideosSection";
import { fallbackPortfolio } from "./data/fallback";
import type { AudienceMode, HealthStatus, PortfolioBundle, ProjectItem } from "./types";

export default function App() {
  const [bundle, setBundle] = useState<PortfolioBundle>(fallbackPortfolio);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [mode, setMode] = useState<AudienceMode>("recruiter");
  const [dark, setDark] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [archKey, setArchKey] = useState("deployment");
  const [contactTab, setContactTab] = useState<"hiring" | "service" | "general">("hiring");
  const [preselectedServices, setPreselectedServices] = useState<string[]>([]);
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname === "/admin" || window.location.hash === "#admin",
  );

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(window.location.pathname === "/admin" || window.location.hash === "#admin");
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const refresh = () => {
      fetch("/api/portfolio", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.profile) setBundle(data);
        })
        .catch(() => {});

      fetch("/api/health", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.status === "ok") setHealth(data);
        })
        .catch(() => {});
    };

    refresh();

    // Subscribe to live SSE updates so edits in data/ reflect immediately without page reload
    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/events");
      es.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === "updated") refresh();
        } catch {
          // ignore keepalive / malformed chunk
        }
      };
    } catch {
      es = null;
    }

    return () => {
      es?.close();
    };
  }, []);

  const jumpContact = (tab: "hiring" | "service") => {
    setContactTab(tab);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const requestService = (serviceKey: string) => {
    setMode("client");
    setContactTab("service");
    setPreselectedServices((prev) => (prev.includes(serviceKey) ? prev : [...prev, serviceKey]));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const openProjectById = (id: string) => {
    const found = bundle.projects.find((p) => p.id === id);
    if (found) setSelectedProject(found);
  };

  if (isAdminRoute) {
    return (
      <AdminPanel
        onExit={() => {
          window.history.pushState({}, "", "/");
          setIsAdminRoute(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-arch-grid">
      <Navbar
        mode={mode}
        setMode={setMode}
        dark={dark}
        setDark={setDark}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main>
        <Hero
          profile={bundle.profile}
          mode={mode}
          totalProjects={bundle.projects_meta.total_repos}
          githubRepos={bundle.projects_meta.github_repo_count}
          liveProjects={
            bundle.projects.filter((p) => Boolean(p.homepage) && !p.homepage.includes("ieeexplore.org")).length
          }
          onOpenChat={() => setChatOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
          onJumpContact={jumpContact}
        />

        <ImpactHighlights
          onOpenArchitecture={setArchKey}
          onOpenChat={() => setChatOpen(true)}
        />

        <ProjectsSection
          projects={bundle.projects}
          selectedSkill={selectedSkill}
          onClearSkill={() => setSelectedSkill("")}
          onSelectProject={setSelectedProject}
          syncedAt={bundle.projects_meta.synced_at}
        />

        <ArchitectureInspector activeKey={archKey} setActiveKey={setArchKey} />

        <ServicesSection
          services={bundle.services}
          processSteps={bundle.process_steps}
          onRequestService={requestService}
        />

        <VideosSection videos={bundle.videos} onOpenChat={() => setChatOpen(true)} />

        <SkillsSection
          skills={bundle.profile.skills}
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
        />

        <ExperienceSection
          profile={bundle.profile}
          onRequestVerification={() => jumpContact("hiring")}
        />

        <CredentialsSection
          certifications={bundle.profile.certifications ?? []}
          verificationNote={bundle.profile.verification_note}
          onRequestVerification={() => jumpContact("hiring")}
        />

        <ContactSection
          profile={bundle.profile}
          activeTab={contactTab}
          setActiveTab={setContactTab}
          preselectedServices={preselectedServices}
          setPreselectedServices={setPreselectedServices}
        />
      </main>

      <footer className="border-t border-zinc-200/70 dark:border-zinc-800/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {bundle.profile.name}. Built with React, FastAPI, LightRAG &amp; Nginx Reverse Proxy.</p>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 px-2.5 py-1">
              <span className={`h-1.5 w-1.5 rounded-full ${health ? "bg-emerald-400" : "bg-amber-400"}`} />
              {health ? `API OK · ${health.rag.chunks} chunks · ${health.rag.entities} entities` : "Static Preview Mode"}
            </span>
          </div>
        </div>
      </footer>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenArchitecture={(k) => {
          setArchKey(k);
          document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={bundle.projects}
        onSelectProject={setSelectedProject}
        onOpenChat={() => setChatOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
        onJumpContact={jumpContact}
      />

      <ResumeHub
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        profile={bundle.profile}
        projects={bundle.projects}
      />

      <ChatbotWidget
        open={chatOpen}
        setOpen={setChatOpen}
        mode={mode}
        onJumpContact={jumpContact}
        onOpenProjectById={openProjectById}
      />
    </div>
  );
}
