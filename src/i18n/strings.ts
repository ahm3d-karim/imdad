// IMDAD i18n: every visible UI string lives here, EN and UR.
// Task 4: Urdu toggle, Noto Nastaliq Urdu, localStorage persistence.
// Data-driven text (question labels, scheme names) comes from
// src/data/*.json with optional *Ur fields, falling back to EN.

export type Lang = "en" | "ur";

const en = {
  brand: "IMDAD",
  switchToUrdu: "اردو",
  switchToEnglish: "English",

  heroKicker: "Government aid, made simple",
  heroTitle: "The aid your family qualifies for, in one place.",
  heroSub:
    "Answer 11 simple questions about your household. IMDAD checks 12 government schemes, from BISP Kafalat to the Sehat Card, and shows what you may get and how to apply.",
  heroCta: "Check my benefits",
  heroNote:
    "No signup. No data leaves your phone. Scheme details are as of Aug 2026, verify at the official portal.",

  voiceTitle: "Tell us in your own words",
  voiceSub: "Describe your household. The quick check turns your words into the same results cards.",
  voicePlaceholder: "Example: widow in Multan, three children in school, no formal job, monthly income under 25,000.",
  voiceCta: "Check from my words",
  voiceLoading: "Checking your situation. This takes about 30 seconds.",
  voiceErrorTitle: "The quick check could not reach the service right now.",
  voiceErrorBody: "Your information stays on this device. Try the step-by-step wizard instead.",
  voiceFallback: "Use the step-by-step wizard",

  wizardTitle: "Check my benefits",
  wizardSub: "11 short questions. Nothing is saved anywhere.",
  questionOf: "Question {n} of {total}",
  back: "Back",
  next: "Next",
  skip: "Skip",
  optional: "Optional",
  optionalHint: "Optional. You can skip.",
  requiredHint: "Select an answer to continue",
  requiredError: "Please select an answer to continue",

  resultsTitle: "Your results",
  resultsSub: "Based on your answers, {n} of {total} schemes may apply.",
  resultsValueLabel: "Potential yearly value, if all confirmed",
  resultsValueNone: "Scheme values will be shown once confirmed at the portal.",
  resultsEmptyTitle: "No matching schemes found",
  resultsEmptyBody:
    "None of the 12 schemes matched your answers. Check your NSER status by sending your CNIC number to 8171, or visit your nearest tehsil office for help.",
  resultsRestart: "Start over",
  resultsCheckNote:
    "Every card carries criteria as of Aug 2026. Verify at the official portal before applying.",

  statusEligible: "Eligible",
  statusLikely: "Likely",
  statusCheck: "Check",

  whyLabel: "Why you may qualify",
  applyLabel: "How to apply",
  applyStepsLabel: "Steps",
  smsLabel: "SMS",
  portalLabel: "Portal",
  documentsLabel: "Documents needed",
  valueLabel: "Estimated yearly value",
  valueMissing: "Value confirmed at the portal",
  valueNotePrefix: "approx",
  updatedLabel: "Criteria as of {date}. Verify at the portal.",

  footerLine: "IMDAD. Every scheme the state owes you, in one place.",
  footerNote:
    "A hackathon project. Scheme information is public and changes; always verify at the official portal.",
} as const;

const ur: Record<keyof typeof en, string> = {
  brand: "امداد",
  switchToUrdu: "اردو",
  switchToEnglish: "English",

  heroKicker: "حکومتی امداد، آسان طریقے سے",
  heroTitle: "آپ کے خاندان کے لیے حکومتی امداد، ایک ہی جگہ۔",
  heroSub:
    "اپنے گھر کے بارے میں 11 آسان سوالوں کے جواب دیں۔ امداد 12 حکومتی سکیموں کی جانچ کرتا ہے، بینظیر کفالت سے لے کر صحت کارڈ تک، اور بتاتا ہے کہ آپ کو کیا مل سکتا ہے اور درخواست کیسے دینی ہے۔",
  heroCta: "میرے فوائد چیک کریں",
  heroNote:
    "کوئی رجسٹریشن نہیں۔ کوئی ڈیٹا آپ کے فون سے باہر نہیں جاتا۔ سکیموں کی تفصیل اگست 2026 تک ہے، سرکاری پورٹل پر تصدیق کریں۔",

  voiceTitle: "اپنے الفاظ میں بتائیں",
  voiceSub: "اپنے گھر کے بارے میں لکھیں۔ فوری جانچ آپ کے الفاظ کو انہی نتائج والے کارڈز میں بدل دیتی ہے۔",
  voicePlaceholder: "مثال: ملتان میں بیوہ، تین بچے اسکول میں، کوئی باقاعدہ ملازمت نہیں، ماہانہ آمدنی 25,000 سے کم۔",
  voiceCta: "میرے الفاظ سے چیک کریں",
  voiceLoading: "آپ کی صورتحال چیک ہو رہی ہے۔ اس میں تقریباً 30 سیکنڈ لگتے ہیں۔",
  voiceErrorTitle: "فوری جانچ فی الحال سروس تک نہیں پہنچ سکی۔",
  voiceErrorBody: "آپ کی معلومات اسی ڈیوائس پر رہتی ہیں۔ اس کے بجائے مرحلہ وار وزرڈ آزمائیں۔",
  voiceFallback: "مرحلہ وار وزرڈ استعمال کریں",

  wizardTitle: "میرے فوائد چیک کریں",
  wizardSub: "11 چھوٹے سوال۔ کہیں کچھ محفوظ نہیں ہوتا۔",
  questionOf: "سوال {n} از {total}",
  back: "پیچھے",
  next: "آگے",
  skip: "چھوڑیں",
  optional: "اختیاری",
  optionalHint: "اختیاری۔ آپ چھوڑ سکتے ہیں۔",
  requiredHint: "جاری رکھنے کے لیے ایک جواب منتخب کریں",
  requiredError: "براہ کرم جاری رکھنے کے لیے ایک جواب منتخب کریں",

  resultsTitle: "آپ کے نتائج",
  resultsSub: "آپ کے جوابات کی بنیاد پر، {total} میں سے {n} سکیمیں لاگو ہو سکتی ہیں۔",
  resultsValueLabel: "متوقع سالانہ رقم، اگر سب کی تصدیق ہو جائے",
  resultsValueNone: "سکیموں کی رقم پورٹل پر تصدیق کے بعد دکھائی جائے گی۔",
  resultsEmptyTitle: "کوئی مماثل سکیم نہیں ملی",
  resultsEmptyBody:
    "12 سکیموں میں سے کوئی بھی آپ کے جوابات سے مماثل نہیں۔ اپنا شناختی کارڈ نمبر 8171 پر بھیج کر این ایس ای آر حیثیت چیک کریں، یا مدد کے لیے اپنے قریبی تحصیل دفتر جائیں۔",
  resultsRestart: "دوبارہ شروع کریں",
  resultsCheckNote:
    "ہر کارڈ پر معیار اگست 2026 تک کا ہے۔ درخواست سے پہلے سرکاری پورٹل پر تصدیق کریں۔",

  statusEligible: "اہل",
  statusLikely: "امکان ہے",
  statusCheck: "تصدیق کریں",

  whyLabel: "آپ اہل کیوں ہو سکتے ہیں",
  applyLabel: "درخواست کیسے دیں",
  applyStepsLabel: "مراحل",
  smsLabel: "ایس ایم ایس",
  portalLabel: "پورٹل",
  documentsLabel: "مطلوبہ دستاویزات",
  valueLabel: "متوقع سالانہ رقم",
  valueMissing: "رقم پورٹل پر تصدیق کے بعد",
  valueNotePrefix: "تقریباً",
  updatedLabel: "معیار {date} تک۔ پورٹل پر تصدیق کریں۔",

  footerLine: "امداد۔ ہر وہ سکیم جو ریاست آپ پر واجب ہے، ایک ہی جگہ۔",
  footerNote:
    "ایک ہیکاتھون منصوبہ۔ سکیموں کی معلومات عوامی ہیں اور بدلتی رہتی ہیں؛ ہمیشہ سرکاری پورٹل پر تصدیق کریں۔",
};

export const copy = { en, ur };

export type CopyKey = keyof typeof en;

export function t(lang: Lang, key: CopyKey): string {
  return copy[lang][key];
}

export function tFmt(lang: Lang, key: CopyKey, vars: Record<string, string | number>): string {
  let s = copy[lang][key];
  for (const [k, v] of Object.entries(vars)) {
    s = s.replace(`{${k}}`, String(v));
  }
  return s;
}

export const LANG_STORAGE_KEY = "imdad-lang";

export function applyLang(lang: Lang): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang === "ur" ? "ur" : "en";
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // storage unavailable (private mode): toggle still works for the session
  }
}

/** Urdu display text for an option, falling back to the EN label. */
export function optText(lang: Lang, label: string, labelUr?: string): string {
  if (lang === "ur" && labelUr) return labelUr;
  return label;
}
