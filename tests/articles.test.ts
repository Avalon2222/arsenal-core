import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { articlePath, articles, ARTICLES_ROOT, getArticle } from "../src/content/articles/index.ts";
import type { ArticleText } from "../src/content/articles/index.ts";
import { bekasiPages, bekasiPath, bekasiText } from "../src/content/bekasi.ts";
import { localPages, localPath, localText } from "../src/content/local.ts";
import { nichePages, nichePath, nicheText } from "../src/content/niche.ts";
import { getService, services } from "../src/content/services.ts";
import { toolPath, tools, TOOLS_ROOT } from "../src/content/tools.ts";
import { conceptWork } from "../src/content/work.ts";

const langs = ["en", "id"] as const;

const strings = (words: ArticleText) => [words.intro, ...words.sections.flatMap((section) => section.blocks.flatMap((block) => (typeof block === "string" ? [block] : block.list))), ...words.faqs.map((faq) => faq.a)];

/** The outline of a text: sections, and the kind and length of every block. */
const outline = (words: ArticleText) => [words.sections.map((section) => section.blocks.map((block) => (typeof block === "string" ? "p" : block.list.length))), words.faqs.length];

test("every article exists in both languages with the same outline", () => {
  assert.equal(new Set(articles.map((article) => article.slug)).size, articles.length);
  for (const article of articles) {
    assert.equal(getArticle(article.slug), article);
    assert.match(article.slug, /^[a-z0-9-]+$/);
    assert.deepEqual(outline(article.id), outline(article.en), article.slug);
    assert.ok(article.updated >= article.published, article.slug);
    assert.ok(getService(article.service), article.service);
    for (const slug of article.work) assert.ok(conceptWork.some((item) => item.slug === slug), slug);
    for (const source of article.sources) assert.match(source.href, /^https:\/\//);
  }
});

test("titles and descriptions fit a search result and repeat no other page", () => {
  for (const lang of langs) {
    const seen = new Set([...bekasiPages.map((page) => bekasiText(lang, page.slug)), ...localPages.map((page) => localText(lang, page.slug)), ...nichePages.map((page) => nicheText(lang, page.slug))].flatMap((words) => [words.title, words.description]));
    for (const article of articles) {
      const { title, description } = article[lang];
      assert.ok(title.length <= 62, `${title.length}: ${title}`);
      assert.ok(description.length >= 80 && description.length <= 158, `${description.length}: ${description}`);
      for (const value of [title, description]) {
        assert.ok(!seen.has(value), value);
        seen.add(value);
      }
    }
  }
});

test("links inside the articles lead to pages that exist", () => {
  const known = new Set(["/", "/work", "/pricing", "/build", "/profile", ARTICLES_ROOT, ...articles.map((article) => articlePath(article.slug)), ...bekasiPages.map((page) => bekasiPath(page.slug)), ...localPages.map((page) => localPath(page.slug)), ...nichePages.map((page) => nichePath(page.slug)), ...services.map((service) => `/services/${service.slug}`), TOOLS_ROOT, ...tools.map((tool) => toolPath(tool.slug))]);
  for (const article of articles) {
    for (const lang of langs) {
      for (const value of strings(article[lang])) {
        for (const [, href] of value.matchAll(/\]\(([^)\s]+)\)/g)) {
          if (href!.startsWith("/unduh/")) assert.ok(existsSync(new URL(`../public${href}`, import.meta.url)), `${article.slug}: ${href}`);
          else if (href!.startsWith("/")) assert.ok(known.has(href!.split("#")[0]!), `${article.slug}: ${href}`);
          else assert.match(href!, /^https:\/\//);
        }
      }
      // Answers are printed without markup, and no text of an article has amounts to fill in.
      for (const faq of article[lang].faqs) assert.doesNotMatch(faq.a, /\*\*|\]\(/, faq.q);
      assert.doesNotMatch(JSON.stringify(strings(article[lang])), /\{[a-z]/i, article.slug);
    }
  }
});

test("articles promise no ranking and stay in the voice of the site", () => {
  const text = JSON.stringify(articles.map((article) => [article.id, article.en]));
  assert.doesNotMatch(text, /kami jamin|dijamin (nomor|halaman|muncul)|we guarantee/i);
  assert.doesNotMatch(text, /\b(gw|lu|bikin|cuma|gampang|banget|nggak)\b/i);
  assert.ok(!text.includes("\u2014"));
});
