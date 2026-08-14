// IMDAD stretch #12: natural-language assessment.
// POST {text} -> LLM extracts the 11 wizard fields -> engine.evaluate() ->
// { answers, results, urduSummary }. Env vars read from process.env only.
// No key configured -> 503 {error:"llm_unconfigured"}.

import { NextResponse } from "next/server";
import { evaluate } from "@/lib/engine";
import type { Answers, Question, Scheme, SchemeResult } from "@/lib/types";
import questionsFile from "@/data/questions.json";
import schemesFile from "@/data/schemes.json";

export const runtime = "nodejs";
export const maxDuration = 60;

const TIMEOUT_MS = 60_000;
const MAX_TEXT_LEN = 4000;
const MODEL_BUDGET = 8000; // reasoning model: small budgets return empty content

const questions: Question[] = (questionsFile.questions ?? []) as Question[];
const schemes: Scheme[] = (schemesFile.schemes ?? []) as Scheme[];

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function buildExtractSystem(): string {
  const lines = questions.map((q) => {
    if (q.kind === "income") {
      return "- income_bracket: a NUMBER, the household total monthly income in PKR. Convert words like \"25 hazar\" or \"twenty-five thousand\" to 25000. If the text gives a bound such as \"under 25,000\" or \"less than 25,000\", use that number (25000). Empty string if the text gives no figure at all.";
    }
    const opts = q.options.map((o, i) => (q.optionsUr?.[i] ? `${o} (${q.optionsUr[i]})` : o)).join(", ");
    return `- ${q.key}: one of [${opts}], or "" if the text does not say. Return the exact English option string.`;
  });
  return [
    "You extract household details from plain Urdu or English text for a Pakistan government benefit check.",
    "Return ONLY a JSON object with exactly this shape:",
    '{"answers": {"province": "...", "income_bracket": ..., "household_size": "...", "female_widow": "...", "kids_in_school": "...", "pregnant_lactating": "...", "disability": "...", "formal_employment": "...", "age_over_60": "...", "farmer_land": "...", "nser_checked": "..."}}',
    "Rules:",
    ...lines,
    "- Respect negations: if the text says someone is NOT something (نہیں), pick the negative option such as No.",
    '- Map common phrasings to options: "widow" -> A widow, "woman" -> An adult woman, "not registered" / "have not checked" -> No, not yet, "no" / "not" / "none" -> No.',
    "- province: if a city is mentioned, map it: Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, Sialkot, Bahawalpur, Sheikhupura -> Punjab; Karachi, Hyderabad, Sukkur, Larkana -> Sindh; Peshawar, Mardan, Swat, Abbottabad -> KPK; Quetta, Gwadar -> Balochistan; Islamabad -> Islamabad. Always fill province when any Pakistani city appears, even without the word province.",
    "- female_widow: if the text says the husband has died (e.g. 'biwi ka intiqal ho gaya', 'mera khawand faurat ho gaya', 'widow', 'husband died', 'بیوہ', 'فوت'), set 'A widow'. If an adult woman is the speaker or household member and no husband is mentioned, set 'An adult woman'.",
    "- kids_in_school: if children attend or go to school ('bachay school jaate hain', 'bachay parhte hain', 'school'), set 'Yes'.",
    "- Never invent or guess details that are not in the text. Unknown means empty string.",
    "Reply with the JSON object only, no other text.",
  ].join("\n");
}

// Deterministic safety net: fills the highest-value fields from the raw text
// even when the LLM misses them. Only fills fields that are still empty.
const CITY_PROVINCE: [RegExp, string][] = [
  [/لاهور|lہور|lahore|multan|فیصل آباد|faisalabad|rawalpindi|gujranwala|sialkot|bahawalpur|sheikhupura|راولپنڈی|گوجرانوالہ|سیالکوٹ|بہاولپور/i, "Punjab"],
  [/karachi|کراچی|hyderabad|حیدرآباد|sukkur|سکھر|larkana|لاڑکانہ|sindh|سندھ/i, "Sindh"],
  [/peshawar|پشاور|mardan|مردان|swat|سوات|abbottabad|kpk|خیبر/i, "KPK"],
  [/quetta|کوئٹہ|gwadar|گوادر|balochistan|بلوچستان/i, "Balochistan"],
  [/islamabad|اسلام آباد|اسلام‌آباد/i, "Islamabad"],
];
const WIDOW_PATTERNS =
  /intiqal|انتقال|فوت|وفات|بیوہ|widow|husband died|khawand|شوہر|mar gaya|مر گیا|husband.*(died|passed|no more)|سایہ.*سر/i;
const SCHOOL_PATTERNS = /school|اسکول|مکتب|parhte hain|پڑھتے ہیں|jaate hain|جاتے ہیں|bachay.*(school|اسکول|parh)/i;
const NO_JOB_PATTERNS =
  /kaam nahi|کام نہیں|no job|be rozgar|بے روزگار|naukri nahi|نوکری نہیں|rozgar nahi|کوئی کام|koi kaam|koi aamdani nahi|کوئی آمدنی نہیں/i;
const ARABIC_DIGITS: Record<string, string> = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
};

function parseIncomeFromText(text: string): number {
  const t = text.replace(/[۰-۹]/g, (c) => ARABIC_DIGITS[c] ?? c);
  const m = t.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*(hazar|hazaar|هزار|thousand)?/i);
  if (!m) return 0;
  const n = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return m[2] ? n * 1000 : n;
}

function inferFromText(text: string, answers: Answers): void {
  if (!answers.province) {
    for (const [re, province] of CITY_PROVINCE) {
      if (re.test(text)) {
        answers.province = province;
        break;
      }
    }
  }
  if (!answers.female_widow && WIDOW_PATTERNS.test(text)) {
    answers.female_widow = "A widow";
  }
  if (!answers.kids_in_school && SCHOOL_PATTERNS.test(text)) {
    answers.kids_in_school = "Yes";
  }
  if (!answers.income_bracket) {
    const income = parseIncomeFromText(text);
    if (income > 0) answers.income_bracket = toBracket(income);
  }
  if (!answers.formal_employment && NO_JOB_PATTERNS.test(text)) {
    answers.formal_employment = "No";
  }
}

const SUMMARY_SYSTEM = [
  "You write a short public-service notice in plain Urdu for a low-literacy household in Pakistan.",
  "Below are the results of a government benefit check: scheme name (English), status (eligible, likely, check), and reasons (English).",
  "Write ONE plain-Urdu paragraph (2 to 4 sentences) saying which schemes look possible and which need verification.",
  "Always end by telling the reader to verify details at the official portal before applying; this tool is not the government.",
  'Return only JSON: {"urduSummary": "..."}',
].join("\n");

interface LlmResult {
  ok: boolean;
  content?: string;
}

async function callLlm(system: string, user: string, maxTokens: number): Promise<LlmResult> {
  const base = (process.env.LLM_BASE_URL ?? "").replace(/\/+$/, "");
  const model = process.env.LLM_MODEL ?? "";
  const apiKey = process.env.LLM_API_KEY ?? "";
  if (!base || !model || !apiKey) return { ok: false };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false };
    const data = await res.json();
    const content: unknown = data?.choices?.[0]?.message?.content;
    const text = typeof content === "string" ? content.trim() : "";
    return text ? { ok: true, content: text } : { ok: false };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

function parseJsonLoose(s: string): unknown {
  const t = s.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(t);
  } catch {
    /* fall through to bracket extraction */
  }
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(t.slice(start, end + 1));
    } catch {
      /* not recoverable */
    }
  }
  return null;
}

function toBracket(income: number): string {
  if (!Number.isFinite(income) || income <= 0) return "";
  if (income <= 25000) return "Under Rs 25,000";
  if (income <= 60000) return "Rs 25,000 to 60,000";
  if (income <= 100000) return "Rs 60,000 to 100,000";
  return "Over Rs 100,000";
}

// Urdu and common-variant aliases for option values, mapped to canonical
// option strings so the engine only ever sees wizard vocabulary.
const ALIASES: Record<string, string> = {
  "بیوہ": "A widow",
  "عورت": "An adult woman",
  "ہاں": "Yes",
  "جی ہاں": "Yes",
  "نہیں": "No",
  "معلوم نہیں": "Not sure",
  "رجسٹرڈ": "Yes, we are registered",
  "ابھی نہیں": "No, not yet",
  "پنجاب": "Punjab",
  "سندھ": "Sindh",
  "خیبر پختونخوا": "KPK",
  "بلوچستان": "Balochistan",
  "اسلام آباد": "Islamabad",
  "دیگر": "Other",
  yes: "Yes",
  no: "No",
  none: "No",
  widow: "A widow",
  woman: "An adult woman",
  "not registered": "No, not yet",
  "have not checked": "No, not yet",
  "haven't checked": "No, not yet",
  "not yet": "No, not yet",
};

const CANONICAL: Record<string, Record<string, string>> = {};
for (const q of questions) {
  const m: Record<string, string> = {};
  q.options.forEach((o, i) => {
    m[o] = o;
    if (q.optionsUr?.[i]) m[q.optionsUr[i]] = o;
  });
  CANONICAL[q.key] = m;
}

// LLM output is normalized to wizard vocabulary before the engine sees it.
// Unknown or unlisted values become "" which the engine treats as a skip.
function normalizeAnswers(raw: Record<string, unknown>): Answers {
  const out: Answers = {};
  for (const q of questions) {
    const v = raw[q.key];
    if (q.kind === "income") {
      const num = typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d]/g, ""));
      out[q.key] = toBracket(num);
      continue;
    }
    const s = typeof v === "string" ? v.trim() : "";
    out[q.key] = CANONICAL[q.key]?.[s] ?? ALIASES[s] ?? ALIASES[s.toLowerCase()] ?? "";
  }
  return out;
}

const STATUS_UR: Record<string, string> = {
  eligible: "اہل",
  likely: "امکان ہے",
  check: "تصدیق درکار ہے",
};

function fallbackUrdu(results: SchemeResult[]): string {
  const parts = results
    .slice(0, 6)
    .map((r) => {
      const s = schemes.find((x) => x.id === r.schemeId);
      return `${s?.nameUr ?? s?.name ?? r.schemeId} (${STATUS_UR[r.status] ?? r.status})`;
    });
  const lead = parts.length ? `آپ کے لیے ممکنہ پروگرام: ${parts.join("، ")}۔` : "کوئی پروگرام نہیں ملا۔";
  return `${lead} تفصیلات سرکاری پورٹل پر تصدیق کریں۔ یہ ٹول حکومت نہیں ہے۔`;
}

export async function POST(req: Request) {
  if (!process.env.LLM_API_KEY || !process.env.LLM_BASE_URL || !process.env.LLM_MODEL) {
    return NextResponse.json({ error: "llm_unconfigured" }, { status: 503 });
  }

  let text: string;
  try {
    const body = await req.json();
    text = typeof body?.text === "string" ? body.text.trim() : "";
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!text) return NextResponse.json({ error: "text_required" }, { status: 400 });
  if (text.length > MAX_TEXT_LEN) return NextResponse.json({ error: "text_too_long" }, { status: 400 });

  const extraction = await callLlm(buildExtractSystem(), text, MODEL_BUDGET);
  if (!extraction.ok) return NextResponse.json({ error: "llm_call_failed" }, { status: 502 });
  const parsed = parseJsonLoose(extraction.content ?? "");
  if (!parsed || typeof parsed !== "object") {
    return NextResponse.json({ error: "llm_bad_json" }, { status: 502 });
  }

  const answers = normalizeAnswers((parsed as { answers?: Record<string, unknown> }).answers ?? {});
  inferFromText(text, answers);
  const results = evaluate(answers, schemes);

  // Second call: plain-Urdu summary paraphrasing the engine's reasons.
  // Falls back to a template if the LLM call fails, so the route never 500s
  // on the summary step.
  let urduSummary = fallbackUrdu(results);
  const summary = await callLlm(SUMMARY_SYSTEM, JSON.stringify(results), MODEL_BUDGET);
  if (summary.ok) {
    const sp = parseJsonLoose(summary.content ?? "");
    const text = (sp as { urduSummary?: unknown } | null)?.urduSummary;
    if (typeof text === "string" && text.trim()) urduSummary = text.trim();
  }

  return NextResponse.json({ answers, results, urduSummary });
}
