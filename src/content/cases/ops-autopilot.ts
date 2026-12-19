import type { ConceptCase } from "../work.ts";

const opsAutopilot: ConceptCase = {
  en: {
    slug: "ops-autopilot",
    title: "Ops Autopilot · Kopi Lereng",
    kind: "Automation · Roastery",
    hook: "Orders land in Google Sheets. The rest runs itself.",
    summary:
      "A working automation for a coffee roastery that supplies cafés: each new order row becomes a numbered invoice, stock updates itself, customers get WhatsApp and email confirmations, and the owner gets low-stock alerts and a 21:00 recap.",
    proves: "Automations that live in the tools a team already uses and save hours every week.",
    stack: ["Google Sheets", "Apps Script", "TypeScript", "Next.js", "WhatsApp gateway"],
    services: ["automation"],
    live: "https://sheet-autopilot.vercel.app",
    code: "https://github.com/Avalon2222/sheet-autopilot",
    image: "ops-autopilot",
    imageAlt: "Ops Autopilot: a Google Sheets order log, a run history of the automation and the owner's WhatsApp recap side by side",
    by: "adam",
    caseStudy: {
      problem:
        "A small roastery logs café orders in Google Sheets, then does the rest by hand: invoices typed in Word, stock counted every afternoon, payments chased one chat at a time and a recap every night. One to two hours a day, and things slip.",
      solution:
        "Time- and change-driven triggers on the same sheet. New rows are validated, stock is reduced, a PDF invoice is emailed and the customer is confirmed on WhatsApp. Orders that cannot ship are held, low stock comes with a reorder amount, and reminders go out the day before and when late.",
      result:
        "An invoice is out within a minute of the order being logged, nobody retypes anything, late payments are chased automatically and the owner reads one recap at 21:00. The demo tracks the manual minutes saved as it runs.",
    },
  },
  id: {
    kind: "Otomasi · Roastery",
    hook: "Order masuk ke Google Sheets. Sisanya jalan sendiri.",
    summary:
      "Otomasi yang benar-benar berjalan untuk roastery kopi pemasok kafe: setiap baris order baru menjadi invoice bernomor, stok terpotong sendiri, pelanggan menerima konfirmasi WhatsApp dan email, dan owner mendapat peringatan stok menipis serta rekap pukul 21:00.",
    proves: "Otomasi yang tinggal di alat yang sudah dipakai tim dan menghemat berjam-jam tiap minggu.",
    imageAlt: "Ops Autopilot: catatan order di Google Sheets, riwayat run otomasi, dan rekap WhatsApp owner berdampingan",
    caseStudy: {
      problem:
        "Roastery kecil mencatat order kafe di Google Sheets, lalu mengerjakan sisanya secara manual: invoice diketik di Word, stok dihitung tiap sore, tagihan dikejar lewat chat satu per satu, dan rekap tiap malam. Satu sampai dua jam per hari, dan ada saja yang terlewat.",
      solution:
        "Trigger berbasis perubahan dan jadwal di sheet yang sama. Baris baru divalidasi, stok dipotong, invoice PDF dikirim ke email, dan pelanggan dikonfirmasi lewat WhatsApp. Order yang tidak bisa dipenuhi ditahan, stok menipis disertai saran jumlah restock, dan pengingat bayar terkirim H-1 serta saat telat.",
      result:
        "Invoice terkirim kurang dari semenit setelah order dicatat, tidak ada yang mengetik ulang, tagihan telat dikejar otomatis, dan owner cukup membaca satu rekap pukul 21:00. Demo ini juga menghitung menit kerja manual yang dihemat selama berjalan.",
    },
  },
};

export default opsAutopilot;
