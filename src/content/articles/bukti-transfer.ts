import type { Article } from "./types.ts";

export const buktiTransfer: Article = {
  slug: "ciri-bukti-transfer-palsu",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "automation",
  work: ["tilik-transfer"],
  sources: [],
  words: ["bukti transfer palsu", "penipuan", "struk palsu", "fake transfer"],
  id: {
    title: "Ciri Bukti Transfer Palsu dan Cara Mengeceknya",
    description: "Ciri bukti transfer palsu yang bisa dilihat dari screenshot, cara mengecek yang benar lewat mutasi, dan kalimat untuk pembeli yang mendesak.",
    headline: { lead: "Ciri bukti transfer palsu,", em: "dan satu cara yang pasti." },
    intro: "Jawaban singkatnya: jangan menilai dari gambar. Bukti transfer yang asli pun bisa dibatalkan, tertunda, atau dikirim ulang. Yang menentukan hanya uang yang sudah masuk di mutasi rekening Anda.",
    sections: [
      {
        title: "Tanda yang terlihat di gambar",
        blocks: [
          "Tanda berikut cukup untuk curiga, tetapi tidak cukup untuk menuduh:",
          {
            list: [
              "Angka nominal berbeda tebal, jarak, atau warnanya dari teks di sekitarnya.",
              "Hari dan tanggal tidak cocok. Periksa di kalender.",
              "Jam di bukti berbeda jauh dari jam di bilah status layar.",
              "Status tertulis diproses, terjadwal, atau tertunda, bukan berhasil.",
              "Nama atau nomor rekening tujuan mirip, tetapi bukan milik Anda.",
              "Nomor referensi terpotong, buram, atau sama dengan bukti sebelumnya.",
              "Gambarnya pecah hanya di sekitar angka.",
            ],
          },
        ],
      },
      {
        title: "Cara mengecek yang benar",
        blocks: [
          {
            list: [
              "Buka mutasi di aplikasi bank Anda sendiri. Jangan memakai link yang dikirim pembeli.",
              "Cocokkan nominal, waktu, dan nama pengirimnya.",
              "Pastikan transaksi itu belum dipakai untuk pesanan lain.",
              "Baru tandai lunas, lalu siapkan barangnya.",
            ],
          },
          "Notifikasi SMS atau email juga bisa dipalsukan, jadi perlakukan seperti gambar: petunjuk, bukan bukti.",
        ],
      },
      {
        title: "Saat uangnya belum masuk",
        blocks: [
          "Transfer antarbank lewat jalur tertentu bisa tertunda, sehingga pembeli yang jujur pun mengalaminya. Tetap sopan, dan tetap menunggu.",
          "**Contoh:** \"Terima kasih, buktinya sudah kami terima. Dananya belum terlihat di rekening kami. Begitu masuk, pesanan langsung kami siapkan dan kami kabari di sini.\"",
        ],
      },
      {
        title: "Saat pembeli mendesak",
        blocks: [
          "Kurir sudah di depan, pesawat sebentar lagi berangkat, atau barang harus diambil sekarang. Tekanan waktu adalah ciri penipuan yang paling konsisten, lebih konsisten daripada ciri di gambarnya. Buat aturan tertulis bahwa barang keluar setelah dana masuk, lalu tunjukkan aturan itu. Karyawan lebih berani menolak bila aturannya bukan miliknya.",
        ],
      },
      {
        title: "Mengurangi risikonya",
        blocks: [
          "Pakai nominal unik dengan tiga angka terakhir yang berbeda untuk setiap pesanan, sehingga pencocokan menjadi cepat. Untuk volume yang lebih besar, QRIS atau payment gateway memberi status lunas langsung dari sistem pembayaran, dan screenshot tidak dibutuhkan lagi.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah ada aplikasi untuk mengecek bukti transfer palsu?", a: "Aplikasi bisa menemukan kejanggalan pada gambar, tetapi keputusannya tetap harus dari mutasi. Demo Tilik bekerja seperti itu: gambarnya dibaca, lalu dicocokkan dengan mutasi toko fiktif." },
      { q: "Apa yang harus dilakukan kalau sudah tertipu?", a: "Simpan semua percakapan dan bukti, segera hubungi bank Anda, dan buat laporan polisi. Semakin cepat dilaporkan, semakin besar kemungkinan rekening penerimanya bisa ditindak." },
      { q: "Apakah ciri bukti palsu berbeda untuk setiap bank?", a: "Tampilannya berbeda dan sering berubah, sehingga menghafal ciri per bank cepat usang. Mencocokkan mutasi berlaku untuk semua bank dan dompet digital." },
    ],
  },
  en: {
    title: "How to Spot a Fake Transfer Receipt in Indonesia",
    description: "Signs of a fake bank transfer receipt in a screenshot, the right way to check your account, and what to say to a buyer who is in a hurry.",
    headline: { lead: "Signs of a fake transfer receipt,", em: "and the one sure check." },
    intro: "The short answer: do not judge by the picture. Even a genuine receipt can be reversed, delayed or sent twice. Only money that has arrived in your account decides.",
    sections: [
      {
        title: "What the picture can tell you",
        blocks: [
          "These signs are enough for suspicion, not for an accusation:",
          {
            list: [
              "The amount differs in weight, spacing or colour from the text around it.",
              "The weekday and the date do not match. Check a calendar.",
              "The time on the receipt is far from the time in the phone's status bar.",
              "The status says processing, scheduled or pending instead of successful.",
              "The recipient's name or number resembles yours but is not.",
              "The reference number is cut off, blurred or the same as before.",
              "The image is blocky only around the figures.",
            ],
          },
        ],
      },
      {
        title: "The right way to check",
        blocks: [
          {
            list: [
              "Open the transaction list in your own banking app. Never use a link the buyer sends.",
              "Match the amount, the time and the sender's name.",
              "Make sure the transfer has not been used for another order.",
              "Only then mark it paid and prepare the goods.",
            ],
          },
          "Text messages and emails can be faked too. Treat them like a picture: a hint, not proof.",
        ],
      },
      {
        title: "When the money has not arrived",
        blocks: [
          "Transfers between banks can be delayed on some routes, so it happens to honest buyers as well. Stay polite, and keep waiting.",
          "**Example:** \"Thank you, we have your receipt. The money is not visible in our account yet. As soon as it arrives we will prepare your order and let you know here.\"",
        ],
      },
      {
        title: "When the buyer is in a hurry",
        blocks: ["The courier is outside, the flight leaves soon, it has to be now. Time pressure is the most consistent sign of fraud, more so than anything in the picture. Have a written rule that goods leave once the money is in, and show it. Staff find it easier to refuse when the rule is not theirs."],
      },
      {
        title: "Lowering the risk",
        blocks: ["Use unique amounts, with three different final digits per order, so matching is quick. At higher volume, QRIS or a payment gateway reports the payment straight from the payment system, and no screenshot is needed."],
      },
    ],
    faqs: [
      { q: "Is there an app that checks for fake receipts?", a: "Apps can find oddities in the image, but the account must decide. The Tilik demo works that way: it reads the picture, then matches it with a fictional shop's transactions." },
      { q: "What if I have already been cheated?", a: "Keep every chat and receipt, call your bank at once and file a police report. The sooner you report it, the better the chance of action on the receiving account." },
      { q: "Do the signs differ per bank?", a: "The layouts differ and change often, so learning them per bank soon goes out of date. Checking your transactions works for every bank and wallet." },
    ],
  },
};
