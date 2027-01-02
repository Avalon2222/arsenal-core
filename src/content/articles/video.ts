import { VIDEO_SECONDS } from "../pricing.ts";
import type { Article } from "./types.ts";

export const video: Article = {
  slug: "cara-membuat-video-promosi-dengan-ai",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "promo-videos",
  work: [],
  sources: [],
  words: ["video promosi", "video ai", "reels", "tiktok", "video produk"],
  id: {
    title: "Cara Membuat Video Promosi dengan AI yang Menarik",
    description: "Cara membuat video promosi dengan AI untuk Reels dan TikTok: naskah 30 detik, foto yang perlu disiapkan, pembagian tugas AI, dan kesalahan umum.",
    headline: { lead: "Cara membuat video promosi dengan AI", em: "yang ditonton sampai habis." },
    intro: "AI bisa menggerakkan foto, membuat suara, dan mempercepat editing. Yang belum bisa ia lakukan adalah mengetahui mengapa orang membeli dari Anda. Karena itu, urutannya: naskah dulu, gambar kedua, alat terakhir.",
    sections: [
      {
        title: "Naskah 30 detik",
        blocks: [
          "Pakai susunan ini, lalu baca keras-keras dengan stopwatch:",
          {
            list: [
              "**Detik 0 sampai 2:** masalah atau gambar yang membuat jempol berhenti. Bukan logo, bukan salam pembuka.",
              "**Detik 2 sampai 10:** perlihatkan masalahnya dengan satu contoh yang dikenali penonton.",
              "**Detik 10 sampai 22:** produk Anda menyelesaikannya. Perlihatkan, jangan hanya disebutkan.",
              "**Detik 22 sampai 30:** satu langkah berikutnya, misalnya kirim kata MENU ke WhatsApp.",
            ],
          },
          "Satu video untuk satu pesan. Kalau ada tiga keunggulan, itu tiga video.",
        ],
      },
      {
        title: "Foto yang perlu disiapkan",
        blocks: [
          "AI bekerja jauh lebih baik dari foto yang tajam. Ambil dengan HP di siang hari, tanpa flash:",
          {
            list: ["Produk dari dekat, sampai teksturnya terlihat.", "Produk yang sedang dipakai atau dinikmati.", "Tangan yang sedang bekerja.", "Tempat usaha dari depan.", "Satu foto tegak dengan ruang kosong di atas untuk teks."],
          },
        ],
      },
      {
        title: "Yang dikerjakan AI, dan yang jangan",
        blocks: [
          "**Serahkan ke AI:** menggerakkan foto, membersihkan latar, membuat suara narator, dan menulis beberapa pilihan kalimat pembuka.",
          "**Kerjakan sendiri:** memilih pesan, memeriksa bentuk produk, dan memastikan harga serta klaimnya benar. AI kadang mengubah tulisan di kemasan atau menambah jari, dan penonton selalu menemukannya.",
          "Jangan membuat testimoni dari orang yang tidak ada, dan jangan memperlihatkan hasil yang tidak bisa diberikan produk Anda.",
        ],
      },
      {
        title: "Sebelum diunggah",
        blocks: [
          {
            list: [
              "Ukuran tegak 9:16, dan teks tidak tertutup tombol di sisi kanan serta bawah.",
              "Tetap bisa dimengerti tanpa suara, karena banyak orang menonton dalam mode senyap.",
              "Musik dari pustaka aplikasi, bukan lagu yang diambil dari tempat lain.",
              "Beri label konten AI bila aplikasinya meminta, terutama untuk gambar yang tampak nyata.",
              "Cover dan kalimat pertama caption menyebut topiknya, supaya mudah ditemukan lewat pencarian.",
            ],
          },
        ],
      },
      {
        title: "Mengukur hasilnya",
        blocks: ["Lihat berapa persen penonton yang bertahan melewati tiga detik pertama. Kalau banyak yang pergi di situ, ganti pembukanya dan biarkan sisanya. Mengunggah ulang dengan pembuka yang berbeda lebih murah daripada membuat video baru."],
      },
    ],
    faqs: [
      { q: "Apakah bisa gratis?", a: "Bisa untuk mencoba. Versi gratis biasanya dibatasi jumlahnya, durasinya, atau diberi watermark. Untuk mengunggah rutin, siapkan anggaran atau serahkan ke orang lain." },
      { q: "Berapa lama durasi yang baik?", a: `Sependek yang dibutuhkan ceritanya. Untuk promosi produk, 15 sampai 30 detik biasanya cukup, dan video buatan kami dibatasi ${VIDEO_SECONDS} detik karena alasan itu.` },
      { q: "Bisakah kalian yang membuatkan?", a: "Bisa, lewat layanan AI Content. Anda mengirim foto dan klip, kami menulis naskah, menggerakkan gambar, dan mengeditnya. Harga per video sudah termasuk biaya AI, dan postingan feed biasa juga bisa kami buatkan." },
    ],
  },
  en: {
    title: "How to Make a Promo Video With AI for Reels and TikTok",
    description: "How to make a promo video with AI for Reels and TikTok: a 30-second script, the photos to prepare, what to leave to AI and common mistakes.",
    headline: { lead: "How to make a promo video with AI", em: "that people watch to the end." },
    intro: "AI can move a photo, make a voice and speed up editing. It cannot know why people buy from you. So the order is: script first, pictures second, tools last.",
    sections: [
      {
        title: "A 30-second script",
        blocks: [
          "Use this outline, then read it aloud with a stopwatch:",
          {
            list: [
              "**Seconds 0 to 2:** a problem or picture that stops the thumb. Not a logo, not a greeting.",
              "**Seconds 2 to 10:** show the problem with one example viewers recognise.",
              "**Seconds 10 to 22:** your product solves it. Show it, do not only say it.",
              "**Seconds 22 to 30:** one next step, such as sending MENU to your WhatsApp.",
            ],
          },
          "One video, one message. Three strengths are three videos.",
        ],
      },
      {
        title: "Photos to prepare",
        blocks: [
          "AI does far better with sharp photos. Take them with a phone in daylight, without flash:",
          { list: ["The product up close, texture visible.", "The product being used or enjoyed.", "Hands at work.", "Your place from the front.", "One upright photo with empty space on top for text."] },
        ],
      },
      {
        title: "What to leave to AI, and what not",
        blocks: [
          "**Leave to AI:** moving photos, cleaning backgrounds, making a narrator's voice and drafting opening lines.",
          "**Do yourself:** choosing the message, checking the shape of the product, and making sure prices and claims are right. AI sometimes changes the text on a package or adds a finger, and viewers always notice.",
          "Do not make testimonials from people who do not exist, or show results your product cannot give.",
        ],
      },
      {
        title: "Before you post",
        blocks: [
          {
            list: [
              "Upright 9:16, with text clear of the buttons on the right and at the bottom.",
              "It makes sense without sound, because many people watch on mute.",
              "Music from the app's own library, not a song taken from elsewhere.",
              "Label it as AI content where the app asks for it, above all when it looks real.",
              "The cover and the first line of the caption name the subject, so search can find it.",
            ],
          },
        ],
      },
      {
        title: "Measuring the result",
        blocks: ["Look at how many viewers stay past the first three seconds. If many leave there, change the opening and keep the rest. Posting again with a new opening is cheaper than making a new video."],
      },
    ],
    faqs: [
      { q: "Can it be free?", a: "For trying out, yes. Free versions usually limit the number or length of videos or add a watermark. To post regularly, set a budget or hand it to someone." },
      { q: "How long should it be?", a: `As short as the story allows. For a product, 15 to 30 seconds is usually enough, and our own videos stop at ${VIDEO_SECONDS} seconds for that reason.` },
      { q: "Can you make it for us?", a: "Yes, through our AI Content service. You send photos and clips; we write the script, move the pictures and edit. The price per video includes the AI cost, and we make regular feed posts as well." },
    ],
  },
};
