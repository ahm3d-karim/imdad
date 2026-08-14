import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";

export function Star({ className = "" }: { className?: string }) {
  // 5-point star, the independence motif. Decorative: aria-hidden.
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M10 0 L12.36 7.64 L20 10 L12.36 12.36 L10 20 L7.64 12.36 L0 10 L7.64 7.64 Z" />
    </svg>
  );
}

export function Motif79({ size = "md" }: { size?: "sm" | "md" }) {
  // Identity motif: deep green chip, gold "79" + star. Gold on deep green
  // passes WCAG for large text; this is the ONE accent treatment.
  return (
    <span
      className={`motif-chip ${size === "sm" ? "text-lg" : "text-2xl"}`}
      aria-hidden="true"
    >
      <Star className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      79
    </span>
  );
}

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
}

export function Header({ lang, onToggleLang }: HeaderProps) {
  const en = lang === "en";
  return (
    <header>
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Star className="h-5 w-5 text-gold" />
          <span className="text-xl font-bold tracking-tight text-green">
            {t(lang, "brand")}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          aria-pressed={!en}
          className="btn-primary inline-flex min-h-11 items-center justify-center rounded-[0.625rem] bg-green px-4 text-base font-medium text-white hover:bg-[#015226]"
        >
          {en ? t(lang, "switchToUrdu") : t(lang, "switchToEnglish")}
        </button>
      </div>
      <div className="double-rule" />
    </header>
  );
}
