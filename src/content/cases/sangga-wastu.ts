import type { ConceptCase } from "../work.ts";

const sanggaWastu: ConceptCase = {
  en: {
    slug: "sangga-wastu",
    title: "Sangga Wastu",
    kind: "Website · Contractor",
    hook: "A contractor's website that builds the house while you scroll.",
    summary:
      "A bilingual website for a design and build contractor. The opening turns a working drawing into a finished house, opens the front door and walks you in. Behind it: a cost estimator, a project tracker with planned and actual progress, a project index, and an assistant that turns a sentence into an estimate.",
    proves: "Websites people remember, with the tools that turn a visit into a serious enquiry.",
    stack: ["Next.js", "TypeScript", "three.js", "Scroll animation", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://sanggawastu.adfastones.com",
    image: "sangga-wastu",
    imageAlt: "Sangga Wastu: a two-storey house, the lower part finished and lit, the upper part still bare structure behind scaffolding lines",
    by: "adam",
    featured: true,
    caseStudy: {
      problem:
        "Most contractor websites look the same: a photo slider, a list of services and a phone number. Visitors cannot tell what a house would cost or how the work is reported, so they ask five contractors the same questions and go with whoever answers first.",
      solution:
        "An opening scene that shows the job instead of describing it: drawing, structure, finish, then through the front door. After that the site answers the real questions. The estimator gives a cost range, a schedule and payment stages from a few choices. Owners follow their build with a tracking code. The assistant reads \"two-storey house, 200 m² in Bandung\" and fills in the estimator.",
      result:
        "Visitors arrive at the survey form knowing their budget and what happens next, and the contractor starts the first call with a building type, a floor area and a location already on the table.",
    },
  },
  id: {
    kind: "Website · Kontraktor",
    hook: "Website kontraktor yang membangun rumahnya selama Anda scroll.",
    summary:
      "Website dua bahasa untuk kontraktor design & build. Pembukanya mengubah gambar kerja jadi rumah yang selesai, membuka pintu depan, lalu mengajak Anda masuk. Di baliknya ada kalkulator estimasi biaya, dasbor pantau proyek dengan progres rencana dan realisasi, indeks proyek, serta asisten yang mengubah satu kalimat jadi estimasi.",
    proves: "Website yang diingat orang, lengkap dengan alat yang mengubah kunjungan jadi permintaan serius.",
    imageAlt: "Sangga Wastu: rumah dua lantai, bagian bawah sudah jadi dan menyala, bagian atas masih struktur di balik garis perancah",
    caseStudy: {
      problem:
        "Kebanyakan website kontraktor mirip satu sama lain: slider foto, daftar layanan, dan nomor telepon. Pengunjung tidak tahu kira-kira berapa biayanya dan bagaimana progres dilaporkan, jadi mereka bertanya hal yang sama ke lima kontraktor lalu memilih yang paling cepat menjawab.",
      solution:
        "Adegan pembuka yang memperlihatkan pekerjaannya, bukan menceritakannya: gambar kerja, struktur, finishing, lalu masuk lewat pintu depan. Setelah itu website-nya menjawab pertanyaan yang sebenarnya. Kalkulator memberi kisaran biaya, jadwal, dan termin dari beberapa pilihan. Pemilik rumah memantau pembangunan dengan kode. Asistennya membaca \"rumah 2 lantai 200 m² di Bandung\" dan langsung mengisi kalkulator.",
      result:
        "Pengunjung sampai ke formulir survei dengan gambaran budget dan langkah berikutnya, dan kontraktor memulai telepon pertama dengan jenis bangunan, luas, dan lokasi yang sudah jelas.",
    },
  },
};

export default sanggaWastu;
