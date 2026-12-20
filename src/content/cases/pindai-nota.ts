import type { ConceptCase } from "../work.ts";

const pindaiNota: ConceptCase = {
  en: {
    slug: "pindai-nota",
    title: "Pindai receipt reader",
    kind: "AI automation · Bookkeeping",
    hook: "Snap the receipt. The books and the due dates sort themselves out.",
    summary:
      "A receipt and invoice reader for a catering kitchen in Yogyakarta. Snap a supplier's VAT invoice, till slip or handwritten note and an AI vision model reads the supplier, items, prices, total and due date. The app re-does the math, flags duplicates and price hikes, files it in the ledger and schedules WhatsApp reminders before each bill is due.",
    proves: "AI that reads messy real-world paper, and checks that keep it honest.",
    stack: ["Next.js", "TypeScript", "Groq vision", "Tesseract OCR"],
    services: ["automation", "data-dashboards"],
    live: "https://pindai-nota.vercel.app",
    code: "https://github.com/Avalon2222/pindai-nota",
    image: "pindai-nota",
    imageAlt: "Pindai: a handwritten supplier note under a scan beam with the read fields highlighted, beside the extracted items and a warning that the total is Rp 30,000 too high",
    by: "adam",
    caseStudy: {
      problem:
        "A kitchen buys from half a dozen suppliers every week, and every one of them sends paper: printed invoices, till slips, notes written by hand at the market. Someone types them in at night, a few go missing, a supplier's adding mistake slips through, and a bill on 14-day terms gets paid late or twice.",
      solution:
        "Snap the paper and Pindai reads it: supplier, receipt number, date, every line, discount, VAT, deposit and terms like \"pay Friday\". The model copies the numbers exactly as written, then the app recalculates everything itself, so a wrong total shows up as the supplier's mistake, with a one-tap WhatsApp message asking for a fix. It also catches the same receipt scanned twice and prices that jumped against the last 30 days. If the AI is busy or switched off, OCR runs in the browser instead.",
      result:
        "Every receipt lands in the ledger in seconds instead of minutes of typing. The owner sees what is owed and when, gets a WhatsApp reminder three days, one day and on the day a bill is due, and can export the whole ledger to Excel or the calendar.",
    },
  },
  id: {
    kind: "Otomasi AI · Pembukuan",
    hook: "Foto notanya. Pembukuan dan jatuh temponya beres sendiri.",
    summary:
      "Pembaca nota dan faktur untuk usaha katering di Yogyakarta. Foto faktur PPN, struk kasir, atau nota tulisan tangan dari supplier, lalu model AI vision membaca supplier, barang, harga, total, dan jatuh tempo. Aplikasi menghitung ulang, menandai nota ganda dan harga yang naik, mencatatnya di buku kas, dan menjadwalkan pengingat WhatsApp sebelum tagihan jatuh tempo.",
    proves: "AI yang bisa membaca kertas berantakan dari dunia nyata, dengan pengecekan yang menjaganya tetap jujur.",
    imageAlt: "Pindai: nota tulisan tangan supplier di bawah sinar pemindai dengan kolom yang terbaca disorot, di samping daftar barang dan peringatan bahwa totalnya kelebihan Rp 30.000",
    caseStudy: {
      problem:
        "Dapur katering belanja ke enam-tujuh supplier tiap minggu, dan semuanya memberi kertas: faktur cetak, struk kasir, nota tulisan tangan dari pasar. Malamnya ada yang harus mengetik ulang, beberapa nota hilang, salah jumlah dari supplier lolos, dan tagihan tempo 14 hari dibayar telat atau malah dua kali.",
      solution:
        "Cukup foto kertasnya, Pindai yang membaca: supplier, nomor nota, tanggal, tiap baris barang, diskon, PPN, DP, sampai catatan seperti \"bayar Jumat\". Model menyalin angka persis seperti tertulis, lalu aplikasi menghitung ulang semuanya sendiri. Kalau totalnya salah, yang ketahuan justru supplier-nya, lengkap dengan pesan WhatsApp sekali klik untuk minta koreksi. Nota yang dipindai dua kali dan harga yang melonjak dibanding 30 hari terakhir juga ditandai. Kalau AI sedang penuh atau dimatikan, OCR di browser yang membaca.",
      result:
        "Setiap nota masuk buku kas dalam hitungan detik, bukan menit mengetik. Pemilik melihat berapa hutang dan kapan harus dibayar, menerima pengingat WhatsApp H-3, H-1, dan hari H, dan bisa mengekspor buku kas ke Excel atau kalender.",
    },
  },
};

export default pindaiNota;
