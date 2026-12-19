import type { ConceptCase } from "../work.ts";

const concept: ConceptCase = {
  en: {
    slug: "ketuk-pos",
    title: "Ketuk",
    kind: "Café POS",
    hook: "Tap. Pay. The books close themselves.",
    summary:
      "A point-of-sale app for Kedai Teduh, a fictional café in Malang. Cash, QRIS and card in a few taps, orders straight to the bar and kitchen queue, ingredient stock deducted by recipe, and a daily report that lands on the owner's WhatsApp every night.",
    proves: "A cashier system a café can run on a tablet from day one, with the bookkeeping done for them.",
    stack: ["React", "TypeScript", "Vite", "PWA"],
    services: ["automation", "data-dashboards"],
    live: "https://ketuk-pos.vercel.app",
    code: "https://github.com/Avalon2222/ketuk-pos",
    image: "ketuk-pos",
    imageAlt: "Ketuk: a grid of café menu tiles with happy-hour prices beside an order panel showing table, items, tax and a charge button",
    by: "adam",
    caseStudy: {
      problem:
        "The café logs sales in a notebook and a basic cashier app. The owner only learns the day's takings by calling the cashier at night, milk runs out in the middle of the afternoon rush, and a short cash drawer is noticed a week later.",
      solution:
        "A tablet-first cashier: menu items with temperature, sweetness and spice options, dine-in, takeaway and delivery-app orders, open bills per table, automatic happy hour, and cash, QRIS or card payment with a printable receipt. Every sale goes to the bar and kitchen queue and deducts ingredients by recipe. Closing the register counts the drawer note by note and sends a daily report to the owner's WhatsApp.",
      result:
        "In the demo, a sale takes three taps and the change is shown before the cash leaves the hand. The report is live all day, compares itself with the same day last week, and explains the numbers in plain sentences. Menu items switch off on their own when an ingredient runs out, and the app keeps working offline.",
    },
  },
  id: {
    kind: "Kasir kafe (POS)",
    hook: "Ketuk, bayar, dan pembukuan beres sendiri.",
    summary:
      "Aplikasi kasir untuk Kedai Teduh, kafe fiktif di Malang. Tunai, QRIS, dan kartu selesai dalam beberapa ketukan, pesanan langsung masuk antrean bar dan dapur, stok bahan berkurang sesuai resep, dan laporan harian terkirim ke WhatsApp pemilik setiap malam.",
    proves: "Sistem kasir yang bisa langsung dipakai kafe di tablet sejak hari pertama, lengkap dengan pembukuan yang beres sendiri.",
    imageAlt: "Ketuk: kotak-kotak menu kafe dengan harga happy hour di samping panel pesanan berisi nomor meja, daftar item, pajak, dan tombol bayar",
    caseStudy: {
      problem:
        "Kafe mencatat penjualan di buku dan aplikasi kasir sederhana. Pemilik baru tahu omzet hari itu setelah menelepon kasir malam hari, susu habis di tengah ramainya sore, dan uang laci yang kurang baru ketahuan seminggu kemudian.",
      solution:
        "Kasir yang dirancang untuk tablet: pilihan suhu, tingkat manis, dan level pedas per menu, pesanan makan di tempat, bawa pulang, dan ojol, bill terbuka per meja, happy hour otomatis, serta pembayaran tunai, QRIS, atau kartu dengan struk yang bisa dicetak. Setiap penjualan masuk antrean bar dan dapur dan mengurangi stok bahan sesuai resep. Saat tutup kasir, uang laci dihitung per pecahan dan laporan harian dikirim ke WhatsApp pemilik.",
      result:
        "Di demo ini, satu transaksi cukup tiga ketukan dan kembalian tampil sebelum uang berpindah tangan. Laporan berjalan live sepanjang hari, membandingkan diri dengan hari yang sama minggu lalu, dan menjelaskan angkanya dalam kalimat sederhana. Menu otomatis tidak bisa dipesan saat bahannya habis, dan aplikasi tetap jalan tanpa internet.",
    },
  },
};

export default concept;
