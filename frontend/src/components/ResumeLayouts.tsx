import type { Profile, ProjectItem } from "../types";

export type ResumeLayoutId = "fullstack" | "ai" | "modern";

interface LayoutProps {
  profile: Profile;
  projects: ProjectItem[];
  localPhone: string;
  layout: ResumeLayoutId;
}

function contactLine(profile: Profile, localPhone: string): string {
  const parts = [profile.location, profile.email];
  if (localPhone.trim()) parts.push(localPhone.trim());
  const site = (profile.links.portfolio || "https://portfolio-prashanth-weld.vercel.app").replace(/^https?:\/\//, "");
  parts.push(site, "linkedin.com/in/kolla-prashanth", "github.com/Prashanthkoll");
  return parts.join("  |  ");
}

function pickProjects(projects: ProjectItem[], layout: ResumeLayoutId): ProjectItem[] {
  const preferred =
    layout === "ai"
      ? ["safeguarding-journeys", "petcare-saas", "pubmed-paper-fetcher", "xlchess_hero"]
      : ["petcare-saas", "habot-booking-api", "shopesphere_django", "appreward", "djangofitness_api"];
  const picked: ProjectItem[] = [];
  for (const id of preferred) {
    const found = projects.find((p) => p.id === id);
    if (found) picked.push(found);
  }
  return picked.slice(0, layout === "ai" ? 4 : 3);
}

function orderedSkills(profile: Profile, layout: ResumeLayoutId): [string, string[]][] {
  const entries = Object.entries(profile.skills);
  if (layout === "ai") {
    return entries.sort(([a], [b]) => (a === "AI / LLM" ? -1 : b === "AI / LLM" ? 1 : a === "Databases" ? -1 : b === "Databases" ? 1 : 0));
  }
  return entries;
}

function SectionHeading({ title, accent }: { title: string; accent: string }) {
  return (
    <h2 className={`mb-1.5 border-b pb-0.5 text-[11px] font-bold uppercase tracking-wider ${accent}`}>
      {title}
    </h2>
  );
}

export function ResumeDocument({ profile, projects, localPhone, layout }: LayoutProps) {
  const selectedProjects = pickProjects(projects, layout);
  const skills = orderedSkills(profile, layout);
  const isAi = layout === "ai";
  const accent = isAi ? "border-indigo-700 text-indigo-800" : "border-zinc-800 text-zinc-900";

  if (layout === "modern") {
    return (
      <div className="resume-sheet mx-auto grid w-full max-w-[794px] grid-cols-12 bg-white text-[10.5px] leading-[1.4] text-zinc-900 shadow-xl">
        {/* Sidebar */}
        <aside className="col-span-4 bg-slate-900 p-6 text-slate-100">
          <h1 className="font-display text-xl font-bold leading-tight text-white">{profile.name}</h1>
          <p className="mt-1 text-[10px] font-medium text-indigo-300">
            Full-Stack · Flutter · AI / RAG
          </p>

          <div className="mt-4 space-y-1 text-[9.5px] text-slate-300 break-all">
            <p>{profile.location}</p>
            <p>{profile.email}</p>
            {localPhone.trim() && <p>{localPhone.trim()}</p>}
            <p>{(profile.links.portfolio || "https://portfolio-prashanth-weld.vercel.app").replace(/^https?:\/\//, "")}</p>
            <p>linkedin.com/in/kolla-prashanth</p>
            <p>github.com/Prashanthkoll</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-white/10 p-2">
              <p className="text-sm font-bold text-white">2</p>
              <p className="text-[8.5px] text-slate-300">Paid Interns</p>
            </div>
            <div className="rounded-lg bg-white/10 p-2">
              <p className="text-sm font-bold text-emerald-300">97%</p>
              <p className="text-[8.5px] text-slate-300">CV Accuracy</p>
            </div>
          </div>

          <div className="mt-5">
            <h2 className="border-b border-white/20 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-indigo-300">
              Skills
            </h2>
            <div className="mt-2 space-y-2 text-[9px]">
              {skills.slice(0, 6).map(([grp, list]) => (
                <div key={grp}>
                  <p className="font-semibold text-white">{grp}</p>
                  <p className="text-slate-300">{list.join(", ")}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <h2 className="border-b border-white/20 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-indigo-300">
              Services
            </h2>
            <ul className="mt-1.5 space-y-0.5 text-[9px] text-slate-300">
              <li>• React &amp; Flutter App Dev</li>
              <li>• Django / DRF / FastAPI APIs</li>
              <li>• LightRAG &amp; pgvector Chatbots</li>
              <li>• Docker, Nginx &amp; CI/CD</li>
            </ul>
          </div>

          {profile.certifications && profile.certifications.length > 0 && (
            <div className="mt-5">
              <h2 className="border-b border-white/20 pb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-indigo-300">
                Certifications
              </h2>
              <ul className="mt-1.5 space-y-1 text-[8.8px] text-slate-300">
                {profile.certifications.slice(0, 4).map((c) => (
                  <li key={c.title}>
                    <span className="font-medium text-white">{c.title}</span> ({c.year})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Main Column */}
        <main className="col-span-8 p-6 space-y-4">
          <section>
            <SectionHeading title="Profile" accent="border-indigo-600 text-indigo-800" />
            <p className="text-[10px] text-zinc-700">{profile.summary}</p>
          </section>

          <section>
            <SectionHeading title="Experience" accent="border-indigo-600 text-indigo-800" />
            <div className="space-y-2.5">
              {profile.experience.map((exp) => (
                <div key={`${exp.company}-${exp.period}`}>
                  <div className="flex justify-between gap-2 font-bold text-zinc-900">
                    <span>{exp.role} — <span className="font-semibold text-indigo-700">{exp.company}</span></span>
                    <span className="shrink-0 text-[9.5px] font-medium text-zinc-500">{exp.period}</span>
                  </div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[9.5px] text-zinc-700">
                    {exp.highlights.slice(0, 3).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Selected Projects" accent="border-indigo-600 text-indigo-800" />
            <div className="space-y-2">
              {selectedProjects.map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between gap-2 font-bold">
                    <span>{p.title}</span>
                    <span className="shrink-0 text-[9px] font-normal text-zinc-500">{p.stack.slice(0, 4).join(", ")}</span>
                  </div>
                  <p className="text-[9.5px] text-zinc-700">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Publication" accent="border-indigo-600 text-indigo-800" />
            <p className="text-[9.5px]">
              <strong>{profile.publication.title}</strong> — {profile.publication.venue} ({profile.publication.media_feature || "Published"}). {profile.publication.url.replace("https://", "")}
            </p>
          </section>

          <section>
            <SectionHeading title="Education" accent="border-indigo-600 text-indigo-800" />
            {profile.education.map((e) => (
              <div key={e.degree} className="flex justify-between text-[9.5px]">
                <span><strong>{e.degree}</strong> — {e.institution} ({e.score})</span>
                <span className="text-zinc-500">{e.year}</span>
              </div>
            ))}
          </section>
        </main>
      </div>
    );
  }

  // ATS Classic (Full-Stack & Mobile) + AI & RAG Engineer single-column layouts
  return (
    <div className="resume-sheet mx-auto w-full max-w-[794px] bg-white px-9 py-7 text-[10.5px] leading-[1.38] text-zinc-900 shadow-xl">
      <header className="text-center">
        <h1 className={`font-display text-2xl font-bold tracking-wide ${isAi ? "text-indigo-900" : "text-zinc-900"}`}>
          {profile.name.toUpperCase()}
        </h1>
        <p className={`mt-0.5 text-[11px] font-semibold ${isAi ? "text-indigo-700" : "text-zinc-700"}`}>
          {isAi
            ? "AI & RAG Engineer | Full-Stack Developer (Python / LightRAG / pgvector / Gemini / Django)"
            : "Software Developer | Full-Stack & Mobile Engineer (Python / Django / React / Flutter / Redis)"}
        </p>
        <p className="mt-1 text-[9.5px] text-zinc-600">{contactLine(profile, localPhone)}</p>
      </header>

      <section className="mt-3.5">
        <SectionHeading title="Professional Summary" accent={accent} />
        <p className="text-[10px] text-zinc-800">
          {isAi
            ? "AI-focused Software Engineer with two paid internships shipping production LightRAG + PostgreSQL pgvector chatbots, hybrid entity-graph retrieval systems, and Gemini/OpenAI streaming APIs alongside full-stack Django, React, and Flutter apps. Published IEEE researcher (97% real-time fatigue detection) featured in newspaper coverage. Immediate joiner."
            : profile.summary + " Immediate joiner."}
        </p>
      </section>

      <section className="mt-3">
        <SectionHeading title="Technical Skills" accent={accent} />
        <div className="space-y-0.5 text-[9.8px]">
          {skills.map(([grp, list]) => (
            <p key={grp}>
              <strong>{grp}:</strong> {list.join(", ")}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-3">
        <SectionHeading title="Work Experience" accent={accent} />
        <div className="space-y-2">
          {profile.experience.map((exp) => (
            <div key={`${exp.company}-${exp.period}`}>
              <div className="flex justify-between gap-2 text-[10.2px] font-bold">
                <span>
                  {exp.role} | {exp.company}, {exp.location}
                  {exp.paid ? " (Paid)" : ""}
                </span>
                <span className="shrink-0 font-normal italic text-zinc-600">{exp.period}</span>
              </div>
              <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[9.6px] text-zinc-800">
                {exp.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-3">
        <SectionHeading title="Key Projects" accent={accent} />
        <div className="space-y-1.5">
          {selectedProjects.map((p) => (
            <div key={p.id}>
              <div className="flex justify-between gap-2 text-[10px] font-bold">
                <span>
                  {p.title} <span className="font-normal italic text-zinc-600">— {p.stack.slice(0, 5).join(", ")}</span>
                </span>
                <span className="shrink-0 text-[9px] font-normal text-zinc-500">{p.updated_at}</span>
              </div>
              <p className="text-[9.5px] text-zinc-800">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-3">
        <SectionHeading title="Publication &amp; Recognition" accent={accent} />
        <p className="text-[9.6px]">
          • <strong>{profile.publication.title}</strong> — {profile.publication.venue} ({profile.publication.media_feature || "Published"}).{" "}
          <span className="text-zinc-600">{profile.publication.url.replace("https://", "")}</span>
        </p>
      </section>

      {profile.certifications && profile.certifications.length > 0 && (
        <section className="mt-3">
          <SectionHeading title="Certifications &amp; Additional Internships" accent={accent} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[9.3px]">
            {profile.certifications.map((c) => (
              <p key={c.title}>• <strong>{c.title}</strong> — {c.issuer.split("·")[0].trim()} ({c.year})</p>
            ))}
          </div>
        </section>
      )}

      <section className="mt-3">
        <SectionHeading title="Education" accent={accent} />
        <div className="space-y-0.5 text-[9.6px]">
          {profile.education.map((e) => (
            <div key={e.degree} className="flex justify-between">
              <span><strong>{e.degree}</strong> — {e.institution} ({e.score})</span>
              <span className="text-zinc-600">{e.year}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
