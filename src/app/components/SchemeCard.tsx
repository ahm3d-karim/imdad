import type { Lang } from "@/i18n/strings";
import { t, tFmt } from "@/i18n/strings";
import { Badge } from "./Badge";
import { formatPkr, schemeName, type Scheme, type SchemeResult } from "./types";

interface SchemeCardProps {
  lang: Lang;
  scheme: Scheme;
  result: SchemeResult;
}

export function SchemeCard({ lang, scheme, result }: SchemeCardProps) {
  const eligible = result.status === "eligible";

  return (
    <article
      className={
        eligible
          ? "rounded-xl border border-line border-s-4 border-s-gold bg-card p-5 shadow-sm sm:p-6"
          : "rounded-xl border border-line bg-card p-5 sm:p-6"
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-green">{schemeName(scheme, lang)}</h3>
          <p className="mt-1 text-sm text-ink-soft">{scheme.provider}</p>
        </div>
        <Badge lang={lang} status={result.status} />
      </div>

      <p className="mt-4 leading-relaxed text-ink">{scheme.benefit}</p>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {scheme.annualValuePkr ? (
          <>
            <span className="text-lg font-bold text-green">
              {formatPkr(scheme.annualValuePkr)}
            </span>
            {scheme.valueNote && (
              <span className="text-sm text-ink-soft">
                {t(lang, "valueNotePrefix")}, {scheme.valueNote}
              </span>
            )}
          </>
        ) : (
          <span className="text-sm text-ink-soft">{t(lang, "valueMissing")}</span>
        )}
      </div>

      {result.reasons.length > 0 && (
        <div className="mt-5">
          <h4 className="text-sm font-semibold text-ink">{t(lang, "whyLabel")}</h4>
          <ul className="mt-2 list-disc ps-5 text-ink">
            {result.reasons.map((r) => (
              <li key={r} className="leading-relaxed">
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {scheme.apply && (
        <div className="mt-5">
          <h4 className="text-sm font-semibold text-ink">{t(lang, "applyLabel")}</h4>
          <ol className="mt-2 list-decimal ps-5 text-ink">
            {scheme.apply.steps.map((s) => (
              <li key={s} className="leading-relaxed">
                {s}
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-wrap gap-2">
            {scheme.apply.sms && (
              <span className="inline-flex items-center rounded-md bg-green-soft px-3 py-1.5 text-sm font-semibold text-badge-eligible-text">
                {t(lang, "smsLabel")}: {scheme.apply.sms}
              </span>
            )}
            {scheme.apply.portal && (
              <a
                href={scheme.apply.portal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-md border-2 border-green px-4 text-sm font-semibold text-green hover:bg-green-soft"
              >
                {t(lang, "portalLabel")}
              </a>
            )}
          </div>

          {scheme.apply.documents && scheme.apply.documents.length > 0 && (
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {t(lang, "documentsLabel")}: {scheme.apply.documents.join(", ")}
            </p>
          )}
        </div>
      )}

      <p className="mt-5 border-t border-line pt-3 text-xs leading-relaxed text-ink-soft">
        {tFmt(lang, "updatedLabel", { date: scheme.updated ?? "Aug 2026" })}
      </p>
    </article>
  );
}
