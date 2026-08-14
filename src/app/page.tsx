"use client";

import { useSyncExternalStore, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Wizard } from "./components/Wizard";
import { Results } from "./components/Results";
import { Footer } from "./components/Footer";
import {
  getLangServerSnapshot,
  getLangSnapshot,
  setLangAndApply,
  subscribeLang,
} from "@/i18n/lang-store";
import { evaluate } from "@/lib/engine";
import type { SchemeResult } from "@/lib/types";
import questionsFile from "@/data/questions.json";
import schemesFile from "@/data/schemes.json";
import type { Question, Scheme } from "./components/types";

type Stage = "hero" | "wizard" | "results";

export default function Home() {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getLangServerSnapshot
  );
  const [stage, setStage] = useState<Stage>("hero");
  const [results, setResults] = useState<SchemeResult[]>([]);

  // JSON imports widen literal types; cast to the contract types.
  const questions: Question[] = (questionsFile.questions ?? []) as Question[];
  const schemes: Scheme[] = (schemesFile.schemes ?? []) as Scheme[];

  function toggleLang() {
    setLangAndApply(lang === "en" ? "ur" : "en");
  }

  function startWizard() {
    setStage("wizard");
  }

  function finishWizard(finalAnswers: Record<string, string>) {
    setResults(evaluate(finalAnswers, schemes));
    setStage("results");
  }

  function restart() {
    setStage("hero");
    setResults([]);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header lang={lang} onToggleLang={toggleLang} />

      {stage === "hero" && <Hero lang={lang} onStart={startWizard} />}

      {stage === "wizard" && (
        <Wizard
          lang={lang}
          questions={questions}
          onComplete={finishWizard}
          onExit={startWizard}
        />
      )}

      {stage === "results" && (
        <Results
          lang={lang}
          schemes={schemes}
          results={results}
          onRestart={restart}
        />
      )}

      <Footer lang={lang} />
    </div>
  );
}
