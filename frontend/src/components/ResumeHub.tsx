import { useEffect, useState } from "react";
import { Printer, X } from "lucide-react";
import type { Profile, ProjectItem } from "../types";
import { ResumeDocument, type ResumeLayoutId } from "./ResumeLayouts";

interface ResumeHubProps {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  projects: ProjectItem[];
}

const LAYOUTS: { id: ResumeLayoutId; label: string; hint: string }[] = [
  { id: "fullstack", label: "ATS Full-Stack & Mobile", hint: "Best for Workday, Naukri & SDE portals" },
  { id: "ai", label: "AI & RAG Engineer", hint: "Leads with LightRAG, pgvector & IEEE 97%" },
  { id: "modern", label: "Modern Two-Column", hint: "Best for startups, founders & clients" },
];

export function ResumeHub({ open, onClose, profile, projects }: ResumeHubProps) {
  const [layout, setLayout] = useState<ResumeLayoutId>("fullstack");
  const [localPhone, setLocalPhone] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="resume-hub-overlay fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm">
      {/* Toolbar (hidden when printing!) */}
      <div className="print:hidden border-b border-zinc-800 bg-[#0b0b0f] px-4 py-3 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLayout(l.id)}
                title={l.hint}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  layout === l.id
                    ? "bg-indigo-600 text-white"
                    : "border border-zinc-700 text-zinc-300 hover:border-indigo-500"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              value={localPhone}
              onChange={(e) => setLocalPhone(e.target.value)}
              placeholder="Optional phone (local PDF only)"
              className="w-52 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition"
            >
              <Printer className="h-3.5 w-3.5" /> Save / Print PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:bg-zinc-800"
              aria-label="Close Resume Hub"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="mx-auto mt-1.5 max-w-5xl font-mono text-[10px] text-zinc-400">
          Live-generated from your portfolio data · Optional phone stays strictly in your browser and is never saved or uploaded.
        </p>
      </div>

      {/* Printable A4 Sheet */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 print:overflow-visible print:p-0">
        <ResumeDocument
          profile={profile}
          projects={projects}
          localPhone={localPhone}
          layout={layout}
        />
      </div>
    </div>
  );
}
