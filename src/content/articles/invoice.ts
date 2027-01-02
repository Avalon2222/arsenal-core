import type { Article } from "./types.ts";

export const invoice: Article = {
  slug: "cara-membuat-invoice",
  published: "2026-12-28",
  updated: "2027-01-02",
  service: "automation",
  work: ["pindai-nota", "ops-autopilot"],
  sources: [
    { label: "UU Nomor 10 Tahun 2020 tentang Bea Meterai", href: "https://jdih.setkab.go.id/PUUdoc/176264/UU_Nomor_10_Tahun_2020.pdf" },
  ],
  words: ["invoice", "tagihan", "faktur", "nota", "kwitansi", "template invoice"],
  id: {
    title: "Cara Membuat Invoice Tagihan + Contoh Excel Gratis",
    description: "Cara membuat invoice tagihan di Excel, Word, atau HP: isi yang wajib ada, contoh dengan uang muka, dan template Excel gratis yang menghitung sendiri.",
    headline: { lead: "Cara membuat invoice", em: "yang cepat dibayar." },
    intro: "Invoice adalah permintaan pembayaran yang jelas: siapa menagih siapa, untuk apa, berapa, kapan, dan ke rekening mana. Kami sediakan contoh Excel yang menghitung total, uang muka, dan sisanya sendiri.",
    sections: [
      {
        title: "Unduh contohnya",
        blocks: [
          "[Contoh invoice Excel](/unduh/contoh-invoice.xlsx), gratis dan tanpa mendaftar. Isi kotak berwarna krem. Jatuh tempo, total, dan sisa pembayaran terhitung otomatis. Berkasnya juga bisa dibuka di Google Sheets dan LibreOffice.",
          "Lebih suka tanpa Excel? [Buat invoice online](/alat/invoice-online) dan simpan langsung sebagai PDF.",
        ],
      },
      {
        title: "Isi yang perlu ada",
        blocks: [
          {
            list: [
              "Tulisan **Invoice** dan nomor yang tidak pernah dipakai dua kali.",
              "Nama, alamat, dan kontak Anda serta pelanggan.",
              "Tanggal invoice dan tanggal jatuh tempo, bukan hanya jumlah harinya.",
              "Rincian: keterangan, jumlah, harga satuan, dan total.",
              "Potongan, uang muka yang sudah diterima, dan sisa yang harus dibayar.",
              "Nama bank, nomor rekening, dan nama pemiliknya.",
            ],
          },
        ],
      },
      {
        title: "Menulis nomor invoice",
        blocks: [
          "Format yang mudah dicari: **INV/2027/01/001**, yaitu tahun, bulan, lalu nomor urut. Lanjutkan urutannya walaupun ada invoice yang dibatalkan. Simpan dengan nama berkas yang sama ditambah nama pelanggan.",
        ],
      },
      {
        title: "Contoh dengan uang muka",
        blocks: [
          "Pesanan Rp 850.000 dengan uang muka Rp 400.000. Tulis total penuhnya dulu, lalu kurangi uang mukanya: sisa Rp 450.000. Jangan hanya menulis angka sisanya, karena pelanggan akan lupa dari mana angka itu berasal.",
          "Kalau uang muka ditagih sebelum pekerjaan dimulai, buat dua invoice: satu untuk uang muka, satu untuk pelunasan yang menyebut nomor invoice pertama.",
        ],
      },
      {
        title: "Membuatnya di HP",
        blocks: [
          "Buka contoh di atas dengan aplikasi Google Sheets, isi, lalu ekspor sebagai PDF. Kirim PDF-nya, bukan berkas Excel, supaya angkanya tidak berubah tanpa sengaja. Di chat, tulis juga tiga hal terpenting: nomor invoice, jumlah, dan jatuh temponya.",
        ],
      },
      {
        title: "Invoice, kuitansi, dan faktur pajak",
        blocks: [
          {
            list: [
              "**Invoice** meminta pembayaran.",
              "**Kuitansi** menyatakan uang sudah diterima. Dokumen yang menyebut penerimaan uang di atas Rp 5.000.000 dikenai bea meterai Rp 10.000.",
              "**Faktur pajak** adalah dokumen PPN yang hanya dibuat oleh Pengusaha Kena Pajak. Kalau Anda bukan PKP, jangan menambahkan PPN di invoice.",
            ],
          },
          "Kuitansinya bisa dibuat di [kwitansi online](/alat/kwitansi-online), dengan terbilang yang tertulis otomatis. Untuk keadaan khusus, tanyakan ke kantor pajak atau konsultan Anda.",
        ],
      },
      {
        title: "Mengingatkan tanpa membuat canggung",
        blocks: [
          "Kirim pengingat dua hari sebelum jatuh tempo: Selamat pagi, Pak Budi. Sekadar mengingatkan, invoice INV/2027/01/001 sebesar Rp 450.000 jatuh tempo hari Senin. Rekeningnya ada di PDF terlampir. Terima kasih.",
          "Setelah uang masuk, periksa di mutasi rekening, bukan dari gambar yang dikirim. Alasannya ada di [ciri bukti transfer palsu](/artikel/ciri-bukti-transfer-palsu).",
        ],
      },
    ],
    faqs: [
      { q: "Apakah invoice harus ditandatangani?", a: "Untuk tagihan biasa, yang terpenting adalah datanya lengkap. Beberapa perusahaan meminta tanda tangan atau stempel, jadi tanyakan syarat penagihannya sejak awal." },
      { q: "Bisakah invoice dibuat otomatis dari pesanan?", a: "Bisa. Kalau pesanan sudah tercatat di spreadsheet atau aplikasi, otomasi dapat membuat PDF, memberi nomor, dan mengingatkan sebelum jatuh tempo." },
      { q: "Bagaimana kalau jumlahnya salah setelah dikirim?", a: "Batalkan invoice itu secara tertulis dan kirim yang baru dengan nomor baru. Jangan mengirim dua versi dengan nomor yang sama." },
    ],
  },
  en: {
    title: "How to Make an Invoice, With a Free Excel Example",
    description: "How to make an invoice in Excel, Word or on a phone: what it must contain, an example with a deposit, and a free Excel template that does the sums.",
    headline: { lead: "How to make an invoice", em: "that gets paid quickly." },
    intro: "An invoice is a clear request for payment: who bills whom, for what, how much, by when and to which account. Our Excel example works out the total, the deposit and the rest by itself.",
    sections: [
      {
        title: "Download the example",
        blocks: [
          "[Invoice example in Excel](/unduh/invoice-example.xlsx), free and without signing up. Fill in the cream cells. The due date, total and amount due are worked out for you. It also opens in Google Sheets and LibreOffice.",
          "Rather not use Excel? [Create the invoice online](/alat/invoice-online) and save it as a PDF.",
        ],
      },
      {
        title: "What it has to contain",
        blocks: [
          {
            list: [
              "The word **Invoice** and a number that is never used twice.",
              "Name, address and contact of you and the customer.",
              "The invoice date and the due date, not just a number of days.",
              "Lines with a description, quantity, unit price and total.",
              "Discount, deposit already received, and the amount still due.",
              "Bank, account number and the name of its holder.",
            ],
          },
        ],
      },
      {
        title: "Numbering invoices",
        blocks: [
          "A format that is easy to search: **INV/2027/01/001**, for year, month and running number. Keep counting even when an invoice is cancelled. Save the file under the same number plus the customer's name.",
        ],
      },
      {
        title: "An example with a deposit",
        blocks: [
          "An order of Rp 850,000 with a deposit of Rp 400,000. Write the full total first and subtract the deposit: Rp 450,000 is due. Do not show only the rest, because the customer will forget where the figure came from.",
          "If you bill the deposit before work begins, send two invoices: one for the deposit and one for the final payment that names the first.",
        ],
      },
      {
        title: "Making one on a phone",
        blocks: [
          "Open the example above in the Google Sheets app, fill it in and export it as a PDF. Send the PDF rather than the Excel file, so no figure changes by accident. In the chat, repeat the three things that matter: invoice number, amount and due date.",
        ],
      },
      {
        title: "Invoice, receipt and tax invoice in Indonesia",
        blocks: [
          {
            list: [
              "**An invoice** asks for payment.",
              "**A receipt** (kuitansi) states that money was received. A document that mentions receiving more than Rp 5,000,000 carries a stamp duty of Rp 10,000.",
              "**A tax invoice** (faktur pajak) is a VAT document that only registered taxable businesses (PKP) issue. If you are not one, do not add VAT to an invoice.",
            ],
          },
          "A receipt can be written with the [receipt maker](/alat/kwitansi-online), which puts the amount in words. For special cases, ask the tax office or your adviser.",
        ],
      },
      {
        title: "A reminder that is not awkward",
        blocks: [
          "Send one two days before the due date: Good morning, Mr Budi. A short reminder that invoice INV/2027/01/001 of Rp 450,000 is due on Monday. The account number is in the attached PDF. Thank you.",
          "When the money arrives, check your account statement, not the picture you were sent. The reason is in [how to spot a fake transfer receipt](/artikel/ciri-bukti-transfer-palsu).",
        ],
      },
    ],
    faqs: [
      { q: "Does an invoice need a signature?", a: "For an ordinary bill, complete details matter most. Some companies ask for a signature or stamp, so ask about their billing rules at the start." },
      { q: "Can invoices be made automatically from orders?", a: "Yes. If orders are already in a spreadsheet or app, an automation can create the PDF, number it and send a reminder before it is due." },
      { q: "What if the amount is wrong after sending?", a: "Cancel that invoice in writing and send a new one with a new number. Never send two versions under the same number." },
    ],
  },
};
