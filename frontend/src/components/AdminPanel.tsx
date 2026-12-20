import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Lock, LogOut, Mail, RefreshCw, Save, Trash2 } from "lucide-react";

interface Inquiry {
  id: number;
  inquiry_type: string;
  name: string;
  email: string;
  company: string;
  services: string[];
  budget: string;
  timeline: string;
  message: string;
  created_at: string;
}

const FILE_KEYS: { key: string; label: string }[] = [
  { key: "profile", label: "Profile / Skills / Exp" },
  { key: "videos", label: "Demo Videos" },
  { key: "services", label: "Services" },
  { key: "overrides", label: "Project Overrides" },
  { key: "stories", label: "Stories (Markdown)" },
  { key: "projects", label: "Projects (Synced)" },
];

const SESSION_KEY = "kp_admin_token";

export function AdminPanel({ onExit }: { onExit: () => void }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(SESSION_KEY) ?? "");
  const [tokenInput, setTokenInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<"inbox" | "content">("inbox");

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [fileKey, setFileKey] = useState("videos");
  const [fileContent, setFileContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const authHeaders = useCallback(
    (tk: string) => ({
      Authorization: `Bearer ${tk}`,
      "Content-Type": "application/json",
    }),
    [],
  );

  const loadInbox = useCallback(async (tk: string) => {
    const resp = await fetch("/api/admin/inquiries", { headers: authHeaders(tk), cache: "no-store" });
    if (resp.ok) {
      const data = await resp.json();
      setInquiries(data.inquiries ?? []);
    }
  }, [authHeaders]);

  const loadFile = useCallback(async (tk: string, key: string) => {
    const resp = await fetch(`/api/admin/files/${key}`, { headers: authHeaders(tk), cache: "no-store" });
    if (resp.ok) {
      const data = await resp.json();
      setFileName(data.filename);
      setFileContent(data.content);
    }
  }, [authHeaders]);

  const verifyToken = useCallback(async (tk: string) => {
    setAuthError("");
    try {
      const resp = await fetch("/api/admin/verify", { headers: authHeaders(tk) });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || "Authentication failed.");
      }
      sessionStorage.setItem(SESSION_KEY, tk);
      setToken(tk);
      setAuthed(true);
      await Promise.all([loadInbox(tk), loadFile(tk, fileKey)]);
    } catch (err) {
      setAuthed(false);
      setAuthError(err instanceof Error ? err.message : "Could not verify token.");
    }
  }, [authHeaders, loadInbox, loadFile, fileKey]);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    if (token) void verifyToken(token);
    return () => {
      document.head.removeChild(meta);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) void verifyToken(tokenInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setToken("");
    setTokenInput("");
    setAuthed(false);
  };

  const handleSaveFile = async () => {
    setBusy(true);
    setStatusMsg("");
    try {
      const resp = await fetch(`/api/admin/files/${fileKey}`, {
        method: "PUT",
        headers: authHeaders(token),
        body: JSON.stringify({ content: fileContent }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.detail || "Save failed.");
      setStatusMsg(`Saved ${data.filename} — live site & AI updated (${data.rag.chunks} chunks).`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    const resp = await fetch(`/api/admin/inquiries/${id}`, {
      method: "DELETE",
      headers: authHeaders(token),
    });
    if (resp.ok) {
      setInquiries((prev) => prev.filter((q) => q.id !== id));
    }
  };

  const handleSyncGithub = async () => {
    setBusy(true);
    setStatusMsg("Syncing public GitHub repos...");
    try {
      const resp = await fetch("/api/admin/sync-github", {
        method: "POST",
        headers: authHeaders(token),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.detail || "GitHub sync failed.");
      setStatusMsg(`GitHub synced & RAG rebuilt (${data.rag.chunks} chunks).`);
      if (fileKey === "projects") await loadFile(token, "projects");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "GitHub sync failed.");
    } finally {
      setBusy(false);
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-arch-grid px-4">
        <form onSubmit={handleLogin} className="glass-panel w-full max-w-sm rounded-3xl p-6 shadow-2xl">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold">Portfolio Admin</h1>
              <p className="font-mono text-[10px] text-zinc-500">Protected by ADMIN_TOKEN in .env</p>
            </div>
          </div>

          <input
            type="password"
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
            className="mt-5 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />

          {authError && <p className="mt-2 text-xs text-rose-500">{authError}</p>}

          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-2.5 text-xs font-medium"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-arch-grid pb-12">
      <header className="sticky top-0 z-30 border-b border-zinc-200/70 dark:border-zinc-800/70 bg-white/80 dark:bg-[#09090b]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs hover:border-indigo-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Portfolio
            </button>
            <h1 className="font-display text-base font-bold">Admin Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSyncGithub()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              Sync GitHub
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs hover:text-rose-500"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("inbox");
              void loadInbox(token);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "inbox" ? "bg-indigo-600 text-white" : "glass-panel"
            }`}
          >
            Inbox ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("content");
              void loadFile(token, fileKey);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "content" ? "bg-indigo-600 text-white" : "glass-panel"
            }`}
          >
            Edit Content &amp; AI Knowledge
          </button>
        </div>

        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {tab === "inbox" ? (
          <div className="mt-5 space-y-3">
            {inquiries.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-500">
                No contact inquiries yet.
              </div>
            ) : (
              inquiries.map((q) => (
                <div key={q.id} className="glass-panel rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-indigo-500">
                          {q.inquiry_type}
                        </span>
                        <span className="font-display text-sm font-bold">{q.name}</span>
                        {q.company && <span className="text-xs text-zinc-500">· {q.company}</span>}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-zinc-500">{q.email} · {q.created_at}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:${q.email}?subject=Re: Your Portfolio Inquiry`}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <Mail className="h-3.5 w-3.5" /> Reply
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDeleteInquiry(q.id)}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-1.5 text-zinc-500 hover:text-rose-500"
                        aria-label="Delete inquiry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {(q.services.length > 0 || q.budget || q.timeline) && (
                    <p className="mt-2 font-mono text-[10px] text-zinc-500">
                      {q.services.length > 0 && `Services: ${q.services.join(", ")} `}
                      {q.budget && `· Budget: ${q.budget} `}
                      {q.timeline && `· Timeline: ${q.timeline}`}
                    </p>
                  )}
                  <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">{q.message}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {FILE_KEYS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setFileKey(f.key);
                    setStatusMsg("");
                    void loadFile(token, f.key);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    fileKey === f.key
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                      : "glass-panel"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs text-zinc-500">Editing: <strong>data/{fileName}</strong></p>
                <button
                  type="button"
                  onClick={() => void handleSaveFile()}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" /> Save &amp; Publish Live
                </button>
              </div>
              <textarea
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
                spellCheck={false}
                rows={22}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3 font-mono text-xs leading-relaxed outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
