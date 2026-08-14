import { applyLang, type Lang } from "./strings";

// Tiny external store for the persisted UI language, consumed via
// useSyncExternalStore so components stay in sync without effects
// (keeps react-hooks/set-state-in-effect clean). The layout's inline
// head script already set lang/dir before first paint; this store just
// adopts those values and owns subsequent changes.

let current: Lang = "en";
let synced = false;
const listeners = new Set<() => void>();

function syncFromDom(): Lang {
  if (!synced && typeof document !== "undefined") {
    synced = true;
    current = document.documentElement.lang === "ur" ? "ur" : "en";
  }
  return current;
}

export function subscribeLang(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function getLangSnapshot(): Lang {
  return syncFromDom();
}

export function getLangServerSnapshot(): Lang {
  return "en";
}

export function setLangAndApply(next: Lang): void {
  current = next;
  applyLang(next);
  listeners.forEach((cb) => cb());
}
