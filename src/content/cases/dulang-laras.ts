import type { ConceptCase } from "../work.ts";

const dulangLaras: ConceptCase = {
  en: {
    slug: "dulang-laras",
    title: "Dulang Laras Catering",
    kind: "Website · Catering",
    hook: "A catering website that writes the quotation itself.",
    summary:
      "A bilingual website for a caterer in South Jakarta: 32 packages, an event calculator that builds a menu from guest count and budget, a live quotation with delivery, volume discount and deposit, a date calendar, and a chat assistant that plans the menu and fills the quotation.",
    proves: "Websites that turn a long price-list chat into a ready quotation in two minutes.",
    stack: ["Next.js", "TypeScript", "WhatsApp quotation", "AI chat", "Print to PDF"],
    services: ["websites", "ai-chatbots"],
    live: "https://dulang-laras.vercel.app",
    code: "https://github.com/Avalon2222/dulang-laras",
    image: "dulang-laras",
    imageAlt: "Dulang Laras Catering: an ivory homepage with a serif headline, an arched photo of an Indonesian buffet and a quotation button",
    by: "adam",
    caseStudy: {
      problem:
        "Ordering catering usually means a long chat: asking for the price list, the minimum order, the delivery fee and whether the date is still free, then waiting for an admin to add it all up by hand. The admin answers the same questions all day, and impatient customers move on.",
      solution:
        "A site where guests pick packages or let the event calculator plan for them, then see the total as the caterer would count it: volume discount, delivery fee by area, deposit and balance. A calendar shows open dates and each package's order deadline. The finished quotation goes to WhatsApp, prints as a one-page PDF or travels as a link, and a chat assistant does the same from a sentence like \"office lunch for 50, mid budget\".",
      result:
        "Customers reach a real number on their own, admins receive requests that only need a yes, and prices, rules and delivery areas live in one file the owner can update.",
    },
  },
  id: {
    kind: "Website · Katering",
    hook: "Website katering yang menyusun penawarannya sendiri.",
    summary:
      "Website dua bahasa untuk katering di Jakarta Selatan: 32 paket, kalkulator acara yang menyusun menu dari jumlah tamu dan budget, penawaran live lengkap dengan ongkir, diskon volume dan DP, kalender tanggal, serta asisten chat yang merencanakan menu dan mengisi penawaran.",
    proves: "Website yang mengubah chat panjang soal daftar harga jadi penawaran siap kirim dalam dua menit.",
    imageAlt: "Dulang Laras Catering: beranda bernuansa gading dengan judul serif, foto prasmanan Nusantara berbentuk lengkung, dan tombol penawaran",
    caseStudy: {
      problem:
        "Pesan katering biasanya berarti chat panjang: minta daftar harga, tanya minimal order, ongkir, dan tanggalnya masih kosong atau tidak, lalu menunggu admin menjumlahkan semuanya secara manual. Admin menjawab pertanyaan yang sama seharian, dan calon pelanggan yang tidak sabar pindah ke tempat lain.",
      solution:
        "Website tempat pelanggan memilih paket atau membiarkan kalkulator acara menyusunkannya, lalu melihat total persis seperti hitungan katering: diskon volume, ongkir per area, DP dan pelunasan. Kalender menunjukkan tanggal yang masih tersedia dan batas waktu pesan tiap paket. Penawaran yang sudah jadi dikirim ke WhatsApp, dicetak jadi PDF satu halaman, atau dibagikan lewat tautan, dan asisten chat bisa mengerjakan hal yang sama dari kalimat seperti \"makan siang kantor 50 orang, budget sedang\".",
      result:
        "Pelanggan sampai ke angka yang jelas tanpa menunggu, admin menerima permintaan yang tinggal dikonfirmasi, dan harga, aturan, serta area antar ada di satu file yang gampang diperbarui pemilik.",
    },
  },
};

export default dulangLaras;
