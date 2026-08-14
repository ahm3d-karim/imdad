import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
}

export function Header({ lang, onToggleLang }: HeaderProps) {
  const en = lang === "en";
  return (
    <header>
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
        <span className="text-xl font-bold tracking-tight text-green">
          {t(lang, "brand")}
        </span>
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
