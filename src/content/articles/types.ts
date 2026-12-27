import type { Faq } from "../faq.ts";

/**
 * A paragraph or a numbered list. Both may hold **bold** and [links](/path); a path on this
 * site is written without a language prefix.
 */
export type ArticleBlock = string | { list: string[] };

export type ArticleText = {
  title: string;
  description: string;
  headline: { lead: string; em: string };
  /** The answer in a few sentences, for readers who stop here. */
  intro: string;
  sections: { title: string; blocks: ArticleBlock[] }[];
  faqs: Faq[];
};

export type Article = {
  slug: string;
  published: string;
  updated: string;
  /** Service the article leads to. */
  service: string;
  /** Concept projects that show the subject at work. */
  work: string[];
  /** Pages that the facts come from. */
  sources: { label: string; href: string }[];
  words: string[];
  en: ArticleText;
  id: ArticleText;
};
