# IMDAD (امداد)

> The single door to every government benefit scheme the state owes you.

**Live app: https://imdad-beta.vercel.app**

IMDAD ("aid" in Urdu) is a web app that tells any household in Pakistan
which government benefit schemes they qualify for, and exactly how to
apply for each one. Built for GDG Code 2026, theme: Pakistan @ 79.

---

## The problem

Benefit non-take-up. Pakistan's social protection is fragmented across
federal and provincial programs: BISP Kafalat, Taleem Wazaif, Nashonuma,
Sehat Sahulat Card, Zakat, Punjab Nigehban, Himmat Card, Kisan Card, EOBI
pension, Mazdoor Card, Endowment Fund, Roshan Gharana. Each scheme has its
own portal, its own SMS code, its own office, its own paperwork.

A poor family has no practical way to learn what they qualify for. The
result: millions of rupees in government aid go unclaimed every year.
This is an information-asymmetry market failure in public policy, and it
is fixable with one URL.

## What it does

- **11-question wizard**: province, income, household size, widow/female
  member, kids in school, pregnancy, disability, employment, age, farmer,
  NSER status. One question per screen, works on a $50 phone.
- **Urdu voice-of-user path**: describe your situation in plain Urdu
  ("meri biwi ka intiqal ho gaya hai, teen bachay school jaate hain...")
  and an LLM extracts your answers, runs the same engine, and replies with
  a plain-Urdu summary. The LLM never decides eligibility: it only
  translates. Every call still comes from the deterministic rules engine.
- **Results per scheme**: benefit + approximate annual value in PKR, a
  confidence badge, and the exact apply path (portal link, 8171 SMS,
  office, documents required).
- **Honest confidence model**:
  - `ELIGIBLE` matches published criteria
  - `LIKELY` matches on proxies, verify at the office
  - `CHECK` borderline, see the portal
- Every card carries a "criteria as of Aug 2026, verify at the portal"
  stamp. No invented numbers, no fake claims: amounts are real and
  sourced, or they are not shown.
- **English-first UI with a full Urdu toggle** (Noto Nastaliq Urdu, RTL,
  persisted). Designed for low-literacy users: big text, plain language,
  keyboard accessible, WCAG AA contrast throughout.
- **12 schemes, 8 deep**: BISP Kafalat, Taleem Wazaif, Nashonuma, Sehat
  Sahulat Card, Zakat, Nigehban, Himmat Card, Kisan Card, EOBI, Mazdoor
  Card, Punjab Endowment Fund, Roshan Gharana solar.

## Stack

- Next.js (App Router) + Tailwind CSS, deployed on Vercel
- Static JSON rules engine (`src/lib/engine.ts` + `src/data/schemes.json`)
  with no auth, no database, no lock-in
- One server route: `POST /api/assess` (optional LLM extraction, env-gated:
  app works fully without it)
- Design: deep green #01411C, off-white, gold accent; independence-era
  identity without cliche

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Optional LLM path (the Urdu textarea). Without these, the feature hides
gracefully and the wizard carries the app:

```bash
cp .env.example .env.local  # or create it:
# LLM_API_KEY=your_key
# LLM_BASE_URL=https://opencode.ai/zen/go/v1
# LLM_MODEL=deepseek-v4-flash
```

Production build:

```bash
npm run build
npm run start
```

## Repo layout

- `src/app/` single route `/` (landing, wizard, results, client-side state)
- `src/app/components/` wizard, results, scheme cards, voice section
- `src/app/api/assess/` LLM extraction route (optional)
- `src/i18n/` EN/UR copy maps, language store
- `src/data/` schemes.json, questions.json (the rules data, all real)
- `src/lib/` engine.ts, types.ts (the matching engine)

## Demo path

Try this persona in the wizard (or the Urdu textarea):

> Widow in Multan, 3 children in school, no formal job, household income
> under Rs 25,000 a month.

Expected outcome: 8 scheme cards (Kafalat eligible, Sehat Sahulat Card
eligible, Taleem/Nigehban/Mazdoor/Endowment likely, Zakat and Roshan
Gharana check), combined potential roughly Rs 160,000 per year.

## Links

- Live app: https://imdad-beta.vercel.app
- Repository: https://github.com/ahm3d-karim/imdad
- Built with: Next.js, Tailwind, Vercel. GDG Code 2026.
