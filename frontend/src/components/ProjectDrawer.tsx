import { ExternalLink, Github, X } from "lucide-react";
import type { ProjectItem } from "../types";

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenArchitecture: (key: string) => void;
}

function embedUrl(url: string): string | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const loom = url.match(/loom\.com\/share\/([\w-]+)/);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  if (url.includes("linkedin.com/embed/")) return url;
  const li = url.match(/urn:li:(?:activity|ugcPost|share):(\d+)/);
  if (li) return `https://www.linkedin.com/embed/feed/update/${li[0]}`;
  return null;
}

export function ProjectDrawer({ project, onClose, onOpenArchitecture }: ProjectDrawerProps) {
  if (!project) return null;
  const iframeSrc = embedUrl(project.video_url);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="h-full w-full max-w-xl overflow-y-auto border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded-md bg-indigo-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
              {project.category}
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold">{project.title}</h3>
            <p className="mt-1 font-mono text-xs text-zinc-500">{project.repo_name} · updated {project.updated_at}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close project details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {project.description || "Explore the source code and README details below."}
        </p>

        {project.metrics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.metrics.map((m) => (
              <span key={m} className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs text-emerald-600 dark:text-emerald-300">
                {m}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          {project.homepage && (
            <a
              href={project.homepage}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open Live Demo
            </a>
          )}
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-medium hover:border-indigo-500 transition"
          >
            <Github className="h-3.5 w-3.5" /> View Source
          </a>
          {project.architecture_key && (
            <button
              type="button"
              onClick={() => {
                onOpenArchitecture(project.architecture_key);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
            >
              View Architecture
            </button>
          )}
        </div>

        {project.video_url && (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-500">Demo Video</h4>
            <div className="mt-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-black">
              {iframeSrc ? (
                <iframe src={iframeSrc} title={project.title} className="aspect-video w-full" allowFullScreen />
              ) : (
                <video src={project.video_url} controls controlsList="nodownload" disablePictureInPicture preload="metadata" className="aspect-video w-full" />
              )}
            </div>
          </div>
        )}

        {project.highlights.length > 0 && (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-500">Engineering Highlights</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-500">Tech Stack</h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span key={s} className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 font-mono text-xs">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
