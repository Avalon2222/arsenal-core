import type { ConceptCase } from "../work.ts";

const sela: ConceptCase = {
  en: {
    slug: "sela-coffee",
    title: "Sela Coffee & Roastery",
    kind: "Website · Café",
    hook: "A café website that takes the order, not just the compliments.",
    summary:
      "A bilingual website for a specialty coffee shop in Yogyakarta: an interactive menu with hot or iced options, a cart, live opening hours, a virtual barista that fills the cart from a chat, and orders that land in WhatsApp already written out.",
    proves: "Small-business websites that sell from the first visit, on a phone.",
    stack: ["Next.js", "TypeScript", "WhatsApp ordering", "AI chat", "Schema.org"],
    services: ["websites", "ai-chatbots"],
    live: "https://sela-coffee-roastery.vercel.app",
    code: "https://github.com/Avalon2222/sela-coffee",
    image: "sela-coffee",
    imageAlt: "Sela Coffee: a warm cream homepage with a serif headline, an arched café photo and an order button",
    by: "adam",
    caseStudy: {
      problem:
        "A small café lives on Instagram: a zoomed photo of the menu, the same questions in DMs all day (open today? how much?) and orders typed out by hand, often wrong.",
      solution:
        "A fast, bilingual site with a searchable menu, hot or iced options, a saved cart and a live open or closed badge. A virtual barista behind the coffee-cup button recommends by mood, answers hours and directions, and turns \"2 iced kopi susu and a croissant\" into cart items. Checkout sends a complete WhatsApp order with pickup time, payment and an order number.",
      result:
        "Guests order in under a minute from their phone, staff get orders that are ready to make, and the menu, hours and prices live in one place the owner can update.",
    },
  },
  id: {
    kind: "Website · Kafe",
    hook: "Website kafe yang menerima pesanan, bukan cuma pujian.",
    summary:
      "Website dua bahasa untuk coffee shop di Yogyakarta: menu interaktif dengan pilihan panas atau es, keranjang, jam buka live, barista virtual yang mengisi keranjang lewat chat, dan pesanan yang masuk ke WhatsApp dalam keadaan sudah rapi.",
    proves: "Website UMKM yang langsung jualan sejak kunjungan pertama, di HP.",
    imageAlt: "Sela Coffee: beranda bernuansa krem dengan judul serif, foto kafe berbentuk lengkung, dan tombol pesan",
    caseStudy: {
      problem:
        "Kafe kecil biasanya cuma mengandalkan Instagram: foto menu yang harus di-zoom, DM berisi pertanyaan yang sama seharian (buka nggak? harganya berapa?), dan pesanan yang diketik manual, sering salah.",
      solution:
        "Website cepat dua bahasa dengan menu yang bisa dicari, pilihan panas atau es, keranjang yang tersimpan, dan status buka/tutup live. Barista virtual di tombol cangkir kopi kasih rekomendasi sesuai mood, jawab jam buka dan arah, dan mengubah \"2 kopi susu es sama 1 croissant\" jadi isi keranjang. Checkout mengirim pesanan lengkap ke WhatsApp: jam ambil, cara bayar, dan nomor pesanan.",
      result:
        "Pelanggan bisa pesan dari HP dalam waktu kurang dari semenit, kasir menerima pesanan yang siap dibuat, dan menu, jam buka, serta harga ada di satu tempat yang gampang diperbarui pemilik.",
    },
  },
};

export default sela;
