import { useMemo, useState } from "react";
import { ExternalLink, Filter, Github, Search, Star, X } from "lucide-react";
import type { ProjectItem } from "../types";

interface ProjectsSectionProps {
  projects: ProjectItem[];
  selectedSkill: string;
  onClearSkill: () => void;
  onSelectProject: (p: ProjectItem) => void;
  syncedAt: string;
}

const CATEGORIES = ["Featured", "All", "Full-Stack", "Backend", "Frontend", "Embedded/CV", "AI & Data", "Practice"];

export function ProjectsSection({
  projects,
  selectedSkill,
  onClearSkill,
  onSelectProject,
  syncedAt,
}: ProjectsSectionProps) {
  const [category, setCategory] = useState("Featured");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (p.category === "Profile" && category !== "All") return false;
      if (selectedSkill) {
        const hay = `${p.title} ${p.description} ${p.stack.join(" ")} ${p.readme_excerpt} ${p.language}`.toLowerCase();
        const needle = selectedSkill.toLowerCase().split(" (")[0];
        if (!hay.includes(needle)) return false;
      } else if (category === "Featured") {
        if (!p.featured) return false;
      } else if (category !== "All" && p.category !== category) {
        return false;
      }
      if (q) {
        const blob = `${p.title} ${p.repo_name} ${p.description} ${p.stack.join(" ")} ${p.language}`.toLowerCase();
        return blob.includes(q);
      }
      return true;
    });
  }, [projects, category, query, selectedSkill]);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400">GitHub Explorer</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Projects &amp; Live Builds
          </h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            All public repos synced from <span className="font-mono">github.com/Prashanthkoll</span> plus flagship resume systems.
            {syncedAt && <span className="ml-1 font-mono text-[11px] text-zinc-500">(synced {syncedAt.slice(0, 10)})</span>}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search repos, stack..."
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {selectedSkill ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
            <Filter className="h-3.5 w-3.5" />
            Filtered by skill: <strong>{selectedSkill}</strong>
            <button type="button" onClick={onClearSkill} aria-label="Clear skill filter">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-indigo-500/50"
              }`}
            >
              {cat}
              {cat === "All" && <span className="ml-1 opacity-60">({projects.length})</span>}
            </button>
          ))
        )}
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <article
            key={p.id}
            onClick={() => onSelectProject(p)}
            className="glass-panel group flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-indigo-500/50"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                  {p.category}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                  {p.featured && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
                      Featured
                    </span>
                  )}
                  {p.stars >= 5 && (
                    <span className="inline-flex items-center gap-0.5">
                      <Star className="h-3 w-3 text-amber-400" /> {p.stars}
                    </span>
                  )}
                </div>
              </div>

              <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-indigo-500 transition">
                {p.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {p.description || p.readme_excerpt || `Repository ${p.repo_name} built with ${p.language || "modern web tools"}.`}
              </p>

              {p.metrics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.metrics.map((m) => (
                    <span key={m} className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-zinc-200/70 dark:border-zinc-800/70 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {p.stack.slice(0, 4).map((s) => (
                  <span key={s} className="rounded bg-zinc-100 dark:bg-zinc-800/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:text-zinc-300">
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-mono text-[10px] text-zinc-400">{p.updated_at}</span>
                <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                  {p.homepage && (
                    <a href={p.homepage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
                      <ExternalLink className="h-3 w-3" /> Live
                    </a>
                  )}
                  <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
                    <Github className="h-3.5 w-3.5" /> Code
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-panel mt-6 rounded-2xl p-8 text-center text-sm text-zinc-500">
          No projects match your current filter.
        </div>
      )}
    </section>
  );
}
