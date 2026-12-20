interface SkillsSectionProps {
  skills: Record<string, string[]>;
  selectedSkill: string;
  onSelectSkill: (skill: string) => void;
}

export function SkillsSection({ skills, selectedSkill, onSelectSkill }: SkillsSectionProps) {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Evidence-Backed Matrix</p>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Skills &amp; Tech Stack
        </h2>
        <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
          Click any skill tag to filter the Projects Explorer above and verify real code proof.
        </p>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(skills).map(([group, items]) => (
          <div key={group} className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-white">{group}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {items.map((skill) => {
                const active = selectedSkill === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => {
                      onSelectSkill(active ? "" : skill);
                      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                      active
                        ? "bg-indigo-600 text-white"
                        : "border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:border-indigo-500/60"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
