import { useState } from "react";
import { ArrowRight, Layers } from "lucide-react";
import { ARCHITECTURES } from "../data/architectures";

interface ArchitectureInspectorProps {
  activeKey: string;
  setActiveKey: (k: string) => void;
}

export function ArchitectureInspector({ activeKey, setActiveKey }: ArchitectureInspectorProps) {
  const diagram = ARCHITECTURES.find((d) => d.key === activeKey) ?? ARCHITECTURES[0];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(diagram.nodes[1]?.id ?? diagram.nodes[0].id);

  const handleSwitch = (key: string) => {
    setActiveKey(key);
    const next = ARCHITECTURES.find((d) => d.key === key) ?? ARCHITECTURES[0];
    setSelectedNodeId(next.nodes[1]?.id ?? next.nodes[0].id);
  };

  const activeNode = diagram.nodes.find((n) => n.id === selectedNodeId) ?? diagram.nodes[0];

  return (
    <section id="architecture" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">System Design</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Interactive Architecture Inspector
          </h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            Click any node below to inspect how requests, security boundaries, LightRAG retrieval, and reverse proxy routing work.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ARCHITECTURES.map((arch) => (
            <button
              key={arch.key}
              type="button"
              onClick={() => handleSwitch(arch.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                diagram.key === arch.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "glass-panel text-zinc-600 dark:text-zinc-400 hover:border-indigo-500/50"
              }`}
            >
              {arch.key === "rag"
                ? "LightRAG"
                : arch.key === "deployment"
                  ? "Reverse Proxy"
                  : arch.key === "petcare"
                    ? "PetCare SaaS"
                    : arch.key === "ecopacha"
                      ? "EcoPacha Auth"
                      : "IEEE CV"}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel mt-7 rounded-3xl p-5 sm:p-7">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Layers className="h-4 w-4 text-indigo-500" />
          <span>{diagram.title}</span>
          <span className="hidden text-xs font-normal text-zinc-500 sm:inline">— {diagram.subtitle}</span>
        </div>

        <div className="mt-6 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:gap-2">
          {diagram.nodes.map((node, idx) => {
            const selected = node.id === activeNode.id;
            return (
              <div key={node.id} className="flex flex-1 flex-col items-center gap-2 lg:flex-row">
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-indigo-500 bg-indigo-500/10 shadow-md shadow-indigo-500/10"
                      : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 hover:border-indigo-500/40"
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-500">{node.badge}</span>
                  <p className="mt-1 font-display text-sm font-semibold">{node.label}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{node.sub}</p>
                </button>
                {idx < diagram.nodes.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-zinc-400 lg:rotate-0" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4">
          <div className="flex items-center gap-2">
            <span className="rounded bg-indigo-500 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
              {activeNode.badge}
            </span>
            <p className="font-display text-sm font-semibold">{activeNode.label}</p>
          </div>
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{activeNode.detail}</p>
        </div>
      </div>
    </section>
  );
}
