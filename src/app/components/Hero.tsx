import type { Lang } from "@/i18n/strings";
import { t } from "@/i18n/strings";
import { Motif79, Star } from "./Header";

interface HeroProps {
  lang: Lang;
  onStart: () => void;
}

export function Hero({ lang, onStart }: HeroProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-16">
      <div className="mb-6 flex flex-col items-center gap-3">
        <Motif79 />
        <p className="flex items-center gap-2 text-base text-ink-soft">
          <Star className="h-3.5 w-3.5 text-gold" />
          {t(lang, "heroKicker")}
        </p>
      </div>

      <h1 className="mx-auto max-w-2xl text-3xl font-bold leading-tight tracking-tight text-green sm:text-4xl">
        {t(lang, "heroTitle")}
      </h1>

      <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink">
        {t(lang, "heroSub")}
      </p>

      <div className="mt-8">
        <button
          type="button"
          onClick={onStart}
          className="btn-primary inline-flex min-h-14 items-center justify-center rounded-[0.625rem] bg-green px-8 text-lg font-semibold text-white hover:bg-[#015226]"
        >
          {t(lang, "heroCta")}
        </button>
      </div>

      <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-ink-soft">
        {t(lang, "heroNote")}
      </p>
    </section>
  );
}
