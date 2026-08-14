// IMDAD shared types. Contract: work/shared/CONTRACT.md.
// Agent-02 imports these types and evaluate() from engine.ts.

export type MatchStatus = "eligible" | "likely" | "check";

export type MatchOp = "any" | "lt" | "lte" | "gt" | "gte" | "eq" | "eq_or" | "in" | "not";

export interface Criterion {
  q: string;
  match: MatchOp;
  value?: string | number | string[];
  /** Proxy criterion: a pass strengthens the case, a miss or unanswered answer does not disqualify. */
  soft?: boolean;
  /** Human-readable reason shown when this criterion passes. */
  reason?: string;
  /** Human-readable reason shown when this criterion fails (soft criteria only). */
  failReason?: string;
  /** Human-readable reason shown when this criterion cannot be checked. */
  missingReason?: string;
}

export interface SchemeApply {
  steps: string[];
  sms?: string;
  portal?: string;
  documents: string[];
}

export interface Scheme {
  id: string;
  name: string;
  nameUr?: string;
  provider: string;
  category: string;
  depth: "deep" | "light";
  benefit: string;
  benefitUr?: string;
  annualValuePkr: number | null;
  valueNote?: string;
  /** Typical status for a fully qualifying household. */
  confidence: MatchStatus;
  /** Honesty ceiling: schemes whose real gate is not among the 11 questions are capped. */
  capStatus?: MatchStatus;
  capReason?: string;
  criteria: string[];
  questions: Criterion[];
  apply: SchemeApply;
  updated: string;
  source?: string;
}

export interface SchemeResult {
  schemeId: string;
  status: MatchStatus;
  reasons: string[];
}

export type Answers = Record<string, string>;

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
