import { useEffect, useState } from "react";
import { Award, BadgeCheck, Briefcase, Download, ExternalLink, GraduationCap, Lock, ShieldCheck, X } from "lucide-react";
import type { Profile } from "../types";

interface ExperienceSectionProps {
  profile: Profile;
  onRequestVerification: () => void;
}

function isImageUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(webp|png|jpe?g)$/i.test(url);
}

export function ExperienceSection({ profile, onRequestVerification }: ExperienceSectionProps) {
  const [certPreview, setCertPreview] = useState<{ title: string; subtitle: string; url: string } | null>(null);

  useEffect(() => {
    if (!certPreview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCertPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certPreview]);

  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Career Path</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">Experience</h2>

          <div className="mt-7 space-y-5 border-l-2 border-zinc-200 dark:border-zinc-800 pl-5">
            {profile.experience.map((exp) => {
              const inlineImg = isImageUrl(exp.certificate_url);
              return (
                <div key={`${exp.company}-${exp.period}`} className="glass-panel relative rounded-2xl p-5">
                  <span className="absolute -left-[29px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-indigo-500 bg-white dark:bg-[#09090b]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-base font-bold">
                      <Briefcase className="h-4 w-4 text-indigo-500" />
                      {exp.role}
                    </h3>
                    <span className="font-mono text-[11px] text-zinc-500">{exp.period}</span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {exp.company} · {exp.location}
                    </p>
                    {exp.paid && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> Paid Internship
                      </span>
                    )}
                  </div>

                  {exp.focus_tags && exp.focus_tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {exp.focus_tags.map((tag) => {
                        const isFlutter = tag.toLowerCase().includes("flutter");
                        return (
                          <span
                            key={tag}
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                              isFlutter
                                ? "border border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300"
                                : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            {tag}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {exp.highlights.map((h) => (
                      <li key={h} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  {(exp.certificate_url || exp.docs_on_request) && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-200/70 dark:border-zinc-800/70 pt-3">
                      {exp.certificate_url &&
                        (inlineImg ? (
                          <button
                            type="button"
                            onClick={() =>
                              setCertPreview({
                                title: `${exp.role} — ${exp.company}`,
                                subtitle: exp.cert_label || exp.period,
                                url: exp.certificate_url!,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
                          >
                            <BadgeCheck className="h-3.5 w-3.5" />
                            View {exp.cert_label || "Certificate"}
                          </button>
                        ) : (
                          <a
                            href={exp.certificate_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
                          >
                            <BadgeCheck className="h-3.5 w-3.5" />
                            View {exp.cert_label || "Certificate"}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}

                      {exp.docs_on_request && (
                        <button
                          type="button"
                          onClick={onRequestVerification}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                        >
                          <Lock className="h-3 w-3" />
                          Offer / Proof on Request
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div id="publication" className="space-y-6 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Research</p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">IEEE Publication</h2>

            <div className="glass-panel mt-7 rounded-2xl border-indigo-500/30 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                  <Award className="h-3 w-3" /> IEEE Xplore Digital Library
                </div>
                {profile.publication.media_feature && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                    {profile.publication.media_feature}
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-display text-lg font-bold leading-snug">{profile.publication.title}</h3>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{profile.publication.venue}</p>
              <p className="mt-1 text-xs text-zinc-500">{profile.publication.context} · 97% real-time fatigue detection accuracy</p>
              <a
                href={profile.publication.url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
              >
                Read IEEE Paper <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 font-display text-xl font-bold">
              <GraduationCap className="h-5 w-5 text-emerald-500" /> Education
            </h3>
            <div className="mt-4 space-y-3">
              {profile.education.map((edu) => (
                <div key={edu.degree} className="glass-panel rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-sm font-semibold">{edu.degree}</p>
                    <span className="font-mono text-[11px] text-zinc-500">{edu.year}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{edu.institution}</p>
                  <p className="mt-1 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{edu.score}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {certPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setCertPreview(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-zinc-800 bg-[#0b0b0f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-5 py-3.5">
              <div>
                <p className="font-display text-sm font-semibold text-white">{certPreview.title}</p>
                <p className="font-mono text-[10px] text-zinc-400">{certPreview.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={certPreview.url}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" /> Save
                </a>
                <button
                  type="button"
                  onClick={() => setCertPreview(null)}
                  className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:bg-zinc-800"
                  aria-label="Close certificate preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex max-h-[80vh] items-center justify-center overflow-auto bg-zinc-950 p-4">
              <img
                src={certPreview.url}
                alt={certPreview.title}
                className="max-h-[75vh] w-auto rounded-lg object-contain shadow-xl"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
