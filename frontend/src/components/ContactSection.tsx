import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, Check, CheckCircle2, Copy, Github, Linkedin, Mail, Send, X } from "lucide-react";
import type { Profile } from "../types";

interface ContactSectionProps {
  profile: Profile;
  activeTab: "hiring" | "service" | "general";
  setActiveTab: (t: "hiring" | "service" | "general") => void;
  preselectedServices: string[];
  setPreselectedServices: (s: string[]) => void;
}

const SERVICE_OPTIONS = ["Frontend", "Flutter Mobile", "Backend", "Deployment", "AI / RAG", "End-to-End MVP"];

export function ContactSection({
  profile,
  activeTab,
  setActiveTab,
  preselectedServices,
  setPreselectedServices,
}: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const submitBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleFieldEnter = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, isTextarea = false) => {
    if (e.key !== "Enter") return;
    if (isTextarea && e.shiftKey) return; // Allow Shift+Enter for new line inside message
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;
    const focusables = Array.from(
      form.querySelectorAll<HTMLElement>(
        'input:not([type="hidden"]):not([tabindex="-1"]):not(:disabled), textarea:not(:disabled)',
      ),
    );
    const idx = focusables.indexOf(e.currentTarget);
    const next = focusables[idx + 1];
    if (next) {
      next.focus();
    } else {
      submitBtnRef.current?.focus();
    }
  };

  useEffect(() => {
    if (status === "sent") {
      const timer = setTimeout(() => {
        setStatus("idle");
        setFeedback(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const toggleService = (svc: string) => {
    setPreselectedServices(
      preselectedServices.includes(svc)
        ? preselectedServices.filter((s) => s !== svc)
        : [...preselectedServices, svc],
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setFeedback(null);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_type: activeTab,
          name,
          email,
          company,
          services: activeTab === "service" ? preselectedServices : [],
          budget: activeTab === "service" ? budget : "",
          timeline: activeTab === "service" ? timeline : "",
          message,
          website,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || "Could not submit message.");
      }
      setStatus("sent");
      setFeedback({ type: "success", text: "Message received! I'll respond shortly." });
      setName("");
      setEmail("");
      setCompany("");
      setBudget("");
      setTimeline("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : `Backend unavailable — please email ${profile.email} directly.`,
      });
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Get In Touch</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Let&apos;s build something impactful.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Whether you&apos;re hiring a Software Developer / AI Engineer or need Frontend, Backend, AI Chatbot, or Docker + Reverse Proxy deployment — drop a note here.
          </p>

          <div className="mt-6 space-y-3">
            <div className="glass-panel flex items-center justify-between rounded-2xl p-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-indigo-500" />
                <span className="font-mono text-xs">{profile.email}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 text-[11px] font-medium hover:bg-indigo-500/20"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="flex gap-3">
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="glass-panel flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-medium hover:border-indigo-500/50 transition">
                <Linkedin className="h-4 w-4 text-indigo-500" /> LinkedIn
              </a>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="glass-panel flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-medium hover:border-emerald-500/50 transition">
                <Github className="h-4 w-4 text-emerald-500" /> GitHub
              </a>
            </div>
            <p className="text-[11px] text-zinc-500">
              Direct phone / WhatsApp available on email or LinkedIn reply.
            </p>
          </div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-1 text-xs font-medium">
            {(
              [
                ["hiring", "Job / Recruiter"],
                ["service", "Service Quote"],
                ["general", "General"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex-1 rounded-lg py-2 transition ${
                  activeTab === id ? "bg-indigo-600 text-white shadow-sm" : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => handleFieldEnter(e)}
              enterKeyHint="next"
              placeholder="Your name *"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => handleFieldEnter(e)}
              enterKeyHint="next"
              placeholder="Work email *"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              onKeyDown={(e) => handleFieldEnter(e)}
              enterKeyHint="next"
              placeholder={activeTab === "hiring" ? "Company / Role" : "Company / Organization (optional)"}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            {activeTab === "service" && (
              <input
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                onKeyDown={(e) => handleFieldEnter(e)}
                enterKeyHint="next"
                placeholder="Target timeline (e.g. 2–4 weeks)"
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            )}
          </div>

          {activeTab === "service" && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-zinc-500">Services needed</p>
              <div className="flex flex-wrap gap-2">
                {SERVICE_OPTIONS.map((svc) => {
                  const selected = preselectedServices.includes(svc);
                  return (
                    <button
                      key={svc}
                      type="button"
                      onClick={() => toggleService(svc)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        selected
                          ? "bg-emerald-600 text-white"
                          : "border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {svc}
                    </button>
                  );
                })}
              </div>
              <input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                onKeyDown={(e) => handleFieldEnter(e)}
                enterKeyHint="next"
                placeholder="Estimated budget range (optional)"
                className="mt-3 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <textarea
            required
            minLength={10}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => handleFieldEnter(e, true)}
            enterKeyHint="done"
            placeholder={
              activeTab === "hiring"
                ? "Share details about the role, team, and interview process... (Enter to focus Send, Shift+Enter for newline)"
                : activeTab === "service"
                  ? "Briefly describe what you want built or deployed... (Enter to focus Send, Shift+Enter for newline)"
                  : "How can I help? (Enter to focus Send, Shift+Enter for newline)"
            }
            className="mt-4 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              ref={submitBtnRef}
              type="submit"
              disabled={status === "sending"}
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white outline-none transition hover:bg-indigo-500 focus:bg-indigo-500 focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-zinc-950 focus:scale-[1.03] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              }`}
            >
              <span className="flex items-center gap-2">
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                )}
                {feedback.text}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setStatus("idle");
                }}
                aria-label="Dismiss notification"
                className="rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
