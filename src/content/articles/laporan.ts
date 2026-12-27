import type { Article } from "./types.ts";

export const laporan: Article = {
  slug: "cara-membuat-laporan-penjualan-excel",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "data-dashboards",
  work: ["laris-board", "ops-autopilot"],
  sources: [
    { label: "Microsoft: Fungsi SUMIFS", href: "https://support.microsoft.com/id-id/excel/functions/sumifs-function" },
  ],
  words: ["laporan penjualan", "excel", "spreadsheet", "sumifs", "pivot", "dashboard excel"],
  id: {
    title: "Cara Membuat Laporan Penjualan Harian di Excel",
    description: "Cara membuat laporan penjualan harian dan bulanan di Excel atau Google Sheets: susunan kolom, rumus SUMIFS, PivotTable, dan dashboard sederhana.",
    headline: { lead: "Cara membuat laporan penjualan", em: "yang benar-benar dibaca." },
    intro: "Kuncinya satu: pisahkan tempat mencatat dari tempat melihat. Satu lembar berisi catatan mentah, lembar lain berisi ringkasan yang menghitung sendiri. Begini susunannya, untuk Excel maupun Google Sheets.",
    sections: [
      {
        title: "Lembar 1: catatan",
        blocks: [
          "Buat lembar bernama **Data** dengan satu baris untuk satu barang yang terjual. Kolomnya:",
          {
            list: [
              "**A: Tanggal**, diketik sebagai tanggal, bukan teks.",
              "**B: Produk**, dipilih dari daftar supaya ejaannya sama.",
              "**C: Channel**, misalnya Toko, Shopee, atau WhatsApp.",
              "**D: Jumlah**.",
              "**E: Harga satuan**.",
              "**F: Total**, dengan rumus =D2*E2 yang ditarik ke bawah.",
            ],
          },
          "Jangan menyisipkan baris kosong, subtotal, atau judul di tengah data. Lembar ini untuk komputer, bukan untuk dicetak.",
        ],
      },
      {
        title: "Lembar 2: ringkasan harian",
        blocks: [
          "Buat lembar **Ringkasan**. Isi tanggal di kolom A, lalu di sebelahnya jumlahkan penjualan hari itu:",
          "**=SUMIFS(Data!F:F;Data!A:A;A2)**",
          "Untuk satu channel, tambahkan syaratnya:",
          "**=SUMIFS(Data!F:F;Data!A:A;A2;Data!C:C;\"Shopee\")**",
          "Excel dengan pengaturan Indonesia memakai titik koma seperti di atas. Kalau muncul pesan error, ganti titik koma dengan koma.",
        ],
      },
      {
        title: "Laporan bulanan tanpa rumus",
        blocks: [
          "Klik salah satu sel di lembar Data, lalu pilih **Insert > PivotTable**. Letakkan Produk di Rows, Channel di Columns, dan Total di Values. Dalam satu menit terlihat produk mana yang laku di channel mana. Saat data bertambah, klik kanan lalu Refresh.",
        ],
      },
      {
        title: "Dashboard sederhana",
        blocks: [
          "Pilih paling banyak empat angka, lalu buat grafiknya di satu lembar:",
          {
            list: [
              "Penjualan minggu ini dibandingkan minggu lalu.",
              "Lima produk terlaris.",
              "Penjualan per channel.",
              "Stok yang tinggal untuk beberapa hari.",
            ],
          },
          "Setiap grafik sebaiknya menjawab satu keputusan. Kalau sebuah angka tidak pernah mengubah apa yang Anda lakukan, keluarkan dari dashboard.",
        ],
      },
      {
        title: "Kapan Excel tidak cukup lagi",
        blocks: [
          "Ketika tiga orang mengedit berkas yang sama, ketika setiap malam ada yang menyalin angka dari lima aplikasi, atau ketika berkasnya butuh satu menit untuk terbuka. Pada titik itu, dashboard yang membaca datanya sendiri biasanya lebih hemat daripada jam kerja yang hilang.",
        ],
      },
    ],
    faqs: [
      { q: "Lebih baik Excel atau Google Sheets?", a: "Google Sheets bila beberapa orang mengisi dari HP masing-masing. Excel bila datanya puluhan ribu baris atau sering dibuka tanpa internet. Rumus di halaman ini berlaku di keduanya." },
      { q: "Bagaimana memasukkan penjualan dari Shopee atau TikTok Shop?", a: "Unduh laporan pesanan dari pusat penjual, salin kolom yang dibutuhkan ke lembar Data, dan isi kolom Channel. Samakan nama produknya lebih dulu, karena di situlah laporan biasanya berantakan." },
      { q: "Bisakah laporannya terkirim sendiri ke WhatsApp?", a: "Bisa, dengan otomasi yang membaca lembar Anda lalu mengirim ringkasan setiap malam. Demo Ops Autopilot menunjukkan caranya untuk kedai kopi fiktif." },
    ],
  },
  en: {
    title: "How to Make a Daily Sales Report in Excel",
    description: "How to make daily and monthly sales reports in Excel or Google Sheets: columns, the SUMIFS formula, a PivotTable and a simple dashboard.",
    headline: { lead: "How to make a sales report", em: "that gets read." },
    intro: "There is one key: keep the place where you record apart from the place where you look. One sheet holds raw entries, another holds a summary that works itself out. Here is the layout, for Excel and Google Sheets.",
    sections: [
      {
        title: "Sheet 1: the records",
        blocks: [
          "Create a sheet called **Data** with one row per item sold. The columns:",
          {
            list: [
              "**A: Date**, entered as a date and not as text.",
              "**B: Product**, chosen from a list so the spelling stays the same.",
              "**C: Channel**, such as Shop, Shopee or WhatsApp.",
              "**D: Quantity**.",
              "**E: Unit price**.",
              "**F: Total**, with the formula =D2*E2 filled down.",
            ],
          },
          "Leave no empty rows, subtotals or headings in the middle. This sheet is for the computer, not for printing.",
        ],
      },
      {
        title: "Sheet 2: the daily summary",
        blocks: [
          "Create a sheet called **Summary**. Put dates in column A and add up each day next to it:",
          "**=SUMIFS(Data!F:F,Data!A:A,A2)**",
          "For one channel, add a condition:",
          "**=SUMIFS(Data!F:F,Data!A:A,A2,Data!C:C,\"Shopee\")**",
          "Excel with Indonesian settings uses semicolons. If you get an error, replace the commas with semicolons.",
        ],
      },
      {
        title: "A monthly report without formulas",
        blocks: ["Click a cell in the Data sheet and choose **Insert > PivotTable**. Put Product in Rows, Channel in Columns and Total in Values. Within a minute you see what sells where. When data is added, right-click and refresh."],
      },
      {
        title: "A simple dashboard",
        blocks: [
          "Choose four figures at most and chart them on one sheet:",
          {
            list: ["Sales this week against last week.", "The five best sellers.", "Sales per channel.", "Stock that will last only a few more days."],
          },
          "Each chart should answer one decision. If a figure never changes what you do, take it off.",
        ],
      },
      {
        title: "When Excel is no longer enough",
        blocks: ["When three people edit the same file, when someone copies numbers from five apps every night, or when the file takes a minute to open. At that point a dashboard that reads the data itself usually costs less than the hours lost."],
      },
    ],
    faqs: [
      { q: "Excel or Google Sheets?", a: "Google Sheets if several people fill it in from their phones. Excel if there are tens of thousands of rows or you often work offline. The formulas on this page work in both." },
      { q: "How do I add sales from Shopee or TikTok Shop?", a: "Download the order report from the seller centre, copy the columns you need into the Data sheet and fill in the channel. Match product names first, because that is where reports usually fall apart." },
      { q: "Can the report be sent to WhatsApp by itself?", a: "Yes, with an automation that reads your sheet and sends a summary every night. The Ops Autopilot demo shows it for a fictional coffee shop." },
    ],
  },
};
