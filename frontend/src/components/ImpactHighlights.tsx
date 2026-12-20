import { motion } from "framer-motion";
import { Award, Cpu, ShieldCheck, Zap } from "lucide-react";

interface ImpactHighlightsProps {
  onOpenArchitecture: (key: string) => void;
  onOpenChat: () => void;
}

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "EcoPacha OTP & Approvals",
    tag: "Flutter · Django · Redis",
    detail: "Multi-role Fast2SMS OTP auth with isolated Redis cache (DB 2), sms_autofill, ID proof lock & active-order guards.",
    accent: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    action: "ecopacha",
    cta: "Inspect Flow",
  },
  {
    icon: Zap,
    title: "Real-Time WebSocket Chat",
    tag: "Flutter · Laravel · Chatify",
    detail: "Replaced a broken Pusher plugin with a custom WebSocket client & 3s polling backup — eliminating delivery lag.",
    accent: "text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20",
    action: "chat",
    cta: "Ask AI Story",
  },
  {
    icon: Cpu,
    title: "Production LightRAG + pgvector",
    tag: "AI · PostgreSQL · SSE",
    detail: "Shipped DB-backed hybrid RAG chatbot with admin chat access, pricing handling, booking flows & live citations.",
    accent: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    action: "rag",
    cta: "Inspect Pipeline",
  },
  {
    icon: Award,
    title: "IEEE Published & Newspaper",
    tag: "Raspberry Pi · OpenCV · 97%",
    detail: "Intelligent driver monitoring system achieving 97% real-time fatigue detection accuracy with GPS & sensors.",
    accent: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    action: "safeguarding",
    cta: "Inspect Pipeline",
  },
] as const;

export function ImpactHighlights({ onOpenArchitecture, onOpenChat }: ImpactHighlightsProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="glass-panel flex flex-col justify-between rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-indigo-500/40"
            >
              <div>
                <div className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${item.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold leading-snug">{item.title}</h3>
                <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{item.tag}</p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{item.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (item.action === "chat") onOpenChat();
                  else {
                    onOpenArchitecture(item.action);
                    document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="mt-3 w-fit font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {item.cta} →
              </button>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
