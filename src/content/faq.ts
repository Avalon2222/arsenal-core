import { site } from "./site.ts";

export type Faq = { q: string; a: string };

export const generalFaqs: Faq[] = [
  {
    q: "How does payment work?",
    a: `Projects are ${site.terms.deposit}, by ${site.terms.payment}. Care plans are billed monthly and can be cancelled with ${site.terms.carePlanNotice}' notice.`,
  },
  {
    q: "Are there costs on top of the package price?",
    a: "Only third-party ones, and you see them before you commit: a domain name, paid hosting if the project needs it, WhatsApp Business Platform charges and AI usage for chatbots. All are billed at cost with no markup, and many small projects run on free tiers.",
  },
  {
    q: "Do I own what you build?",
    a: "Yes. Domain, hosting, data and source code are registered to you. After the final payment there is nothing you need our permission for.",
  },
  {
    q: "What do you need from me to start?",
    a: "A short brief, your logo and whatever content you already have: photos, price lists, the spreadsheet you want on a dashboard. We tell you exactly what is missing in the blueprint.",
  },
  {
    q: "What if I need changes after launch?",
    a: "Every package includes a post-launch window for fixes. After that, small changes are covered by a care plan and larger ones get their own fixed quote.",
  },
  {
    q: "Can you work with a system we already have?",
    a: "Often, yes. We look at it first and tell you honestly whether building on it or replacing it is the cheaper road.",
  },
  {
    q: "Do you have client references?",
    a: `${site.name} is a new studio, so the work on this site is our founders' own: products we designed, built and still run. Every one is live and most are open source, so you can judge the quality directly.`,
  },
  {
    q: "Where are you based?",
    a: `In ${site.base}. We work remotely with clients anywhere, in ${site.languages}.`,
  },
];

export const generalFaqsId: Faq[] = [
  {
    q: "Bagaimana sistem pembayarannya?",
    a: "Proyek dibayar 50% di awal dan 50% saat launch, lewat transfer bank dalam rupiah. Paket perawatan ditagih bulanan dan bisa dihentikan dengan pemberitahuan 30 hari.",
  },
  {
    q: "Ada biaya lain di luar harga paket?",
    a: "Hanya biaya pihak ketiga, dan Anda melihatnya sebelum setuju: nama domain, hosting berbayar kalau proyeknya butuh, biaya WhatsApp Business Platform, dan pemakaian AI untuk chatbot. Semuanya ditagih sesuai biaya asli tanpa markup, dan banyak proyek kecil cukup di tier gratis.",
  },
  {
    q: "Apakah hasilnya jadi milik saya?",
    a: "Ya. Domain, hosting, data, dan source code terdaftar atas nama Anda. Setelah pelunasan, tidak ada yang perlu izin dari kami.",
  },
  {
    q: "Apa yang perlu saya siapkan untuk mulai?",
    a: "Brief singkat, logo Anda, dan konten apa pun yang sudah ada: foto, daftar harga, spreadsheet yang ingin dijadikan dashboard. Apa yang masih kurang akan kami sebutkan di blueprint.",
  },
  {
    q: "Bagaimana kalau butuh perubahan setelah launch?",
    a: "Setiap paket punya masa perbaikan setelah launch. Sesudahnya, perubahan kecil ditanggung paket perawatan, dan yang lebih besar dapat penawaran harga tetap tersendiri.",
  },
  {
    q: "Bisa bekerja dengan sistem yang sudah kami punya?",
    a: "Sering kali bisa. Kami lihat dulu, lalu bilang jujur mana yang lebih hemat: membangun di atasnya atau menggantinya.",
  },
  {
    q: "Ada referensi klien?",
    a: `${site.name} adalah studio baru, jadi karya di situs ini milik para founder sendiri: produk yang kami desain, bangun, dan masih kami jalankan. Semuanya live dan sebagian besar open source, jadi Anda bisa menilai kualitasnya langsung.`,
  },
  {
    q: "Kalian berbasis di mana?",
    a: `Di ${site.base}. Kami bekerja remote dengan klien di mana saja, dalam Bahasa Indonesia dan Inggris.`,
  },
];

export function generalFaqsFor(lang: "en" | "id"): Faq[] {
  return lang === "id" ? generalFaqsId : generalFaqs;
}
