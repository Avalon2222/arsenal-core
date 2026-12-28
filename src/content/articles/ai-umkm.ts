import type { Article } from "./types.ts";

export const aiUmkm: Article = {
  slug: "ai-untuk-umkm",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "automation",
  work: ["pindai-nota", "sahut-review", "tutur"],
  sources: [],
  words: ["ai", "kecerdasan buatan", "chatgpt", "prompt", "umkm", "ai agent"],
  id: {
    title: "AI untuk UMKM: 8 Pemakaian dan Contoh Prompt",
    description: "Pemanfaatan AI untuk UMKM yang terasa di minggu pertama: caption, balasan chat, nota, dan laporan, lengkap dengan contoh prompt dan batasnya.",
    headline: { lead: "AI untuk UMKM,", em: "yang terasa di minggu pertama." },
    intro: "Mulailah dari pekerjaan yang berulang, berupa tulisan, dan bisa Anda periksa hasilnya dalam satu menit. Aplikasi chat AI yang gratis sudah cukup untuk sebagian besar daftar ini.",
    sections: [
      {
        title: "Delapan pekerjaan yang cocok",
        blocks: [
          {
            list: [
              "Menulis keterangan produk dari daftar bahan dan ukuran.",
              "Membuat lima variasi caption dari satu ide.",
              "Menyusun balasan untuk ulasan dan keluhan.",
              "Merapikan catatan suara menjadi daftar tugas.",
              "Mengubah foto nota menjadi baris tabel.",
              "Menerjemahkan penawaran untuk pembeli luar negeri.",
              "Menjelaskan rumus Excel yang error.",
              "Mencari pola dari pertanyaan pelanggan selama sebulan.",
            ],
          },
        ],
      },
      {
        title: "Susunan prompt yang bekerja",
        blocks: [
          "Prompt yang baik berisi empat hal: **peran, bahan, tugas, dan batas**. Yang terakhir paling sering terlupa, padahal itulah yang mencegah AI mengarang.",
          "**Keterangan produk.** Anda menulis untuk toko sambal rumahan. Bahan: cabai rawit, bawang putih, minyak kelapa, 150 gram, tahan 3 bulan. Tulis keterangan 60 kata untuk ibu rumah tangga. Jangan menambahkan klaim kesehatan atau penghargaan.",
          "**Balasan keluhan.** Pelanggan menulis: [tempel pesannya]. Tulis balasan paling banyak 50 kata: minta maaf untuk hal yang spesifik, jelaskan langkah kami, dan tawarkan penggantian. Jangan menyalahkan kurir.",
          "**Ide konten.** Usaha saya laundry di dekat kampus. Beri 10 ide video 15 detik yang bisa direkam sendiri dengan HP. Untuk tiap ide, tulis kalimat pembuka dan adegannya dalam tabel.",
        ],
      },
      {
        title: "Yang jangan diserahkan ke AI",
        blocks: [
          {
            list: [
              "Angka harga, stok, dan pajak tanpa sumber yang bisa dicek. AI bisa menulis angka yang salah dengan sangat meyakinkan.",
              "Testimoni, ulasan, dan foto hasil kerja. Membuatnya dengan AI berarti memalsukan.",
              "Keputusan menerima atau menolak orang, misalnya pelamar kerja.",
              "Data pribadi pelanggan, kata sandi, dan dokumen rahasia. Jangan menempelkannya ke aplikasi gratis.",
            ],
          },
        ],
      },
      {
        title: "Dari chat ke otomatis",
        blocks: [
          "Kalau Anda menempel bahan yang sama ke AI setiap hari, pekerjaan itu bisa dijalankan otomatis: nota masuk lalu tercatat, ulasan masuk lalu ada rancangan balasannya. Istilah **AI agent** biasanya berarti ini: AI yang boleh melakukan beberapa langkah, bukan hanya menjawab.",
          "Berikan izin secara bertahap. Minggu pertama hanya membuat rancangan, dan Anda yang mengirim. Setelah sebulan tanpa kesalahan, barulah sebagian boleh berjalan sendiri. Untuk chat pelanggan, baca [cara membuat chatbot WhatsApp](/artikel/cara-membuat-chatbot-whatsapp).",
        ],
      },
      {
        title: "Rencana satu minggu",
        blocks: [
          {
            list: [
              "**Senin**: catat semua pekerjaan mengetik yang Anda ulang.",
              "**Selasa**: pilih satu yang paling lama.",
              "**Rabu dan Kamis**: tulis prompt-nya, coba sepuluh kali, dan perbaiki batasnya.",
              "**Jumat**: simpan prompt terbaik di catatan bersama supaya karyawan memakai yang sama.",
              "**Sabtu**: hitung menit yang dihemat. Kalau tidak terasa, ganti pekerjaannya, bukan alatnya.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Apakah AI bisa menggantikan admin?", a: "AI mengurangi pertanyaan yang berulang, sehingga admin sempat mengurus pesanan dan keluhan. Pelanggan tetap perlu bisa berbicara dengan orang." },
      { q: "Apakah harus memakai AI berbayar?", a: "Tidak untuk mulai. Bayar setelah Anda menabrak batas pemakaian gratis hampir setiap hari, atau ketika butuh sambungan otomatis ke aplikasi lain." },
      { q: "Bolehkah gambar buatan AI dipakai untuk jualan?", a: "Boleh untuk latar atau ilustrasi, dengan mematuhi aturan platformnya. Untuk produknya, pakai foto asli, karena pembeli berhak menerima barang yang sama dengan yang terlihat." },
    ],
  },
  en: {
    title: "AI for Small Businesses: 8 Uses and Sample Prompts",
    description: "Uses of AI for small businesses that pay off in the first week: captions, chat replies, receipts and reports, with sample prompts and limits.",
    headline: { lead: "AI for small businesses,", em: "useful within a week." },
    intro: "Start with work that repeats, consists of text, and can be checked in a minute. A free AI chat app is enough for most of this list.",
    sections: [
      {
        title: "Eight suitable jobs",
        blocks: [
          {
            list: [
              "Writing product descriptions from a list of ingredients and sizes.",
              "Making five versions of a caption from one idea.",
              "Drafting replies to reviews and complaints.",
              "Turning voice notes into a list of tasks.",
              "Turning photos of receipts into table rows.",
              "Translating a quote for buyers abroad.",
              "Explaining an Excel formula that fails.",
              "Finding patterns in a month of customer questions.",
            ],
          },
        ],
      },
      {
        title: "Prompts that work",
        blocks: [
          "A good prompt holds four things: **role, material, task and limits**. The last is forgotten most, and it is what keeps AI from making things up.",
          "**Product description.** You write for a home-made chilli sauce shop. Material: bird's eye chilli, garlic, coconut oil, 150 grams, keeps for 3 months. Write 60 words for home cooks. Add no health claims or awards.",
          "**Reply to a complaint.** The customer wrote: [paste the message]. Write a reply of at most 50 words: apologise for the specific problem, say what we will do and offer a replacement. Do not blame the courier.",
          "**Content ideas.** I run a laundry near a campus. Give me 10 ideas for 15-second videos I can film alone on a phone. For each, write the opening line and the scene in a table.",
        ],
      },
      {
        title: "What not to hand over",
        blocks: [
          {
            list: [
              "Prices, stock and tax figures without a source you can check. AI can write a wrong number very convincingly.",
              "Testimonials, reviews and photos of your work. Making them with AI is forgery.",
              "Decisions to accept or refuse people, such as job applicants.",
              "Customers' personal data, passwords and confidential papers. Do not paste them into a free app.",
            ],
          },
        ],
      },
      {
        title: "From chat to automatic",
        blocks: [
          "If you paste the same material into AI every day, that job can run by itself: a receipt arrives and is recorded, a review arrives and a reply is drafted. The term **AI agent** usually means this: AI that may take several steps instead of only answering.",
          "Give permission step by step. In the first week it only drafts and you send. After a month without mistakes, let part of it run alone. For customer chats, read [how to make a WhatsApp chatbot](/artikel/cara-membuat-chatbot-whatsapp).",
        ],
      },
      {
        title: "A plan for one week",
        blocks: [
          {
            list: [
              "**Monday**: list all the typing you repeat.",
              "**Tuesday**: choose the one that takes longest.",
              "**Wednesday and Thursday**: write the prompt, try it ten times and improve its limits.",
              "**Friday**: save the best prompt in a shared note, so your staff use the same one.",
              "**Saturday**: count the minutes saved. If you cannot feel it, change the job, not the tool.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Can AI replace an admin?", a: "AI cuts down repeated questions, so the admin has time for orders and complaints. Customers should still be able to talk to a person." },
      { q: "Do I need a paid AI?", a: "Not to begin. Pay once you run into the free limit almost every day, or when you need an automatic connection to other apps." },
      { q: "May I sell with AI images?", a: "For backgrounds and illustrations yes, within the platform's rules. For the product itself use real photos, because buyers should receive what they saw." },
    ],
  },
};
