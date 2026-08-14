import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";
import type { MatchStatus } from "./types";

const STATUS_STYLE: Record<
  MatchStatus,
  { bg: string; text: string; dot: string }
> = {
  eligible: { bg: "bg-badge-eligible-bg", text: "text-badge-eligible-text", dot: "bg-badge-eligible-text" },
  likely: { bg: "bg-badge-likely-bg", text: "text-badge-likely-text", dot: "bg-badge-likely-text" },
  check: { bg: "bg-badge-check-bg", text: "text-badge-check-text", dot: "bg-badge-check-text" },
};

const STATUS_KEY: Record<MatchStatus, "statusEligible" | "statusLikely" | "statusCheck"> = {
  eligible: "statusEligible",
  likely: "statusLikely",
  check: "statusCheck",
};

interface BadgeProps {
  lang: Lang;
  status: MatchStatus;
}

/** Real status label, dot + text (contract: NOT a capsule/glow badge).
    Color pairs are WCAG-checked in CONTRACT.md design tokens. */
export function Badge({ lang, status }: BadgeProps) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-semibold ${s.bg} ${s.text}`}
    >
      <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {t(lang, STATUS_KEY[status])}
    </span>
  );
}
