# IMDAD (امداد)

The single door to every government benefit scheme the state owes you.

IMDAD means "aid" in Urdu. It is a 11-question wizard that tells any
household in Pakistan which benefit schemes they qualify for, and exactly
how to apply for each one.

## The problem it solves

Benefit non-take-up. Pakistan's social protection is fragmented across
federal and provincial programs: BISP Kafalat, Taleem Wazaif, Nashonuma,
Sehat Sahulat Card, Zakat, Punjab Nigehban, Himmat Card, Kisan Card, EOBI
pension, Mazdoor Card, Endowment Fund, Roshan Gharana. Poor families do
not know what they qualify for, so millions of rupees in aid go unclaimed
every year. This is an information-asymmetry market failure in public
policy, and it is fixable with one URL.

## How it works

1. Answer 11 one-screen questions: province, income bracket, household
   size, female member or widow, kids in school, pregnant or lactating,
   disability, formal employment, age over 60, farmer, NSER check.
2. Get a results card per scheme: the benefit, its approximate annual
   value in PKR, a confidence badge, and the exact apply path (portal,
   SMS code, office, documents).

Confidence model (honest, never fake):

- ELIGIBLE: matches published criteria
- LIKELY: matches on proxies, verify at the office
- CHECK: borderline, see the portal

Every card carries a "criteria as of Aug 2026, verify at the portal"
stamp with the scheme's last-updated date. No live NSER lookup (the
official portal is captcha-walled); IMDAD deep-links to 8171 and the
official portals instead.

## Stack

- Next.js (App Router) + Tailwind CSS, deployed on Vercel
- Pure client-side static JSON rules engine: no auth, no database, no
  backend API
- English-first UI with a working Urdu toggle (Noto Nastaliq Urdu)
- Independence-day design language: deep green, off-white, gold, "79" motif

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Production build:

```bash
npm run build
npm run start
```

## Repo layout

- `src/app/` single route `/` (landing, wizard, results, client-side state)
- `src/app/components/` wizard, results, scheme cards
- `src/i18n/` EN/UR copy maps
- `src/data/` schemes.json, questions.json (the rules data)
- `src/lib/` engine.ts, types.ts (the matching engine)

## Demo path

Try this persona in the wizard: a widow in Multan, 3 children, no formal
job. Expected outcome: 4+ scheme cards (Kafalat eligible, Taleem likely,
Sehat Sahulat Card eligible, Zakat check), with a combined potential of
roughly Rs 150,000 to 200,000 per year.

## Links

- Repository: https://github.com/ahm3d-karim/imdad
- Live app: Vercel deployment pending (import the repo in the Vercel
  dashboard for auto-deploy)
