import assert from "node:assert/strict";
import { test } from "node:test";
import { articlePath, articles, getArticle } from "../src/content/articles/index.ts";
import type { ArticleBlock } from "../src/content/articles/index.ts";
import { getService, services } from "../src/content/services.ts";
import { toolPath, tools, toolsText, TOOLS_ROOT } from "../src/content/tools.ts";
import { llmsText } from "../src/lib/llms.ts";
import { rank } from "../src/lib/search/match.ts";
import { searchIndex } from "../src/lib/search/index.ts";
import { formatCash, parseAmount, typeAmount } from "../src/lib/tools/amount.ts";
import { addDays, costPrice, discounted, documentNumber, invoiceTotals, percentOff, priceBefore, roundUp } from "../src/lib/tools/calc.ts";
import { qrShape, qrSvg, webAddress, wifiText } from "../src/lib/tools/qr.ts";
import { waDisplay, waLink, waNumber } from "../src/lib/tools/whatsapp.ts";
import { amountWords, numberWords } from "../src/lib/tools/words.ts";

/** Types a text key by key, the way a field receives it. */
const type = (text: string, lang: "en" | "id", decimals?: number) => [...text].reduce((value, key) => typeAmount(value, value + key, lang, decimals), "");

test("amounts are read in either notation", () => {
  for (const [text, lang, value] of [["Rp 1.500.000", "id", 1500000], ["1.500.000,50", "id", 1500000.5], ["1,500,000", "id", 1500000], ["1,500.50", "id", 1500.5], ["0.5", "id", 0.5], ["0,5", "id", 0.5], ["1.5", "id", 1.5], ["1.000", "id", 1000], ["0.125", "id", 0.125], ["18", "id", 18], ["", "id", 0], ["abc", "id", 0], ["1,500", "en", 1500], ["1.500", "en", 1.5], ["$12.50", "en", 12.5], ["1.500.000", "en", 1500000]] as const) {
    assert.equal(parseAmount(text, lang), value, `${lang} ${text}`);
  }
  assert.equal(parseAmount("1,500", "id", 0), 1500);
});

test("thousands are grouped while typing and decimals survive", () => {
  assert.equal(type("1500000", "id", 0), "1.500.000");
  assert.equal(type("1.500.000", "id", 0), "1.500.000");
  assert.equal(type("1500000", "en", 2), "1,500,000");
  assert.equal(type("1500.75", "en", 2), "1,500.75");
  assert.equal(type("1000", "id"), "1.000");
  assert.equal(type("1.000", "id"), "1.000");
  assert.equal(type("12000", "id"), "12.000");
  assert.equal(type("1234567890123456", "id", 0), "123.456.789.012");
  for (const text of ["0,5", "0.5"]) assert.equal(parseAmount(type(text, "id"), "id"), 0.5, text);
  for (const text of ["18,25", "18.25"]) assert.equal(parseAmount(type(text, "id"), "id"), 18.25, text);
  assert.equal(parseAmount(type("1500,5", "id"), "id"), 1500.5);
  assert.equal(parseAmount(type("1500.5", "id"), "id"), 1500.5);
  assert.equal(typeAmount("15.000", "15.00", "id"), "1.500");
  assert.equal(typeAmount("1", "", "id"), "");
  assert.equal(typeAmount("", "Rp 1.500.000", "id", 0), "1.500.000");
  assert.equal(typeAmount("0,5", "0,5,", "id"), "0,5");
});

test("money is written in the notation of the page", () => {
  assert.equal(formatCash(20000, "IDR", "id"), "Rp\u00a020.000");
  assert.equal(formatCash(12.5, "USD", "en"), "US$12.50");
  assert.equal(formatCash(-1500, "IDR", "id"), "-Rp\u00a01.500");
  assert.equal(formatCash(-0.2, "IDR", "id"), "Rp\u00a00");
});

test("amounts in words", () => {
  for (const [value, words] of [[0, "nol"], [10, "sepuluh"], [11, "sebelas"], [12, "dua belas"], [20, "dua puluh"], [100, "seratus"], [111, "seratus sebelas"], [1000, "seribu"], [1100, "seribu seratus"], [2001, "dua ribu satu"], [11000, "sebelas ribu"], [100000, "seratus ribu"], [1000000, "satu juta"], [1250000, "satu juta dua ratus lima puluh ribu"], [1001000000, "satu miliar satu juta"], [999999999999, "sembilan ratus sembilan puluh sembilan miliar sembilan ratus sembilan puluh sembilan juta sembilan ratus sembilan puluh sembilan ribu sembilan ratus sembilan puluh sembilan"]] as const) {
    assert.equal(numberWords(value, "id"), words, String(value));
  }
  assert.equal(amountWords(1250000, "IDR", "id"), "Satu juta dua ratus lima puluh ribu rupiah");
  assert.equal(amountWords(1250.5, "USD", "en"), "One thousand two hundred fifty US dollars and fifty cents");
  assert.equal(amountWords(19.99, "GBP", "en"), "Nineteen pounds sterling and ninety-nine pence");
  assert.equal(amountWords(12.5, "USD", "id"), "Dua belas dolar AS lima puluh sen");
});

test("the cost calculator gives the numbers of the article about it", () => {
  const input = {
    ingredients: [{ price: 200000, pack: 1000, used: 18 }, { price: 20000, pack: 1000, used: 120 }, { price: 40000, pack: 1000, used: 20 }, { price: 60000, pack: 50, used: 1 }],
    yield: 1,
    monthly: 6000000,
    sold: 1500,
    margin: 40,
    commission: 20,
    step: 500,
  };
  const cost = costPrice(input);
  assert.equal(Math.round(cost.ingredient), 8000);
  assert.equal(Math.round(cost.full), 12000);
  assert.equal(cost.shop!.rounded, 20000);
  assert.equal(cost.app!.rounded, 30000);
  assert.equal(Math.round(cost.shop!.profit), 8000);
  assert.equal(Math.round(cost.app!.profit), 12000);
  assert.equal(cost.breakEven, 500);
  // A pot of Rp 450.000 that serves 30.
  assert.equal(costPrice({ ...input, ingredients: [{ price: 450000, pack: 1, used: 1 }], yield: 30, monthly: 0 }).ingredient, 15000);
  assert.equal(costPrice({ ...input, margin: 80, commission: 20 }).app, null);
  assert.equal(costPrice({ ...input, ingredients: [], monthly: 0 }).shop, null);
  assert.equal(costPrice({ ...input, ingredients: [{ price: 100, pack: 0, used: 5 }], monthly: 0 }).ingredient, 0);
  assert.equal(roundUp(20000.0000001, 500), 20000);
  assert.equal(roundUp(20001, 500), 20500);
});

test("discounts", () => {
  const two = discounted(200000, [50, 20]);
  assert.equal(Math.round(two.net), 80000);
  assert.equal(Math.round(two.percent), 60);
  const taxed = discounted(100000, [10], 11);
  assert.equal(Math.round(taxed.total), 99900);
  assert.equal(Math.round(percentOff(250000, 175000)), 30);
  assert.equal(Math.round(priceBefore(175000, 30)), 250000);
  assert.equal(priceBefore(1, 100), 0);
  assert.equal(discounted(0, [10]).percent, 0);
});

test("an invoice adds up as printed", () => {
  const totals = invoiceTotals([{ text: "a", quantity: 2, price: 350000 }, { text: "b", quantity: 1, price: 150000 }], { paid: 400000 });
  assert.deepEqual(totals, { subtotal: 850000, discount: 0, tax: 0, total: 850000, due: 450000 });
  const cents = invoiceTotals([{ text: "a", quantity: 3, price: 9.99 }], { discount: 10, tax: 11, decimals: 2 });
  assert.deepEqual(cents, { subtotal: 29.97, discount: 3, tax: 2.97, total: 29.94, due: 29.94 });
  assert.equal(documentNumber("INV", "2027-01-02"), "INV/2027/01/001");
  assert.equal(addDays("2027-01-28", 7), "2027-02-04");
});

test("WhatsApp numbers in the forms people use", () => {
  for (const text of ["0812-3456-7890", "62 812 3456 7890", "+62 812-3456-7890", "+62 0812 3456 7890", "812 3456 7890", "006281234567890"]) assert.deepEqual(waNumber(text, "id"), { number: "6281234567890" }, text);
  assert.deepEqual(waNumber("+1 (415) 555-0100", "en"), { number: "14155550100" });
  assert.equal(waNumber("0415 555 010", "en").problem, "country");
  assert.equal(waNumber("0812", "id").problem, "length");
  assert.deepEqual(waNumber("", "id"), { number: "" });
  assert.equal(waDisplay("6281234567890"), "+62 812-3456-7890");
  assert.equal(waLink("6281234567890"), "https://wa.me/6281234567890");
  assert.equal(waLink("6281234567890", "Halo, masih ada?\nTerima kasih & salam"), "https://wa.me/6281234567890?text=Halo%2C%20masih%20ada%3F%0ATerima%20kasih%20%26%20salam");
  assert.doesNotThrow(() => waLink("6281234567890", "a\ud83d"));
});

test("QR codes", () => {
  assert.equal(wifiText({ name: "Kedai; Kopi", password: 'a:b"c', hidden: false }), 'WIFI:T:WPA;S:Kedai\\; Kopi;P:a\\:b\\"c;;');
  assert.equal(wifiText({ name: "Tamu", password: "", hidden: true }), "WIFI:T:nopass;S:Tamu;H:true;;");
  assert.equal(webAddress("tokosaya.com/menu"), "https://tokosaya.com/menu");
  assert.equal(webAddress(" http://a.id "), "http://a.id");
  assert.equal(webAddress("mailto:a@b.id"), "mailto:a@b.id");
  assert.equal(webAddress("toko.com:8080"), "https://toko.com:8080");
  const shape = qrShape("https://adfastones.com")!;
  assert.ok(shape.size >= 33);
  assert.equal(qrShape(""), null);
  assert.equal(qrShape("x".repeat(5000)), null);
  const svg = qrSvg(shape, "#111111", "Menu <baru>");
  assert.match(svg, /Menu &#60;baru&#62;/);
  assert.doesNotMatch(svg, /<baru>/);
});

/* ---------- the pages around the tools ---------- */

const langs = ["en", "id"] as const;
const strings = (blocks: ArticleBlock[]) => blocks.flatMap((block) => (typeof block === "string" ? [block] : block.list));

test("every tool has complete texts in both languages, with its own title and description", () => {
  for (const lang of langs) {
    const seen = new Set(articles.flatMap((article) => [article[lang].title, article[lang].description]));
    for (const words of [toolsText(lang), ...tools.map((tool) => tool[lang])]) {
      assert.ok(words.title.length <= 60, `${words.title.length}: ${words.title}`);
      assert.ok(words.description.length >= 80 && words.description.length <= 158, `${words.description.length}: ${words.description}`);
      for (const value of [words.title, words.description]) {
        assert.ok(!seen.has(value), value);
        seen.add(value);
      }
    }
  }
  for (const tool of tools) {
    assert.match(tool.slug, /^[a-z-]+$/);
    assert.ok(getService(tool.service), tool.service);
    for (const slug of tool.articles) assert.ok(getArticle(slug), slug);
    for (const lang of langs) assert.ok(tool[lang].steps.length === 3 && tool[lang].faqs.length >= 4 && tool[lang].sections.length >= 3, tool.slug);
  }
});

test("links in the tool texts lead to pages that exist, and the voice is the one of the site", () => {
  const known = new Set([TOOLS_ROOT, ...tools.map((tool) => toolPath(tool.slug)), ...articles.map((article) => articlePath(article.slug)), ...services.map((service) => `/services/${service.slug}`)]);
  for (const tool of tools) {
    for (const lang of langs) {
      for (const value of tool[lang].sections.flatMap((section) => strings(section.blocks))) {
        for (const [, href] of value.matchAll(/\]\(([^)\s]+)\)/g)) assert.ok(known.has(href!), `${tool.slug}: ${href}`);
      }
      for (const faq of tool[lang].faqs) assert.doesNotMatch(faq.a, /\*\*|\]\(|\{[a-z]/i, faq.q);
    }
  }
  const text = JSON.stringify([tools, toolsText("id"), toolsText("en")]);
  assert.doesNotMatch(text, /\b(gw|lu|bikin|cuma|gampang|banget|nggak)\b/i);
  assert.ok(!text.includes("\u2014"));
});

test("the site search finds each tool by the words people use", () => {
  for (const [query, slug] of [["buat link wa", "buat-link-wa"], ["buat qr code", "buat-qr-code"], ["kalkulator hpp", "kalkulator-hpp"], ["invoice online", "invoice-online"], ["kwitansi online", "kwitansi-online"], ["kalkulator diskon", "kalkulator-diskon"]] as const) {
    assert.equal(rank(searchIndex("id"), query)[0]?.entry.id, `tool:${slug}`, query);
  }
});

test("llms.txt names every service, tool and article once and only links to this site", () => {
  const text = llmsText();
  for (const path of [...services.map((service) => `/services/${service.slug}`), ...tools.map((tool) => toolPath(tool.slug)), ...articles.map((article) => articlePath(article.slug))]) assert.ok(text.includes(`https://adfastones.com${path}`), path);
  for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) assert.match(href!, /^https:\/\/adfastones\.com/);
  assert.doesNotMatch(text, /\{[a-zA-Z]|undefined|NaN|github/);
});
