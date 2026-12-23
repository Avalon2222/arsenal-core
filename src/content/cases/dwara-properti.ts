import type { ConceptCase } from "../work.ts";

const dwaraProperti: ConceptCase = {
  en: {
    slug: "dwara-properti",
    title: "Dwara Properti",
    kind: "Website · Property agency",
    hook: "A property website where scrolling opens the front door.",
    summary:
      "A bilingual website for a property agency that sells homes in six housing estates. Scrolling is the viewing: a wall of estates closes in on one house, the door opens, and you walk from the living room to the bedroom. Behind it: thirteen home types with filters, site plans with clickable lots, floor plans with room sizes, a mortgage calculator that works from price or from income, side-by-side comparison, a viewing form and an assistant that does the maths from one sentence.",
    proves: "Websites that let buyers shortlist a home, check the monthly payment and book a viewing before the first call.",
    stack: ["Next.js", "TypeScript", "WebGL", "Scroll tour", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://dwara-properti.vercel.app",
    image: "dwara-properti",
    imageAlt: "Dwara Properti: the timber-clad front of a house with its type name, size and starting price, and a line saying the door opens as you keep scrolling",
    by: "adam",
    caseStudy: {
      problem:
        "A house is the biggest purchase most families ever make, yet estates are still sold with a brochure, a price list and a WhatsApp number. Buyers ask one by one which lots are left, what the monthly payment would be and what the inside looks like, then spend a weekend driving to a show unit that turns out not to fit.",
      solution:
        "A site that shows the house before the drive. The opening goes from a wall of estates into one home, through the door and room by room. After that, buyers filter thirteen types by city, budget and bedrooms, click a lot on the site plan to see its size, price and payment, read room sizes off the floor plan, and compare three types side by side. The calculator works both ways, from price to payment or from income to price, with closing costs included. The assistant turns \"3 bedrooms in Bandung, what would I pay each month?\" into matching homes and a payment card, and it never makes up a number: every figure comes from the same engine as the page.",
      result:
        "Buyers arrive at the viewing with a type, a lot and a budget already in mind, agents stop repeating the same answers about stock and payments, and the weekend slots go to people who are ready to decide.",
    },
  },
  id: {
    kind: "Website · Agen properti",
    hook: "Website properti yang pintunya terbuka saat di-scroll.",
    summary:
      "Website dua bahasa untuk agen properti yang memasarkan rumah di enam perumahan. Scroll-nya adalah surveinya: deretan perumahan mendekat ke satu rumah, pintunya terbuka, lalu Anda berjalan dari ruang keluarga sampai kamar tidur. Di baliknya ada tiga belas tipe rumah dengan filter, site plan yang kavlingnya bisa diklik, denah lengkap dengan ukuran ruang, simulasi KPR dari harga maupun dari penghasilan, perbandingan tipe, formulir survei, serta asisten yang berhitung dari satu kalimat.",
    proves: "Website yang membuat pembeli sudah memilih rumah, menghitung cicilan, dan menjadwalkan survei sebelum telepon pertama.",
    imageAlt: "Dwara Properti: tampak depan rumah berdinding kayu dengan nama tipe, luas, dan harga mulainya, serta keterangan bahwa pintunya terbuka saat terus di-scroll",
    caseStudy: {
      problem:
        "Rumah adalah pembelian terbesar bagi kebanyakan keluarga, tetapi perumahan masih dijual lewat brosur, daftar harga, dan nomor WhatsApp. Pembeli bertanya satu per satu kavling mana yang tersisa, berapa cicilannya, dan seperti apa bagian dalamnya, lalu menghabiskan akhir pekan untuk mendatangi rumah contoh yang ternyata tidak cocok.",
      solution:
        "Website yang memperlihatkan rumahnya sebelum pembeli berangkat. Pembukanya bergerak dari deretan perumahan ke satu rumah, melewati pintu, lalu dari ruang ke ruang. Setelah itu, pembeli menyaring tiga belas tipe menurut kota, anggaran, dan jumlah kamar, mengeklik kavling di site plan untuk melihat luas, harga, dan cicilannya, membaca ukuran ruang di denah, dan membandingkan tiga tipe berdampingan. Simulasinya bekerja dua arah, dari harga ke cicilan atau dari penghasilan ke harga, lengkap dengan biaya akad. Asistennya mengubah \"rumah 3 kamar di Bandung, cicilannya berapa?\" jadi daftar rumah yang cocok dan kartu cicilan, dan tidak pernah mengarang angka: semuanya dihitung mesin yang sama dengan halamannya.",
      result:
        "Pembeli datang survei dengan tipe, kavling, dan anggaran yang sudah dipikirkan, agen tidak lagi mengulang jawaban soal stok dan cicilan, dan jadwal akhir pekan terisi oleh orang yang siap memutuskan.",
    },
  },
};

export default dwaraProperti;
