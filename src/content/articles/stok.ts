import type { Article } from "./types.ts";

export const stok: Article = {
  slug: "stok-barang-excel",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "data-dashboards",
  work: ["takar", "ketuk-pos"],
  sources: [{ label: "Microsoft: Fungsi SUMIFS", href: "https://support.microsoft.com/id-id/excel/functions/sumifs-function" }],
  words: ["stok", "stok barang", "stock", "inventory", "kartu stok", "gudang", "aplikasi stok"],
  id: {
    title: "Stok Barang Excel: Template Gratis dan Rumusnya",
    description: "Template stok barang Excel gratis untuk diunduh, lengkap dengan rumus stok akhir otomatis, peringatan stok minimum, dan cara menghitungnya.",
    headline: { lead: "Stok barang Excel", em: "yang menghitung sendiri." },
    intro: "Pakai dua lembar: satu berisi daftar barang, satu berisi catatan masuk dan keluar. Stok akhir tidak pernah diketik, selalu dihitung. Unduh templatenya, atau buat sendiri dengan tiga rumus di bawah.",
    sections: [
      {
        title: "Unduh templatenya",
        blocks: [
          "[Template stok barang Excel](/unduh/stok-barang.xlsx), gratis dan tanpa mendaftar. Hapus baris contoh, lalu isi barang Anda. Tersedia tempat untuk 200 barang dan 2.000 transaksi. Bisa dibuka di Excel, Google Sheets, dan LibreOffice.",
        ],
      },
      {
        title: "Lembar Barang",
        blocks: [
          "Satu baris untuk satu barang: kode, nama, satuan, stok awal, dan stok minimum. Kode harus unik, misalnya KP-01, karena semua rumus bergantung padanya. Empat kolom berikutnya berisi rumus: masuk, keluar, stok akhir, dan status.",
        ],
      },
      {
        title: "Lembar Transaksi",
        blocks: [
          "Satu baris untuk setiap kejadian: tanggal, kode, jenis (Masuk atau Keluar), jumlah, dan catatan. Kode dan jenis dipilih dari daftar supaya tidak salah ketik. Barang rusak atau hilang juga dicatat sebagai Keluar, dengan alasannya di kolom catatan.",
        ],
      },
      {
        title: "Tiga rumus yang dipakai",
        blocks: [
          {
            list: [
              "Masuk: **=SUMIFS(Transaksi!D:D;Transaksi!B:B;A2;Transaksi!C:C;\"Masuk\")**. Untuk Keluar, ganti kata terakhirnya.",
              "Stok akhir: **=D2+F2-G2**, yaitu stok awal ditambah masuk dikurangi keluar.",
              "Status: **=IF(H2<=E2;\"Pesan\";\"Aman\")**.",
            ],
          },
          "Kalau Excel menampilkan pesan error, ganti titik koma dengan koma. Itu tergantung pengaturan bahasa di komputer Anda.",
        ],
      },
      {
        title: "Menentukan stok minimum",
        blocks: [
          "**Pemakaian per hari dikali lama pengiriman, ditambah cadangan.** Susu yang habis 8 liter sehari, dikirim dalam 3 hari, dengan cadangan 10 liter: 8 kali 3 ditambah 10, jadi 34 liter. Saat stok menyentuh angka itu, pesan hari itu juga.",
        ],
      },
      {
        title: "Kebiasaan yang membuat datanya benar",
        blocks: [
          {
            list: [
              "Satu orang bertanggung jawab mencatat di setiap shift.",
              "Catat saat barang bergerak, bukan di akhir hari dari ingatan.",
              "Hitung lima barang termahal setiap minggu, dan seluruhnya sebulan sekali.",
              "Kalau hitungan fisik berbeda, tambahkan baris penyesuaian. Jangan mengubah catatan lama.",
            ],
          },
        ],
      },
      {
        title: "Tanda Anda sudah membutuhkan aplikasi",
        blocks: [
          "Beberapa orang mencatat bersamaan, barang ada di lebih dari satu tempat, atau stok harus berkurang sendiri saat kasir menjual. Di titik itu, [aplikasi web dan dashboard](/services/data-dashboards) menggantikan salin-tempel. Kalau belum, lembar Excel yang rapi lebih baik daripada aplikasi yang tidak diisi.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah template ini bisa dipakai di HP?", a: "Bisa, lewat aplikasi Google Sheets atau Excel. Untuk mencatat transaksi, layar HP sudah cukup. Untuk melihat seluruh daftar, komputer lebih nyaman." },
      { q: "Bagaimana kalau transaksinya lebih dari 2.000?", a: "Simpan salinan berkasnya, lalu mulai berkas baru dengan stok akhir sebagai stok awal. Lakukan juga setiap pergantian tahun supaya berkasnya tetap ringan." },
      { q: "Bisakah memakai barcode?", a: "Bisa. Pemindai barcode bekerja seperti papan ketik, jadi kodenya langsung masuk ke kolom yang sedang dipilih. Isi kolom Kode dengan angka barcode barangnya." },
    ],
  },
  en: {
    title: "Stock List in Excel: Free Template and Its Formulas",
    description: "A free Excel stock list to download, with formulas that work out what is left, a low stock warning, and how to choose the minimum.",
    headline: { lead: "A stock list in Excel", em: "that does its own sums." },
    intro: "Use two sheets: one lists the items, the other records what comes in and goes out. Current stock is never typed, always calculated. Download the template, or build it with the three formulas below.",
    sections: [
      {
        title: "Download the template",
        blocks: [
          "[Stock list template for Excel](/unduh/stock-list.xlsx), free and without signing up. Delete the example rows and add your items. There is room for 200 items and 2,000 movements. It opens in Excel, Google Sheets and LibreOffice.",
        ],
      },
      {
        title: "The Items sheet",
        blocks: [
          "One row per item: code, name, unit, opening stock and minimum. Codes must be unique, such as KP-01, because every formula depends on them. The next four columns hold formulas: in, out, in stock and status.",
        ],
      },
      {
        title: "The Movements sheet",
        blocks: [
          "One row for every event: date, code, type (In or Out), quantity and a note. Code and type are picked from a list to prevent typing errors. Damaged or lost goods are recorded as Out as well, with the reason in the note.",
        ],
      },
      {
        title: "The three formulas",
        blocks: [
          {
            list: [
              "In: **=SUMIFS(Movements!D:D,Movements!B:B,A2,Movements!C:C,\"In\")**. For Out, change the last word.",
              "In stock: **=D2+F2-G2**, the opening stock plus in, minus out.",
              "Status: **=IF(H2<=E2,\"Order\",\"Fine\")**.",
            ],
          },
          "If Excel shows an error, replace the commas with semicolons. It depends on the language settings of your computer.",
        ],
      },
      {
        title: "Choosing the minimum",
        blocks: [
          "**Use per day times delivery time, plus a reserve.** Milk that goes at 8 litres a day, takes 3 days to arrive and has a reserve of 10 litres: 8 times 3 plus 10, so 34 litres. When stock reaches that number, order the same day.",
        ],
      },
      {
        title: "Habits that keep it correct",
        blocks: [
          {
            list: [
              "One person is responsible for recording in each shift.",
              "Record goods when they move, not from memory in the evening.",
              "Count the five most expensive items every week and everything once a month.",
              "If the count differs, add a correction row. Do not change old records.",
            ],
          },
        ],
      },
      {
        title: "Signs that you need an app",
        blocks: [
          "Several people record at once, goods are in more than one place, or stock should drop by itself when the till sells. At that point [a web app or dashboard](/services/data-dashboards) replaces copy and paste. Until then, a tidy Excel sheet beats an app nobody fills in.",
        ],
      },
    ],
    faqs: [
      { q: "Does the template work on a phone?", a: "Yes, in the Google Sheets or Excel app. A phone is enough to record movements. For the whole list a computer is more comfortable." },
      { q: "What if I have more than 2,000 movements?", a: "Keep a copy of the file and start a new one with the closing stock as the opening stock. Do the same each new year to keep it light." },
      { q: "Can I use barcodes?", a: "Yes. A barcode scanner works like a keyboard, so the code goes into the selected cell. Use the barcode number in the Code column." },
    ],
  },
};
