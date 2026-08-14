import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";
import { Star } from "./Header";

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer>
      <div className="double-rule" />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-gold" />
          <p className="font-semibold text-green">{t(lang, "footerLine")}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(lang, "footerNote")}</p>
      </div>
    </footer>
  );
}
