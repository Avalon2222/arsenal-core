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

export function pickerNeeded(): boolean {
  return !read(CHOICE) && !read(SEEN);
}
