import { useState } from "react";
import { Briefcase, Command, Menu, Moon, Sparkles, Sun, Wrench, X } from "lucide-react";
import type { AudienceMode } from "../types";

interface NavbarProps {
  mode: AudienceMode;
  setMode: (m: AudienceMode) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  onOpenPalette: () => void;
  onOpenChat: () => void;
  onOpenResume: () => void;
}

const NAV_LINKS = [
  ["#projects", "Projects"],
  ["#architecture", "Architecture"],
  ["#services", "Services"],
  ["#skills", "Skills"],
  ["#experience", "Experience"],
  ["#contact", "Contact"],
] as const;

export function Navbar({ mode, setMode, dark, setDark, onOpenPalette, onOpenChat, onOpenResume }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 dark:border-zinc-800/70 bg-white/80 dark:bg-[#09090b]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 font-display text-sm font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 text-xs font-bold text-white shadow-sm">
            KP
          </span>
          <span className="hidden sm:inline">Kolla Prashanth</span>
        </a>

        <nav className="hidden items-center gap-5 text-xs font-medium text-zinc-600 dark:text-zinc-400 md:flex">
          {NAV_LINKS.map(([href, label]) => (
            <a key={href} href={href} className="hover:text-zinc-900 dark:hover:text-white transition">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-900 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setMode("recruiter")}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                mode === "recruiter"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              title="Tailor view for recruiters & hiring managers"
            >
              <Briefcase className="h-3 w-3" />
              <span className="hidden sm:inline">Hire Me</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("client")}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                mode === "client"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              title="Tailor view for freelance & service clients"
            >
              <Wrench className="h-3 w-3" />
              <span className="hidden sm:inline">Services</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:border-indigo-500/50 transition sm:flex"
            aria-label="Open command palette"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="font-mono text-[10px]">Ctrl+K</span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="hidden items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-emerald-500/50 transition md:inline-flex"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600/10 dark:bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600/20 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Ask AI</span>
          </button>

          <button
            type="button"
            onClick={() => setDark(!dark)}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-zinc-200/70 dark:border-zinc-800/70 bg-white/95 dark:bg-[#09090b]/95 px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-2 text-xs font-medium">
            {NAV_LINKS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-zinc-700 dark:text-zinc-300 hover:bg-indigo-500/10"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenResume();
              }}
              className="rounded-lg px-3 py-2 text-left text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
            >
              Resume (3 Layouts)
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
