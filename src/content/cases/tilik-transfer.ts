import type { ConceptCase } from "../work.ts";

const tilikTransfer: ConceptCase = {
  en: {
    slug: "tilik-transfer",
    title: "Tilik",
    kind: "Fraud check · Payment proofs",
    hook: "Screenshots lie. Bank mutations don't.",
    summary:
      "A fake-transfer-proof detector for a gadget shop in Yogyakarta that sells over WhatsApp. The owner drops in a customer's payment screenshot; Tilik reads it, runs 11 checks and matches it against the shop's account mutations, then says ship, wait or hold, with a polite reply ready to send.",
    proves: "Payment fraud stopped before the goods leave, without the owner opening the banking app.",
    stack: ["Next.js", "TypeScript", "OCR (WebAssembly)", "Groq vision"],
    services: ["automation", "ai-chatbots"],
    live: "https://tilik-transfer.vercel.app",
    code: "https://github.com/Avalon2222/tilik-transfer",
    image: "tilik-transfer",
    imageAlt: "Tilik: a payment queue, a scanned transfer receipt with the edited amount boxed in red, and the verdict Do not ship with 11 checks",
    by: "adam",
    caseStudy: {
      problem:
        "Shops that sell through chat get paid with screenshots. Some are edited (one extra zero), some are last week's proof sent again, some show a transfer that is still processing or went to a look-alike account. Checking each one in the banking app takes minutes, and on a busy day a fake one slips through and the goods are gone.",
      solution:
        "Tilik reads the screenshot with in-browser OCR or an AI vision model, then checks what a careful owner would: is the money in the account mutations and not already used for another order, is the recipient the shop's own account, is the status really successful, do the weekday, time and reference check digit add up, has this picture been sent before, and does compression analysis show a patched area. The AI only reads; the verdict always comes from the same fixed rules.",
      result:
        "Every proof gets a clear green, amber or red in about three seconds. Late interbank transfers are re-checked automatically until the money lands, and fakes are held with a polite message instead of an argument.",
    },
  },
  id: {
    kind: "Cek penipuan · Bukti transfer",
    hook: "Screenshot bisa bohong. Mutasi rekening tidak.",
    summary:
      "Detektor bukti transfer palsu untuk toko gawai di Yogyakarta yang jualan lewat WhatsApp. Pemilik cukup memasukkan screenshot bukti bayar dari pelanggan; Tilik membacanya, menjalankan 11 pemeriksaan, mencocokkannya ke mutasi rekening toko, lalu memutuskan: kirim, tunggu, atau tahan, lengkap dengan balasan sopan yang siap dikirim.",
    proves: "Penipuan pembayaran berhenti sebelum barang keluar, tanpa pemilik perlu membuka m-banking.",
    imageAlt: "Tilik: antrean konfirmasi pembayaran, screenshot bukti transfer dengan nominal yang diedit ditandai merah, dan keputusan Jangan kirim barang dengan 11 pemeriksaan",
    caseStudy: {
      problem:
        "Toko yang jualan lewat chat dibayar pakai screenshot. Ada yang diedit (tambah satu angka nol), ada bukti minggu lalu yang dikirim ulang, ada transfer yang masih diproses atau masuk ke rekening yang namanya mirip. Mengecek satu per satu di m-banking makan waktu, dan di hari ramai satu bukti palsu lolos dan barangnya hilang.",
      solution:
        "Tilik membaca screenshot dengan OCR di browser atau model AI vision, lalu memeriksa hal yang biasa dicek pemilik yang teliti: apakah dananya ada di mutasi dan belum dipakai pesanan lain, apakah rekening tujuannya milik toko, apakah statusnya benar-benar berhasil, apakah hari, jam, dan digit pengecek nomor referensinya masuk akal, apakah gambar ini pernah dikirim sebelumnya, dan apakah analisis kompresi menunjukkan bagian yang ditambal. AI hanya membaca; keputusan selalu dari aturan yang sama.",
      result:
        "Setiap bukti dapat lampu hijau, kuning, atau merah dalam sekitar tiga detik. Transfer antarbank yang telat dicek ulang otomatis sampai dananya masuk, dan bukti palsu ditahan dengan pesan yang sopan, bukan dengan debat.",
    },
  },
};

export default tilikTransfer;
