/**
 * The shape of a legal page. All three pages (privacy, terms, intellectual property) are
 * plain data in this folder and share one layout, components/legal/LegalPage.tsx.
 *
 * Inside any text, `**words**` are bold, `[words](/path)` is a link, and the studio's own
 * email address becomes a mail link. Paths are written without a language prefix.
 */
export type LegalCard = { title: string; note?: string; rows: { term: string; text: string }[] };

export type LegalBlock =
  /** A numbered clause: 3.1, 3.2 and so on. */
  | string
  /** A lettered list that belongs to the clause above it: (a), (b), (c). */
  | { list: string[] }
  /** Named terms with their meaning. */
  | { terms: { term: string; text: string }[] }
  /** One card per activity, provider or cookie, each with labelled rows. */
  | { cards: LegalCard[] };

export type LegalSection = {
  id: string;
  title: string;
  /** One plain sentence above the clauses. A reading aid, never a replacement for them. */
  gist?: string;
  blocks: LegalBlock[];
};

export type LegalDoc = {
  title: string;
  /** Short label for the tabs that link the pages to each other. */
  tab: string;
  description: string;
  h1: string;
  h1em: string;
  lead: string;
  summary: { title: string; items: string[] };
  sections: LegalSection[];
};

export type LegalLang = "en" | "id";
