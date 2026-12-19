import type { ConceptCase } from "../work.ts";

const concept: ConceptCase = {
  en: {
    slug: "laris-board",
    title: "Laris Board",
    kind: "Sales dashboard",
    hook: "Every order, every channel, one screen.",
    summary:
      "A sales dashboard for Tiga Lesung, a fictional sambal and snack brand selling on Shopee, Tokopedia, TikTok Shop, WhatsApp and its own website. Revenue, best sellers and low stock from all five channels on one screen, with a plain-language summary on top.",
    proves: "Dashboards an owner can read in ten seconds and act on the same day.",
    stack: ["React", "TypeScript", "Vite", "SVG charts"],
    services: ["data-dashboards"],
    live: "https://laris-board.vercel.app",
    code: "https://github.com/Avalon2222/laris-board",
    image: "laris-board",
    imageAlt: "Laris Board: revenue tiles above a daily revenue chart with the 12.12 sale marked, beside revenue per sales channel",
    by: "adam",
    caseStudy: {
      problem:
        "The owner sells in five places at once. Every night she opens four seller dashboards, copies the numbers into a spreadsheet, and still learns that a best seller is out of stock only when a customer complains.",
      solution:
        "One screen that merges every channel: revenue against the previous period, margin per channel after platform fees, product rankings, and a stock forecast that compares the days of stock left with how long a restock takes. Four sentences on top say what changed and what to do about it.",
      result:
        "In the demo, the nightly recap becomes a ten-second read. The 12.12 spike is marked on the chart, the fastest-growing channel is named, and products that will run out before a restock can arrive are flagged days ahead, with the restock list one click away.",
    },
  },
  id: {
    kind: "Dashboard penjualan",
    hook: "Semua pesanan, semua channel, satu layar.",
    summary:
      "Dashboard penjualan untuk Tiga Lesung, brand sambal dan camilan fiktif yang berjualan di Shopee, Tokopedia, TikTok Shop, WhatsApp, dan website sendiri. Omzet, produk terlaris, dan stok menipis dari kelima channel tampil dalam satu layar, lengkap dengan ringkasan dalam bahasa sehari-hari.",
    proves: "Dashboard yang bisa dibaca pemilik bisnis dalam sepuluh detik dan langsung ditindaklanjuti hari itu juga.",
    imageAlt: "Laris Board: kotak angka omzet di atas grafik omzet harian dengan tanda promo 12.12, di samping omzet per channel penjualan",
    caseStudy: {
      problem:
        "Pemilik brand berjualan di lima tempat sekaligus. Setiap malam ia membuka empat dashboard marketplace, menyalin angkanya ke spreadsheet, dan tetap baru tahu produk terlarisnya habis saat pembeli protes.",
      solution:
        "Satu layar yang menggabungkan semua channel: omzet dibanding periode sebelumnya, margin per channel setelah biaya platform, peringkat produk, dan perkiraan stok yang membandingkan sisa hari stok dengan lama restok. Empat kalimat di bagian atas menjelaskan apa yang berubah dan apa yang perlu dilakukan.",
      result:
        "Di demo ini, rekap malam berubah menjadi bacaan sepuluh detik. Lonjakan 12.12 ditandai di grafik, channel yang tumbuh paling cepat disebut namanya, dan produk yang akan habis sebelum restok tiba sudah diberi peringatan beberapa hari sebelumnya, dengan daftar restok yang tinggal disalin.",
    },
  },
};

export default concept;
