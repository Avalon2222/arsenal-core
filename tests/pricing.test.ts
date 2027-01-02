import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import type { Price, Selection, SingleId } from "../src/content/pricing.ts";
import { betterOffer, BUNDLES, bundleSaving, CARE, CARE_YEAR, cheapestFor, CURRENCIES, currencyOf, discountOf, fillAmounts, flat, formatMoney, formatMoneyShort, LAUNCH_CLIENTS, lineName, normalizeSelection, onceLaunch, POST_COUNTS, POSTS, pricingFor, quote, readQuote, readSelection, REVISIONS, selectionFromParams, selectionLines, selectionTitle, selectionToParams, SINGLE, SINGLE_IDS, SOCIAL, SOCIAL_DAILY, SOCIAL_DAYS, SOCIAL_TERMS, socialCounts, socialFromParams, socialPrice, topPercent, VIDEO, VIDEO_SECONDS } from "../src/content/pricing.ts";
import { generalFaqsFor } from "../src/content/faq.ts";
import { alwaysIncluded, carePlans, isPostPack, projectServices, servicesFor, socialService, videoService } from "../src/content/services.ts";
import { alwaysIncludedId } from "../src/content/services.id.ts";
import { builderData } from "../src/lib/builder.ts";
import { systemPrompt } from "../src/lib/chat/knowledge.ts";
import { whatsappPrompt } from "../src/lib/whatsapp/prompt.ts";

test("the approved price list", () => {
  const list = (price: Price) => [price.IDR.regular, price.IDR.launch, price.USD.regular, price.USD.launch];
  assert.deepEqual(BUNDLES.map((b) => [b.id, ...list(b.price)]), [
    ["foundation", 4_700_000, 999_999, 349, 79],
    ["pillar", 11_900_000, 2_999_999, 849, 219],
    ["keystone", 19_900_000, 4_999_999, 1_399, 349],
  ]);
  assert.deepEqual(Object.entries(SINGLE).map(([id, price]) => [id, ...list(price)]), [
    ["websites", 3_500_000, 699_999, 249, 55],
    ["data-dashboards", 1_900_000, 499_999, 139, 39],
    ["ai-chatbots", 7_900_000, 2_499_999, 569, 149],
    ["automation", 8_900_000, 2_499_999, 649, 179],
  ]);
  assert.deepEqual(list(VIDEO.one.price), [500_000, 299_999, 39, 25]);
  assert.deepEqual([...list(VIDEO.monthly.price), VIDEO.monthly.videos], [1_250_000, 799_999, 99, 59, 3]);
  assert.deepEqual(POST_COUNTS.map((count) => list(POSTS[count])), [[250_000, 149_999, 19, 12], [1_000_000, 599_999, 79, 49], [1_700_000, 999_999, 129, 79]]);
  assert.deepEqual(CARE, { payg: { perChange: { IDR: 149_999, USD: 12 } }, monthly: { price: { IDR: 299_999, USD: 25 }, freeMonths: 1 }, yearly: { price: { IDR: 2_499_999, USD: 209 } } });
  assert.deepEqual(REVISIONS, { included: 2, extra: { IDR: 149_999, USD: 12 } });
  assert.equal(LAUNCH_CLIENTS, 10);
  // Pillar and Keystone each add one service to the package before them, in order.
  assert.deepEqual(BUNDLES[1]!.services, [...BUNDLES[0]!.services, "ai-chatbots"]);
  assert.deepEqual(BUNDLES[2]!.services, [...BUNDLES[1]!.services, "automation"]);
  for (const currency of CURRENCIES) {
    // A package costs less than its services bought one by one, at both price levels.
    for (const bundle of BUNDLES) {
      for (const level of ["regular", "launch"] as const) {
        const apart = bundle.services.reduce((total, id) => total + SINGLE[id][currency][level], 0);
        assert.ok(bundle.price[currency][level] < apart, `${bundle.id} ${currency} ${level}`);
      }
    }
    // A year of care is cheaper than twelve months paid monthly.
    assert.ok(CARE.yearly.price[currency] < CARE.monthly.price[currency] * 12);
  }
});

test("money is written the Indonesian way in Indonesian and the English way in English", () => {
  assert.equal(formatMoney(999_999, "IDR", "id"), "Rp 999.999");
  assert.equal(formatMoney(999_999, "IDR", "en"), "IDR 999,999");
  assert.equal(formatMoney(0, "IDR", "id"), "Rp 0");
  assert.equal(formatMoney(1_399, "USD", "en"), "$1,399");
  assert.equal(formatMoney(1_399, "USD", "id"), "US$1.399");
  assert.equal(formatMoneyShort(2_999_999, "IDR", "en"), "IDR 3M");
  assert.equal(formatMoneyShort(4_700_000, "IDR", "id"), "Rp 4,7 jt");
  assert.equal(formatMoneyShort(299_999, "IDR", "id"), "Rp 299.999");
  assert.equal(formatMoneyShort(1_399, "USD", "en"), "$1,399");
});

test("English opens in dollars and Indonesian in rupiah, and a sentence with a price follows", () => {
  assert.equal(currencyOf("en"), "USD");
  assert.equal(currencyOf("id"), "IDR");
  assert.equal(fillAmounts("From {perChange}, extra round {extraRound}", "USD", "en"), "From $12, extra round $12");
  assert.equal(fillAmounts("Mulai {perChange}", "IDR", "id"), "Mulai Rp 149.999");
  // No other placeholder is left in the words of the site, and no figure is typed into them by hand.
  for (const lang of ["en", "id"] as const) {
    const words = JSON.stringify([servicesFor(lang), generalFaqsFor(lang), pricingFor(lang)]);
    const filled = fillAmounts(words, "USD", lang);
    assert.doesNotMatch(filled, /\{\w+\}/, lang);
    assert.doesNotMatch(words, /\bRp ?\d|\bIDR ?\d|\$\d/, lang);
  }
});

test("a price has a discount in both currencies or in neither", () => {
  for (const price of [...Object.values(SINGLE), ...BUNDLES.map((bundle) => bundle.price), VIDEO.one.price, VIDEO.monthly.price, ...Object.values(POSTS), CARE_YEAR]) assert.ok(discountOf(price.IDR) && discountOf(price.USD));
  assert.equal(discountOf(flat(CARE.monthly.price).USD), null);
});

test("a selection is cleaned: unknown ids dropped, services in the package not counted twice", () => {
  const selection = normalizeSelection({ bundle: "pillar", services: ["websites", "automation", "bogus" as never], video: "monthly", care: "yearly" });
  assert.deepEqual(selection, { bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly", social: null, posts: null });
  assert.deepEqual(normalizeSelection({ bundle: "nope" as never, video: "lots" as never, care: "" as never }), { bundle: null, services: [], video: "none", care: "payg", social: null, posts: null });
  assert.equal(readSelection({ bundle: null, services: [], video: "none", care: "payg" }), null, "an empty selection is not stored");
  assert.equal(readSelection("x"), null);
  assert.deepEqual(readSelection({ services: ["websites"] }), { bundle: null, services: ["websites"], video: "none", care: "payg", social: null, posts: null });
  // A plan is cleaned too: an unknown length drops it, a long plan always includes the profile, a short one only when asked.
  assert.deepEqual(readSelection({ social: { days: 30, daily: 1, upload: "self" } }), { bundle: null, services: [], video: "none", care: "payg", social: { days: 30, daily: 1, upload: "self", profile: true }, posts: null });
  assert.equal(readSelection({ social: { days: 10, daily: 1 } }), null);
  assert.deepEqual(readSelection({ social: { days: 7, daily: 2, upload: "nope", profile: "yes" } })!.social, { days: 7, daily: 2, upload: "studio", profile: true });
  assert.deepEqual(readSelection({ social: { days: 7, daily: 3 } })!.social, { days: 7, daily: 1, upload: "studio", profile: false });
});

test("no mix of services is ever quoted above the cheapest way to buy it", () => {
  const pick = (bundle: Selection["bundle"], services: SingleId[]): Selection => ({ bundle, services, video: "none", care: "payg", social: null, posts: null });
  for (const currency of CURRENCIES) {
    const once = (selection: Selection) => onceLaunch(selection, currency);
    // A package always beats its services one by one, and a smaller package topped up with single services.
    for (const bundle of BUNDLES) {
      assert.ok(bundleSaving(bundle, currency) > 0, `${bundle.id} ${currency}`);
      for (const smaller of BUNDLES.filter((other) => other.services.length < bundle.services.length)) {
        const rest = bundle.services.filter((id) => !smaller.services.includes(id));
        assert.ok(bundle.price[currency].launch < once(pick(smaller.id, rest)), `${currency}: ${bundle.id} against ${smaller.id} plus ${rest.join(", ")}`);
      }
    }
    // Every one of the sixteen combinations: the result holds the same services and is never dearer, in either currency.
    for (let mask = 0; mask < 2 ** SINGLE_IDS.length; mask += 1) {
      const services = SINGLE_IDS.filter((_, index) => mask & (1 << index));
      const best = cheapestFor(pick(null, services));
      const held = SINGLE_IDS.filter((id) => best.services.includes(id) || BUNDLES.find((bundle) => bundle.id === best.bundle)?.services.includes(id));
      assert.deepEqual(held, services);
      assert.ok(once(best) <= once(pick(null, services)), `${currency} ${services.join(",")}`);
      for (const bundle of BUNDLES) {
        if (bundle.services.every((id) => services.includes(id))) assert.ok(once(best) <= once(pick(bundle.id, services.filter((id) => !bundle.services.includes(id)))), `${currency} ${services.join(",")} against ${bundle.id}`);
      }
    }
  }
  for (const bundle of BUNDLES) {
    assert.deepEqual(cheapestFor(pick(null, [...bundle.services])), pick(bundle.id, []), bundle.id);
    for (const smaller of BUNDLES.filter((other) => other.services.length < bundle.services.length)) {
      assert.deepEqual(cheapestFor(pick(smaller.id, bundle.services.filter((id) => !smaller.services.includes(id)))), pick(bundle.id, []));
    }
  }
  // Videos and care stay as chosen, and a selection read from a browser is already the cheapest one.
  assert.deepEqual(cheapestFor({ bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" }), { bundle: "keystone", services: [], video: "monthly", care: "yearly", social: null, posts: null });
  assert.deepEqual(readSelection({ bundle: "foundation", services: ["ai-chatbots"] }), pick("pillar", []));
  assert.deepEqual(selectionFromParams(new URLSearchParams("bundle=foundation&services=ai-chatbots,automation")), pick("keystone", []));
});

test("a package that adds more for little is pointed out, never forced", () => {
  // A website and a chatbot alone cost more than Pillar, which also brings the dashboard.
  const offer = betterOffer({ bundle: null, services: ["websites", "ai-chatbots"], video: "none", care: "payg" }, "IDR")!;
  assert.equal(offer.bundle, "pillar");
  assert.deepEqual(offer.adds, ["data-dashboards"]);
  assert.equal(offer.extra, 2_999_999 - (699_999 + 2_499_999));
  assert.equal(offer.worth, 499_999);
  assert.deepEqual(offer.selection, { bundle: "pillar", services: [], video: "none", care: "payg", social: null, posts: null });
  // The same step in dollars: Pillar adds automation's neighbour for less than it costs alone.
  const abroad = betterOffer({ bundle: "pillar", services: [], video: "none", care: "payg" }, "USD")!;
  assert.deepEqual([abroad.bundle, abroad.adds, abroad.extra, abroad.worth], ["keystone", ["automation"], 349 - 219, 179]);
  for (const currency of CURRENCIES) {
    // One dashboard is not pushed towards a package that costs more than it does.
    assert.equal(betterOffer({ bundle: null, services: ["data-dashboards"], video: "none", care: "payg" }, currency), null);
    assert.equal(betterOffer({ bundle: null, services: [], video: "one", care: "payg" }, currency), null);
    assert.equal(betterOffer({ bundle: "keystone", services: [], video: "none", care: "payg" }, currency), null);
    // An offer always holds everything chosen and costs less than the added services alone.
    for (let mask = 1; mask < 2 ** SINGLE_IDS.length; mask += 1) {
      const services = SINGLE_IDS.filter((_, index) => mask & (1 << index));
      const found = betterOffer({ bundle: null, services, video: "none", care: "payg" }, currency);
      if (!found) continue;
      assert.ok(found.extra < found.worth, `${currency} ${services.join(",")}`);
      assert.ok(found.adds.length > 0);
    }
  }
});

test("the total adds the one-off, monthly and yearly parts separately", () => {
  const q = quote({ bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" }, "IDR");
  assert.equal(q.once, 2_999_999 + 2_499_999);
  assert.equal(q.onceRegular, 11_900_000 + 8_900_000);
  assert.equal(q.saved, q.onceRegular - q.once);
  assert.equal(q.monthly, 799_999);
  assert.equal(q.yearly, 2_499_999);
  assert.deepEqual(q.lines.map((line) => line.id), ["bundle:pillar", "service:automation", "video:monthly", "care:yearly"]);
  const single = quote({ bundle: null, services: ["websites"], video: "one", care: "monthly" }, "IDR");
  assert.equal(single.once, 699_999 + 299_999);
  assert.equal(single.monthly, 299_999);
  assert.equal(quote({ bundle: null, services: [], video: "none", care: "payg" }, "USD").once, 0);
  const dollars = quote({ bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" }, "USD");
  assert.deepEqual([dollars.currency, dollars.once, dollars.onceRegular, dollars.monthly, dollars.yearly], ["USD", 219 + 179, 849 + 649, 59, 209]);
  assert.deepEqual(readQuote(JSON.parse(JSON.stringify(dollars))), dollars);
  // Briefs from before the dollar prices were in rupiah.
  const { currency: _none, ...old } = q;
  void _none;
  assert.equal(readQuote(old)?.currency, "IDR");
  assert.deepEqual(readQuote(JSON.parse(JSON.stringify(q))), q);
  assert.equal(readQuote({ once: "x" }), null);
});

test("a selection survives the address bar", () => {
  const selection = normalizeSelection({ bundle: "keystone", services: [], video: "one", care: "monthly" });
  const params = selectionToParams(selection);
  assert.equal(params.toString(), "bundle=keystone&video=one&care=monthly");
  assert.deepEqual(selectionFromParams(params), selection);
  assert.deepEqual(selectionFromParams(new URLSearchParams("services=websites,automation,junk&care=weird")), { bundle: null, services: ["websites", "automation"], video: "none", care: "payg", social: null, posts: null });
});

test("the selection is described in both languages", () => {
  const selection = normalizeSelection({ bundle: "pillar", services: ["automation"], video: "one", care: "yearly" });
  assert.equal(selectionTitle(selection, "en"), "Pillar + Workflow optimization · One AI video · Done for a year");
  assert.equal(selectionTitle(selection, "id"), "Pillar + Workflow optimization · Satu video AI · Terima beres setahun");
  const lines = selectionLines(selection, "id", "IDR");
  assert.equal(lines[0], "Paket: Pillar");
  assert.equal(lines[1], "Layanan: Website, Data analytics & dashboard, Chatbot AI, Workflow optimization");
  assert.match(lines[4]!, /^Perkiraan: Rp 5\.799\.997 sekali bayar · Rp 2\.499\.999 per tahun \(harga launching/);
  assert.match(selectionLines(selection, "en", "USD")[4]!, /^Estimate: \$423 one-time · \$209 per year \(launch price .* \$1,114\)$/);
  assert.equal(selectionTitle({ bundle: null, services: [], video: "none", care: "payg" }, "en"), "Custom");
});

test("more feed posts at once cost less per post, before and after the discount, in both currencies", () => {
  for (const currency of CURRENCIES) {
    for (const key of ["regular", "launch"] as const) {
      const each = POST_COUNTS.map((count) => POSTS[count][currency][key] / count);
      assert.ok(each[0]! > each[1]! && each[1]! > each[2]!, `${currency} ${key}`);
    }
  }
});

test("feed posts are added to a package, a video or nothing at all, and survive the link", () => {
  const selection = normalizeSelection({ bundle: "pillar", video: "one", posts: 5 });
  const q = quote(selection, "IDR");
  assert.deepEqual(q.lines.map((line) => line.id), ["bundle:pillar", "video:one", "posts:5"]);
  assert.equal(q.once, 2_999_999 + 299_999 + 599_999);
  assert.equal(selectionToParams(selection).toString(), "bundle=pillar&video=one&posts=5");
  assert.deepEqual(selectionFromParams(selectionToParams(selection)), selection);
  assert.equal(selectionTitle(selection, "id"), "Pillar · Satu video AI + 5 postingan AI");
  assert.equal(selectionTitle(normalizeSelection({ posts: 1 }), "en"), "One AI post");
  assert.ok(selectionLines(selection, "en", "USD").includes("AI Content: One AI video + 5 AI posts"));
  assert.equal(lineName({ id: "posts:10" }, "id"), "10 postingan AI");
  assert.deepEqual(readSelection({ posts: 10 })?.posts, 10);
  for (const wrong of [0, 3, "5", -1, null]) assert.equal(normalizeSelection({ posts: wrong as never }).posts, null);
  assert.equal(selectionFromParams(new URLSearchParams("posts=7")).posts, null);
  assert.equal(cheapestFor({ bundle: null, services: ["websites", "data-dashboards"], video: "none", care: "payg", posts: 5 }).posts, 5);
});

test("the video price says it holds the AI cost, up to 30 seconds, in both languages", () => {
  assert.equal(VIDEO_SECONDS, 30);
  for (const [lang, length, cost, premium] of [["en", /up to 30 seconds/, "AI cost included", /premium AI/], ["id", /maksimal 30 detik/, "Sudah termasuk biaya AI", /AI premium/]] as const) {
    const video = servicesFor(lang).find((service) => service.slug === "promo-videos")!;
    for (const pack of video.packages) {
      assert.match(pack.features[0]!, isPostPack(pack) ? /5 slide/ : length);
      assert.ok(pack.features.includes(cost), `${lang} ${pack.id}`);
    }
    assert.match(video.upgrades[0]!, premium);
  }
});

test("the service pages carry the same prices as the price list", () => {
  for (const service of projectServices) assert.deepEqual(service.packages[0]!.price, SINGLE[service.slug as keyof typeof SINGLE], service.slug);
  assert.deepEqual(videoService.packages.map((pack) => pack.price), [VIDEO.one.price, VIDEO.monthly.price, POSTS[1], POSTS[5], POSTS[10]]);
  assert.deepEqual(socialService.packages.map((pack) => [pack.id, pack.price, pack.period]), [["7", SOCIAL[1][7], "once"], ["30", SOCIAL[1][30], "once"], ["90", SOCIAL[1][90], "once"]]);
  assert.deepEqual(carePlans.packages.map((pack) => pack.price?.USD.launch ?? 0), [0, CARE.monthly.price.USD, CARE.yearly.price.USD]);
  assert.deepEqual(carePlans.packages.map((pack) => pack.period), ["once", "month", "year"]);
  // The Indonesian overlay keeps the ids, prices and counts of the English services.
  for (const service of servicesFor("id")) {
    const en = servicesFor("en").find((item) => item.slug === service.slug)!;
    assert.deepEqual(service.packages.map((pack) => [pack.id, pack.price, pack.period, pack.featured]), en.packages.map((pack) => [pack.id, pack.price, pack.period, pack.featured]), service.slug);
    assert.equal(service.upgrades.length, en.upgrades.length, `${service.slug} upgrades`);
    assert.equal(service.faqs.length, en.faqs.length, `${service.slug} faqs`);
    for (const pack of service.packages) assert.ok(pack.features.length >= 3, `${service.slug} ${pack.id}`);
  }
  assert.equal(alwaysIncluded.length, alwaysIncludedId.length);
  assert.equal(servicesFor("en").map((service) => service.number).join(","), "01,02,03,04,05,06,07");
});

test("the builder gets every choice in both languages", () => {
  for (const lang of ["en", "id"] as const) {
    const data = builderData(lang);
    assert.deepEqual(data.services.map((item) => item.id), ["websites", "data-dashboards", "ai-chatbots", "automation"]);
    assert.deepEqual(data.video.map((item) => item.id), ["one", "monthly"]);
    assert.deepEqual(data.posts.map((item) => item.count), [1, 5, 10]);
    assert.deepEqual(data.posts.map((item) => [item.name, item.meta]), [1, 5, 10].map((count) => Object.values(pricingFor(lang).posts(count))));
    assert.deepEqual(data.care.map((item) => item.id), ["payg", "monthly", "yearly"]);
    for (const item of [...data.services, ...data.video, ...data.posts, ...data.care]) {
      assert.ok(item.name && item.meta && item.bestFor, `${lang} ${item.id}`);
      assert.ok(item.features.length >= 3, `${lang} ${item.id}`);
    }
  }
});

test("a discount shows the real saving and never rounds the percentage up", () => {
  assert.deepEqual(BUNDLES.map((bundle) => discountOf(bundle.price.IDR)), [
    { percent: 78, saved: 3_700_001 },
    { percent: 74, saved: 8_900_001 },
    { percent: 74, saved: 14_900_001 },
  ]);
  assert.deepEqual(BUNDLES.map((bundle) => discountOf(bundle.price.USD)), [
    { percent: 77, saved: 270 },
    { percent: 74, saved: 630 },
    { percent: 75, saved: 1_050 },
  ]);
  for (const price of [...Object.values(SINGLE), ...BUNDLES.map((bundle) => bundle.price), VIDEO.one.price, VIDEO.monthly.price, ...Object.values(POSTS)].flatMap((both) => [both.IDR, both.USD])) {
    const cut = discountOf(price)!;
    assert.equal(cut.saved, price.regular - price.launch);
    assert.ok(cut.percent <= (cut.saved / price.regular) * 100);
  }
  assert.deepEqual(discountOf(CARE_YEAR.IDR), { percent: 30, saved: 1_099_989 });
  assert.deepEqual(discountOf(CARE_YEAR.USD), { percent: 30, saved: 91 });
  assert.equal(discountOf({ regular: 299_999, launch: 299_999 }), null);
  assert.equal(topPercent(BUNDLES.map((bundle) => bundle.price.IDR)), 78);
  assert.equal(topPercent(BUNDLES.map((bundle) => bundle.price.USD)), 77);
  assert.equal(topPercent([]), 0);
});

test("nothing on the site claims what other clients chose", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !file.includes("admin"));
  for (const file of files) assert.doesNotMatch(readFileSync(`src/${file}`, "utf8"), /most chosen|most popular|the usual pick|paling dipilih|paling sering dipilih|paling populer/i, file);
});

test("the promo names its limit, never how many clients there are or how many places are left", () => {
  for (const lang of ["en", "id"] as const) {
    const text = pricingFor(lang);
    const words = Object.values({ ...text, ...text.ticket }).filter((value) => typeof value === "string").join("\n");
    assert.match(words, lang === "id" ? /10 klien pertama/ : /first 10 clients/);
    assert.doesNotMatch(words, /\b\d+ (of|out of|dari) 10\b|places? left|slots? left|tersisa|\bsisa\b/i);
  }
  for (const prompt of [systemPrompt(), whatsappPrompt({ name: "", first: true, currency: "IDR" })]) assert.match(prompt, /Never state or guess the number of clients/);
});

test("the social media handling price list", () => {
  const list = (price: Price) => [price.IDR.regular, price.IDR.launch, price.USD.regular, price.USD.launch];
  assert.deepEqual(SOCIAL_DAYS, [7, 14, 21, 30, 45, 60, 90]);
  // The three figures Avalon approved, one piece a day, and the 30-day double from the social media PDF.
  assert.deepEqual(list(SOCIAL[1][7]), [3_300_000, 1_999_999, 249, 149]);
  assert.deepEqual(list(SOCIAL[1][30]), [11_700_000, 6_999_999, 829, 499]);
  assert.deepEqual(list(SOCIAL[1][90]), [29_900_000, 17_999_999, 2_129, 1_279]);
  assert.deepEqual(list(SOCIAL[2][30]), [19_900_000, 11_999_999, 1_449, 869]);
  assert.deepEqual(list(SOCIAL_TERMS.profile), [500_000, 299_999, 39, 25]);
  for (const currency of CURRENCIES) {
    for (const daily of SOCIAL_DAILY) {
      let lastPerDay = Infinity;
      let lastTotal = 0;
      for (const days of SOCIAL_DAYS) {
        const price = SOCIAL[daily][days][currency];
        assert.ok(discountOf(price), `${daily}x${days} ${currency} has a discount`);
        // A longer period costs more in total and less per day, at both price levels.
        assert.ok(price.launch > lastTotal, `${daily}x${days} ${currency} total grows`);
        assert.ok(price.launch / days < lastPerDay, `${daily}x${days} ${currency} per day falls`);
        assert.ok(price.regular / days < (lastPerDay === Infinity ? Infinity : SOCIAL[daily][SOCIAL_DAYS[SOCIAL_DAYS.indexOf(days) - 1]!][currency].regular / SOCIAL_DAYS[SOCIAL_DAYS.indexOf(days) - 1]!), `${daily}x${days} ${currency} regular per day falls`);
        lastPerDay = price.launch / days;
        lastTotal = price.launch;
      }
    }
    // Two a day costs more than one a day, but less per piece.
    for (const days of SOCIAL_DAYS) {
      const one = SOCIAL[1][days][currency];
      const two = SOCIAL[2][days][currency];
      assert.ok(two.launch > one.launch && two.regular > one.regular, `${days} ${currency}`);
      assert.ok(two.launch / 2 < one.launch, `${days} ${currency} per piece`);
    }
  }
  // The profile add-on is paid below 30 days and included from 30 days.
  const short = { days: 7 as const, daily: 1 as const, upload: "studio" as const, profile: true };
  assert.equal(socialPrice(short).IDR.launch, SOCIAL[1][7].IDR.launch + SOCIAL_TERMS.profile.IDR.launch);
  assert.equal(socialPrice({ ...short, profile: false }).IDR.launch, SOCIAL[1][7].IDR.launch);
  assert.equal(socialPrice({ ...short, days: 30 }).USD.launch, SOCIAL[1][30].USD.launch);
  assert.deepEqual(socialCounts({ ...short, days: 30 }), { total: 30, reels: 13, posts: 17 });
  assert.deepEqual(socialCounts({ ...short, days: 7, daily: 2 }), { total: 14, reels: 7, posts: 7 });
  // A plan travels through a link and a quote.
  const selection = normalizeSelection({ social: { days: 14, daily: 2, upload: "self", profile: true }, posts: null });
  assert.equal(selectionToParams(selection).toString(), "social=14x2&upload=self&profile=1");
  assert.deepEqual(socialFromParams(new URLSearchParams("social=14x2&upload=self&profile=1")), selection.social);
  assert.deepEqual(selectionFromParams(new URLSearchParams("social=90x1")).social, { days: 90, daily: 1, upload: "studio", profile: true });
  assert.equal(socialFromParams(new URLSearchParams("social=12x1")), null);
  const q = quote(selection, "IDR");
  assert.deepEqual(q.lines.map((line) => line.id), ["social:14x2", "social:profile"]);
  assert.equal(q.once, SOCIAL[2][14].IDR.launch + SOCIAL_TERMS.profile.IDR.launch);
  assert.equal(q.saved, SOCIAL[2][14].IDR.regular + SOCIAL_TERMS.profile.IDR.regular - q.once);
  assert.match(selectionTitle(selection, "id"), /Sosmed 14 hari/);
  assert.match(selectionTitle(selection, "en"), /Social media 14 days/);
  assert.ok(selectionLines(selection, "en", "USD").some((line) => line.startsWith("Social media: Social media handling 14 days · 2 pieces of content a day · you post it yourself · new profile photo and bio")));
  assert.equal(readQuote(JSON.parse(JSON.stringify(q)))!.lines.length, 2);
});
