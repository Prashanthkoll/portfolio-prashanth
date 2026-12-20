import { useEffect, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { ProjectItem } from "../types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  onSelectProject: (p: ProjectItem) => void;
  onOpenChat: () => void;
  onOpenResume: () => void;
  onJumpContact: (tab: "hiring" | "service") => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  onSelectProject,
  onOpenChat,
  onOpenResume,
  onJumpContact,
}: CommandPaletteProps) {
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const actions = [
    { id: "act-chat", label: "Open Prashanth AI (LightRAG)", run: onOpenChat },
    { id: "act-resume", label: "Open Resume Hub (3 Printable A4 Layouts)", run: onOpenResume },
    { id: "act-hire", label: "Contact for Full-Time Role", run: () => onJumpContact("hiring") },
    { id: "act-svc", label: "Request Frontend / Backend / Deploy Quote", run: () => onJumpContact("service") },
    { id: "act-arch", label: "Inspect Live Reverse Proxy Architecture", run: () => document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" }) },
    { id: "act-pub", label: "Jump to IEEE Xplore Publication", run: () => document.getElementById("publication")?.scrollIntoView({ behavior: "smooth" }) },
  ];

  const ql = q.toLowerCase();
  const matchedActions = actions.filter((a) => a.label.toLowerCase().includes(ql));
  const matchedProjects = projects
    .filter((p) => p.category !== "Profile" && `${p.title} ${p.stack.join(" ")}`.toLowerCase().includes(ql))
    .slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0e0e12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to project, architecture, AI chat, or contact..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close command palette">
            <X className="h-4 w-4 text-zinc-400" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 text-xs">
          {matchedActions.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 font-mono text-[10px] uppercase text-zinc-500">Quick Actions</p>
              {matchedActions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    a.run();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-indigo-500/10"
                >
                  <span>{a.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                </button>
              ))}
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <p className="px-2 py-1 font-mono text-[10px] uppercase text-zinc-500">Projects</p>
              {matchedProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(p);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-indigo-500/10"
                >
                  <span className="truncate">{p.title}</span>
                  <span className="ml-2 shrink-0 font-mono text-[10px] text-zinc-500">{p.category}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
