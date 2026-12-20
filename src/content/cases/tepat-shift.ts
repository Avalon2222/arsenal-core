import type { ConceptCase } from "../work.ts";

const tepatShift: ConceptCase = {
  en: {
    slug: "tepat-shift",
    title: "Tepat",
    kind: "Attendance + payroll · Bakery chain",
    hook: "Clock in with a selfie. Payroll sorts itself out.",
    summary:
      "Shift attendance and payroll for a two-outlet bakery in Yogyakarta: staff clock in from their phone with a selfie and GPS, buddy punching and fake GPS get caught, overtime is approved on WhatsApp, and payslips go out by themselves on the 25th.",
    proves: "Attendance and payroll automation for shift businesses: cafés, restaurants, clinics, retail and warehouses.",
    stack: ["React", "TypeScript", "Geofencing", "Payroll engine", "WhatsApp notifications"],
    services: ["automation", "data-dashboards"],
    live: "https://tepat-shift.vercel.app",
    code: "https://github.com/Avalon2222/tepat-shift",
    image: "tepat-shift",
    imageAlt: "Tepat: an employee's phone with a passed clock-in, the six validation checks lit up, and the owner's WhatsApp feed",
    by: "adam",
    caseStudy: {
      problem:
        "Staff sign a paper sheet or a fingerprint machine that a friend can fool, overtime is tallied from memory, and at the end of the month the owner spends two days in Excel working out overtime, BPJS and tax, then sends payslips one by one.",
      solution:
        "A phone clock-in that checks six things in seconds: face match, liveness, the outlet's 100 m radius, spoofed location, the roster and punctuality. Rejected attempts reach the owner on WhatsApp straight away. Clocking out past the shift files an overtime request the supervisor approves with one tap. The payroll engine follows Indonesian rules (hourly wage = monthly / 173, 1.5x then 2x overtime, holiday rates, BPJS, PPh 21 TER), and closing the period produces every payslip, sends it to each employee and prepares the bank transfer file. A weekly roster flags short rest and empty shifts.",
      result:
        "Attendance the owner can trust, overtime that is paid only when approved, and payroll for 15 people done in seconds instead of days. Rates, allowances and outlets are settings, so it fits any business that runs on shifts.",
    },
  },
  id: {
    kind: "Absensi + payroll · Bakery",
    hook: "Absen pakai selfie. Gaji beres sendiri.",
    summary:
      "Absensi shift dan payroll untuk bakery dengan dua outlet di Yogyakarta: karyawan absen dari HP pakai selfie dan GPS, titip absen dan fake GPS langsung ketahuan, lembur disetujui lewat WhatsApp, dan slip gaji terkirim sendiri setiap tanggal 25.",
    proves: "Otomasi absensi dan payroll untuk bisnis shift: kafe, resto, klinik, retail, dan gudang.",
    imageAlt: "Tepat: HP karyawan dengan absen yang lolos, enam pemeriksaan validasi menyala, dan WhatsApp owner",
    caseStudy: {
      problem:
        "Karyawan absen di kertas atau mesin fingerprint yang bisa dititipkan, jam lembur dicatat seingatnya, dan di akhir bulan owner menghabiskan dua hari di Excel menghitung lembur, BPJS, dan pajak, lalu mengirim slip gaji satu per satu.",
      solution:
        "Absen dari HP yang mengecek enam hal dalam hitungan detik: kecocokan wajah, liveness, radius 100 m dari outlet, lokasi palsu, jadwal, dan ketepatan waktu. Percobaan yang ditolak langsung dikabarkan ke WhatsApp owner. Pulang lewat jam shift otomatis menjadi pengajuan lembur yang disetujui supervisor dengan satu tap. Mesin payroll mengikuti aturan Indonesia (upah sejam = upah sebulan / 173, lembur 1,5x lalu 2x, tarif hari libur, BPJS, PPh 21 TER), dan saat periode ditutup semua slip gaji jadi, terkirim ke tiap karyawan, dan file transfer bank siap. Jadwal mingguan memberi peringatan bila istirahat kurang atau ada shift kosong.",
      result:
        "Absensi yang bisa dipercaya, lembur yang dibayar hanya bila disetujui, dan payroll 15 orang selesai dalam hitungan detik, bukan hari. Tarif, tunjangan, dan outlet tinggal diatur, jadi cocok untuk bisnis apa pun yang memakai shift.",
    },
  },
};

export default tepatShift;
