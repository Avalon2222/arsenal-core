/** Remembers the visitor's language choice so the first-visit picker only shows once. */
const CHOICE = "adfa.language";
const SEEN = "adfa.languageAsked";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the choice only lasts for this page */
  }
}

export function rememberLang(lang: string) {
  write(CHOICE, lang);
  write(SEEN, "1");
}

export function markPickerSeen() {
  write(SEEN, "1");
}

const INDONESIAN_ZONES = new Set(["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura", "Asia/Ujung_Pandang"]);

/**
 * The language the first-visit gate opens in when nobody chooses. A device set to Indonesian, or
 * to an Indonesian time zone, gets Indonesian; everyone else gets the language of the page, which
 * is English at the root. The visitor can still pick the other door.
 */
export function gateDefault(pageLang: "en" | "id", languages: readonly string[] = navigator.languages ?? [navigator.language], zone = deviceZone()): "en" | "id" {
  if (pageLang === "id") return "id";
  const indonesian = languages.some((code) => /^(id|in)(-|$)/i.test(code || ""));
  return indonesian || INDONESIAN_ZONES.has(zone) ? "id" : pageLang;
}

function deviceZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}

export function pickerNeeded(): boolean {
  return !read(CHOICE) && !read(SEEN);
}
