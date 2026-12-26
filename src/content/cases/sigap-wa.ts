import type { ConceptCase } from "../work.ts";

const sigapWa: ConceptCase = {
  en: {
    slug: "sigap-wa",
    title: "Sigap for WhatsApp",
    kind: "AI chatbot · WhatsApp shop",
    hook: "Your shop keeps selling after you fall asleep.",
    summary:
      "A WhatsApp assistant for an online hijab shop in Malang. It answers FAQs, checks live stock per colour, builds the cart, quotes shipping, takes the order and sends the invoice, 24 hours a day. An order only turns to paid when the payment gateway reports the money. The owner watches every chat, order and stock level from one dashboard, packs and ships in two clicks, and can take over any conversation. A one-minute guided demo plays the whole journey.",
    proves: "A chatbot that closes the sale on WhatsApp, and an owner who stays in control.",
    stack: ["Next.js", "TypeScript", "Groq", "Structured outputs"],
    services: ["ai-chatbots", "automation"],
    live: "https://sigap.adfastones.com",
    image: "sigap-wa",
    imageAlt: "Sigap: a WhatsApp chat with a paid invoice and order status, beside the owner's dashboard showing that order's timeline, address and items",
    by: "adam",
    caseStudy: {
      problem:
        "Most orders for a small online shop arrive on WhatsApp after the admin has gone home. By morning there are dozens of unread chats (is the lilac in stock? shipping to Medan? reseller price?) and half of those buyers have already bought elsewhere.",
      solution:
        "An assistant that reads the shop's own catalogue and stock, so it never sells an item that is sold out. It understands casual chat, builds the cart, calculates shipping by zone, and hands out QRIS, virtual account or COD details. The language model only picks the next step; prices, stock and totals are always calculated by the shop's own rules. A customer who writes \"I have paid\" changes nothing: the status moves only when the payment gateway confirms the money. Anything unusual, like a custom bulk order, is flagged for a human, and every reply shows the steps behind it.",
      result:
        "Night-time chats become paid orders instead of missed ones. The admin starts the day with a short list of what needs doing: orders ready to pack with their shipping labels, a stock count that is already correct, and only the few chats that really need a person.",
    },
  },
  id: {
    kind: "Chatbot AI · Toko WhatsApp",
    hook: "Toko tetap jualan, walau pemiliknya sudah tidur.",
    summary:
      "Asisten WhatsApp untuk toko hijab online di Malang. Menjawab FAQ, cek stok per warna, menyusun keranjang, menghitung ongkir, mencatat pesanan, dan mengirim tagihan, 24 jam. Pesanan baru berstatus lunas saat payment gateway melaporkan dana masuk. Pemilik memantau semua chat, pesanan, dan stok dari satu dashboard, mengemas dan mengirim dengan dua klik, dan bisa ambil alih percakapan kapan saja. Ada demo terpandu satu menit yang memutar seluruh alurnya.",
    proves: "Chatbot yang menutup penjualan di WhatsApp, dengan pemilik yang tetap memegang kendali.",
    imageAlt: "Sigap: chat WhatsApp dengan tagihan lunas dan status pesanan, di samping dashboard pemilik yang menampilkan riwayat, alamat, dan isi pesanan itu",
    caseStudy: {
      problem:
        "Banyak pesanan toko online kecil masuk lewat WhatsApp setelah admin pulang. Paginya ada puluhan chat belum dibaca (warna lilac masih ada? ongkir ke Medan berapa? harga reseller?), dan separuh pembelinya sudah beli di tempat lain.",
      solution:
        "Asisten yang membaca katalog dan stok toko sendiri, jadi tidak pernah menjual barang yang sudah habis. Ia paham bahasa chat sehari-hari, menyusun keranjang, menghitung ongkir per zona, lalu memberi detail QRIS, virtual account, atau COD. Model bahasa hanya memilih langkah berikutnya; harga, stok, dan total selalu dihitung oleh aturan toko. Pelanggan yang menulis \"sudah bayar\" tidak mengubah apa pun: status baru berubah saat payment gateway mengonfirmasi dana masuk. Kasus khusus, seperti pesanan seragam dalam jumlah besar, ditandai untuk ditangani manusia, dan setiap balasan memperlihatkan langkah di baliknya.",
      result:
        "Chat tengah malam berubah jadi pesanan lunas, bukan chat yang terlewat. Admin memulai hari dengan daftar singkat yang perlu ditangani: pesanan siap kemas lengkap dengan label kirim, stok yang sudah akurat, dan hanya sedikit chat yang benar-benar butuh orang.",
    },
  },
};

export default sigapWa;
