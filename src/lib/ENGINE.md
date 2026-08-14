# IMDAD engine: mapping and verification

Owner: agent-03 (backend/logic/data). Contract source: work/shared/CONTRACT.md.
This file documents how `evaluate()` turns answers into statuses. Read it
before changing the engine or the data.

## Status model

Every scheme carries `questions[]`, a list of criteria. Each criterion:

- `q`: question id from questions.json
- `match`: any | lt | lte | gt | gte | eq | eq_or | in | not
- `value`: string, number, or string[] depending on the operator
- `soft` (optional): proxy criterion. A soft miss never disqualifies.
- `reason`: shown on the card when the criterion passes
- `failReason`: shown when a soft criterion fails
- `missingReason`: shown when the answer is missing

`evaluate(answers, schemes)` returns one `SchemeResult` per scheme that was
not hard-disqualified. Mapping (per scheme):

1. A required (non-soft) criterion that is ANSWERED and FAILS is a hard
   disqualifier: the scheme is omitted from results. Example: province
   "Sindh" fails a Punjab-only scheme; no pregnancy fails Nashonuma.
2. Any required criterion UNANSWERED -> status `check`.
3. Any soft criterion FAILED -> status `check` (borderline, reason explains
   what did not match).
4. Any soft criterion UNANSWERED (and nothing worse) -> status `likely`.
5. Everything answered and passing -> status `eligible`.
6. `capStatus` (optional, per scheme): an honesty ceiling applied after the
   natural status. Used when the real-world gate is not among the 11
   questions. Zakat and Roshan Gharana cap at `check`, Nigehban and PEEF at
   `likely`. `capReason` is appended to reasons when the cap bites.
7. Empty answers: every scheme returns `check` (nothing to evaluate).
   `evaluate` never throws and never returns `undefined`.

Status order: eligible > likely > check. Sort results for display as
eligible, likely, check, then by annual value descending.

## Numeric comparisons

Two questions are numeric: `income_bracket` (kind: income) and
`household_size` (kind: size). For these, `lt`/`lte`/`gt`/`gte`/`eq` compare
against bracket bounds, not the option string:

- income brackets (questions.json, agent-02): Under Rs 25,000 -> max 25000;
  Rs 25,000 to 60,000 -> min 25000 max 60000; Rs 60,000 to 100,000 ->
  min 60000 max 100000; Over Rs 100,000 -> min 100000; "Prefer not to say"
  -> unknown (skip).
- household size: "N" -> min=max=N; "6 or more" -> min 6.

Example: `{ "q": "income_bracket", "match": "lte", "value": 60000 }` passes
for "Under Rs 25,000" and "Rs 25,000 to 60,000" (both bracket maxes are
<= 60000). Use `lte` for thresholds that equal a bracket edge.

## No-information answers

Answers in SKIP_ANSWERS are treated as skipped, never as a fail:
"Prefer not to say", "Not sure", "No, not yet" (and legacy "Not yet").
This keeps the honest model: an unanswered NSER check never disqualifies,
it downgrades (likely) or defers (check).

For text questions, values are matched against the option strings exactly
(case-sensitive). Keep option strings stable: the engine and the wizard both
read questions.json, and stored answers are the option strings.

## Reasons

`reasons[]` are human-readable English strings rendered on the card (agent-02
renders them as-is; Urdu mapping of reasons is out of scope for the engine).
Reasons come from the passing criteria, the failing soft criterion, the
missing criteria, and the cap. De-duplicated, max 6 per card.

## Honesty rules (from the brief and CONTRACT.md)

- Every amount in schemes.json has `source` (official portal) and `updated`
  stamp ("2026-08"). Amounts are latest notified rates, not promises.
- `annualValuePkr: null` means no number is shown, only `valueNote`
  (Sehat Sahulat, Zakat, Mazdoor Card, Roshan Gharana).
- No live NSER lookup: the 8171 check is an apply step, never an automatic
  pass. A household answering "Not yet" is never told it is eligible on NSER.
- Zakat has NO age criterion (real-world: provincial zakat councils are
  means-tested, prioritizing widows, orphans, and disabled households). The
  zakat entry therefore treats `age_over_60` as a soft, non-qualifying
  signal: over-60 alone can never produce a status above `check`, and the
  card explains that need is verified by the local zakat council. Widow and
  disability are soft priority signals that strengthen the case but never
  lift the `check` cap.

## Verification

Contract check: Multan persona returns >= 4 schemes, >= 2 eligible/likely.

Persona answers: province Punjab, income "Under Rs 25,000", household_size
"4", female_widow "A widow", kids_in_school "Yes", pregnant_lactating "No",
disability "No", formal_employment "No", age_over_60 "No", farmer_land "No",
nser_checked "No, not yet".

Expected (verified 2026-08-14): kafalat eligible, taleem likely, sehat
eligible, zakat check, nigehban likely, mazdoor likely, peef likely, roshan
check (8 cards; himmat/kisan/eobi/nashonuma omitted as hard-disqualified).
Results.tsx total for this persona: 42,000 + 8,000 + 10,000 + 100,000 =
Rs 160,000 per year potential (check-status and null-value cards excluded).

Harness: work/agent-03/verify-engine.mjs (agent-03's folder). Compile from
a directory WITHOUT a tsconfig (the app tsconfig pulls in components and
path aliases), then run:

    node <app>/node_modules/typescript/bin/tsc \
      <app>/src/lib/engine.ts <app>/src/lib/types.ts \
      --outDir <agent-03>/.verify --rootDir <app>/src/lib \
      --module esnext --moduleResolution bundler --target es2022 --strict
    node <agent-03>/verify-engine.mjs

The harness asserts the contract check plus edge cases (empty answers,
hard disqualifiers, caps, unknown answers) and exits non-zero on failure.
