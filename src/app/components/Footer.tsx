import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer>
      <div className="double-rule" />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="font-semibold text-green">{t(lang, "footerLine")}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(lang, "footerNote")}</p>
      </div>
    </footer>
  );
}
