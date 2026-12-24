import type { ConceptCase } from "../work.ts";

const sekarJanji: ConceptCase = {
  en: {
    slug: "sekar-janji",
    title: "Sekar Janji",
    kind: "Website · Wedding organizer",
    hook: "A wedding planner website where scrolling takes you from the studio door to the vows at sunset.",
    summary:
      "A bilingual website for a wedding planner and organizer in Bali. Scrolling is the whole journey: the studio door opens, the couple sits down and picks a package, and the story ends on a clifftop in Uluwatu as the sun goes down. Behind it: four packages side by side, nine venues, a budget calculator, a date checker that works out the sunset for the venue and the day, a planning timeline, an invitation preview, a progress tracker, a consultation form and an assistant that does the maths from one sentence.",
    proves: "Websites that let a couple know the budget, the date and the next step before the first meeting.",
    stack: ["Next.js", "TypeScript", "WebGL", "Scroll story", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://sekarjanji.adfastones.com",
    image: "sekar-janji",
    imageAlt: "Sekar Janji: a bride and groom holding hands on a rock by the sea at sunset, with the line \"And you say yes\" and the time of the vows",
    by: "adam",
    caseStudy: {
      problem:
        "Wedding organizers mostly sell through an Instagram feed and a price list sent as a PDF. Couples cannot tell what a package really covers, what the whole day will cost once venue and vendors are added, or whether their date is still free, so the first week goes to the same questions over chat.",
      solution:
        "A site that walks the couple through the whole thing. The opening is a story told by scroll: the studio door opens, the first meeting happens, the packages are laid out, and the wedding day unfolds from the venue visit to the last dance. After that, couples compare four packages, filter nine venues by region and guest count, and move a slider to see the full estimate line by line. The date checker shows whether a date is open, the season at that venue, and the exact sunset time with a suggested hour for the vows. The assistant turns \"150 guests in Uluwatu, what would it cost?\" into an estimate card that opens in the calculator, and it never makes up a number: every figure comes from the same engine as the page.",
      result:
        "Couples arrive at the first meeting with a guest count, a venue and a date already in mind, the planner stops repeating answers about cost and availability, and the consultation starts from the story instead of the price list.",
    },
  },
  id: {
    kind: "Website · Wedding organizer",
    hook: "Website wedding organizer yang membawa Anda dari pintu studio sampai janji saat matahari terbenam.",
    summary:
      "Website dua bahasa untuk wedding planner dan organizer di Bali. Scroll-nya adalah seluruh perjalanannya: pintu studio terbuka, calon pengantin duduk dan memilih paket, lalu ceritanya berakhir di tebing Uluwatu saat matahari turun. Di baliknya ada empat paket yang bisa dibandingkan, sembilan venue, kalkulator budget, cek tanggal yang menghitung jam matahari terbenam untuk venue dan harinya, rencana persiapan, pratinjau undangan, pelacak persiapan, formulir konsultasi, serta asisten yang berhitung dari satu kalimat.",
    proves: "Website yang membuat calon pengantin sudah tahu anggaran, tanggal, dan langkah berikutnya sebelum pertemuan pertama.",
    imageAlt: "Sekar Janji: sepasang pengantin berpegangan tangan di atas karang di tepi laut saat matahari terbenam, dengan tulisan \"And you say yes\" dan jam janjinya",
    caseStudy: {
      problem:
        "Wedding organizer umumnya berjualan lewat feed Instagram dan daftar harga dalam bentuk PDF. Calon pengantin tidak tahu apa saja isi sebuah paket, berapa total biayanya setelah venue dan vendor dihitung, atau apakah tanggal mereka masih kosong, sehingga minggu pertama habis untuk pertanyaan yang sama lewat chat.",
      solution:
        "Website yang menuntun calon pengantin dari awal sampai akhir. Pembukanya berupa cerita yang digerakkan scroll: pintu studio terbuka, pertemuan pertama berlangsung, paket-paketnya dibuka, lalu hari pernikahan berjalan dari survei venue sampai tarian terakhir. Setelah itu, calon pengantin membandingkan empat paket, menyaring sembilan venue menurut daerah dan jumlah tamu, dan menggeser jumlah tamu untuk melihat perkiraan lengkap per pos. Cek tanggal menunjukkan apakah sebuah tanggal masih kosong, musim di venue itu, dan jam matahari terbenam lengkap dengan saran jam janji. Asistennya mengubah \"150 tamu di Uluwatu, biayanya berapa?\" jadi kartu perkiraan yang langsung terbuka di kalkulator, dan tidak pernah mengarang angka: semuanya dihitung mesin yang sama dengan halamannya.",
      result:
        "Calon pengantin datang ke pertemuan pertama dengan jumlah tamu, venue, dan tanggal yang sudah dipikirkan, perencana tidak lagi mengulang jawaban soal biaya dan ketersediaan, dan konsultasi dimulai dari ceritanya, bukan dari daftar harga.",
    },
  },
};

export default sekarJanji;
