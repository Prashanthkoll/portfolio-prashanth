import { useEffect, useState } from "react";
import { Film, Play, Sparkles, X } from "lucide-react";
import type { VideoItem } from "../types";

interface VideosSectionProps {
  videos: VideoItem[];
  onOpenChat: () => void;
}

function getEmbed(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1`;
  const loom = url.match(/loom\.com\/share\/([\w-]+)/);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  if (url.includes("linkedin.com/embed/")) return url;
  const li = url.match(/urn:li:(?:activity|ugcPost|share):(\d+)/);
  if (li) return `https://www.linkedin.com/embed/feed/update/${li[0]}`;
  return null;
}

function sourceBadge(url: string): string {
  if (url.includes("drive.google.com")) return "Drive Video";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
  if (url.includes("loom.com")) return "Loom";
  if (url.includes("linkedin.com")) return "LinkedIn";
  return "HD MP4";
}

export function VideosSection({ videos, onOpenChat }: VideosSectionProps) {
  const [active, setActive] = useState<VideoItem | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const activeEmbed = active ? getEmbed(active.url) : null;

  return (
    <section id="videos" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Visual Proof</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Demo Videos &amp; Skill Walkthroughs
          </h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            Click any card to watch in full theater view.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenChat}
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <Sparkles className="h-3.5 w-3.5" /> Ask AI for a project walkthrough
        </button>
      </div>

      {videos.length > 0 ? (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => {
            const isLocalMp4 = !getEmbed(v.url);
            return (
              <article
                key={v.id}
                onClick={() => setActive(v)}
                className="glass-panel group flex cursor-pointer flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:border-indigo-500/50"
              >
                {/* Unified cinematic preview frame across ALL video types */}
                <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-zinc-900 via-indigo-950/70 to-zinc-900">
                  {v.poster ? (
                    <img src={v.poster} alt={v.title} className="h-full w-full object-cover opacity-85 transition group-hover:scale-105" />
                  ) : isLocalMp4 ? (
                    <video
                      src={`${v.url}#t=1`}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover opacity-80 transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-arch-grid text-zinc-400">
                      <Film className="h-10 w-10 text-indigo-400/50" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-md bg-black/60 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-300 backdrop-blur-md">
                      {v.category}
                    </span>
                    <span className="rounded-md bg-black/60 px-2 py-0.5 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
                      {sourceBadge(v.url)}
                    </span>
                  </div>

                  {v.duration && (
                    <span className="absolute bottom-3 right-3 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">
                      {v.duration}
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label={`Play ${v.title}`}
                    className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-zinc-950 shadow-xl transition group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-base font-semibold leading-snug group-hover:text-indigo-500 transition">
                      {v.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {v.description}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
                    {v.related_skills.slice(0, 3).map((s) => (
                      <span key={s} className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel mt-7 rounded-3xl p-8 text-center text-sm text-zinc-500">
          Demo videos coming soon — ask Prashanth AI for a walkthrough.
        </div>
      )}

      {/* Unified Theater Player Modal */}
      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-zinc-800 bg-[#0b0b0f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-5 py-3.5">
              <div>
                <p className="font-display text-sm font-semibold text-white">{active.title}</p>
                <p className="font-mono text-[10px] text-zinc-400">
                  {active.category} · {sourceBadge(active.url)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:bg-zinc-800"
                aria-label="Close video player"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {activeEmbed ? (
                <iframe
                  src={activeEmbed}
                  title={active.title}
                  className="h-full w-full"
                  allow="autoplay; fullscreen; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <video
                  src={active.url}
                  controls
                  controlsList="nodownload"
                  disablePictureInPicture
                  autoPlay
                  playsInline
                  className="h-full w-full"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
