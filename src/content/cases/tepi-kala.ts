import type { ConceptCase } from "../work.ts";

const tepiKala: ConceptCase = {
  en: {
    slug: "tepi-kala",
    title: "Tepi Kala Assistant",
    kind: "AI chatbot · Café",
    hook: "The barista that never clocks out.",
    summary:
      "A chat assistant for a coffee shop in Bandung. Guests ask about the menu and opening hours, get recommendations, book a table and order for pickup in plain Indonesian or English, and the owner receives each one as a complete ticket.",
    proves: "Assistants that finish the job: a booking or an order, not just an answer.",
    stack: ["Next.js", "TypeScript", "Groq", "LLM tool calling"],
    services: ["ai-chatbots"],
    live: "https://tepi-kala.vercel.app",
    code: "https://github.com/Avalon2222/tepi-kala",
    image: "tepi-kala",
    imageAlt: "Tepi Kala: a warm cream chat screen with menu cards and a reservation ticket, beside the owner's inbox",
    by: "adam",
    caseStudy: {
      problem:
        "The owner answers the same WhatsApp questions dozens of times a day (open until when? anything vegan? a table for six?), often hours late because both hands are busy at the bar. Bookings arrive with half the details missing.",
      solution:
        "An assistant that knows the menu, hours and house rules. It recommends with menu cards, checks the table plan, offers the nearest free slot when a time is full, and reads an order back before sending it. Prices and availability come from the café's own data, never from the model.",
      result:
        "Routine questions are answered in seconds, day or night. The owner only sees what is ready to act on: a reservation with name, date, time and party size, or an order with the exact total and pickup time.",
    },
  },
  id: {
    kind: "Chatbot AI · Kafe",
    hook: "Barista yang tidak pernah pulang.",
    summary:
      "Asisten chat untuk coffee shop di Bandung. Tamu bertanya soal menu dan jam buka, minta rekomendasi, reservasi meja, dan pesan untuk pickup dalam bahasa sehari-hari, lalu pemilik menerima semuanya sebagai tiket yang lengkap.",
    proves: "Asisten yang menuntaskan urusan: reservasi atau pesanan, bukan sekadar jawaban.",
    imageAlt: "Tepi Kala: layar chat bernuansa krem dengan kartu menu dan tiket reservasi, di samping inbox pemilik",
    caseStudy: {
      problem:
        "Pemilik menjawab pertanyaan WhatsApp yang sama puluhan kali sehari (buka sampai jam berapa? ada menu vegan? bisa meja untuk enam orang?), sering telat berjam-jam karena tangan sibuk di bar. Reservasi yang masuk pun sering tidak lengkap.",
      solution:
        "Asisten yang paham menu, jam buka, dan aturan kafe. Ia memberi rekomendasi lewat kartu menu, mengecek jadwal meja, menawarkan jam terdekat saat penuh, dan membacakan ulang pesanan sebelum dikirim. Harga dan ketersediaan selalu dari data kafe, bukan karangan model.",
      result:
        "Pertanyaan rutin terjawab dalam hitungan detik, siang maupun malam. Pemilik hanya menerima yang siap dikerjakan: reservasi dengan nama, tanggal, jam, dan jumlah orang, atau pesanan dengan total pasti dan jam ambil.",
    },
  },
};

export default tepiKala;
