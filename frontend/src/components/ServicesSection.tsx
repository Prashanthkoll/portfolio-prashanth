import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PROCESS_STEPS, SERVICES } from "../data/fallback";
import type { ProcessStep, ServiceItem } from "../types";

interface ServicesSectionProps {
  services?: ServiceItem[];
  processSteps?: ProcessStep[];
  onRequestService: (serviceKey: string) => void;
}

export function ServicesSection({ services, processSteps, onRequestService }: ServicesSectionProps) {
  const activeServices = services && services.length > 0 ? services : SERVICES;
  const activeSteps = processSteps && processSteps.length > 0 ? processSteps : PROCESS_STEPS;

  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Client Services</p>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Web, Mobile, Backend &amp; Deployment
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Hire me for a single layer or full end-to-end delivery — responsive React UI, Flutter Android apps, secure APIs, AI RAG chatbots, and Docker + Nginx reverse-proxy launch.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {activeServices.map((svc) => (
          <div key={svc.id} className="glass-panel flex flex-col justify-between rounded-3xl p-6 transition hover:border-emerald-500/40">
            <div>
              <div className={`h-1 w-14 rounded-full bg-gradient-to-r ${svc.accent}`} />
              <h3 className="mt-4 font-display text-xl font-bold">{svc.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{svc.tagline}</p>

              <ul className="mt-4 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                {svc.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {svc.stack.map((st) => (
                  <span key={st} className="rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 font-mono text-[10px]">
                    {st}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onRequestService(svc.key)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Request Quote <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {activeSteps.map((p) => (
          <div key={p.step} className="glass-panel rounded-2xl p-4">
            <span className="font-mono text-xs font-semibold text-indigo-500">{p.step}</span>
            <p className="mt-1 font-display text-sm font-semibold">{p.title}</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{p.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
