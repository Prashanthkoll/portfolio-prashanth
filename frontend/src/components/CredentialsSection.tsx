import { useEffect, useState } from "react";
import { BadgeCheck, Download, ExternalLink, Lock, ShieldCheck, X } from "lucide-react";
import type { CertificationItem } from "../types";

interface CredentialsSectionProps {
  certifications: CertificationItem[];
  verificationNote?: string;
  onRequestVerification: () => void;
}

function isImageUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(webp|png|jpe?g)$/i.test(url);
}

export function CredentialsSection({
  certifications,
  verificationNote,
  onRequestVerification,
}: CredentialsSectionProps) {
  const [preview, setPreview] = useState<CertificationItem | null>(null);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  if (!certifications.length) return null;

  return (
    <section id="credentials" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Credentials</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Certifications &amp; Internships
          </h2>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" /> Verified Credentials
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((cert) => {
          const inlineImg = isImageUrl(cert.certificate_url);
          return (
            <div key={`${cert.issuer}-${cert.year}-${cert.title}`} className="glass-panel flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                    <BadgeCheck className="h-3 w-3" /> {cert.type}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">{cert.year}</span>
                </div>
                <h3 className="mt-3 font-display text-base font-semibold leading-snug">{cert.title}</h3>
                <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">{cert.issuer}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70">
                {inlineImg ? (
                  <button
                    type="button"
                    onClick={() => setPreview(cert)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Preview Certificate <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                ) : cert.certificate_url ? (
                  <a
                    href={cert.certificate_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View Certificate <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[10px] text-zinc-500">Available on recruiter request</span>
                )}
              </div>
            </div>
          );
        })}

        <div className="glass-panel flex flex-col justify-between rounded-2xl border-dashed border-emerald-500/40 p-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-600 dark:text-emerald-300">
              <Lock className="h-3 w-3" /> Recruiter Verification
            </span>
            <h3 className="mt-3 font-display text-base font-semibold">Private Supporting Docs</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {verificationNote ||
                "Offer letters, stipend/payment vouchers, clearance form, and recommendation letter are kept private and shared with verified HR upon request."}
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestVerification}
            className="mt-4 w-fit text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Request via Hiring Form →
          </button>
        </div>
      </div>

      {/* Unified Certificate Lightbox Modal */}
      {preview && preview.certificate_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-zinc-800 bg-[#0b0b0f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-5 py-3.5">
              <div>
                <p className="font-display text-sm font-semibold text-white">{preview.title}</p>
                <p className="font-mono text-[10px] text-zinc-400">{preview.issuer} · {preview.year}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={preview.certificate_url}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" /> Save
                </a>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:bg-zinc-800"
                  aria-label="Close certificate preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex max-h-[80vh] items-center justify-center overflow-auto bg-zinc-950 p-4">
              <img
                src={preview.certificate_url}
                alt={preview.title}
                className="max-h-[75vh] w-auto rounded-lg object-contain shadow-xl"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
