import type { ConceptCase } from "../work.ts";

const sigapWa: ConceptCase = {
  en: {
    slug: "sigap-wa",
    title: "Sigap for WhatsApp",
    kind: "AI chatbot · WhatsApp shop",
    hook: "Your shop keeps selling after you fall asleep.",
    summary:
      "A WhatsApp assistant for an online hijab shop in Malang. It answers FAQs, checks live stock per colour, builds the cart, quotes shipping, takes the order and sends the payment details, 24 hours a day. The owner watches every chat, order and stock level from one dashboard and can take over any conversation.",
    proves: "A chatbot that closes the sale on WhatsApp, and an owner who stays in control.",
    stack: ["Next.js", "TypeScript", "Groq", "Structured outputs"],
    services: ["ai-chatbots", "automation"],
    live: "https://sigap-wa.vercel.app",
    code: "https://github.com/Avalon2222/sigap-wa",
    image: "sigap-wa",
    imageAlt: "Sigap: a WhatsApp chat with product and invoice cards beside the owner's dashboard of chats, orders and stock",
    by: "adam",
    caseStudy: {
      problem:
        "Most orders for a small online shop arrive on WhatsApp after the admin has gone home. By morning there are dozens of unread chats (is the lilac in stock? shipping to Medan? reseller price?) and half of those buyers have already bought elsewhere.",
      solution:
        "An assistant that reads the shop's own catalogue and stock, so it never sells an item that is sold out. It understands casual chat, builds the cart, calculates shipping by zone, and hands out QRIS, virtual account or COD details. The language model only picks the next step; prices, stock and totals are always calculated by the shop's own rules. Anything unusual, like a custom bulk order, is flagged for a human.",
      result:
        "Night-time chats become paid orders instead of missed ones. The admin starts the day with a list of orders ready to pack, a stock count that is already correct, and only the few chats that really need a person.",
    },
  },
  id: {
    kind: "Chatbot AI · Toko WhatsApp",
    hook: "Toko tetap jualan, walau pemiliknya sudah tidur.",
    summary:
      "Asisten WhatsApp untuk toko hijab online di Malang. Menjawab FAQ, cek stok per warna, menyusun keranjang, menghitung ongkir, mencatat pesanan, dan mengirim detail pembayaran, 24 jam. Pemilik memantau semua chat, pesanan, dan stok dari satu dashboard, dan bisa ambil alih percakapan kapan saja.",
    proves: "Chatbot yang menutup penjualan di WhatsApp, dengan pemilik yang tetap memegang kendali.",
    imageAlt: "Sigap: chat WhatsApp dengan kartu produk dan invoice, di samping dashboard pemilik berisi chat, pesanan, dan stok",
    caseStudy: {
      problem:
        "Banyak pesanan toko online kecil masuk lewat WhatsApp setelah admin pulang. Paginya ada puluhan chat belum dibaca (warna lilac masih ada? ongkir ke Medan berapa? harga reseller?), dan separuh pembelinya sudah beli di tempat lain.",
      solution:
        "Asisten yang membaca katalog dan stok toko sendiri, jadi tidak pernah menjual barang yang sudah habis. Ia paham bahasa chat sehari-hari, menyusun keranjang, menghitung ongkir per zona, lalu memberi detail QRIS, virtual account, atau COD. Model bahasa hanya memilih langkah berikutnya; harga, stok, dan total selalu dihitung oleh aturan toko. Kasus khusus, seperti pesanan seragam dalam jumlah besar, ditandai untuk ditangani manusia.",
      result:
        "Chat tengah malam berubah jadi pesanan lunas, bukan chat yang terlewat. Admin memulai hari dengan daftar pesanan siap kemas, stok yang sudah akurat, dan hanya sedikit chat yang benar-benar butuh orang.",
    },
  },
};

export default sigapWa;
