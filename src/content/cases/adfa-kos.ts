import type { ConceptCase } from "../work.ts";

const adfaKos: ConceptCase = {
  en: {
    slug: "adfa-kos",
    title: "ADFA Kos",
    kind: "Website · Boarding house",
    hook: "A boarding house website where scrolling walks you through every door.",
    summary:
      "A bilingual website for a private boarding house with 24 rooms in three types. Scrolling is the house tour: the front door opens onto an indoor garden, the camera steps into each of the three room types and back out, and the clock runs from morning to night along the way. Behind it: room details with several photo angles, a floor plan of all 24 rooms with their availability, a rent calculator by length of stay and add-ons, a neighbourhood map, a viewing form and an assistant that works out the cost from one sentence.",
    proves: "Websites that let a tenant pick a room, know the monthly cost and book a viewing before the first chat.",
    stack: ["Next.js", "TypeScript", "WebGL", "Scroll tour", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://adfa-kos.vercel.app",
    image: "adfa-kos",
    imageAlt: "ADFA Kos: the indoor garden of the boarding house at midday, with a sunken lounge among the plants and three labelled room doors at the far end",
    by: "adam",
    caseStudy: {
      problem:
        "A private boarding house usually finds tenants through a marketplace listing and a WhatsApp number. The listing looks like every other one, the photos never show how the house feels, and the owner answers the same questions all day: which rooms are free, what is included, what it costs for two people and when a viewing is possible.",
      solution:
        "A site that belongs to the house itself. The opening is a walk: the front door opens as you scroll, the indoor garden appears, and each of the three room types is entered and left through its own door, lit for a different hour of the day. After the tour, tenants compare the three types, tap any of the 24 rooms on the floor plan to see whether it is free, and work out the monthly cost by length of stay, number of occupants and add-ons. The assistant turns \"the mid-size room for six months, two people, with laundry\" into a cost card that fills the calculator, and it never makes up a number: every figure comes from the same engine as the page.",
      result:
        "Tenants arrive at the viewing knowing which room they want and what it costs, the owner stops repeating answers about availability and rent, and the house has a front door of its own instead of a row in someone else's marketplace.",
    },
  },
  id: {
    kind: "Website · Kos",
    hook: "Website kos yang mengajak Anda masuk lewat setiap pintunya.",
    summary:
      "Website dua bahasa untuk kos pribadi dengan 24 kamar dalam tiga tipe. Scroll-nya adalah tur rumahnya: pintu utama terbuka ke taman dalam, kamera keluar masuk tiga tipe kamar, dan jamnya berjalan dari pagi sampai malam sepanjang jalan. Di baliknya ada detail kamar dengan beberapa sudut foto, denah 24 kamar lengkap dengan ketersediaannya, kalkulator sewa menurut lama tinggal dan tambahan, peta lingkungan, formulir survei, serta asisten yang menghitung biaya dari satu kalimat.",
    proves: "Website yang membuat calon penghuni sudah memilih kamar, tahu biaya bulanannya, dan menjadwalkan survei sebelum chat pertama.",
    imageAlt: "ADFA Kos: taman dalam kos pada siang hari, dengan ruang duduk yang lebih rendah di antara tanaman dan tiga pintu kamar berlabel di ujungnya",
    caseStudy: {
      problem:
        "Kos pribadi biasanya mencari penghuni lewat iklan di marketplace dan nomor WhatsApp. Iklannya terlihat sama seperti yang lain, fotonya tidak pernah menunjukkan suasana rumahnya, dan pemilik menjawab pertanyaan yang sama sepanjang hari: kamar mana yang kosong, apa saja yang termasuk, berapa biayanya untuk berdua, dan kapan bisa survei.",
      solution:
        "Website milik kos itu sendiri. Pembukanya berupa perjalanan: pintu utama terbuka saat di-scroll, taman dalam terlihat, lalu tiap tipe kamar dimasuki dan ditinggalkan lewat pintunya sendiri, masing-masing dengan cahaya jam yang berbeda. Setelah tur, calon penghuni membandingkan ketiga tipe, mengetuk salah satu dari 24 kamar di denah untuk melihat apakah masih kosong, dan menghitung biaya bulanan menurut lama tinggal, jumlah penghuni, dan tambahan. Asistennya mengubah \"kamar yang tengah untuk enam bulan, berdua, plus laundry\" jadi kartu biaya yang langsung mengisi kalkulator, dan tidak pernah mengarang angka: semuanya dihitung mesin yang sama dengan halamannya.",
      result:
        "Calon penghuni datang survei sudah tahu kamar mana yang diinginkan dan berapa biayanya, pemilik tidak lagi mengulang jawaban soal ketersediaan dan sewa, dan kosnya punya pintu depan sendiri, bukan sekadar satu baris di marketplace orang lain.",
    },
  },
};

export default adfaKos;
