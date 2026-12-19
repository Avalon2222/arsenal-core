import type { ConceptCase } from "../work.ts";

const garisBarber: ConceptCase = {
  en: {
    slug: "garis-barber",
    title: "Garis Barber Co.",
    kind: "Website + booking · Barbershop",
    hook: "Your chair, booked in a minute.",
    summary:
      "An appointment-booking website for a barbershop in South Jakarta: guests pick a service, a barber and a time that is genuinely free, get WhatsApp reminders, and reschedule on their own. The owner runs the day from one calendar.",
    proves: "Booking systems for service businesses: barbershops, salons and clinics, without double bookings or no-shows.",
    stack: ["Next.js", "TypeScript", "Scheduling engine", "WhatsApp reminders", "Owner dashboard"],
    services: ["websites", "automation"],
    live: "https://garis-barber.vercel.app",
    code: "https://github.com/Avalon2222/garis-barber",
    image: "garis-barber",
    imageAlt: "Garis Barber Co.: a bold headline reading Sharp cuts, zero queue, beside a live card of the next open chairs",
    by: "adam",
    caseStudy: {
      problem:
        "Bookings arrive as WhatsApp chats (\"free at 4?\"), the admin answers one by one and writes them in a book. Two guests end up with the same barber at the same time, and others simply forget to show up.",
      solution:
        "A site that only offers times that are free for the whole service, across each barber's shift, day off and the Friday prayer break, and checks the slot again at the moment of booking. Guests get a WhatsApp confirmation, a reminder at 7 pm the day before and another two hours ahead, a calendar file, and a code to reschedule or cancel themselves. The owner sees every barber on one calendar with occupancy, expected revenue, the reminder queue and one-tap walk-ins.",
      result:
        "No more back-and-forth to find a time, no clashes between online bookings and walk-ins, and fewer empty chairs from forgotten appointments. The same engine fits a salon or a clinic by changing the services, staff and hours.",
    },
  },
  id: {
    kind: "Website + booking · Barbershop",
    hook: "Kursi terpesan dalam semenit.",
    summary:
      "Website booking untuk barbershop di Jakarta Selatan: tamu memilih layanan, barber, dan jam yang benar-benar kosong, menerima pengingat WhatsApp, dan bisa ganti jadwal sendiri. Pemilik mengatur seluruh hari dari satu kalender.",
    proves: "Sistem booking untuk usaha jasa: barbershop, salon, dan klinik, tanpa jadwal bentrok dan tamu yang lupa datang.",
    imageAlt: "Garis Barber Co.: judul tebal Potong rapi, tanpa antre, di samping kartu live berisi kursi kosong berikutnya",
    caseStudy: {
      problem:
        "Booking datang lewat chat WhatsApp (\"jam 4 masih kosong?\"), admin membalas satu per satu lalu mencatat di buku. Dua tamu bisa dapat barber yang sama di jam yang sama, dan tamu lain lupa datang.",
      solution:
        "Website yang hanya menawarkan jam yang kosong untuk seluruh durasi layanan, dihitung dari shift tiap barber, hari libur, dan jeda salat Jumat, lalu dicek ulang tepat saat booking disimpan. Tamu menerima konfirmasi WhatsApp, pengingat H-1 jam 19.00 dan dua jam sebelum jadwal, file kalender, serta kode untuk ganti jadwal atau batal sendiri. Pemilik melihat semua barber dalam satu kalender, lengkap dengan okupansi kursi, estimasi omzet, antrean pengingat, dan tombol walk-in.",
      result:
        "Tidak ada lagi tanya-jawab panjang untuk mencari jam, tidak ada bentrok antara booking online dan walk-in, dan kursi kosong karena tamu lupa jadi berkurang. Mesin yang sama bisa dipakai salon atau klinik cukup dengan mengganti layanan, staf, dan jam kerja.",
    },
  },
};

export default garisBarber;
