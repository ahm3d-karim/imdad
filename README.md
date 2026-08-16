# IMDAD: built in 2 hours, placed top 5 at GDG Chai Aur Code

امداد (IMDAD) means "help" in Urdu. This app tells a Pakistani family which government benefits they qualify for, in about two minutes, in Urdu or English.

**Status: ARCHIVED.** This repo is the frozen v1 snapshot: the exact codebase submitted at the GDG Chai Aur Code hackathon (Aug 14, 2026, theme "Pakistan @ 79"), built in under 2 hours from theme reveal to repo submission, placed top 5. Active development continues at [ahm3d-karim/imdad-v2](https://github.com/ahm3d-karim/imdad-v2).

Live: https://imdad-beta.vercel.app (serves this v1 until v2 ships)

![IMDAD landing page](docs/imdad-v1-landing.png)

## What it does

- An 11-question wizard (income, province, household size, school enrollment, disability, job, farming, NSER status...) that returns a card for each of 12 government schemes
- Each card shows an ELIGIBLE / LIKELY / CHECK verdict, what to apply for, the annual value, and the official source
- A free-text check: describe your situation in plain words, an LLM extracts the details, and the same rules engine evaluates. The LLM never decides eligibility, it only fills the form
- Full Urdu (right-to-left) and English, with a live toggle

The 12 schemes: BISP Kafalat, Taleem Wazaif, Nashonuma, Sehat Sahulat, Zakat, Himmat Card, Kissan Card, EOBI, Nigehban, Mazdoor Card, PEEF, Roshan Gharana.

## The 2-hour build

Theme revealed around 9pm on Independence Day night. Repo submitted before 11pm. One human orchestrator, four AI agents in parallel (frontend, logic/data, content, QA). No agent talked to another agent: coordination was files only, a task board, append-only status logs, and a contract file that defined every data shape before code was written.

The delivery gate before anything counted: no invented stats, contrast-checked, keyboard navigable, no dead controls, an anti-slop scan, and EN + UR verified end to end.

It was not clean. Three agents sat blocked for an hour because the brief file was empty. Two built the same types file in different folders. The domain we wanted belonged to someone else's blood donation app, so this ships as imdad-beta. The demo persona at submission: a widow in Multan, income under Rs 25,000, kids in school, 8 cards, Rs 160,000 a year if all confirmed.

## Stack

Next.js (App Router), TypeScript, a pure deterministic rules engine (src/lib/engine.ts), a serverless LLM extraction route (src/app/api/assess), deployed on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The wizard works without any configuration. The free-text LLM check needs LLM_BASE_URL, LLM_MODEL and LLM_API_KEY in .env.local (see .env.example).

## Why it is archived

v1 was built to win a hackathon. v2 is built to be used: the rules get province-level correctness and tests, the links get fixed, the LLM route gets rate limits and a cache, and the reach gets a WhatsApp front door. Follow along at [ahm3d-karim/imdad-v2](https://github.com/ahm3d-karim/imdad-v2).
