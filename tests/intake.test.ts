import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { FILE_LIMITS, FILE_SLOTS, GROUPS, SERVICE_GROUPS, STEP_IDS, groupsFor, isFileSlot, relevantGroups } from "../src/content/intake.ts";
import { PROMISES, STAGES } from "../src/content/journey.ts";
import { legalDoc } from "../src/content/legal/index.ts";
import { FIX_DAYS, REVISIONS } from "../src/content/pricing.ts";
import { recordBrief } from "../src/lib/analytics/record.ts";
import type { Visitor } from "../src/lib/analytics/record.ts";
import { briefsForUser, claimBriefs, getBrief, listBriefs } from "../src/lib/analytics/queries.ts";
import { createUser } from "../src/lib/auth/store.ts";
import { briefCode, briefFields, briefText, readBrief } from "../src/lib/brief.ts";
import { getBriefFile, saveBriefFile } from "../src/lib/brief-files.ts";
import { ensureSchema, openLocal, resetDatabase, sql, useDatabase } from "../src/lib/db/index.ts";
import { completeness, fileKind, intakeSections, readIntake, safeFileName } from "../src/lib/intake.ts";

const langs = ["en", "id"] as const;
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const text = (value: string) => new TextEncoder().encode(value);

before(async () => {
  resetDatabase();
  const query = await openLocal("");
  await ensureSchema(query);
  useDatabase(query);
});

after(() => resetDatabase());

test("every question exists in both languages, and none asks for a secret", () => {
  const groupIds = new Set<string>();
  for (const group of GROUPS) {
    assert.ok(!groupIds.has(group.id), `duplicate group ${group.id}`);
    groupIds.add(group.id);
    const fieldIds = new Set<string>();
    for (const lang of langs) assert.ok(group.title[lang].trim(), `${group.id} title ${lang}`);
    for (const field of group.fields) {
      const where = `${group.id}.${field.id}`;
      assert.ok(!fieldIds.has(field.id), `duplicate field ${where}`);
      fieldIds.add(field.id);
      for (const lang of langs) assert.ok(field.label[lang].trim(), `${where} label ${lang}`);
      // Access to a client's accounts goes by invitation. The form must never offer a place to type a secret.
      assert.doesNotMatch(field.id, /pass|sandi|pin|otp|secret|token|login/i, where);
      for (const lang of langs) assert.doesNotMatch(field.label[lang], /\b(password|kata sandi|sandi|pin|otp)\b/i, where);
      if (field.kind === "one" || field.kind === "many") {
        const optionIds = field.options.map((option) => option.id);
        assert.equal(new Set(optionIds).size, optionIds.length, `${where} options`);
        for (const option of field.options) for (const lang of langs) assert.ok(option.label[lang].trim(), `${where}.${option.id} ${lang}`);
      }
    }
    for (const item of group.prepare ?? []) for (const lang of langs) assert.ok(item[lang].trim(), `${group.id} prepare ${lang}`);
  }
  for (const slug of SERVICE_GROUPS) assert.ok(groupIds.has(slug), `no questions for ${slug}`);
  assert.equal(STEP_IDS.length, 5);
});

test("the questions follow the services that were picked", () => {
  assert.deepEqual(groupsFor("details", ["websites", "ai-chatbots"]).map((group) => group.id), ["websites", "ai-chatbots"]);
  assert.deepEqual(groupsFor("details", []).map((group) => group.id), ["unsure"]);
  assert.ok(!relevantGroups(["websites"]).some((group) => group.id === "automation"));
  assert.deepEqual(groupsFor("send", ["websites"]).map((group) => group.id), ["contact", "plan", "invoice"]);
});

test("stored answers are only the ones the form knows", () => {
  assert.equal(readIntake(null), null);
  assert.equal(readIntake("x"), null);
  assert.equal(readIntake([]), null);
  const intake = readIntake({
    services: ["websites", "made-up"],
    files: 99,
    answers: {
      business: { city: "  Cirebon  ", industry: "food", password: "hunter2" },
      websites: { pages: ["catalogue", "  Halaman karier  ", 42], content: "made-up", products: "Es kopi susu 22.000" },
      access: { accounts: ["instagram", "nope"] },
      automation: { workflow: "not picked, so not kept" },
      brand: { colors: ["#F2C66D", "red", "#f2c66d", "#000", "#111111", "#222222"] },
      evil: { anything: "x" },
    },
  })!;
  assert.deepEqual(intake.services, ["websites"]);
  assert.equal(intake.files, FILE_LIMITS.count);
  assert.equal(intake.answers.business?.city, "Cirebon");
  assert.equal(intake.answers.business?.industry, "food");
  assert.ok(!("password" in (intake.answers.business ?? {})));
  assert.deepEqual(intake.answers.websites?.pages, ["catalogue", "Halaman karier"], "a known option, plus what the visitor typed under “other”");
  assert.equal(intake.answers.websites?.content, undefined);
  assert.deepEqual(intake.answers.access?.accounts, ["instagram"], "a list without “other” keeps only its own options");
  assert.equal(intake.answers.automation, undefined);
  assert.ok(!("evil" in intake.answers));
  const colors = intake.answers.brand?.colors as string[];
  assert.ok(colors.length <= 3 && colors.every((color) => /^#[0-9a-f]{3,8}$/.test(color)), colors.join(","));
  assert.equal(new Set(colors).size, colors.length);
  // Long text is cut, never trusted.
  const long = readIntake({ services: ["websites"], answers: { websites: { products: "a".repeat(50_000) } } })!;
  assert.ok((long.answers.websites?.products as string).length <= 4000);
});

test("the answers read back as labelled sections in the visitor's language", () => {
  const intake = readIntake({ services: ["ai-chatbots"], answers: { business: { industry: "food" }, "ai-chatbots": { channels: ["whatsapp"], questions: "Buka jam berapa?" }, plan: { budget: "3-5" } } })!;
  const id = intakeSections(intake, "id");
  const en = intakeSections(intake, "en");
  assert.deepEqual(id.map((section) => section.id), en.map((section) => section.id));
  assert.ok(id.length >= 2);
  assert.notEqual(id[0]!.title, "");
  assert.ok(id.some((section) => section.rows.some((row) => row.value.includes("Buka jam berapa?"))));
  assert.equal(intakeSections(null, "id").length, 0);
  const none = completeness({ services: [], answers: {}, basics: [false, false, false], files: 0 });
  const some = completeness({ services: ["ai-chatbots"], answers: intake.answers, basics: [true, true, false], files: 1 });
  assert.equal(none.percent, 0);
  assert.ok(some.percent > 0 && some.percent <= 100);
});

test("a brief carries its answers into the email and into the text a visitor can copy", () => {
  const brief = readBrief({ name: "Budi", reach: "budi@example.com / 0812 3456 7890", details: "Order lewat WhatsApp sering terlewat, butuh menu online.", business: "Kopi Senja", services: ["AI chatbots"], lang: "id", intake: { services: ["ai-chatbots"], files: 2, answers: { "ai-chatbots": { questions: "Ongkirnya berapa?" }, brand: { font: "Poppins" } } } });
  assert.ok(brief);
  assert.deepEqual(brief!.intake?.services, ["ai-chatbots"]);
  const fields = briefFields(brief!, "ADFA STONES", { code: "AS-7F3A9C" });
  assert.equal(fields.Reference, "AS-7F3A9C");
  assert.match(fields._subject!, /Kopi Senja/);
  const all = Object.values(fields).join("\n");
  assert.match(all, /Ongkirnya berapa\?/);
  assert.match(all, /Poppins/);
  assert.match(all, /\b2\b/, "the number of files is mentioned");
  const copy = briefText(brief!, "ADFA STONES", { code: "AS-7F3A9C" });
  assert.match(copy, /AS-7F3A9C/);
  assert.match(copy, /Ongkirnya berapa\?/);
  // A brief from the older, short form still reads.
  const old = readBrief({ name: "Sari", reach: "sari@example.com", details: "Butuh website baru untuk toko.", lang: "id" });
  assert.ok(old);
  assert.equal(old!.intake, null);
  assert.ok(briefFields(old!, "ADFA STONES")._subject);
});

test("the brief code is short, stable and says nothing about how many came before", () => {
  assert.equal(briefCode("7f3a9c21-b0aa-4c1e-9d11-000000000000"), "AS-7F3A9C");
  assert.equal(briefCode("7f3a9c21-b0aa-4c1e-9d11-000000000000"), briefCode("7f3a9c21-b0aa-4c1e-9d11-000000000000"));
  assert.equal(briefCode("----"), "");
});

test("a file is judged by what it is, not by what it is called", () => {
  assert.equal(fileKind("logo.png", png)?.type, "image/png");
  assert.equal(fileKind("LOGO.PNG", png)?.type, "image/png");
  assert.equal(fileKind("logo.jpg", png), null, "a PNG that calls itself a JPEG");
  assert.equal(fileKind("virus.exe", new Uint8Array([0x4d, 0x5a, 0x90, 0x00])), null);
  assert.equal(fileKind("virus.png", new Uint8Array([0x4d, 0x5a, 0x90, 0x00])), null, "a program that calls itself a picture");
  assert.equal(fileKind("page.html", text("<html><script>alert(1)</script></html>")), null);
  assert.equal(fileKind("archive.zip", new Uint8Array([0x50, 0x4b, 0x03, 0x04])), null);
  assert.equal(fileKind("harga.xlsx", new Uint8Array([0x50, 0x4b, 0x03, 0x04]))?.ext, "xlsx");
  assert.equal(fileKind("harga.csv", text("menu,harga\nkopi,22000\n"))?.type, "text/csv");
  assert.equal(fileKind("harga.csv", new Uint8Array([0x4d, 0x5a, 0x00, 0x00])), null, "binary data in a text file");
  assert.equal(fileKind("logo.svg", text("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))?.type, "image/svg+xml");
  assert.equal(fileKind("logo.svg", text("not a drawing")), null);
  assert.equal(fileKind("doc.pdf", text("%PDF-1.7 ..."))?.type, "application/pdf");
  assert.equal(safeFileName("../../etc/passwd"), "etc passwd");
  assert.equal(safeFileName('a<b>:"c".png'), "a b c .png");
  assert.equal(safeFileName(""), "file");
  assert.ok(safeFileName("x".repeat(500) + ".png").length <= 120);
  for (const slot of FILE_SLOTS) assert.ok(isFileSlot(slot));
  assert.ok(!isFileSlot("avatar"));
});

const visitor: Visitor = { id: "intake-v1", ip: "203.0.113.20", userAgent: "test", country: "ID", city: "Cirebon", host: "adfastones.com" };
const input = { name: "Budi", business: "Kopi Senja", reach: "budi@example.com / 0812 3456 7890", services: ["Websites"], pack: "", timeline: "", details: "Butuh website dengan menu dan peta.", lang: "id" as const, selection: null, currency: "IDR" as const };

test("files are stored with their brief, within every limit, and only for a while", async () => {
  assert.deepEqual(await saveBriefFile("no-such-brief", { slot: "logo", name: "logo.png", bytes: png }), { ok: false, reason: "no_brief" });
  const briefId = await recordBrief(visitor, "files-brief-1", { ...input, intake: readIntake({ services: ["websites"], files: 2, answers: { websites: { products: "Es kopi susu 22.000" } } }) }, true, "/brief");
  assert.ok(briefId);

  const saved = await saveBriefFile("files-brief-1", { slot: "logo", name: "logo.png", bytes: png });
  assert.ok(saved.ok);
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "logo", name: "second.png", bytes: png }), { ok: false, reason: "count" }, "one logo");
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "docs", name: "virus.exe", bytes: new Uint8Array([0x4d, 0x5a]) }), { ok: false, reason: "type" });
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "docs", name: "empty.csv", bytes: new Uint8Array() }), { ok: false, reason: "size" });
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "docs", name: "big.csv", bytes: new Uint8Array(FILE_LIMITS.bytes + 1).fill(65) }), { ok: false, reason: "size" });
  for (let i = 0; i < FILE_LIMITS.perSlot.photos; i++) assert.ok((await saveBriefFile("files-brief-1", { slot: "photos", name: `foto-${i}.png`, bytes: png })).ok);
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "photos", name: "foto-x.png", bytes: png }), { ok: false, reason: "count" });
  for (let i = 0; i < FILE_LIMITS.count - 1 - FILE_LIMITS.perSlot.photos; i++) assert.ok((await saveBriefFile("files-brief-1", { slot: "docs", name: `harga-${i}.csv`, bytes: text("a,b\n1,2\n") })).ok);
  assert.deepEqual(await saveBriefFile("files-brief-1", { slot: "docs", name: "satu-lagi.csv", bytes: text("a,b\n") }), { ok: false, reason: "count" }, "the total per brief");

  const brief = (await getBrief(Number(briefId)))!;
  assert.equal(brief.files.length, FILE_LIMITS.count);
  assert.equal(brief.code, briefCode("files-brief-1"));
  assert.equal(brief.intake?.answers.websites?.products, "Es kopi susu 22.000");
  assert.ok((await listBriefs({ status: "all" })).find((row) => row.id === brief.id)!.files.length === FILE_LIMITS.count);

  const file = (await getBriefFile(saved.ok ? saved.id : 0))!;
  assert.equal(file.type, "image/png");
  assert.deepEqual([...file.bytes], [...png]);
  assert.equal(file.ownerId, null, "sent without an account: only the founders can open it");
  assert.equal(await getBriefFile(999_999), null);

  // Once the window has passed, the brief takes nothing more.
  await sql(`update briefs set at = now() - interval '2 hours' where client_id = 'files-brief-2'`);
  await recordBrief(visitor, "files-brief-2", input, true, "/brief");
  await sql(`update briefs set at = now() - interval '2 hours' where client_id = 'files-brief-2'`);
  assert.deepEqual(await saveBriefFile("files-brief-2", { slot: "logo", name: "logo.png", bytes: png }), { ok: false, reason: "no_brief" });

  // Deleting a brief takes its files along.
  await sql(`delete from briefs where client_id = 'files-brief-1'`);
  assert.equal(Number((await sql(`select count(*)::int as n from brief_files`))[0]!.n), 0);
});

test("a brief written before the long form still opens", async () => {
  await sql(`insert into briefs (client_id, name, reach, details, status) values ('old-short-form', 'Sari', 'sari@example.com', 'Butuh website baru.', 'new')`);
  const row = (await listBriefs({ status: "all" })).find((brief) => brief.name === "Sari")!;
  assert.equal(row.intake, null);
  assert.deepEqual(row.files, []);
  assert.equal(row.code, "AS-OLDSHO");
  assert.equal(intakeSections(row.intake, "id").length, 0);
});

test("an account finds its own brief when the contact field holds an address and a number", async () => {
  const sender: Visitor = { ...visitor, id: "intake-v2" };
  await recordBrief(sender, "claim-long-1", { ...input, reach: "Rina@Example.com / 0812 0000 1111" }, true, "/brief");
  await recordBrief(sender, "claim-long-2", { ...input, reach: "0812 0000 1111 / rina@example.com" }, true, "/brief");
  await recordBrief(sender, "claim-long-3", { ...input, reach: "someone-else@example.com / 0812 0000 1111" }, true, "/brief");
  const rina = (await createUser({ email: "rina@example.com", name: "Rina", password: "long-enough-pw" }))!;
  await claimBriefs(rina, "another-browser");
  assert.equal((await briefsForUser(rina.id)).length, 0, "same address, other browser");
  await claimBriefs(rina, sender.id);
  assert.equal((await briefsForUser(rina.id)).length, 2);
});

test("the six stages say the same as the terms and the price list", () => {
  assert.deepEqual(STAGES.map((stage) => stage.id), ["brief", "blueprint", "build", "revisions", "launch", "care"]);
  for (const lang of langs) {
    const all = JSON.stringify(STAGES.map((stage) => [stage.name[lang], stage.when[lang], stage.title[lang], stage.text[lang], stage.you.map((line) => line[lang]), stage.we.map((line) => line[lang]), stage.get.map((line) => line[lang]), stage.facts.map((line) => line[lang])])) + JSON.stringify(PROMISES.map((promise) => [promise.value[lang], promise.label[lang], promise.text[lang]]));
    assert.match(all, new RegExp(`\\b${REVISIONS.included}\\b`), lang);
    assert.match(all, new RegExp(`\\b${FIX_DAYS} (days|hari)`), lang);
    assert.match(all, /50%/);
    assert.match(all, /14 (days|hari)/);
    assert.match(all, /7 (days|hari)/);
    // No amounts here: prices live in one place and show one currency at a time.
    assert.doesNotMatch(all, /\bRp\s?\d|\bIDR\s?\d|\$\d|—/, lang);
    const terms = JSON.stringify(legalDoc("terms", lang));
    for (const fact of lang === "en" ? ["50% to start and 50% at launch", "valid for 14 days", "two feedback rounds", "7 days to accept", "60 days"] : ["50% di awal dan 50% saat launch", "berlaku selama 14 hari", "60 hari"]) assert.ok(terms.includes(fact), `${lang}: the terms no longer say “${fact}”`);
  }
  for (const stage of STAGES) {
    assert.ok(stage.you.length && stage.we.length && stage.get.length && stage.facts.length, stage.id);
    for (const lang of langs) assert.ok(stage.title[lang] && stage.text[lang], `${stage.id} ${lang}`);
  }
});

test("the privacy policy tells what the long form collects", () => {
  for (const lang of langs) {
    const all = JSON.stringify(legalDoc("privacy", lang));
    assert.match(all, lang === "en" ? /up to eight files/ : /sampai delapan file/, lang);
    assert.match(all, lang === "en" ? /not sent by email/ : /tidak dikirim lewat email/, lang);
    assert.match(all, lang === "en" ? /Passwords\./ : /Kata sandi\./, lang);
  }
  assert.equal(FILE_LIMITS.count, 8, "the policy says eight: change both together");
});
