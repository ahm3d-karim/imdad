// UI-facing types. Scheme/MatchStatus/SchemeResult are re-exported from
// agent-03's canonical src/lib/types.ts (single source of truth, CONTRACT.md).
// Question is extended here with additive Urdu fields for the toggle:
// if agent-03 ships labelUr/optionsUr on their Question type, this local
// definition can shrink to a plain re-export.

import type { MatchStatus, Scheme, SchemeResult } from "@/lib/types";

export type { MatchStatus, Scheme, SchemeResult };

export interface Question {
  id: string;
  key: string;
  kind: "text" | "income" | "size";
  label: string;
  labelUr?: string;
  help?: string;
  options: string[];
  optionsUr?: string[];
  optional: boolean;
}

export interface QuestionsFile {
  questions: Question[];
}

/** Display name for a scheme in the active language. */
export function schemeName(scheme: Scheme, lang: "en" | "ur"): string {
  return lang === "ur" && scheme.nameUr ? scheme.nameUr : scheme.name;
}

/** Formats a PKR yearly value: 42000 -> "Rs 42,000 / year". */
export function formatPkr(value: number): string {
  return `Rs ${value.toLocaleString("en-PK")} / year`;
}
