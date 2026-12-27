/**
 * Ranks search entries against what the visitor typed, with no server involved.
 * Each word of the query is matched against the title, keywords, subtitle and brief of an
 * entry: whole word, start of a word, part of a word, or a word with a typo or two.
 * The result is a score per entry; entries that match nothing are left out.
 */
import type { SearchEntry } from "./index.ts";

export type Match = { entry: SearchEntry; score: number; /** Every query word found something. */ complete: boolean };

/** Lower case, no accents, only letters, digits and spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokens(text: string): string[] {
  return normalize(text).split(" ").filter(Boolean);
}

/** Filler words in both languages. They are dropped from a query when something else remains. */
const STOP = new Set(
  "cara how buat untuk yang di ke dari dan atau saya aku gw gue kami kita mau ingin pengen pingin cari nyari bikin ada apa apakah ini itu dong kah ya nya tolong bisa gimana bagaimana dimana mana kalau kalo sama dengan juga lagi aja saja sih deh the a an for to of in on at my i we want need make build find me is it are be how do does you your please can could where what which with about show see get".split(
    " ",
  ),
);

/** The words of a query that carry meaning. */
export function queryWords(query: string): string[] {
  const all = tokens(query);
  const kept = all.filter((word) => !STOP.has(word));
  return kept.length ? kept : all;
}

/** Edit distance with transpositions, stopped early once it passes `max`. */
export function editDistance(a: string, b: string, max: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  let beforePrevious: number[] = [];
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, beforePrevious[j - 2]! + 1);
      current.push(value);
      if (value < best) best = value;
    }
    if (best > max) return max + 1;
    beforePrevious = previous;
    previous = current;
  }
  return previous[b.length]!;
}

/** How well one query word matches one indexed word, from 0 to 1. */
function wordScore(query: string, word: string): number {
  if (query === word) return 1;
  // The start of a word counts for more the larger the part typed: "wa" says little about "wastu".
  if (query.length >= 2 && word.startsWith(query)) return 0.85 * (0.5 + (0.5 * query.length) / word.length);
  if (query.length >= 3 && word.includes(query)) return 0.6 * (0.5 + (0.5 * query.length) / word.length);
  if (query.length >= 4) {
    const allowed = query.length >= 7 ? 2 : 1;
    const distance = editDistance(query, word, allowed);
    if (distance <= allowed) return distance === 1 ? 0.6 : 0.45;
    // A typo in the first letters of a longer word ("dashbord" for "dashboards").
    if (word.length > query.length && editDistance(query, word.slice(0, query.length), allowed) <= allowed) return 0.5;
  }
  return 0;
}

type Field = { words: string[]; phrase: string; weight: number };

const prepared = new WeakMap<SearchEntry, Field[]>();

function fields(entry: SearchEntry): Field[] {
  const cached = prepared.get(entry);
  if (cached) return cached;
  const make = (value: string, weight: number): Field => ({ words: tokens(value), phrase: normalize(value), weight });
  // A question's title is a whole sentence, so any one word in it says less than a word of a name.
  const result = [make(entry.title, entry.group === "faq" ? 6 : 10), make(entry.keywords.join(" "), 7), make(entry.subtitle, 5), make(entry.brief, 3)];
  prepared.set(entry, result);
  return result;
}

/** The score of one entry for a query, 0 when nothing matches. */
export function scoreEntry(entry: SearchEntry, query: string): Match | null {
  const words = queryWords(query);
  if (!words.length) return null;
  const entryFields = fields(entry);
  let total = 0;
  let matched = 0;
  for (const queryWord of words) {
    // The best field counts in full; a second field that also matches adds a little, so a
    // word found in both the title and the keywords beats a word found once in a description.
    let best = 0;
    let second = 0;
    for (const field of entryFields) {
      let inField = 0;
      for (const word of field.words) {
        const value = wordScore(queryWord, word) * field.weight;
        if (value > inField) inField = value;
      }
      if (inField > best) {
        second = best;
        best = inField;
      } else if (inField > second) second = inField;
    }
    if (best > 0) matched += 1;
    total += best + 0.35 * second;
  }
  if (!matched) return null;
  const complete = matched === words.length;
  // Half the words missing is not a match: "wedding dashboard" should not find every dashboard.
  if (!complete && matched / words.length < 0.5) return null;
  if (!complete) total *= 0.45;
  const phrase = words.join(" ");
  const title = entryFields[0]!.phrase;
  // A page to read about a subject gives way to the demo or service that carries it.
  if (entry.reading) total *= 0.56;
  else if (phrase.length >= 3 && title.startsWith(phrase)) total *= 1.35;
  else if (phrase.length >= 4 && title.includes(phrase)) total *= 1.15;
  else if (phrase.length >= 4 && words.length > 1 && entryFields[1]!.phrase.includes(phrase)) total *= 1.15;
  total *= groupWeight[entry.group];
  return { entry, score: Math.round(total * 100) / 100, complete };
}

const groupOrder = { action: 0, page: 1, service: 2, project: 3, person: 4, package: 5, faq: 6 } as const;

/** Pages and services come first when the scores are close; a package or a question is a detail of them. */
const groupWeight = { action: 1, page: 1.15, service: 1.1, project: 1, person: 1, package: 0.8, faq: 0.75 } as const;

/** The best entries for a query, strongest first. Ties keep the order pages, services, projects. */
export function rank(entries: SearchEntry[], query: string, limit = 12): Match[] {
  const matches: Match[] = [];
  for (const entry of entries) {
    const match = scoreEntry(entry, query);
    if (match && match.score >= 2.5) matches.push(match);
  }
  matches.sort((a, b) => b.score - a.score || groupOrder[a.entry.group] - groupOrder[b.entry.group]);
  return matches.slice(0, limit);
}

/**
 * Whether the AI should take a look too: the local results are weak or the visitor wrote
 * a sentence. Strong, short hits ("kos", "chatbot") need no help.
 */
export function wantsAi(query: string, matches: Match[]): boolean {
  if (normalize(query).length < 3) return false;
  if (!matches.length) return true;
  const top = matches[0]!;
  if (queryWords(query).length >= 3) return top.score < 14;
  return top.score < 7 || !top.complete;
}
