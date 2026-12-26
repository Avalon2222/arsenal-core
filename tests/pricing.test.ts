import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { betterOffer, BUNDLES, bundleSaving, CARE, CARE_YEAR_BY_MONTH, cheapestFor, discountOf, formatIdr, formatIdrShort, LAUNCH_CLIENTS, normalizeSelection, quote, readQuote, readSelection, REVISIONS, selectionFromParams, selectionLines, selectionTitle, selectionToParams, SINGLE, SINGLE_IDS, topPercent, VIDEO, VIDEO_SECONDS } from "../src/content/pricing.ts";
import type { Selection, SingleId } from "../src/content/pricing.ts";
import { alwaysIncluded, carePlans, projectServices, servicesFor, videoService } from "../src/content/services.ts";
import { alwaysIncludedId } from "../src/content/services.id.ts";
import { builderData } from "../src/lib/builder.ts";

test("the approved price list", () => {
  assert.deepEqual(BUNDLES.map((b) => [b.id, b.price.regular, b.price.launch]), [
    ["foundation", 4_700_000, 999_999],
    ["pillar", 11_900_000, 2_999_999],
    ["keystone", 19_900_000, 4_999_999],
  ]);
  assert.deepEqual(SINGLE, { websites: { regular: 3_500_000, launch: 699_999 }, "data-dashboards": { regular: 1_900_000, launch: 499_999 }, "ai-chatbots": { regular: 7_900_000, launch: 2_499_999 }, automation: { regular: 8_900_000, launch: 2_499_999 } });
  assert.deepEqual(VIDEO, { one: { regular: 500_000, launch: 299_999 }, monthly: { regular: 1_250_000, launch: 799_999, videos: 3 } });
  assert.deepEqual(CARE, { payg: { perChange: 149_999 }, monthly: { price: 299_999, freeMonths: 1 }, yearly: { price: 2_499_999 } });
  assert.deepEqual(REVISIONS, { included: 2, extra: 149_999 });
  assert.equal(LAUNCH_CLIENTS, 10);
  // Pillar and Keystone each add one service to the package before them, in order.
  assert.deepEqual(BUNDLES[1]!.services, [...BUNDLES[0]!.services, "ai-chatbots"]);
  assert.deepEqual(BUNDLES[2]!.services, [...BUNDLES[1]!.services, "automation"]);
  // A package costs less than its services bought one by one, at both price levels.
  for (const bundle of BUNDLES) {
    const sum = (key: "regular" | "launch") => bundle.services.reduce((total, id) => total + SINGLE[id][key], 0);
    assert.ok(bundle.price.regular < sum("regular"), `${bundle.id} regular`);
    assert.ok(bundle.price.launch < sum("launch"), `${bundle.id} launch`);
  }
  // A year of care is cheaper than twelve months paid monthly.
  assert.ok(CARE.yearly.price < CARE.monthly.price * 12);
});

test("money is written the Indonesian way in Indonesian and the English way in English", () => {
  assert.equal(formatIdr(999_999, "id"), "Rp 999.999");
  assert.equal(formatIdr(999_999, "en"), "IDR 999,999");
  assert.equal(formatIdr(0, "id"), "Rp 0");
  assert.equal(formatIdrShort(2_999_999, "en"), "IDR 3M");
  assert.equal(formatIdrShort(4_700_000, "id"), "Rp 4,7 jt");
  assert.equal(formatIdrShort(299_999, "id"), "Rp 299.999");
});

test("a selection is cleaned: unknown ids dropped, services in the package not counted twice", () => {
  const selection = normalizeSelection({ bundle: "pillar", services: ["websites", "automation", "bogus" as never], video: "monthly", care: "yearly" });
  assert.deepEqual(selection, { bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" });
  assert.deepEqual(normalizeSelection({ bundle: "nope" as never, video: "lots" as never, care: "" as never }), { bundle: null, services: [], video: "none", care: "payg" });
  assert.equal(readSelection({ bundle: null, services: [], video: "none", care: "payg" }), null, "an empty selection is not stored");
  assert.equal(readSelection("x"), null);
  assert.deepEqual(readSelection({ services: ["websites"] }), { bundle: null, services: ["websites"], video: "none", care: "payg" });
});

test("no mix of services is ever quoted above the cheapest way to buy it", () => {
  const once = (selection: Selection) => quote(selection).once;
  const pick = (bundle: Selection["bundle"], services: SingleId[]): Selection => ({ bundle, services, video: "none", care: "payg" });
  // A package always beats a smaller package topped up with single services.
  for (const bundle of BUNDLES) {
    assert.deepEqual(cheapestFor(pick(null, [...bundle.services])), pick(bundle.id, []), bundle.id);
    assert.ok(bundleSaving(bundle) > 0, bundle.id);
    for (const smaller of BUNDLES.filter((other) => other.services.length < bundle.services.length)) {
      const rest = bundle.services.filter((id) => !smaller.services.includes(id));
      assert.ok(bundle.price.launch < once(pick(smaller.id, rest)), `${bundle.id} against ${smaller.id} plus ${rest.join(", ")}`);
      assert.deepEqual(cheapestFor(pick(smaller.id, rest)), pick(bundle.id, []));
    }
  }
  // Every one of the sixteen combinations: the result holds the same services and is never dearer.
  for (let mask = 0; mask < 2 ** SINGLE_IDS.length; mask += 1) {
    const services = SINGLE_IDS.filter((_, index) => mask & (1 << index));
    const best = cheapestFor(pick(null, services));
    const held = SINGLE_IDS.filter((id) => best.services.includes(id) || BUNDLES.find((bundle) => bundle.id === best.bundle)?.services.includes(id));
    assert.deepEqual(held, services);
    assert.ok(once(best) <= once(pick(null, services)));
    for (const bundle of BUNDLES) {
      if (bundle.services.every((id) => services.includes(id))) assert.ok(once(best) <= once(pick(bundle.id, services.filter((id) => !bundle.services.includes(id)))));
    }
  }
  // Videos and care stay as chosen, and a selection read from a browser is already the cheapest one.
  assert.deepEqual(cheapestFor({ bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" }), { bundle: "keystone", services: [], video: "monthly", care: "yearly" });
  assert.deepEqual(readSelection({ bundle: "foundation", services: ["ai-chatbots"] }), pick("pillar", []));
  assert.deepEqual(selectionFromParams(new URLSearchParams("bundle=foundation&services=ai-chatbots,automation")), pick("keystone", []));
});

test("a package that adds more for little is pointed out, never forced", () => {
  // A website and a chatbot alone cost more than Pillar, which also brings the dashboard.
  const offer = betterOffer({ bundle: null, services: ["websites", "ai-chatbots"], video: "none", care: "payg" })!;
  assert.equal(offer.bundle, "pillar");
  assert.deepEqual(offer.adds, ["data-dashboards"]);
  assert.equal(offer.extra, 2_999_999 - (699_999 + 2_499_999));
  assert.equal(offer.worth, 499_999);
  assert.deepEqual(offer.selection, { bundle: "pillar", services: [], video: "none", care: "payg" });
  // One website is not pushed towards a package that costs more than it does.
  assert.equal(betterOffer({ bundle: null, services: ["data-dashboards"], video: "none", care: "payg" }), null);
  assert.equal(betterOffer({ bundle: null, services: [], video: "one", care: "payg" }), null);
  assert.equal(betterOffer({ bundle: "keystone", services: [], video: "none", care: "payg" }), null);
  // An offer always holds everything chosen and costs less than the added services alone.
  for (let mask = 1; mask < 2 ** SINGLE_IDS.length; mask += 1) {
    const services = SINGLE_IDS.filter((_, index) => mask & (1 << index));
    const found = betterOffer({ bundle: null, services, video: "none", care: "payg" });
    if (!found) continue;
    assert.ok(found.extra < found.worth, services.join(","));
    assert.ok(found.adds.length > 0);
  }
});

test("the total adds the one-off, monthly and yearly parts separately", () => {
  const q = quote({ bundle: "pillar", services: ["automation"], video: "monthly", care: "yearly" });
  assert.equal(q.once, 2_999_999 + 2_499_999);
  assert.equal(q.onceRegular, 11_900_000 + 8_900_000);
  assert.equal(q.saved, q.onceRegular - q.once);
  assert.equal(q.monthly, 799_999);
  assert.equal(q.yearly, 2_499_999);
  assert.deepEqual(q.lines.map((line) => line.id), ["bundle:pillar", "service:automation", "video:monthly", "care:yearly"]);
  const single = quote({ bundle: null, services: ["websites"], video: "one", care: "monthly" });
  assert.equal(single.once, 699_999 + 299_999);
  assert.equal(single.monthly, 299_999);
  assert.equal(quote({ bundle: null, services: [], video: "none", care: "payg" }).once, 0);
  assert.deepEqual(readQuote(JSON.parse(JSON.stringify(q))), q);
  assert.equal(readQuote({ once: "x" }), null);
});

test("a selection survives the address bar", () => {
  const selection = normalizeSelection({ bundle: "keystone", services: [], video: "one", care: "monthly" });
  const params = selectionToParams(selection);
  assert.equal(params.toString(), "bundle=keystone&video=one&care=monthly");
  assert.deepEqual(selectionFromParams(params), selection);
  assert.deepEqual(selectionFromParams(new URLSearchParams("services=websites,automation,junk&care=weird")), { bundle: null, services: ["websites", "automation"], video: "none", care: "payg" });
});

test("the selection is described in both languages", () => {
  const selection = normalizeSelection({ bundle: "pillar", services: ["automation"], video: "one", care: "yearly" });
  assert.equal(selectionTitle(selection, "en"), "Pillar + Automation · One AI video · Done for a year");
  assert.equal(selectionTitle(selection, "id"), "Pillar + Otomasi · Satu video AI · Terima beres setahun");
  const lines = selectionLines(selection, "id");
  assert.equal(lines[0], "Paket: Pillar");
  assert.equal(lines[1], "Layanan: Website, Dashboard, Chatbot AI, Otomasi");
  assert.match(lines[4]!, /^Perkiraan: Rp 5\.799\.997 sekali bayar · Rp 2\.499\.999 per tahun \(harga launching/);
  assert.equal(selectionTitle({ bundle: null, services: [], video: "none", care: "payg" }, "en"), "Custom");
});

test("the video price says it holds the AI cost, up to 30 seconds, in both languages", () => {
  assert.equal(VIDEO_SECONDS, 30);
  for (const [lang, length, cost, premium] of [["en", /up to 30 seconds/, "AI cost included", /premium AI/], ["id", /maksimal 30 detik/, "Sudah termasuk biaya AI", /AI premium/]] as const) {
    const video = servicesFor(lang).find((service) => service.slug === "promo-videos")!;
    for (const pack of video.packages) {
      assert.match(pack.features[0]!, length);
      assert.ok(pack.features.includes(cost), `${lang} ${pack.id}`);
    }
    assert.match(video.upgrades[0]!, premium);
  }
});

test("the service pages carry the same prices as the price list", () => {
  for (const service of projectServices) assert.deepEqual(service.packages[0]!.price, SINGLE[service.slug as keyof typeof SINGLE], service.slug);
  assert.deepEqual(videoService.packages.map((pack) => pack.price), [VIDEO.one, { regular: VIDEO.monthly.regular, launch: VIDEO.monthly.launch }]);
  assert.deepEqual(carePlans.packages.map((pack) => pack.price?.launch ?? 0), [0, CARE.monthly.price, CARE.yearly.price]);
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
  assert.equal(servicesFor("en").map((service) => service.number).join(","), "01,02,03,04,05,06");
});

test("the builder gets every choice in both languages", () => {
  for (const lang of ["en", "id"] as const) {
    const data = builderData(lang);
    assert.deepEqual(data.services.map((item) => item.id), ["websites", "data-dashboards", "ai-chatbots", "automation"]);
    assert.deepEqual(data.video.map((item) => item.id), ["one", "monthly"]);
    assert.deepEqual(data.care.map((item) => item.id), ["payg", "monthly", "yearly"]);
    for (const item of [...data.services, ...data.video, ...data.care]) {
      assert.ok(item.name && item.meta && item.bestFor, `${lang} ${item.id}`);
      assert.ok(item.features.length >= 3, `${lang} ${item.id}`);
    }
  }
});

test("a discount shows the real saving and never rounds the percentage up", () => {
  assert.deepEqual(BUNDLES.map((bundle) => discountOf(bundle.price)), [
    { percent: 78, saved: 3_700_001 },
    { percent: 74, saved: 8_900_001 },
    { percent: 74, saved: 14_900_001 },
  ]);
  for (const price of [...Object.values(SINGLE), ...BUNDLES.map((bundle) => bundle.price), VIDEO.one, VIDEO.monthly]) {
    const cut = discountOf(price)!;
    assert.equal(cut.saved, price.regular - price.launch);
    assert.ok(cut.percent <= (cut.saved / price.regular) * 100);
  }
  assert.deepEqual(discountOf({ regular: CARE_YEAR_BY_MONTH, launch: CARE.yearly.price }), { percent: 30, saved: 1_099_989 });
  assert.equal(discountOf({ regular: 299_999, launch: 299_999 }), null);
  assert.equal(topPercent(BUNDLES.map((bundle) => bundle.price)), 78);
  assert.equal(topPercent([]), 0);
});

test("nothing on the site claims what other clients chose", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !file.includes("admin"));
  for (const file of files) assert.doesNotMatch(readFileSync(`src/${file}`, "utf8"), /most chosen|most popular|paling dipilih|paling populer/i, file);
});
