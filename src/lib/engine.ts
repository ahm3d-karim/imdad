// IMDAD rules engine. Contract: work/shared/CONTRACT.md.
// Mapping logic documented in src/lib/ENGINE.md. Pure TS, no imports, never throws.

import type { Answers, Criterion, MatchStatus, Scheme, SchemeResult } from "./types";

const STATUS_RANK: Record<MatchStatus, number> = { eligible: 3, likely: 2, check: 1 };

// Answers that carry no information and must never count as a fail.
// Option strings of this kind in questions.json: income_bracket
// "Not sure"/"Prefer not to say", nser_checked "No, not yet"/"Not sure".
const SKIP_ANSWERS = new Set(["Prefer not to say", "Not sure", "No, not yet", "Not yet"]);

// Fallback labels used when a criterion carries no missingReason.
const QUESTION_LABELS: Record<string, string> = {
  province: "province",
  income_bracket: "household income",
  household_size: "household size",
  female_widow: "woman or widow in the household",
  kids_in_school: "school enrollment",
  pregnant_lactating: "pregnancy or nursing status",
  disability: "disability status",
  formal_employment: "formal employment",
  age_over_60: "age 60+",
  farmer_land: "farming status",
  nser_checked: "NSER (BISP) status",
};

interface Bounds {
  min?: number;
  max?: number;
}

function parseIncome(answer: string): Bounds | null {
  switch (answer) {
    case "Under Rs 25,000":
      return { max: 25000 };
    case "Rs 25,000 to 60,000":
      return { min: 25000, max: 60000 };
    case "Rs 60,000 to 100,000":
      return { min: 60000, max: 100000 };
    case "Over Rs 100,000":
      return { min: 100000 };
    default:
      return null; // "Prefer not to say" and anything unknown
  }
}

function parseSize(answer: string): Bounds | null {
  if (answer === "6 or more") return { min: 6 };
  const range = /^(\d+)\s*to\s*(\d+)$/.exec(answer);
  if (range) return { min: Number(range[1]), max: Number(range[2]) };
  const n = Number(answer);
  if (Number.isFinite(n) && n >= 1) return { min: n, max: n };
  return null;
}

function numericCompare(answer: string, op: Criterion["match"], value: number, parse: (a: string) => Bounds | null): boolean {
  const b = parse(answer);
  if (!b) return false;
  switch (op) {
    case "lt":
      return b.max !== undefined && b.max < value;
    case "lte":
      return b.max !== undefined && b.max <= value;
    case "gt":
      return b.min !== undefined && b.min > value;
    case "gte":
      return b.min !== undefined && b.min >= value;
    case "eq": {
      if (b.min !== undefined && b.min > value) return false;
      if (b.max !== undefined && b.max < value) return false;
      return true;
    }
    default:
      return false;
  }
}

function stringCompare(answer: string, op: Criterion["match"], value: string | string[] | undefined): boolean {
  switch (op) {
    case "any":
      return true;
    case "eq":
      return value === answer;
    case "eq_or":
    case "in":
      return Array.isArray(value) && value.includes(answer);
    case "not":
      return value !== answer;
    default:
      return false;
  }
}

function isNumericQuestion(q: string): boolean {
  return q === "income_bracket" || q === "household_size";
}

function matchCriterion(c: Criterion, answer: string | undefined): "pass" | "fail" | "skip" {
  if (c.match === "any") return "pass";
  if (answer === undefined || answer === "") return "skip";
  if (SKIP_ANSWERS.has(answer)) return "skip";
  if (isNumericQuestion(c.q)) {
    const v = typeof c.value === "number" ? c.value : Number(c.value);
    if (!Number.isFinite(v)) return "skip";
    const parse = c.q === "income_bracket" ? parseIncome : parseSize;
    return numericCompare(answer, c.match, v, parse) ? "pass" : "fail";
  }
  const v = typeof c.value === "number" ? String(c.value) : c.value;
  return stringCompare(answer, c.match, v) ? "pass" : "fail";
}

function lowerStatus(a: MatchStatus, b: MatchStatus): MatchStatus {
  return STATUS_RANK[a] <= STATUS_RANK[b] ? a : b;
}

/**
 * Evaluate household answers against the scheme list.
 * Never throws. Every scheme returns either a result or is omitted because a
 * hard criterion was answered and failed (a clear disqualifier).
 * Empty answers: every scheme returns "check".
 */
export function evaluate(answers: Answers, schemes: Scheme[]): SchemeResult[] {
  const results: SchemeResult[] = [];

  for (const scheme of schemes) {
    const criteria = scheme.questions ?? [];
    if (criteria.length === 0) {
      results.push({ schemeId: scheme.id, status: "check", reasons: ["Eligibility needs office verification"] });
      continue;
    }

    const reasons: string[] = [];
    let requiredSkip = false;
    let softFail = false;
    let softSkip = false;
    let disqualified = false;

    for (const c of criteria) {
      const outcome = matchCriterion(c, answers[c.q]);
      if (outcome === "pass") {
        if (c.reason) reasons.push(c.reason);
        continue;
      }
      if (outcome === "skip") {
        if (c.missingReason) reasons.push(c.missingReason);
        else reasons.push(`Needs verification: ${QUESTION_LABELS[c.q] ?? c.q}`);
        if (c.soft) softSkip = true;
        else requiredSkip = true;
        continue;
      }
      // fail
      if (c.soft) {
        softFail = true;
        if (c.failReason) reasons.push(c.failReason);
        else if (c.reason) reasons.push(`Could not confirm: ${c.reason}`);
      } else {
        disqualified = true;
        break;
      }
    }

    if (disqualified) continue; // hard disqualifier answered: not shown

    let status: MatchStatus;
    if (requiredSkip) status = "check";
    else if (softFail) status = "check";
    else if (softSkip) status = "likely";
    else status = "eligible";

    if (scheme.capStatus) {
      const capped = lowerStatus(status, scheme.capStatus);
      if (capped !== status && scheme.capReason) reasons.push(scheme.capReason);
      status = capped;
    }

    // De-duplicate while keeping order, cap at 6 reasons for the card.
    const seen = new Set<string>();
    const unique = reasons.filter((r) => (seen.has(r) ? false : (seen.add(r), true))).slice(0, 6);

    results.push({ schemeId: scheme.id, status, reasons: unique });
  }

  return results;
}
