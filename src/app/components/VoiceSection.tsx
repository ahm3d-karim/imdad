"use client";

import { useRef, useState } from "react";
import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";
import type { SchemeResult } from "@/lib/types";

interface VoiceSectionProps {
  lang: Lang;
  onResults: (results: SchemeResult[]) => void;
  onFallback: () => void;
}

type Status = "idle" | "loading" | "error";

const TIMEOUT_MS = 45_000;

/** Task #12-B: "tell us in your own words" quick check.
    POSTs free text to /api/assess (agent-03's route, LLM extractor only),
    renders the same result cards via onResults. Every failure path lands on
    the friendly error block with a wizard fallback (R-26/27). */
export function VoiceSection({ lang, onResults, onFallback }: VoiceSectionProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const abortRef = useRef<AbortController | null>(null);

  const canSubmit = text.trim().length > 0 && status !== "loading";

  async function submit() {
    if (!canSubmit) return;
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    setStatus("loading");
    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`assess ${res.status}`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data?.results;
      if (!Array.isArray(results)) throw new Error("bad shape");
      onResults(results as SchemeResult[]);
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
      abortRef.current = null;
    }
  }

  return (
    <section
      aria-label={t(lang, "voiceTitle")}
      className="mx-auto w-full max-w-2xl rounded-xl border-2 border-green bg-card p-5 text-start sm:p-6"
    >
      <h2 className="text-xl font-bold text-green">{t(lang, "voiceTitle")}</h2>
      <p className="mt-2 leading-relaxed text-ink">{t(lang, "voiceSub")}</p>

      <label htmlFor="voice-text" className="sr-only">
        {t(lang, "voiceTitle")}
      </label>
      <textarea
        id="voice-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={status === "loading"}
        placeholder={t(lang, "voicePlaceholder")}
        rows={4}
        className="mt-4 w-full rounded-lg border-2 border-line bg-white px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-soft disabled:opacity-60"
      />

      <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="btn-primary inline-flex min-h-12 items-center justify-center rounded-[0.625rem] bg-green px-6 text-base font-semibold text-white hover:bg-[#015226] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t(lang, "voiceCta")}
        </button>
      </div>

      <div aria-live="polite" className="mt-4">
        {status === "loading" && (
          <p className="flex items-center gap-3 text-base text-ink">
            <span
              className="h-5 w-5 flex-shrink-0 animate-spin rounded-full border-[3px] border-green/25 border-t-green"
              aria-hidden="true"
            />
            {t(lang, "voiceLoading")}
          </p>
        )}

        {status === "error" && (
          <div className="rounded-lg bg-error-bg px-4 py-3" role="alert">
            <p className="font-semibold text-error">{t(lang, "voiceErrorTitle")}</p>
            <p className="mt-1 text-ink">{t(lang, "voiceErrorBody")}</p>
            <button
              type="button"
              onClick={onFallback}
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-[0.625rem] border-2 border-green bg-card px-5 text-base font-semibold text-green hover:bg-green-soft"
            >
              {t(lang, "voiceFallback")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
