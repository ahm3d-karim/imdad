"use client";

import { useState } from "react";
import type { Lang } from "@/i18n/strings";
import { t, tFmt, optText } from "@/i18n/strings";
import type { Question } from "./types";

interface WizardProps {
  lang: Lang;
  questions: Question[];
  onComplete: (answers: Record<string, string>) => void;
  onExit: () => void;
}

export function Wizard({ lang, questions, onComplete, onExit }: WizardProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState(false);

  if (questions.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <p className="text-lg text-ink">{t(lang, "resultsEmptyTitle")}</p>
      </section>
    );
  }

  const q = questions[index];
  const total = questions.length;
  const selected = answers[q.key] ?? "";
  const isOptional = Boolean(q.optional);
  const pct = Math.round(((index + (selected ? 1 : 0)) / total) * 100);

  function choose(value: string) {
    setAnswers((a) => ({ ...a, [q.key]: value }));
    setError(false);
  }

  function goNext() {
    if (!selected && !isOptional) {
      setError(true);
      return;
    }
    if (index + 1 < total) {
      setIndex(index + 1);
      setError(false);
    } else {
      onComplete({ ...answers });
    }
  }

  function goBack() {
    if (index === 0) {
      onExit();
    } else {
      setIndex(index - 1);
      setError(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl px-4 pb-16 pt-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-lg font-semibold text-green">{t(lang, "wizardTitle")}</h1>
        <p className="text-sm text-ink-soft">{tFmt(lang, "questionOf", { n: index + 1, total })}</p>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-green/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-label={tFmt(lang, "questionOf", { n: index + 1, total })}
      >
        <div className="h-full rounded-full bg-green" style={{ width: `${pct}%` }} />
      </div>

      <h2 className="mt-8 text-2xl font-bold leading-snug text-ink">
        {optText(lang, q.label, q.labelUr)}
      </h2>

      {isOptional && (
        <p className="mt-2 text-sm text-ink-soft">{t(lang, "optionalHint")}</p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {q.options.map((opt, i) => {
          const value = opt;
          const isSelected = selected === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => choose(value)}
              aria-pressed={isSelected}
              className="option-btn"
            >
              <span>{optText(lang, opt, q.optionsUr?.[i])}</span>
              <span className="option-dot" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {error && (
          <p className="mt-4 rounded-md bg-[#FDECEA] px-4 py-3 text-base text-[#B3261E]">
            {t(lang, "requiredError")}
          </p>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-11 items-center justify-center rounded-[0.625rem] border-2 border-line bg-card px-5 text-base font-medium text-green hover:border-green"
        >
          {t(lang, "back")}
        </button>

        <div className="flex items-center gap-3">
          {isOptional && (
            <button
              type="button"
              onClick={() => goNext()}
              className="inline-flex min-h-11 items-center justify-center rounded-[0.625rem] px-4 text-base font-medium text-ink-soft underline underline-offset-4 hover:text-green"
            >
              {t(lang, "skip")}
            </button>
          )}
          <button
            type="button"
            onClick={goNext}
            className="btn-primary inline-flex min-h-11 items-center justify-center rounded-[0.625rem] bg-green px-7 text-base font-semibold text-white hover:bg-[#015226]"
          >
            {t(lang, "next")}
          </button>
        </div>
      </div>

      {!selected && !error && (
        <p className="mt-4 text-sm text-ink-soft" aria-hidden="true">
          {t(lang, "requiredHint")}
        </p>
      )}
    </section>
  );
}
