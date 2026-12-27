import { buktiTransfer } from "./bukti-transfer.ts";
import { chatbot } from "./chatbot.ts";
import { domain } from "./domain.ts";
import { googleBisnis } from "./google-bisnis.ts";
import { google } from "./google.ts";
import { instagram } from "./instagram.ts";
import { landingPage } from "./landing-page.ts";
import { laporan } from "./laporan.ts";
import { membalasReview } from "./membalas-review.ts";
import type { Article } from "./types.ts";
import { video } from "./video.ts";

export type { Article, ArticleBlock, ArticleText } from "./types.ts";

/** Practical answers to questions people type into Google. One file per article, newest subject first. */
export const articles: Article[] = [google, googleBisnis, chatbot, laporan, landingPage, instagram, membalasReview, buktiTransfer, domain, video];

export const ARTICLES_ROOT = "/artikel";

export const articlePath = (slug: string) => `${ARTICLES_ROOT}/${slug}`;

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
