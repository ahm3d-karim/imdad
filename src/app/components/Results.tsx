import type { Lang } from "@/i18n/strings";
import { t, tFmt } from "@/i18n/strings";
import { Motif79 } from "./Header";
import { SchemeCard } from "./SchemeCard";
import { formatPkr, type Scheme, type SchemeResult } from "./types";

interface ResultsProps {
  lang: Lang;
  schemes: Scheme[];
  results: SchemeResult[];
  onRestart: () => void;
}

const STATUS_ORDER: Record<string, number> = { eligible: 0, likely: 1, check: 2 };

export function Results({ lang, schemes, results, onRestart }: ResultsProps) {
  const byId = new Map(schemes.map((s) => [s.id, s]));
  const ordered = [...results].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
  );
  const cards = ordered
    .map((r) => ({ scheme: byId.get(r.schemeId), result: r }))
    .filter((c): c is { scheme: Scheme; result: SchemeResult } => Boolean(c.scheme));

  // Total value only from confirmed/positive statuses with real numbers.
  // CHECK cards and missing values never enter the sum (honesty model).
  const total = cards
    .filter((c) => c.result.status !== "check" && c.scheme.annualValuePkr)
    .reduce((sum, c) => sum + (c.scheme.annualValuePkr ?? 0), 0);

  return (
    <section className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-3">
            <Motif79 size="sm" />
          </div>
          <h1 className="text-2xl font-bold text-green sm:text-3xl">{t(lang, "resultsTitle")}</h1>
          <p className="mt-2 text-lg text-ink" aria-live="polite">
            {tFmt(lang, "resultsSub", { n: cards.length, total: schemes.length })}
          </p>
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="btn-primary inline-flex min-h-11 items-center justify-center rounded-[0.625rem] border-2 border-green bg-card px-5 text-base font-medium text-green hover:bg-green-soft"
        >
          {t(lang, "resultsRestart")}
        </button>
      </div>

      {total > 0 && (
        <div className="mt-6 rounded-xl bg-green p-5 sm:p-6">
          <p className="text-sm text-white/85">{t(lang, "resultsValueLabel")}</p>
          <p className="mt-1 text-3xl font-bold text-gold">{formatPkr(total)}</p>
        </div>
      )}

      {cards.length === 0 ? (
        <div className="mt-10 rounded-xl border-2 border-dashed border-line bg-card p-8 text-center">
          <h2 className="text-xl font-bold text-ink">{t(lang, "resultsEmptyTitle")}</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink">
            {t(lang, "resultsEmptyBody")}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-5">
            {cards.map(({ scheme, result }) => (
              <SchemeCard
                key={scheme.id}
                lang={lang}
                scheme={scheme}
                result={result}
              />
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-ink-soft">
            {t(lang, "resultsCheckNote")}
          </p>
        </>
      )}
    </section>
  );
}
