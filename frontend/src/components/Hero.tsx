import { motion } from "framer-motion";
import { ArrowRight, Download, ExternalLink, Github, Linkedin, MapPin, Sparkles } from "lucide-react";
import type { AudienceMode, Profile } from "../types";

interface HeroProps {
  profile: Profile;
  mode: AudienceMode;
  totalProjects: number;
  githubRepos: number;
  liveProjects: number;
  onOpenChat: () => void;
  onOpenResume: () => void;
  onJumpContact: (tab: "hiring" | "service") => void;
}

export function Hero({ profile, mode, totalProjects, githubRepos, liveProjects, onOpenChat, onOpenResume, onJumpContact }: HeroProps) {
  const isRecruiter = mode === "recruiter";

  const metrics = [
    { label: "Paid Internships", value: "2" },
    { label: "Synced Projects", value: `${totalProjects}` },
    { label: "GitHub Public Repos", value: `${githubRepos}+` },
    { label: "Live Deployed Apps", value: `${liveProjects}` },
  ];

  return (
    <section id="top" className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pt-16">
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-20 -left-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative grid items-center gap-10 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-8"
        >
          <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {isRecruiter
                ? profile.immediate_joiner
                  ? "Immediate Joiner · Open to Full-Time Roles"
                  : "Open to Full-Time SDE / AI Roles"
                : "Available for Web, Mobile & Deployment"}
            </span>
            <span className="text-zinc-400 dark:text-zinc-500">·</span>
            <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
              <MapPin className="h-3 w-3" /> {profile.location}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
            {isRecruiter ? (
              <>
                Building <span className="gradient-text">Web, Mobile &amp; AI Products</span> for production.
              </>
            ) : (
              <>
                From <span className="gradient-text">React, Flutter &amp; Django</span> to Production Launch.
              </>
            )}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
            {isRecruiter ? (
              <>
                I&apos;m <strong className="text-zinc-900 dark:text-white">{profile.name}</strong> — Full-Stack, Mobile &amp; AI Engineer specializing in Python, Django, React, <strong className="text-zinc-900 dark:text-white">Flutter (Android)</strong>, PostgreSQL, Redis, and LightRAG pipelines. Published IEEE researcher.
              </>
            ) : (
              <>
                Need a modern web app, <strong className="text-zinc-900 dark:text-white">Flutter Android app</strong>, secure REST API, AI RAG chatbot, or Docker + Nginx reverse-proxy launch? I engineer, test, and deploy end-to-end.
              </>
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpContact(isRecruiter ? "hiring" : "service")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 ${
                isRecruiter
                  ? "bg-indigo-600 shadow-indigo-500/25 hover:bg-indigo-500"
                  : "bg-emerald-600 shadow-emerald-500/25 hover:bg-emerald-500"
              }`}
            >
              {isRecruiter ? "Hire for a Role" : "Request a Service Quote"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/70 px-5 py-3 text-sm font-medium hover:border-emerald-500/60 transition"
            >
              <Download className="h-4 w-4" />
              {isRecruiter ? "Resume (3 Layouts)" : "Download Resume"}
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
            >
              <Sparkles className="h-4 w-4" />
              Ask LightRAG AI
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-white transition">
              <Github className="h-4 w-4" /> github.com/Prashanthkoll
            </a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-white transition">
              <Linkedin className="h-4 w-4" /> linkedin.com/in/kolla-prashanth
            </a>
            <a href={profile.links.ieee_publication} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 hover:underline">
              <ExternalLink className="h-3.5 w-3.5" /> IEEE Xplore Paper
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-4"
        >
          <div className="glass-panel relative mx-auto max-w-xs rounded-3xl p-4 shadow-2xl">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-indigo-500/10 to-emerald-500/10">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="aspect-square w-full object-cover object-top"
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="font-display text-base font-semibold">{profile.name}</p>
                <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">Web · Flutter · Django · RAG</p>
              </div>
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-1 font-mono text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                IEEE Author
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="glass-panel rounded-2xl p-4">
            <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{m.value}</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{m.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
