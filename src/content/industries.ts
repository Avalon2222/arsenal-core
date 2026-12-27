/**
 * Kinds of business a visitor may name ("I run a laundry"), with the package that is a
 * sensible place to start and the concept projects closest to it. The site assistant and
 * the search read this list, so a business that is not in the portfolio still gets an answer.
 */
import type { BundleId } from "./pricing.ts";

type Lang = "en" | "id";

export type Industry = {
  id: string;
  name: Record<Lang, string>;
  /** Single words and short phrases, lower case, in both languages. */
  words: string[];
  /** Where most businesses of this kind would start. */
  bundle: BundleId;
  /** What that package does for this kind of business, as a clause that follows a colon. */
  why: Record<Lang, string>;
  /** Slugs from content/work.ts, closest first. */
  work: string[];
};

export const industries: Industry[] = [
  {
    id: "laundry",
    name: { en: "a laundry or service business", id: "laundry atau usaha jasa" },
    words: ["laundry", "laundri", "londri", "dry clean", "dry cleaning", "cuci sepatu", "cuci mobil", "car wash", "cleaning service", "jasa kebersihan", "service ac", "servis ac", "reparasi", "tukang"],
    bundle: "pillar",
    why: {
      en: "the website shows prices, areas and opening hours, the chatbot answers the same questions (price per kilo, pick-up, how long it takes) after hours, and the dashboard sums up each day's orders",
      id: "website menampilkan harga, area layanan, dan jam buka, chatbot menjawab pertanyaan yang berulang (harga per kilo, antar-jemput, berapa lama selesai) di luar jam kerja, dan dashboard merangkum order harian",
    },
    work: ["sigap-wa", "garis-barber", "laris-board"],
  },
  {
    id: "food",
    name: { en: "a café, restaurant or food business", id: "kafe, restoran, atau usaha kuliner" },
    words: ["cafe", "kafe", "coffee shop", "kedai kopi", "kopi", "restoran", "restaurant", "resto", "rumah makan", "warung", "warteg", "kuliner", "catering", "katering", "bakery", "toko roti", "roti", "kue", "cake", "dessert", "minuman", "boba", "angkringan", "food court", "cloud kitchen", "makanan"],
    bundle: "pillar",
    why: {
      en: "the website carries the menu, location and reservations, the chatbot answers menu and booking questions around the clock, and the dashboard shows which items sell",
      id: "website memuat menu, lokasi, dan reservasi, chatbot menjawab pertanyaan menu dan pemesanan 24 jam, dan dashboard menunjukkan menu mana yang paling laku",
    },
    work: ["adfa-cafe", "sela-coffee", "tepi-kala", "dulang-laras", "ketuk-pos"],
  },
  {
    id: "retail",
    name: { en: "a shop or online store", id: "toko atau online shop" },
    words: ["toko", "online shop", "olshop", "ecommerce", "e-commerce", "marketplace", "reseller", "dropship", "dropshipper", "fashion", "baju", "pakaian", "hijab", "distro", "butik", "boutique", "sepatu", "aksesoris", "kosmetik", "skincare", "grosir", "sembako", "minimarket", "toko kelontong", "retail", "thrift", "gadget", "elektronik"],
    bundle: "pillar",
    why: {
      en: "the website is your own catalogue outside the marketplaces, the chatbot answers stock, size and shipping questions, and the dashboard tracks sales per product",
      id: "website jadi katalog milik sendiri di luar marketplace, chatbot menjawab pertanyaan stok, ukuran, dan ongkir, dan dashboard memantau penjualan per produk",
    },
    work: ["sigap-wa", "laris-board", "tilik-transfer", "tutur"],
  },
  {
    id: "property",
    name: { en: "a property, boarding house or construction business", id: "usaha properti, kos, atau konstruksi" },
    words: ["properti", "property", "real estate", "perumahan", "developer", "agen properti", "kos", "kost", "kosan", "kos-kosan", "kontrakan", "apartemen", "apartment", "kontraktor", "contractor", "konstruksi", "construction", "renovasi", "arsitek", "architect", "interior", "desain interior", "furniture", "mebel"],
    bundle: "pillar",
    why: {
      en: "the website shows units or past builds in detail, the chatbot answers price and availability questions and collects the visitor's contact, and the dashboard lists the enquiries",
      id: "website menampilkan unit atau hasil proyek dengan detail, chatbot menjawab pertanyaan harga dan ketersediaan sekaligus mencatat kontak peminat, dan dashboard merangkum pertanyaan yang masuk",
    },
    work: ["sangga-wastu", "dwara-properti", "adfa-kos"],
  },
  {
    id: "beauty",
    name: { en: "a salon, barbershop or beauty business", id: "salon, barbershop, atau usaha kecantikan" },
    words: ["salon", "barber", "barbershop", "pangkas rambut", "spa", "massage", "pijat", "nail", "nail art", "lash", "eyelash", "makeup", "mua", "klinik kecantikan", "beauty", "kecantikan", "tattoo", "tato"],
    bundle: "pillar",
    why: {
      en: "the website shows services, prices and free slots, the chatbot handles booking questions after hours, and the dashboard shows the busiest days and services",
      id: "website menampilkan layanan, harga, dan jadwal kosong, chatbot melayani pertanyaan booking di luar jam buka, dan dashboard menunjukkan hari dan layanan yang paling ramai",
    },
    work: ["garis-barber", "sigap-wa", "sahut-review"],
  },
  {
    id: "health",
    name: { en: "a clinic or health practice", id: "klinik atau praktik kesehatan" },
    words: ["klinik", "clinic", "dokter", "doctor", "dental", "dokter gigi", "gigi", "apotek", "pharmacy", "bidan", "fisioterapi", "physiotherapy", "psikolog", "laboratorium", "rumah sakit", "hospital", "vet", "dokter hewan", "pet shop", "petshop"],
    bundle: "pillar",
    why: {
      en: "the website lists doctors, schedules and services, the chatbot answers schedule and registration questions from your own documents, and the dashboard counts visits per service",
      id: "website memuat dokter, jadwal, dan layanan, chatbot menjawab pertanyaan jadwal dan pendaftaran dari dokumen Anda sendiri, dan dashboard menghitung kunjungan per layanan",
    },
    work: ["telusur", "garis-barber", "sahut-review"],
  },
  {
    id: "travel",
    name: { en: "a travel, umrah or event business", id: "usaha travel, umrah, atau acara" },
    words: ["travel", "tour", "wisata", "umrah", "umroh", "haji", "hajj", "biro perjalanan", "agen perjalanan", "rental mobil", "sewa mobil", "wedding", "wedding organizer", "pernikahan", "event organizer", "dekorasi", "fotografer", "photographer", "fotografi", "videografer", "studio foto"],
    bundle: "pillar",
    why: {
      en: "the website presents the packages, dates and what is included, the chatbot answers the long list of questions people ask before they book, and the dashboard follows the enquiries",
      id: "website menyajikan paket, jadwal, dan fasilitasnya, chatbot menjawab deretan pertanyaan yang biasa muncul sebelum orang mendaftar, dan dashboard memantau peminat yang masuk",
    },
    work: ["kafilah-zamrud", "sekar-janji", "sigap-wa"],
  },
  {
    id: "stay",
    name: { en: "a hotel, villa or guesthouse", id: "hotel, vila, atau penginapan" },
    words: ["hotel", "villa", "vila", "homestay", "guesthouse", "guest house", "penginapan", "resort", "glamping", "camping", "airbnb"],
    bundle: "pillar",
    why: {
      en: "the website shows rooms, rates and the surroundings without a booking platform in between, the chatbot answers availability and facility questions, and the dashboard sums up enquiries per month",
      id: "website menampilkan kamar, tarif, dan suasana tanpa perantara platform booking, chatbot menjawab pertanyaan ketersediaan dan fasilitas, dan dashboard merangkum peminat per bulan",
    },
    work: ["adfa-kos", "dwara-properti", "kafilah-zamrud"],
  },
  {
    id: "professional",
    name: { en: "a professional or consulting practice", id: "kantor profesional atau konsultan" },
    words: ["notaris", "notary", "ppat", "law firm", "pengacara", "advokat", "lawyer", "konsultan", "consultant", "consulting", "akuntan", "accountant", "pajak", "tax", "agency", "agensi", "biro jasa", "asuransi", "insurance", "koperasi", "yayasan"],
    bundle: "foundation",
    why: {
      en: "a clear website with services, requirements and a way to reach you is what builds trust first, and the dashboard shows where enquiries come from; a chatbot can be added later",
      id: "website yang jelas berisi layanan, syarat, dan cara menghubungi adalah yang pertama membangun kepercayaan, dan dashboard menunjukkan dari mana pertanyaan datang; chatbot bisa ditambahkan belakangan",
    },
    work: ["notaris-wiradipta", "pindai-nota", "telusur"],
  },
  {
    id: "automotive",
    name: { en: "a showroom, dealer or workshop", id: "showroom, dealer, atau bengkel" },
    words: ["showroom", "dealer", "mobil bekas", "used car", "dealer motor", "bengkel", "workshop", "otomotif", "automotive", "sparepart", "spare part", "suku cadang", "detailing"],
    bundle: "pillar",
    why: {
      en: "the website shows each unit or service with photos and prices, the chatbot answers stock and price questions and collects the buyer's contact, and the dashboard tracks enquiries per unit",
      id: "website menampilkan tiap unit atau layanan lengkap dengan foto dan harga, chatbot menjawab pertanyaan stok dan harga sekaligus mencatat kontak calon pembeli, dan dashboard memantau peminat per unit",
    },
    work: ["arka-motor-gallery", "garis-barber", "sigap-wa"],
  },
  {
    id: "maker",
    name: { en: "a manufacturer or distributor", id: "produsen atau distributor" },
    words: ["pabrik", "factory", "produsen", "manufacturer", "manufaktur", "manufacturing", "distributor", "supplier", "pemasok", "fmcg", "konveksi", "percetakan", "printing", "gudang", "warehouse", "ekspor", "export", "pertanian", "peternakan", "perikanan", "agribisnis"],
    bundle: "keystone",
    why: {
      en: "besides the website and the chatbot for buyers, the routine work behind them (stock recaps, invoices, daily reports) runs by itself and lands in one dashboard",
      id: "selain website dan chatbot untuk pembeli, pekerjaan rutin di belakangnya (rekap stok, invoice, laporan harian) berjalan sendiri dan terkumpul di satu dashboard",
    },
    work: ["adfa-saos", "takar", "ops-autopilot"],
  },
  {
    id: "education",
    name: { en: "a school, course or training business", id: "sekolah, kursus, atau lembaga pelatihan" },
    words: ["sekolah", "school", "kursus", "bimbel", "les", "les privat", "tutor", "lembaga pelatihan", "pesantren", "kampus", "daycare", "paud", "gym", "fitness", "yoga", "pilates", "futsal", "badminton"],
    bundle: "pillar",
    why: {
      en: "the website explains programmes, fees and schedules, the chatbot answers registration questions from parents or members at any hour, and the dashboard counts sign-ups per programme",
      id: "website menjelaskan program, biaya, dan jadwal, chatbot menjawab pertanyaan pendaftaran dari orang tua atau anggota kapan saja, dan dashboard menghitung pendaftar per program",
    },
    work: ["telusur", "garis-barber", "sigap-wa"],
  },
];

/** The first kind of business named in a text, or nothing. Longer phrases win over single words. */
export function detectIndustry(text: string): Industry | undefined {
  const plain = ` ${text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ")} `;
  let best: { industry: Industry; length: number } | undefined;
  for (const industry of industries) {
    for (const word of industry.words) {
      if (word.length > (best?.length ?? 0) && plain.includes(` ${word} `)) best = { industry, length: word.length };
    }
  }
  return best?.industry;
}
