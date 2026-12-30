import type { ConceptCase } from "../work.ts";

const concept: ConceptCase = {
  en: {
    slug: "timbang",
    title: "Timbang",
    kind: "HR review dashboard",
    hook: "Performance reviews that write themselves. The manager only decides.",
    summary:
      "A review dashboard for Bentala Niaga, a fictional daily-goods distributor with 30 staff in five teams. Each quarter it pulls numbers from eight systems the company already runs, turns them into one explainable score per person, writes the draft review, and lays out three suggested decisions with their reasons and their cost. The manager picks one or writes their own, and the letter lands on the employee's phone, where they can agree or object.",
    proves: "Automation that does the whole recap and leaves the decision, and only the decision, to a person.",
    stack: ["Next.js", "TypeScript", "SVG charts", "Rule engine", "AI drafting"],
    services: ["data-dashboards", "automation", "ai-chatbots"],
    live: "https://timbang.adfastones.com",
    image: "timbang",
    imageAlt: "Timbang: the decision desk for one employee, with a score ring of 84 and its four parts on the left and the draft review with evidence chips on the right",
    by: "adam",
    caseStudy: {
      problem:
        "Review season means a manager opening the attendance export, the sales CRM, the helpdesk and a folder of peer forms for every person, then writing a paragraph from memory. It takes most of an hour per employee, the last month weighs more than the first two, and two team leads rarely score the same work the same way.",
      solution:
        "One desk per employee. The score is built from four visible parts (results, discipline, teamwork, growth), each with its evidence one click away and a note on how sure the data is. The draft review comes in three tones and every sentence links to the number behind it. Three decisions are ranked by fit, each with pros, cons and what it does to the raise and bonus budget. Around it: a queue sorted by what is riskiest to delay, a calibration page for pay position and fairness between team leads, adjustable score weights with a preview of who would move, an audit trail, and an assistant that answers from the same data. Age, gender, religion and maternity leave never enter the calculation.",
      result:
        "In the demo a review takes about four minutes instead of fifty. When an employee objects, the claim is checked against another system: two late marks turn out to be client visits logged in the CRM, the record is corrected in one click, the score moves from 84 to 86 and the suggested raise changes with it. The stage at /demo plays the whole round by itself in about 40 seconds.",
    },
  },
  id: {
    kind: "Dashboard review kinerja",
    hook: "Review kinerja yang menulis sendiri. Manajer tinggal memutuskan.",
    summary:
      "Dashboard review untuk Bentala Niaga, distributor kebutuhan harian fiktif dengan 30 karyawan di lima tim. Tiap kuartal ia menarik angka dari delapan sistem yang sudah dipakai perusahaan, merekapnya menjadi satu skor per orang yang bisa dijelaskan, menulis draf review, lalu menyiapkan tiga saran keputusan lengkap dengan alasan dan biayanya. Manajer memilih satu atau menulis sendiri, dan suratnya sampai ke HP karyawan, yang bisa setuju atau mengajukan keberatan.",
    proves: "Otomasi yang mengerjakan seluruh rekap dan menyisakan keputusannya, hanya keputusannya, untuk manusia.",
    imageAlt: "Timbang: meja keputusan untuk satu karyawan, dengan cincin skor 84 dan empat bagiannya di kiri serta draf review dengan label bukti di kanan",
    caseStudy: {
      problem:
        "Musim review berarti manajer membuka ekspor absensi, CRM penjualan, helpdesk, dan setumpuk formulir rekan untuk tiap orang, lalu menulis satu paragraf dari ingatan. Hampir satu jam per karyawan, bulan terakhir lebih diingat daripada dua bulan sebelumnya, dan dua atasan jarang menilai pekerjaan yang sama dengan cara yang sama.",
      solution:
        "Satu meja untuk tiap karyawan. Skor disusun dari empat bagian yang terlihat (hasil kerja, kedisiplinan, kerja sama, perkembangan), masing-masing dengan bukti yang tinggal diklik dan catatan seberapa yakin datanya. Draf review tersedia dalam tiga gaya bahasa dan tiap kalimat tersambung ke angkanya. Tiga keputusan diurutkan dari yang paling cocok, lengkap dengan untung-rugi dan dampaknya ke anggaran kenaikan dan bonus. Di sekelilingnya: antrean yang diurutkan dari yang paling berisiko kalau ditunda, halaman kalibrasi untuk posisi gaji dan keadilan antar-atasan, bobot skor yang bisa digeser dengan pratinjau siapa yang berpindah, jejak audit, dan asisten yang menjawab dari data yang sama. Usia, gender, agama, dan cuti melahirkan tidak pernah masuk hitungan.",
      result:
        "Di demo ini satu review selesai dalam sekitar empat menit, bukan lima puluh. Saat karyawan keberatan, klaimnya dicocokkan dengan sistem lain: dua catatan terlambat ternyata kunjungan klien yang tercatat di CRM, datanya dikoreksi dengan satu klik, skor naik dari 84 ke 86, dan saran kenaikannya ikut berubah. Panggung di /demo memutar seluruh putaran itu sendiri dalam sekitar 40 detik.",
    },
  },
};

export default concept;
