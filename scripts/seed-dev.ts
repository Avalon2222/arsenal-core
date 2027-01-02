/**
 * Fills the local development database (.pglite/) with a month of made-up visits,
 * briefs and chats, plus two admin accounts, so the dashboard has something to show.
 *
 *   node --experimental-strip-types scripts/seed-dev.ts
 *
 * Never run against production: it refuses when DATABASE_URL is set.
 */
import { STAGES, jakartaDay } from "../src/lib/analytics/board.ts";
import { createClient } from "../src/lib/analytics/clients.ts";
import { listBriefs, updateBrief } from "../src/lib/analytics/queries.ts";
import { ensureSchema, openLocal, useDatabase } from "../src/lib/db/index.ts";
import { recordBrief, recordChat, recordEvent, recordView, saltForToday } from "../src/lib/analytics/record.ts";
import type { Visitor } from "../src/lib/analytics/record.ts";
import { sql } from "../src/lib/db/index.ts";
import { readInstagram } from "../src/lib/instagram/events.ts";
import { readEvents } from "../src/lib/whatsapp/events.ts";
import { saveInbound, saveOutbound, saveSent, setIdentity, setNeedsHuman } from "../src/lib/whatsapp/store.ts";
import { createUser } from "../src/lib/auth/store.ts";

if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
  console.error("Refusing to seed a remote database.");
  process.exit(1);
}

const query = await openLocal(process.env.PGLITE_DIR ?? ".pglite");
await ensureSchema(query);
useDatabase(query);
await saltForToday();

let seed = 42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T,>(items: readonly T[], weights?: number[]): T => {
  if (!weights) return items[Math.floor(rand() * items.length)]!;
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]!;
    if (r <= 0) return items[i]!;
  }
  return items[items.length - 1]!;
};

const PATHS = ["/", "/", "/", "/", "/work", "/pricing", "/services/websites", "/services/ai-chatbots", "/services/data-dashboards", "/profile", "/privacy"];
const REFS = ["", "", "", "https://l.instagram.com/", "https://www.google.com/", "https://www.tiktok.com/", "https://www.linkedin.com/", "https://t.co/x"];
const UAS = [
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 Instagram 300.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
];
const GEO: [string, string][] = [["ID", "Jakarta"], ["ID", "Bandung"], ["ID", "Surabaya"], ["ID", "Yogyakarta"], ["ID", "Denpasar"], ["SG", "Singapore"], ["MY", "Kuala Lumpur"], ["US", "San Francisco"], ["AU", "Sydney"]];
const DEMOS = ["kos", "sanggawastu", "dwara", "kafilahzamrud", "sela", "arka", "sekarjanji", "tepikala"];
const SEARCHES = ["kosan", "harga website", "chatbot whatsapp", "dashboard", "umroh", "kontraktor", "berapa lama", "notaris"];
const QUESTIONS = [
  ["Berapa harga website untuk kafe?", "Harga disepakati di awal setelah kami membaca brief Anda. Kirim brief lewat halaman kontak, dan Anda akan menerima penawaran dalam satu hari kerja."],
  ["Can the chatbot take orders on WhatsApp?", "Yes. The WhatsApp assistant package answers questions, takes orders and hands over to a person when needed."],
  ["Berapa lama bikin dashboard?", "Dashboard penjualan biasanya selesai dalam 5 sampai 10 hari kerja setelah data Anda kami terima."],
  ["Do you work with clients outside Indonesia?", "We do. Everything happens online, in English or Bahasa Indonesia."],
  ["Bisa bikin website kos-kosan?", "Bisa. Lihat demo ADFA Kos di bagian Karya: tur kamar lewat scroll, kalkulator biaya, dan chat."],
];

const now = Date.now();
const DAY = 24 * 3600_000;
let n = 0;
for (let dayBack = 34; dayBack >= 0; dayBack--) {
  const weekday = new Date(now - dayBack * DAY).getUTCDay();
  const base = 14 + Math.round(dayBack < 7 ? 10 : 0) + (weekday === 0 || weekday === 6 ? -4 : 0) + Math.round(rand() * 10);
  for (let v = 0; v < base; v++) {
    const ua = pick(UAS, [30, 28, 10, 18, 10, 4]);
    const [country, city] = pick(GEO, [30, 15, 10, 10, 5, 6, 5, 4, 3]);
    const visitor: Visitor = { id: `seed-${dayBack}-${v}`, ip: "10.0.0.1", userAgent: ua, country, city, host: "adfastones.com" };
    const hour = pick([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 1], [3, 5, 6, 7, 8, 7, 6, 6, 5, 5, 7, 9, 10, 9, 6, 3, 1]);
    const at = new Date(now - dayBack * DAY - (new Date(now).getUTCHours() - hour + 7) * 3600_000 - rand() * 3600_000);
    if (at.getTime() > now) continue;
    const pages = 1 + Math.floor(rand() * rand() * 4);
    const ref = pick(REFS);
    for (let p = 0; p < pages; p++) {
      const id = `pv-${dayBack}-${v}-${p}`;
      await recordView(visitor, id, { path: p === 0 ? pick(PATHS) : pick(PATHS), lang: rand() < 0.6 ? "id" : "en", referrer: p === 0 ? ref : "https://adfastones.com/", width: ua.includes("Mobile") ? 390 : 1440, ...(ref.includes("instagram") && rand() < 0.5 ? { utmSource: "ig", utmMedium: "bio", utmCampaign: "launch" } : {}) });
      const when = new Date(at.getTime() + p * 90_000).toISOString();
      await sql(`update pageviews set at = $2, duration = $3, scroll = $4 where client_id = $1`, [id, when, Math.round(20 + rand() * 200), Math.round(30 + rand() * 70)]);
      n++;
    }
    const stamp = async (name: string) => sql(`update events set at = $2 where visitor = $1 and name = $3 and at > now() - interval '1 minute'`, [visitor.id, new Date(at.getTime() + 60_000).toISOString(), name]);
    if (rand() < 0.3) {
      await recordEvent(visitor, "demo_click", "/", pick(DEMOS, [9, 7, 6, 5, 4, 4, 3, 2]));
      await stamp("demo_click");
    }
    if (rand() < 0.12) {
      await recordEvent(visitor, "search", "/", pick(SEARCHES));
      await stamp("search");
    }
    if (rand() < 0.2) {
      await recordEvent(visitor, "cta", "/", pick(["Start a project", "package:growth", "package:starter", "service:websites"]));
      await stamp("cta");
    }
    if (rand() < 0.35) {
      await recordEvent(visitor, "contact_view", "/");
      await stamp("contact_view");
      if (rand() < 0.35) {
        await recordEvent(visitor, "brief_built", "/", "growth");
        await stamp("brief_built");
        if (rand() < 0.6) {
          const name = pick(["Budi Santoso", "Sari Dewi", "Rizky Pratama", "Maya Lestari", "Andi Wijaya", "Nadia Putri"]);
          const business = pick(["Kopi Senja", "Kos Mawar", "Katering Bunda", "Toko Gawai Cahaya", "Klinik Sehat", ""]);
          const id = await recordBrief(visitor, `brief-${dayBack}-${v}`, { name, business, reach: rand() < 0.6 ? `${name.split(" ")[0]!.toLowerCase()}@example.com` : "0812 3456 7890", services: [pick(["Websites", "AI chatbots", "Data analytics & dashboard"])], pack: pick(["Foundation", "Pillar", "Keystone"]), selection: rand() < 0.6 ? { bundle: pick(["foundation", "pillar", "keystone"] as const), services: [], video: pick(["none", "one", "monthly"] as const), care: pick(["payg", "monthly", "yearly"] as const) } : null, timeline: pick(["Within a month", "As soon as possible"]), details: pick(["Kami butuh website untuk kafe baru di Bandung dengan menu dan reservasi.", "Mau chatbot WhatsApp yang bisa jawab pertanyaan harga kamar kos otomatis.", "Need a dashboard that pulls daily sales from Google Sheets.", "Butuh landing page katering plus form pemesanan paket."]), lang: rand() < 0.7 ? "id" : "en", currency: rand() < 0.7 ? "IDR" : "USD" }, rand() < 0.9, "/");
          await sql(`update briefs set at = $2, status = $3 where id = $1`, [id, new Date(at.getTime() + 120_000).toISOString(), dayBack > 10 ? pick(["contacted", "quoted", "won", "lost", "new"]) : dayBack > 3 ? pick(["new", "contacted"]) : "new"]);
          await recordEvent(visitor, "brief_sent", "/", "growth");
          await stamp("brief_sent");
        }
      }
    }
    if (rand() < 0.15) {
      const conversation = `conv-${dayBack}-${v}`;
      const turns = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < turns; i++) {
        const [q, a] = pick(QUESTIONS)!;
        await recordChat(visitor, { conversation, lang: /[a-z]/.test(q!) && q!.includes("?") && q!.match(/\b(the|do|can)\b/i) ? "en" : "id", question: q!, reply: a!, mode: rand() < 0.9 ? "ai" : "quick", ms: 600 + rand() * 1500 });
      }
      await sql(`update chat_messages set at = $2 where conversation = $1`, [conversation, new Date(at.getTime() + 30_000).toISOString()]);
    }
  }
}

// A few WhatsApp chats: one the assistant handled, one that waits for a founder, one a founder took over.
const waCall = (step: "received" | "sent", contact: { phone: string; name: string }, minutesAgo: number, body: string, origin = "cloud_api", type = "text") =>
  readEvents(`whatsapp.message.${step}`, {
    message: { id: `wamid.seed-${contact.phone}-${minutesAgo}`, timestamp: String(Math.round((now - minutesAgo * 60_000) / 1000)), type, [type]: type === "text" ? { body } : { caption: body }, kapso: { origin } },
    conversation: { phone_number: contact.phone, contact_name: contact.name },
    phone_number_id: "seed",
  })[0]!;
const [rina, bayu, dewi] = [{ phone: "6281200000001", name: "Rina Catering" }, { phone: "6281200000002", name: "Bayu" }, { phone: "6281200000003", name: "Dewi Kos Melati" }];
const botSays = async (contactId: number, minutesAgo: number, body: string) => {
  const wamid = `wamid.seed-bot-${contactId}-${minutesAgo}`;
  await saveSent(contactId, { author: "bot", body, wamid });
  await sql(`update wa_messages set at = $2, status = 'read' where wamid = $1`, [wamid, new Date(now - minutesAgo * 60_000).toISOString()]);
};
let wa = (await saveInbound(waCall("received", rina, 180, "Halo, saya dari adfastones.com dan mau tanya soal proyek.")))!.contactId;
await botSays(wa, 179, "Halo, ini asisten otomatis ADFA STONES. Boleh cerita bisnisnya bergerak di bidang apa?");
await saveInbound(waCall("received", rina, 170, "Katering. Berapa harga website sama dashboard?"));
await botSays(wa, 169, "Yang paling pas *Foundation*: website dan dashboard, mulai dari Rp 999.999 untuk 10 klien pertama.\n\nContoh katering: https://dulang-laras.vercel.app");
wa = (await saveInbound(waCall("received", bayu, 42, "Bisa ketemu langsung minggu depan?")))!.contactId;
await botSays(wa, 41, "Halo, ini asisten otomatis ADFA STONES. Founder kami akan membalas soal jadwal di chat ini. Kira-kira hari apa yang cocok?");
await setNeedsHuman(wa, true);
await saveInbound(waCall("received", dewi, 1500, "Ini foto kamarnya ya", "", "image"));
await saveOutbound(waCall("sent", dewi, 1440, "Terima kasih Bu Dewi, fotonya sudah cukup. Besok saya kirim rancangannya.", "business_app"));

// Two Instagram chats: a conversation the assistant carried on, and a prospect a founder wrote to first.
const igCall = (id: string, minutesAgo: number, text: string, mine = false) => {
  const [person, us] = [{ id }, { id: "17840000000000000" }];
  return readInstagram({ object: "instagram", entry: [{ messaging: [{ sender: mine ? us : person, recipient: mine ? person : us, timestamp: now - minutesAgo * 60_000, message: { mid: `mid.seed-${id}-${minutesAgo}`, text, is_echo: mine } }] }] })[0]!;
};
let ig = (await saveInbound(igCall("900001", 64, "hi kak")))!.contactId;
await setIdentity(ig, { name: "Sari Florist", handle: "sariflorist.demo" });
await botSays(ig, 63, "Halo, ini asisten otomatis ADFA STONES. Ada yang bisa dibantu? Boleh cerita bisnisnya bergerak di bidang apa.");
await saveInbound(igCall("900001", 20, "toko bunga, mau punya website buat katalog. berapa ya?"));
await botSays(ig, 19, "Untuk toko bunga, website katalog mulai dari Rp 699.999 (harga untuk 10 klien pertama). Mau sekalian bisa pesan lewat WhatsApp?");
await saveOutbound(igCall("900002", 300, "Halo kak, kami lihat katalognya bagus. Kalau butuh website, boleh ngobrol dengan kami.", true));
ig = (await saveInbound(igCall("900002", 8, "boleh, bisa lihat contohnya?")))!.contactId;
await setIdentity(ig, { name: "", handle: "mebeljati.demo" });

const adam = (await createUser({ email: "adam@example.com", name: "Adam Mucoffa", password: "dev-password-1", role: "admin" }))!;
const alfarez = (await createUser({ email: "alfarez@example.com", name: "Alfarez Prajantoro", password: "dev-password-1", role: "admin" }))!;
await createUser({ email: "budi@example.com", name: "Budi Santoso", password: "dev-password-1" });

// The founders' side of the briefs: who takes care of whom, the money, the dates and a history.
const day = (offset: number) => jakartaDay(new Date(now + offset * DAY));
const briefs = (await listBriefs({ limit: 500 })).filter((brief) => brief.status !== "new");
for (const [index, brief] of briefs.entries()) {
  const founder = pick([adam, alfarez]);
  await updateBrief(brief.id, { ownerId: founder.id, ...(brief.status === "won" || brief.status === "quoted" ? { value: pick([699_999, 999_999, 1_999_999, 3_500_000]), currency: "IDR" as const } : {}), ...(brief.status !== "won" && index % 2 ? { followAt: day(pick([-2, 0, 1, 5])) } : {}) }, founder.id);
  await sql(`update briefs set answered_at = at + interval '1 hour' * $2 where id = $1`, [brief.id, 1 + Math.round(rand() * 30)]);
}
const won = (await listBriefs({ status: "won", limit: 500 })).slice(0, 5);
for (const [index, brief] of won.entries()) {
  await updateBrief(brief.id, { stage: STAGES[index % STAGES.length]!, paid: index % 2 ? (brief.value ?? 0) : Math.round((brief.value ?? 0) / 2), dueAt: day(pick([-1, 2, 9, 20])) }, adam.id);
  await sql(`update briefs set won_at = $2 where id = $1`, [brief.id, new Date(now - (index < 3 ? 0 : 40 * DAY)).toISOString()]);
}
await createClient({ name: "Hendra Wijaya", business: "Bengkel Jaya Motor", reach: "0812 0000 0009", source: "Teman", details: "Kenal dari teman kuliah. Butuh website bengkel dengan daftar harga servis.", status: "contacted", value: null, currency: "IDR", ownerId: alfarez.id }, alfarez.id);

console.log(`Seeded ${n} page views. Admin: adam@example.com / dev-password-1`);
process.exit(0);
