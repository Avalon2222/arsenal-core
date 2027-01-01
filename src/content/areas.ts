import { bekasiPages, bekasiPath, bekasiText } from "./bekasi.ts";
import { localPages, localPath, localText } from "./local.ts";
import { nichePages, nichePath, nicheText } from "./niche.ts";

/**
 * The page that lists every landing page: per city and per kind of business. The footer links
 * here once instead of carrying the whole list on every page of the site.
 */
type Lang = "en" | "id";

export const AREAS_ROOT = "/area-layanan";

/** ISO date of the last real change to this page, for the sitemap. */
export const AREAS_UPDATED = "2027-01-01";

export type AreaLink = { path: string; name: string; text: string };
export type AreaGroup = { id: "bekasi" | "cirebon" | "usaha"; label: string; title: string; sub: string; links: AreaLink[] };

const text = {
  en: {
    title: "Service Area: Bekasi, Cirebon & All of Indonesia",
    description: "Where we work: in person around Bekasi and Cirebon by appointment, remotely everywhere else. Find the page for your city, service or kind of business.",
    crumb: "Service area",
    headline: { lead: "Close by when you want to meet,", em: "just as close when you do not." },
    intro: "The studio is based in Bekasi and also meets clients in Cirebon, by appointment. For any other city, everything from brief to handover runs over WhatsApp and video calls, at the same price.",
    bekasi: { label: "Bekasi and nearby", title: "In and around Bekasi.", sub: "Home base. We can come to your shop, office or factory.", all: "All services in Bekasi" },
    cirebon: { label: "Cirebon and nearby", title: "In and around Cirebon.", sub: "We meet here by appointment, so several visits fit in one trip.", all: "All services in Cirebon" },
    usaha: { label: "Any city", title: "Find it by kind of business.", sub: "A café and a contractor need different pages. Pick yours to see what belongs on it.", all: "All kinds of business" },
  },
  id: {
    title: "Area Layanan: Bekasi, Cirebon & Seluruh Indonesia",
    description: "Bertemu langsung di sekitar Bekasi dan Cirebon dengan janji, remote untuk kota lain. Temukan halaman untuk kota, layanan, atau jenis usaha Anda di sini.",
    crumb: "Area layanan",
    headline: { lead: "Dekat kalau ingin bertemu,", em: "tetap dekat kalau tidak." },
    intro: "Studio berbasis di Bekasi dan juga menemui klien di Cirebon, dengan janji. Untuk kota lain, semuanya dari brief sampai serah terima berjalan lewat WhatsApp dan video call, dengan harga yang sama.",
    bekasi: { label: "Bekasi dan sekitarnya", title: "Di Bekasi dan kota tetangga.", sub: "Ini kota kami. Pertemuan bisa di toko, kantor, atau pabrik Anda.", all: "Semua layanan di Bekasi" },
    cirebon: { label: "Cirebon dan sekitarnya", title: "Di Cirebon dan kabupaten tetangga.", sub: "Kami bertemu di sini dengan janji, supaya beberapa kunjungan bisa digabung dalam satu perjalanan.", all: "Semua layanan di Cirebon" },
    usaha: { label: "Kota mana pun", title: "Cari menurut jenis usaha.", sub: "Kafe dan kontraktor membutuhkan halaman yang berbeda. Pilih usaha Anda untuk melihat apa saja yang perlu ada.", all: "Semua jenis usaha" },
  },
};

export const areasText = (lang: Lang) => text[lang];

/** Every landing page, grouped the way a visitor looks for it. */
export function areaGroups(lang: Lang): AreaGroup[] {
  const t = text[lang];
  const group = (id: AreaGroup["id"], links: AreaLink[]): AreaGroup => ({ id, label: t[id].label, title: t[id].title, sub: t[id].sub, links });
  return [
    group("bekasi", bekasiPages.map(({ slug }) => ({ path: bekasiPath(slug), name: slug ? bekasiText(lang, slug).crumb : t.bekasi.all, text: bekasiText(lang, slug).card }))),
    group("cirebon", localPages.map(({ slug }) => ({ path: localPath(slug), name: slug ? localText(lang, slug).crumb : t.cirebon.all, text: localText(lang, slug).card }))),
    group("usaha", nichePages.map(({ slug }) => ({ path: nichePath(slug), name: slug ? nicheText(lang, slug).crumb : t.usaha.all, text: nicheText(lang, slug).card }))),
  ];
}
