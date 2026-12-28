/**
 * The vision and mission of the studio. The home page, the studio profile and the assistant all
 * read them here, and the business proposal carries the same words: change both together.
 */
type Lang = "en" | "id";

export type Vision = {
  visionLabel: string;
  vision: string;
  missionLabel: string;
  /** Each one is a promise a client can check, not a slogan. */
  mission: { title: string; text: string }[];
};

const text: Record<Lang, Vision> = {
  en: {
    visionLabel: "Vision",
    vision:
      "To be the most trusted digital partner for every type of business in Indonesia, from the smallest shop to the largest company: the studio a business calls first when it is ready to step up.",
    missionLabel: "Mission",
    mission: [
      { title: "Benefits you can measure", text: "Build digital products that bring in more enquiries, take away hours of manual work, and let decisions rest on numbers." },
      { title: "Agreements in writing", text: "Keep every agreement simple and written: scope, price and date approved before work begins." },
      { title: "Ownership with the client", text: "Domain, hosting and data in the client's name from day one, the source code once the project is paid." },
      { title: "Care after launch", text: "Look after what we build, so that launch day is not our last day with the client." },
    ],
  },
  id: {
    visionLabel: "Visi",
    vision:
      "Menjadi mitra digital yang paling dipercaya oleh semua jenis bisnis di Indonesia, mulai dari bisnis kecil sampai bisnis besar: studio yang pertama kali dihubungi ketika sebuah bisnis siap naik kelas.",
    missionLabel: "Misi",
    mission: [
      { title: "Manfaat yang terukur", text: "Membangun produk digital yang mendatangkan lebih banyak pertanyaan, mengurangi jam kerja manual, dan membuat keputusan diambil berdasarkan angka." },
      { title: "Kesepakatan tertulis", text: "Menjaga setiap kesepakatan tetap sederhana dan tertulis: scope, harga, dan tanggal yang disetujui sebelum pekerjaan dimulai." },
      { title: "Kepemilikan di tangan klien", text: "Domain, hosting, dan data atas nama klien sejak hari pertama, source code setelah proyek lunas." },
      { title: "Perawatan setelah launch", text: "Merawat apa yang kami bangun, sehingga hari launch bukan hari terakhir kami bersama klien." },
    ],
  },
};

export function visionFor(lang: Lang): Vision {
  return text[lang];
}
