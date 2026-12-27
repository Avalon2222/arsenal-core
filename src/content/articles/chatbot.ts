import type { Article } from "./types.ts";

export const chatbot: Article = {
  slug: "cara-membuat-chatbot-whatsapp",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "ai-chatbots",
  work: ["sigap-wa", "tutur"],
  sources: [{ label: "Meta: Pricing on the WhatsApp Business Platform", href: "https://developers.facebook.com/docs/whatsapp/pricing" }],
  words: ["chatbot gratis", "biaya whatsapp api", "whatsapp business api", "bot wa", "auto reply"],
  id: {
    title: "Cara Membuat Chatbot WhatsApp: Gratis sampai Pakai AI",
    description: "Tiga cara membuat chatbot WhatsApp untuk usaha: balasan otomatis gratis, bot menu, dan asisten AI, lengkap dengan biaya resmi dari Meta dan risikonya.",
    headline: { lead: "Cara membuat chatbot WhatsApp,", em: "dari yang gratis dulu." },
    intro: "Sebagian besar usaha bisa memulai tanpa membayar siapa pun, dengan fitur yang sudah ada di aplikasi WhatsApp Business. Asisten AI masuk akal ketika cara gratis mulai kewalahan.",
    sections: [
      {
        title: "Tingkat 1: balasan otomatis, gratis",
        blocks: [
          "Di aplikasi WhatsApp Business, buka menu fitur bisnis lalu aktifkan:",
          {
            list: [
              "**Pesan sambutan** untuk orang yang pertama kali menghubungi.",
              "**Pesan di luar jam kerja** dengan jam buka dan kapan Anda membalas.",
              "**Balasan cepat**, jawaban panjang yang dipanggil dengan satu kata pendek.",
              "**Katalog** dengan foto dan harga, supaya pertanyaan harga berkurang.",
            ],
          },
          "Batasnya jelas: ia tidak membaca pertanyaan, hanya mengirim pesan yang sama. Untuk belasan chat sehari, ini sudah cukup.",
        ],
      },
      {
        title: "Tingkat 2: bot dengan menu",
        blocks: [
          "Pelanggan menekan 1 untuk harga dan 2 untuk lokasi. Bisa diandalkan, tetapi kaku: orang yang mengetik pertanyaannya sendiri sering berakhir di jalan buntu. Cocok untuk alur yang pasti, seperti cek status atau pendaftaran.",
        ],
      },
      {
        title: "Tingkat 3: asisten AI",
        blocks: [
          "Asisten membaca kalimat biasa, mencari jawabannya di daftar harga dan aturan yang Anda berikan, lalu menjawab atau mencatat pesanan. Kualitasnya ditentukan bahan Anda, bukan modelnya. Yang wajib ada:",
          {
            list: [
              "Batas pengetahuan, supaya ia mengaku tidak tahu dan tidak mengarang harga.",
              "Cara menyerahkan percakapan ke manusia.",
              "Catatan percakapan yang bisa Anda baca dan koreksi.",
              "Uji coba dengan chat asli, termasuk yang penuh singkatan dan salah ketik.",
            ],
          },
        ],
      },
      {
        title: "Biaya resmi dari Meta",
        blocks: [
          "Bot otomatis yang resmi berjalan lewat WhatsApp Business Platform. Sejak 1 Juli 2025 Meta menghitung biaya **per pesan**, bukan lagi per percakapan, dengan tarif sesuai jenis pesan dan negara penerima. Pesan dari pelanggan ke usaha tidak dikenai biaya.",
          "Sejak 1 Oktober 2026, balasan layanan juga dihitung, dengan jatah gratis 1.000 pesan layanan per nomor setiap bulan. Tarif bisa berubah tiap kuartal, jadi periksa halaman Meta sebelum menghitung anggaran. Di luar itu ada biaya model AI, sesuai pemakaian.",
        ],
      },
      {
        title: "Risiko bot tidak resmi",
        blocks: [
          "Ada alat yang menyambung lewat WhatsApp Web tanpa izin Meta. Lebih murah dan cepat dipasang, tetapi melanggar ketentuan WhatsApp, dan nomor yang sudah dikenal pelanggan bisa diblokir. Jangan memakainya di nomor utama usaha.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah ada chatbot WhatsApp yang gratis selamanya?", a: "Balasan otomatis di aplikasi WhatsApp Business gratis. Asisten AI selalu punya biaya pemakaian, walaupun kecil untuk jumlah chat yang sedikit." },
      { q: "Berapa chat per hari sampai AI sepadan?", a: "Tidak ada angka pasti. Tanda yang lebih berguna adalah chat yang tidak terbalas sampai besok, atau admin yang menghabiskan sebagian besar harinya untuk menjawab hal yang sama." },
      { q: "Apakah pelanggan harus diberi tahu bahwa itu bot?", a: "Kami menyarankannya. Pelanggan lebih sabar kalau tahu sedang bicara dengan asisten, asalkan jalan menuju manusia selalu ada." },
    ],
  },
  en: {
    title: "How to Make a WhatsApp Chatbot: Free Options to AI",
    description: "Three ways to make a WhatsApp chatbot for a business: free automatic replies, a menu bot and an AI assistant, with Meta's official fees and the risks.",
    headline: { lead: "How to make a WhatsApp chatbot,", em: "free options first." },
    intro: "Most businesses can begin without paying anyone, with features already in the WhatsApp Business app. An AI assistant makes sense when the free way can no longer keep up.",
    sections: [
      {
        title: "Level 1: automatic replies, free",
        blocks: [
          "In the WhatsApp Business app, open the business tools and switch on:",
          {
            list: [
              "A **greeting message** for people who write for the first time.",
              "An **away message** with your hours and when you will answer.",
              "**Quick replies**, long answers called up with one short word.",
              "The **catalogue** with photos and prices, to cut price questions.",
            ],
          },
          "The limit is clear: it does not read the question, it only sends the same message. For a dozen chats a day, that is enough.",
        ],
      },
      {
        title: "Level 2: a menu bot",
        blocks: ["Customers press 1 for prices and 2 for the address. Dependable but stiff: people who type their own question often hit a dead end. It suits fixed flows such as checking a status or registering."],
      },
      {
        title: "Level 3: an AI assistant",
        blocks: [
          "The assistant reads ordinary sentences, looks for the answer in the prices and rules you gave it, and answers or takes the order. Your material decides the quality, not the model. It must have:",
          {
            list: [
              "A limit to what it knows, so that it admits a gap instead of inventing a price.",
              "A way to hand the conversation to a person.",
              "A record of conversations you can read and correct.",
              "A trial with real chats, abbreviations and typing errors included.",
            ],
          },
        ],
      },
      {
        title: "Meta's official fees",
        blocks: [
          "Official automation runs on the WhatsApp Business Platform. Since 1 July 2025 Meta charges **per message** instead of per conversation, at a rate that depends on the kind of message and the recipient's country. Messages from customers to a business are not charged.",
          "Since 1 October 2026 service replies count as well, with 1,000 free service messages per number each month. Rates can change every quarter, so check Meta's page before you budget. The AI model is a separate cost, by usage.",
        ],
      },
      {
        title: "The risk of unofficial bots",
        blocks: ["Some tools connect through WhatsApp Web without Meta's permission. They are cheaper and quick to set up, but they break WhatsApp's terms, and the number your customers know can be blocked. Do not use one on your main number."],
      },
    ],
    faqs: [
      { q: "Is there a WhatsApp chatbot that stays free?", a: "Automatic replies in the WhatsApp Business app are free. An AI assistant always has a running cost, even if it is small at low volume." },
      { q: "How many chats a day make AI worthwhile?", a: "There is no fixed number. Better signs are chats left unanswered until the next day, or an admin who spends most of the day answering the same thing." },
      { q: "Should customers be told it is a bot?", a: "We recommend it. People are more patient when they know they are talking to an assistant, as long as there is always a way to reach a person." },
    ],
  },
};
