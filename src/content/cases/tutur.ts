import type { ConceptCase } from "../work.ts";

const tutur: ConceptCase = {
  en: {
    slug: "tutur",
    title: "Tutur voice orders",
    kind: "AI automation · Voice note to order",
    hook: "Customers talk. The order writes itself.",
    summary:
      "A voice-note-to-order tool for a neighbourhood grocery in Sleman. A customer sends a rambling WhatsApp voice note; seconds later the shop has a word-timed transcript, a priced order with address, delivery time and payment, and a confirmation reply ready to send. It understands Indonesian, casual Javanese and English, including mid-sentence corrections.",
    proves: "Speech-to-text and a language model turning messy voice notes into orders a shop can trust.",
    stack: ["Next.js", "TypeScript", "Groq Whisper", "Structured outputs"],
    services: ["automation", "ai-chatbots"],
    live: "https://tutur-order.vercel.app",
    code: "https://github.com/Avalon2222/tutur-order",
    image: "tutur",
    imageAlt: "Tutur: a WhatsApp voice note beside its highlighted transcript and the finished order receipt with prices and delivery time",
    by: "adam",
    caseStudy: {
      problem:
        "Grocery customers order by voice note because typing a list is tiring. The admin then replays each one two or three times, writes it down, fixes the parts the customer corrected (\"a quarter kilo… no, just 100 grams\"), works out the price and types a reply. At 6 a.m. with twenty voice notes waiting, items get missed and totals go wrong.",
      solution:
        "Whisper turns the voice note into a transcript with a timestamp for every word. A language model reads it into a strict order format (items from the shop's own catalogue, amounts, corrections, notes like \"cut into 12\", address, time and payment) and every field is checked again in code. Prices, unit conversions and delivery fees are always calculated by the shop's price list, never by the AI. Anything unclear is flagged for the admin and becomes a follow-up question in the reply. Without an API key, a rule-based parser does the same job.",
      result:
        "A voice note becomes a priced, checked order in a few seconds instead of a few minutes. Every order lands on one board, and the day's orders add up into a single shopping list for the morning market run.",
    },
  },
  id: {
    kind: "Otomasi AI · Voice note jadi order",
    hook: "Pelanggan tinggal ngomong. Order-nya rapi sendiri.",
    summary:
      "Alat pengubah voice note jadi order untuk toko sayur di Sleman. Pelanggan kirim voice note WhatsApp yang panjang dan berputar-putar; beberapa detik kemudian toko sudah punya transkrip per kata, order lengkap dengan harga, alamat, jam antar, dan cara bayar, plus balasan konfirmasi yang siap dikirim. Paham bahasa Indonesia, bahasa Jawa sehari-hari, dan bahasa Inggris, termasuk koreksi di tengah kalimat.",
    proves: "Speech-to-text dan model bahasa yang mengubah voice note berantakan jadi order yang bisa dipercaya toko.",
    imageAlt: "Tutur: voice note WhatsApp di samping transkrip yang disorot dan nota order lengkap dengan harga dan jam antar",
    caseStudy: {
      problem:
        "Pelanggan toko sayur lebih suka pesan lewat voice note karena malas mengetik daftar. Admin lalu memutar ulang tiap voice note dua-tiga kali, menulisnya, membetulkan bagian yang dikoreksi pelanggan (\"seperempat… eh, satu ons aja\"), menghitung harga, lalu mengetik balasan. Jam 6 pagi dengan dua puluh voice note menunggu, ada barang yang terlewat dan total yang salah.",
      solution:
        "Whisper mengubah voice note jadi transkrip dengan waktu untuk setiap kata. Model bahasa membacanya ke format order yang ketat (barang dari katalog toko sendiri, jumlah, koreksi, catatan seperti \"dipotong 12\", alamat, jam, dan cara bayar), lalu setiap isian dicek ulang oleh kode. Harga, konversi satuan, dan ongkir selalu dihitung dari daftar harga toko, tidak pernah oleh AI. Yang belum jelas ditandai untuk admin dan otomatis jadi pertanyaan di balasan. Tanpa API key, parser berbasis aturan mengerjakan hal yang sama.",
      result:
        "Satu voice note jadi order berharga yang sudah dicek dalam beberapa detik, bukan beberapa menit. Semua order masuk ke satu papan, dan order hari itu dijumlahkan jadi satu daftar belanja untuk ke pasar pagi.",
    },
  },
};

export default tutur;
