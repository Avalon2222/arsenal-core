import type { Article } from "./types.ts";

export const landingPage: Article = {
  slug: "perbedaan-landing-page-dan-website",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "websites",
  work: ["sekar-janji", "notaris-wiradipta"],
  sources: [],
  words: ["landing page", "beda landing page", "company profile"],
  id: {
    title: "Perbedaan Landing Page dan Website, Mana yang Dibutuhkan?",
    description: "Perbedaan landing page dan website company profile: tujuan, isi, biaya, dan cara memilih, dengan tabel ringkas dan contoh yang bisa dibuka.",
    headline: { lead: "Landing page atau website?", em: "Tergantung satu pertanyaan." },
    intro: "Landing page adalah satu halaman untuk satu tindakan. Website adalah beberapa halaman untuk pengunjung dengan keperluan berbeda. Pertanyaannya: apakah semua pengunjung Anda datang untuk hal yang sama?",
    sections: [
      {
        title: "Landing page: satu pintu, satu tujuan",
        blocks: [
          "Pengunjung datang dari iklan, bio Instagram, atau pesan WhatsApp, membaca dari atas ke bawah, lalu menekan satu tombol. Tidak ada menu yang mengalihkan perhatian.",
          "Cocok untuk promo, peluncuran produk, pendaftaran acara, satu layanan, atau usaha kecil yang baru pertama kali punya alamat sendiri.",
        ],
      },
      {
        title: "Website company profile: beberapa pintu",
        blocks: [
          "Calon klien mencari legalitas, calon karyawan mencari lowongan, dan pelanggan lama mencari nomor telepon. Masing-masing butuh halamannya sendiri, dan Google bisa menampilkan setiap halaman untuk pencarian yang berbeda.",
          "Cocok untuk perusahaan dengan beberapa layanan, usaha yang mengikuti tender, atau siapa pun yang ingin ditemukan lewat banyak kata kunci. Selengkapnya ada di halaman [company profile](/website/company-profile).",
        ],
      },
      {
        title: "Perbandingan singkat",
        blocks: [
          {
            list: [
              "**Tujuan.** Landing page: satu tindakan. Website: informasi untuk beberapa kebutuhan.",
              "**Jumlah halaman.** Landing page: satu. Website: biasanya empat sampai sepuluh.",
              "**Sumber pengunjung.** Landing page: iklan dan media sosial. Website: juga dari pencarian Google.",
              "**Waktu pengerjaan.** Di kami, landing page 3 sampai 5 hari kerja, company profile satu sampai tiga minggu.",
              "**Perawatan.** Landing page diganti saat promonya selesai. Website diperbarui terus.",
            ],
          },
        ],
      },
      {
        title: "Tiga pertanyaan untuk memutuskan",
        blocks: [
          {
            list: [
              "Bisakah Anda menulis satu kalimat tombol yang cocok untuk semua pengunjung? Kalau bisa, landing page cukup.",
              "Apakah ada pihak yang akan memeriksa perusahaan Anda sebelum bekerja sama? Kalau ada, Anda membutuhkan company profile.",
              "Apakah isinya sudah ada sekarang? Halaman kosong bertuliskan segera hadir lebih buruk daripada tidak ada halamannya.",
            ],
          },
          "Kalau masih ragu, mulai dari landing page di domain sendiri. Halaman lain bisa ditambahkan di sekelilingnya nanti, tanpa mengganti alamat.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah landing page bisa muncul di Google?", a: "Bisa, terutama untuk nama usaha Anda dan satu topik yang dibahasnya. Untuk banyak kata kunci, website dengan beberapa halaman punya peluang lebih besar." },
      { q: "Mana yang lebih murah?", a: "Landing page, karena isinya lebih sedikit. Harga awal kami untuk satu halaman tertera di halaman harga, dan halaman tambahan dihitung di blueprint." },
      { q: "Apakah link bio seperti Linktree termasuk landing page?", a: "Itu daftar link di alamat milik layanan lain. Berguna sebagai awal, tetapi tidak menjelaskan usaha Anda dan tidak membangun domain sendiri." },
    ],
  },
  en: {
    title: "Landing Page or Website: What Is the Difference?",
    description: "The difference between a landing page and a company website: purpose, content, cost and how to choose, with a short comparison and live examples.",
    headline: { lead: "Landing page or website?", em: "It comes down to one question." },
    intro: "A landing page is one page for one action. A website is several pages for visitors with different needs. So the question is: do all your visitors come for the same thing?",
    sections: [
      {
        title: "Landing page: one door, one purpose",
        blocks: [
          "Visitors arrive from an ad, an Instagram bio or a WhatsApp message, read from top to bottom and press one button. No menu pulls them away.",
          "It suits an offer, a product launch, event registration, a single service, or a small business getting its first address of its own.",
        ],
      },
      {
        title: "Company website: several doors",
        blocks: [
          "Future clients look for legal details, applicants for jobs, and existing customers for a phone number. Each needs a page, and Google can show each page for a different search.",
          "It suits companies with several services, businesses that join tenders, and anyone who wants to be found for many terms. There is more on the [company profile](/website/company-profile) page.",
        ],
      },
      {
        title: "The short comparison",
        blocks: [
          {
            list: [
              "**Purpose.** Landing page: one action. Website: information for several needs.",
              "**Pages.** Landing page: one. Website: usually four to ten.",
              "**Where visitors come from.** Landing page: ads and social media. Website: Google search as well.",
              "**Time to build.** With us, 3 to 5 working days for a landing page and one to three weeks for a company profile.",
              "**Upkeep.** A landing page is replaced when the offer ends. A website keeps being updated.",
            ],
          },
        ],
      },
      {
        title: "Three questions to decide",
        blocks: [
          {
            list: [
              "Can you write one button that suits every visitor? Then a landing page is enough.",
              "Will someone check your company before working with you? Then you need a company profile.",
              "Does the content exist today? An empty page saying coming soon is worse than no page.",
            ],
          },
          "Still unsure? Begin with a landing page on your own domain. Other pages can be added around it later without changing the address.",
        ],
      },
    ],
    faqs: [
      { q: "Can a landing page appear in Google?", a: "Yes, mainly for your business name and the one subject it covers. For many terms, a website with several pages has a better chance." },
      { q: "Which is cheaper?", a: "A landing page, because it holds less. Our starting price for one page is on the pricing page, and further pages are counted in the blueprint." },
      { q: "Is a Linktree-style bio link a landing page?", a: "It is a list of links at someone else's address. Useful as a start, but it does not explain your business or build up your own domain." },
    ],
  },
};
