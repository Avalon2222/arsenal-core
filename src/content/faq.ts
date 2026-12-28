import { FIX_DAYS, LAUNCH_CLIENTS, REVISIONS } from "./pricing.ts";
import { site, siteText } from "./site.ts";

/** An answer may hold a price written as {perChange} or {extraRound}: print it through fillAmounts. */
export type Faq = { q: string; a: string };

export const generalFaqs: Faq[] = [
  {
    q: "How does payment work?",
    a: `Projects are ${site.terms.deposit}, by ${site.terms.payment}. Care after launch is optional: the first month is free, then you pay per change, per month (cancel any time) or once a year. Nothing is charged automatically.`,
  },
  {
    q: "Why are there two prices on each package?",
    a: `The crossed-out figure is our regular price. The lower one is the launch price, held for our first ${LAUNCH_CLIENTS} clients; after that the regular price applies. Both cover the base scope described on the service page, and the price you approve in the blueprint is the price you pay.`,
  },
  {
    q: "Are there costs on top of the package price?",
    a: "Only third-party ones, and you see them before you commit: a domain name, paid hosting if the project needs it, WhatsApp Business Platform charges and AI usage for chatbots. All are billed at cost with no markup, and for a small project they are small: the blueprint lists each one with its estimate.",
  },
  {
    q: "Do I own what you build?",
    a: "Yes. Domain, hosting and data are opened in your name from the first day. The source code and design become yours in full with the final payment, and after that there is nothing you need our permission for.",
  },
  {
    q: "What do you need from me to start?",
    a: "A short brief, your logo and whatever content you already have: photos, price lists, the spreadsheet you want on a dashboard. We tell you exactly what is missing in the blueprint.",
  },
  {
    q: "What if I need changes after launch?",
    a: `Every project includes ${REVISIONS.included} revision rounds, guaranteed; an extra round is {extraRound}. Errors in our work are fixed free for ${FIX_DAYS} days after launch, and that never counts against your revisions. Later changes go through care: from {perChange} per change, or a monthly or yearly plan.`,
  },
  {
    q: "Do I have to take a care plan?",
    a: "No. Every project is handed over complete, in accounts in your name, and the first month of care is free for everyone. After that you only pay when you choose a plan or ask for a change. Your website keeps running either way.",
  },
  {
    q: "Can you work with a system we already have?",
    a: "Often, yes. We look at it first and tell you honestly whether building on it or replacing it is the cheaper road.",
  },
  {
    q: "Do you have client references?",
    a: `${site.name} is a new studio, so instead of client work we show concept projects: real, live products built for fictional businesses like yours. Try any of them and judge the quality directly.`,
  },
  {
    q: "Where are you based?",
    a: `In ${site.base}. We meet clients in and around Bekasi and Cirebon in person by appointment, and work remotely with everyone else, in ${site.languages}.`,
  },
];

export const generalFaqsId: Faq[] = [
  {
    q: "Bagaimana sistem pembayarannya?",
    a: `Proyek dibayar 50% di awal dan 50% saat launch, lewat ${siteText.id.payment}. Perawatan setelah launch tidak wajib: bulan pertama gratis, lalu bayar per perubahan, per bulan (berhenti kapan saja), atau sekali setahun. Tidak ada tagihan otomatis.`,
  },
  {
    q: "Kenapa ada dua harga di setiap paket?",
    a: `Angka yang dicoret adalah harga normal kami. Yang lebih rendah adalah harga launching, berlaku untuk ${LAUNCH_CLIENTS} klien pertama; setelah itu harga normal yang berlaku. Keduanya mencakup scope dasar yang dijelaskan di halaman layanan, dan harga yang Anda setujui di blueprint adalah harga yang Anda bayar.`,
  },
  {
    q: "Ada biaya lain di luar harga paket?",
    a: "Hanya biaya pihak ketiga, dan Anda melihatnya sebelum setuju: nama domain, hosting berbayar kalau proyeknya butuh, biaya WhatsApp Business Platform, dan pemakaian AI untuk chatbot. Semuanya ditagih sesuai biaya asli tanpa markup, dan untuk proyek kecil jumlahnya ringan: blueprint mencantumkan masing-masing beserta perkiraannya.",
  },
  {
    q: "Apakah hasilnya jadi milik saya?",
    a: "Ya. Domain, hosting, dan data dibuka atas nama Anda sejak hari pertama. Source code dan desain menjadi milik Anda sepenuhnya saat pelunasan, dan setelah itu tidak ada yang perlu izin dari kami.",
  },
  {
    q: "Apa yang perlu saya siapkan untuk mulai?",
    a: "Brief singkat, logo Anda, dan konten apa pun yang sudah ada: foto, daftar harga, spreadsheet yang ingin dijadikan dashboard. Apa yang masih kurang akan kami sebutkan di blueprint.",
  },
  {
    q: "Bagaimana kalau butuh perubahan setelah launch?",
    a: `Setiap proyek termasuk ${REVISIONS.included} putaran revisi, dijamin; putaran tambahan {extraRound}. Error dari pekerjaan kami diperbaiki gratis ${FIX_DAYS} hari setelah launch, dan itu tidak pernah memotong jatah revisi. Perubahan sesudahnya lewat perawatan: mulai {perChange} per perubahan, atau paket bulanan atau tahunan.`,
  },
  {
    q: "Apakah saya harus ambil paket perawatan?",
    a: "Tidak. Setiap proyek diserahkan lengkap, di akun atas nama Anda, dan perawatan bulan pertama gratis untuk semua. Setelah itu Anda hanya membayar kalau memilih paket atau minta perubahan. Website Anda tetap jalan apa pun pilihannya.",
  },
  {
    q: "Bisa bekerja dengan sistem yang sudah kami punya?",
    a: "Sering kali bisa. Kami lihat dulu, lalu bilang jujur mana yang lebih hemat: membangun di atasnya atau menggantinya.",
  },
  {
    q: "Ada referensi klien?",
    a: `${site.name} adalah studio baru, jadi alih-alih karya klien, kami menampilkan proyek konsep: produk nyata yang live, dibuat untuk bisnis fiktif seperti milik Anda. Coba yang mana saja dan nilai kualitasnya langsung.`,
  },
  {
    q: "Kalian berbasis di mana?",
    a: `Di ${siteText.id.base}. Dengan klien di Bekasi, Cirebon, dan sekitarnya kami bisa bertemu langsung dengan janji, dan dengan klien di kota lain kami bekerja remote, dalam Bahasa Indonesia dan Inggris.`,
  },
];

export function generalFaqsFor(lang: "en" | "id"): Faq[] {
  return lang === "id" ? generalFaqsId : generalFaqs;
}
