import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, ExternalLink, MessageSquare, Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import type { AudienceMode, ChatCitation, ChatMessage } from "../types";

interface ChatbotWidgetProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  mode: AudienceMode;
  onJumpContact: (tab: "hiring" | "service") => void;
  onOpenProjectById: (id: string) => void;
}

interface SpeechRecEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecInstance) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecInstance;
    webkitSpeechRecognition?: new () => SpeechRecInstance;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function ChatbotWidget({ open, setOpen, mode, onJumpContact, onOpenProjectById }: ChatbotWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm Prashanth's AI assistant. Ask me anything about his projects, internships, IEEE research, skills, or services. Type or tap the mic — replies stay silent by default.",
      provider: "hybrid-rag",
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false); // silent by default!
  const [micNote, setMicNote] = useState("");

  const endRef = useRef<HTMLDivElement | null>(null);
  const recRef = useRef<SpeechRecInstance | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  const stopListening = () => {
    try {
      recRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recRef.current = null;
    setListening(false);
  };

  useEffect(() => {
    if (!open) {
      stopListening();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [open]);

  const sendMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text || streaming) return;
    stopListening();
    setMicNote("");
    setInput("");
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", content: text };
    const botId = `a-${Date.now() + 1}`;
    setMessages((prev) => [...prev, userMsg, { id: botId, role: "assistant", content: "" }]);
    setStreaming(true);

    let fullReply = "";
    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, mode }),
      });
      if (!resp.ok || !resp.body) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const ev = JSON.parse(line.slice(6));
          if (ev.type === "meta") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botId
                  ? { ...m, citations: ev.citations, intent: ev.intent, provider: ev.provider }
                  : m,
              ),
            );
          } else if (ev.type === "token") {
            fullReply += ev.content;
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, content: m.content + ev.content } : m)),
            );
          }
        }
        endRef.current?.scrollIntoView({ behavior: "smooth" });
      }

      if (speakReplies && fullReply && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const clean = fullReply.replace(/[*_`#]/g, "").slice(0, 500);
        const utter = new SpeechSynthesisUtterance(clean);
        utter.rate = 1.05;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? {
                ...m,
                content:
                  "The AI backend isn't running locally right now. Start it with `uvicorn app.main:app` or `docker compose up`, or use the Contact form below!",
              }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNote("Voice input isn't supported in this browser — try Chrome or Edge.");
      return;
    }
    if (streaming) return;

    setMicNote("");
    let finalTranscript = "";
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false;

    rec.onresult = (e: SpeechRecEvent) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const chunk = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTranscript += chunk + " ";
        else interim += chunk;
      }
      setInput((finalTranscript + interim).trim());
    };

    rec.onerror = () => {
      setMicNote("Microphone permission denied or no speech detected.");
      setListening(false);
      recRef.current = null;
    };

    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      const toSend = finalTranscript.trim();
      if (toSend.length >= 2) {
        void sendMessage(toSend);
      }
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      recRef.current = null;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleCitationClick = (c: ChatCitation) => {
    if (c.section.startsWith("#project:")) {
      onOpenProjectById(c.section.replace("#project:", ""));
      setOpen(false);
    } else if (c.url) {
      window.open(c.url, "_blank", "noreferrer");
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:scale-105"
          aria-label="Open Prashanth AI assistant"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Ask AI</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 flex h-[540px] w-[min(94vw,420px)] flex-col overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c10] shadow-2xl">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-gradient-to-r from-indigo-600/15 to-emerald-600/15 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold">Prashanth AI</p>
                <p className="font-mono text-[10px] text-zinc-600 dark:text-zinc-400">LightRAG AI · Silent Voice Input</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  const next = !speakReplies;
                  setSpeakReplies(next);
                  if (!next && "speechSynthesis" in window) window.speechSynthesis.cancel();
                }}
                className={`rounded-lg p-1.5 transition ${
                  speakReplies
                    ? "bg-emerald-500/20 text-emerald-500"
                    : "text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                }`}
                title={speakReplies ? "Mute AI voice replies" : "Optional: read replies aloud (off by default)"}
                aria-label={speakReplies ? "Mute AI voice replies" : "Enable voice replies"}
              >
                {speakReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-zinc-200/60 dark:hover:bg-zinc-800" aria-label="Close chat">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-4 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {m.content || (streaming && m.role === "assistant" ? "Thinking..." : "")}
                </div>
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-1.5 flex max-w-[92%] flex-wrap gap-1">
                    {m.citations.slice(0, 3).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleCitationClick(c)}
                        className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                        <span className="max-w-[140px] truncate">{c.title}</span>
                      </button>
                    ))}
                  </div>
                )}
                {m.intent && m.intent !== "general" && m.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => {
                      onJumpContact(m.intent === "services" ? "service" : "hiring");
                      setOpen(false);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-emerald-600/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-600/25"
                  >
                    <Sparkles className="h-3 w-3" />
                    {m.intent === "services" ? "Open Service Quote Form →" : "Open Hiring Contact Form →"}
                  </button>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {(listening || micNote) && (
            <div className={`px-3 py-1 text-[10px] font-mono ${listening ? "text-rose-500" : "text-amber-500"}`}>
              {listening ? "● Listening… speak now (auto-sends silently when you pause)" : micNote}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-zinc-200 dark:border-zinc-800 p-3">
            {speechSupported && (
              <button
                type="button"
                onClick={toggleMic}
                disabled={streaming}
                className={`shrink-0 rounded-xl p-2 transition ${
                  listening
                    ? "bg-rose-600 text-white animate-pulse"
                    : "border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-indigo-500 hover:text-indigo-500"
                }`}
                title={listening ? "Stop listening" : "Ask by voice (silent text reply)"}
                aria-label={listening ? "Stop voice input" : "Start voice input"}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? "Listening..." : "Type or tap mic to ask..."}
              maxLength={600}
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="shrink-0 rounded-xl bg-indigo-600 p-2 text-white hover:bg-indigo-500 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
