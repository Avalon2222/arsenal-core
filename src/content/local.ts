import { BUNDLES, FIX_DAYS, formatMoney, LAUNCH_CLIENTS, REVISIONS, SINGLE, VIDEO, VIDEO_SECONDS } from "./pricing.ts";
import type { Currency } from "./pricing.ts";
import type { Faq } from "./faq.ts";
import { site } from "./site.ts";

/**
 * Pages for businesses in and around Cirebon. The studio has its address in Bekasi (bekasi.ts)
 * and meets clients in Cirebon by appointment.
 * Each page answers its own question and holds advice that stands nowhere else on the site.
 * Do not add a page per town with the same text: Google treats those as doorway pages.
 * No clients, office address or local references unless they exist.
 */
type Lang = "en" | "id";

export const LOCAL_ROOT = "/cirebon";

/** ISO date of the last real change to these pages, for the sitemap. */
export const LOCAL_UPDATED = "2027-01-02";

export type LocalPage = {
  /** Empty for the overview at /cirebon. */
  slug: string;
  /** The price block: the three packages, or the packages of one service. */
  prices: "bundles" | "websites" | "ai-chatbots" | "data-dashboards" | "promo-videos";
  /** The service the page is about, for structured data. The overview covers all of them. */
  service?: string;
  /** Concept projects shown on the page. */
  work: string[];
  /** Places served, for structured data. */
  areas: string[];
};

export type LocalText = {
  title: string;
  /** May hold {from}, the lowest price on the page. */
  description: string;
  crumb: string;
  /** One line for the cards that link here. */
  card: string;
  headline: { lead: string; em: string };
  intro: string;
  uses: { label: string; title: string; sub: string; items: { title: string; text: string }[] };
  guide: { label: string; title: string; sub: string; items: string[] };
  /** What others publish for the same work, next to ours. Re-check the sources before changing the date in `note`. */
  market?: { label: string; title: string; sub: string; columns: { what: string; others: string; ours: string }; rows: { what: string; others: string; ours: string }[]; note: string };
  workTitle: string;
  workSub: string;
  faqs: Faq[];
};

const CIREBON = ["Kota Cirebon", "Kabupaten Cirebon"];

export const localPages: LocalPage[] = [
  { slug: "", prices: "bundles", work: ["dulang-laras", "sigap-wa", "laris-board"], areas: [...CIREBON, "Kabupaten Kuningan", "Kabupaten Indramayu", "Kabupaten Majalengka"] },
  { slug: "jasa-pembuatan-website", prices: "websites", service: "websites", work: ["adfa-cafe", "adfa-kos", "arka-motor-gallery"], areas: CIREBON },
  { slug: "chatbot-whatsapp", prices: "ai-chatbots", service: "ai-chatbots", work: ["sigap-wa", "tepi-kala", "tutur"], areas: CIREBON },
  { slug: "aplikasi-dashboard-otomasi", prices: "data-dashboards", service: "data-dashboards", work: ["laris-board", "ketuk-pos", "tepat-shift"], areas: CIREBON },
  { slug: "video-promosi", prices: "promo-videos", service: "promo-videos", work: [], areas: CIREBON },
  { slug: "kuningan-indramayu-majalengka", prices: "bundles", work: ["dwara-properti", "takar", "kafilah-zamrud"], areas: ["Kabupaten Kuningan", "Kabupaten Indramayu", "Kabupaten Majalengka"] },
];

export const localPath = (slug: string) => (slug ? `${LOCAL_ROOT}/${slug}` : LOCAL_ROOT);

const id: Record<string, LocalText> = {
  "": {
    title: "Web Developer Cirebon: Website, Chatbot AI & Dashboard",
    description: "Web developer untuk usaha di Cirebon: website, chatbot WhatsApp, dashboard, dan AI Content. Harga tertera mulai {from}, bisa bertemu langsung.",
    crumb: "Cirebon",
    card: "Semua layanan kami untuk usaha di Cirebon, dan cara bertemu langsung.",
    headline: { lead: "Web developer di Cirebon,", em: "dengan harga yang terbuka." },
    intro: `${site.name} adalah studio digital dua orang yang melayani usaha di Cirebon. Kami mengerjakan website, chatbot AI, data analytics & dashboard, workflow optimization, dan AI Content (video dan postingan feed). Anda bisa bertemu di Cirebon dengan orang yang mengerjakannya, dengan janji, melihat harganya sebelum bertanya, dan mencoba demonya sekarang juga.`,
    uses: {
      label: "Untuk siapa",
      title: "Dibuat untuk cara usaha Cirebon berjalan.",
      sub: "Beberapa contoh pekerjaan yang masuk akal untuk usaha di sini. Usaha Anda tidak ada di daftar? Ceritakan saja, kami jawab dengan jujur apakah ini sepadan.",
      items: [
        { title: "Batik dan oleh-oleh", text: "Katalog motif yang bisa dibagikan sebagai link, lengkap dengan ukuran, bahan, dan stok. Pembeli dari luar kota memilih dulu, lalu memesan lewat WhatsApp." },
        { title: "Rotan dan mebel", text: "Company profile dua bahasa untuk pembeli luar negeri: kapasitas produksi, foto workshop, spesifikasi, dan formulir permintaan penawaran." },
        { title: "Kuliner dan katering", text: "Menu yang selalu terbaru, lokasi cabang, pemesanan untuk acara, dan chatbot yang menjawab jam buka saat dapur sedang sibuk." },
        { title: "Kos, properti, dan penginapan", text: "Foto kamar, harga, dan ketersediaan di satu halaman, supaya calon penyewa datang survei dengan informasi yang sudah lengkap." },
        { title: "Klinik, sekolah, dan kantor jasa", text: "Halaman yang menjelaskan layanan, jadwal, dan syarat dengan jelas, sehingga telepon yang masuk adalah pertanyaan yang memang perlu dijawab orang." },
        { title: "Toko dan distributor", text: "Dashboard penjualan dan stok dari file Excel yang sudah ada, serta rekap harian yang terkirim sendiri ke HP pemilik." },
      ],
    },
    guide: {
      label: "Kerja bareng",
      title: "Dekat kalau perlu, online kalau lebih praktis.",
      sub: "Tidak ada kunjungan sales. Yang datang adalah pendiri yang mengerjakan proyek Anda.",
      items: [
        "Mulai dari WhatsApp. Ceritakan usahanya, dan kami balas dalam satu hari kerja.",
        "Untuk usaha di Cirebon, kita bisa bertemu langsung dengan janji, di tempat usaha Anda atau tempat lain yang disepakati.",
        "Anda menerima blueprint tertulis: scope, harga, dan tanggal selesai. Belum ada kewajiban apa pun sampai tahap ini.",
        "Selama pengerjaan, Anda melihat perkembangannya lewat link preview pribadi dan meminta revisi dari HP.",
        "Domain, hosting, dan data dibuka atas nama Anda sejak hari pertama, jadi usaha Anda tidak bergantung pada kami.",
      ],
    },
    workTitle: "Bukti yang bisa Anda buka sendiri.",
    workSub: "Kami studio baru, jadi yang kami tunjukkan adalah proyek konsep: demo yang benar-benar berjalan, dibuat untuk bisnis fiktif yang mirip dengan usaha di sini.",
    faqs: [
      { q: `Apakah ${site.name} bisa ditemui di Cirebon?`, a: "Alamat studio kami di Bekasi. Di Cirebon kami bertemu klien langsung dengan janji, di tempat usaha Anda atau tempat lain yang disepakati, dan jadwalnya diatur lewat WhatsApp. Tidak ada kantor untuk kunjungan tanpa janji." },
      { q: "Berapa biaya jasa web developer di Cirebon?", a: `Setiap studio berbeda, dan banyak yang baru menyebut harga setelah Anda bertanya. Harga kami tertera di halaman ini. Harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama, setelah itu harga normal yang berlaku. Domain dan hosting ditagih sesuai biaya asli, tanpa markup.` },
      { q: "Apakah kalian software house atau digital agency?", a: "Di antara keduanya. Seperti software house, kami menulis sendiri website, chatbot, dan dashboard-nya. Seperti digital agency, kami juga memikirkan teks, tampilan, dan konten postingannya, dan bisa mengurus akun media sosial Anda setiap hari. Yang tidak kami kerjakan adalah mengelola iklan berbayar." },
      { q: "Usaha saya masih kecil. Apakah cocok?", a: "Cocok, dan sering kali justru paling terasa manfaatnya. Satu landing page yang jelas dengan tombol WhatsApp sudah cukup untuk memulai. Kalau menurut kami Anda belum membutuhkannya, kami akan mengatakannya." },
      { q: "Apakah melayani di luar Cirebon?", a: "Ya. Di Kuningan, Indramayu, dan Majalengka kami juga bisa bertemu dengan janji, begitu pula di Bekasi dan sekitarnya. Untuk kota lain di Indonesia dan luar negeri, semuanya berjalan online." },
    ],
  },
  "jasa-pembuatan-website": {
    title: "Jasa Pembuatan Website Cirebon, Mulai {from}",
    description: "Jasa web Cirebon untuk UMKM dan perusahaan: landing page, company profile, katalog. Bandingkan kisaran harganya, mulai {from}, tayang 3–5 hari kerja.",
    crumb: "Jasa pembuatan website",
    card: "Landing page, company profile, dan katalog, beserta cara membandingkan penawaran.",
    headline: { lead: "Jasa pembuatan website di Cirebon,", em: "tanpa harga yang disembunyikan." },
    intro: "Landing page, company profile, dan katalog produk yang didesain khusus untuk usaha Anda, cepat dibuka di HP, dan tersambung ke WhatsApp. Harganya tertera, dikunci tertulis, dan hasilnya sepenuhnya milik Anda.",
    uses: {
      label: "Jenis website",
      title: "Mulai dari yang benar-benar dibutuhkan.",
      sub: "Website yang lebih besar belum tentu lebih berguna. Ini cara kami biasanya menyarankannya.",
      items: [
        { title: "Landing page", text: "Satu halaman untuk satu tujuan: promo, cabang baru, atau satu layanan. Pilihan pertama untuk UMKM yang selama ini hanya punya Instagram." },
        { title: "Company profile", text: "Beberapa halaman tentang usaha, layanan, dan legalitas. Untuk kontraktor, distributor, dan pemasok yang diminta mengirim profil sebelum tender atau kerja sama." },
        { title: "Katalog produk", text: "Produk dengan foto, ukuran, dan harga yang bisa dibagikan satu per satu. Pas untuk batik, mebel rotan, dan oleh-oleh." },
        { title: "Website dengan booking", text: "Pilih jadwal, kamar, atau meja langsung dari HP. Untuk barbershop, kos, klinik, dan tempat makan." },
        { title: "Dua bahasa", text: "Bahasa Indonesia dan Inggris dengan alamat halaman sendiri-sendiri, penting untuk usaha yang mengejar pembeli ekspor." },
        { title: "Bangun ulang website lama", text: "Konten yang masih layak dipindahkan, alamat lama dialihkan, dan posisi di Google dijaga semaksimal mungkin." },
      ],
    },
    guide: {
      label: "Sebelum memilih",
      title: "Enam pertanyaan untuk setiap jasa website.",
      sub: "Berlaku untuk siapa pun yang Anda hubungi, termasuk kami. Jawaban yang kabur biasanya menjadi biaya di kemudian hari.",
      items: [
        "Atas nama siapa domainnya? Kalau bukan nama Anda, Anda bisa kehilangan alamat website saat berpindah vendor. Di kami: atas nama Anda.",
        "Berapa biaya tahun kedua? Harga awal yang murah sering diikuti perpanjangan yang mahal. Mintalah angkanya sekarang.",
        "Apakah saya menerima source code-nya? Tanpa itu, website tidak bisa dilanjutkan orang lain. Di kami: ya, setelah pelunasan.",
        `Berapa kali revisi, dan berapa biaya tambahannya? Di kami: ${REVISIONS.included} putaran dijamin, tambahan {extraRound} per putaran.`,
        `Siapa yang memperbaiki error setelah tayang? Di kami: gratis selama ${FIX_DAYS} hari.`,
        "Bisa saya buka contoh website yang masih hidup dari HP saya? Gambar mockup tidak menunjukkan kecepatan maupun tampilan sebenarnya.",
      ],
    },
    market: {
      label: "Kisaran harga",
      title: "Berapa harga website di Cirebon?",
      sub: "Kami membaca daftar harga empat penyedia jasa website yang punya halaman khusus Cirebon, lalu menaruhnya di samping harga kami.",
      columns: { what: "Yang dibandingkan", others: "Empat penyedia lain", ours: "ADFA STONES" },
      rows: [
        { what: "Paket termurah, tahun pertama", others: "Rp500.000 sampai Rp3.800.000", ours: "{from}, harga launching untuk satu landing page" },
        { what: "Paket di atasnya", others: "Rp2.500.000 sampai Rp5.500.000", ours: "Dihitung per halaman dan fitur di blueprint" },
        { what: "Domain dan hosting", others: "Termasuk di tahun pertama", ours: "Di luar harga, ditagih sesuai biaya asli" },
        { what: "Perpanjangan paket termurah", others: "Rp500.000 sampai Rp1.000.000 per tahun di tiga penyedia, satu tidak mencantumkannya", ours: "Biaya asli domain dan hosting, tanpa paket wajib" },
      ],
      note: "Dibaca dari halaman masing-masing pada 2 Januari 2027 dan bisa berubah. Isi paketnya tidak persis sama: sebagian memakai desain siap pakai dengan beberapa halaman, sedangkan harga kami untuk satu halaman yang didesain khusus.",
    },
    workTitle: "Buka dari HP Anda sekarang.",
    workSub: "Tiga proyek konsep untuk bisnis fiktif: kafe, kos, dan showroom mobil. Semuanya live, jadi Anda bisa menilai kecepatan dan tampilannya sendiri.",
    faqs: [
      { q: "Berapa harga jasa pembuatan website di Cirebon?", a: `Di kami, landing page dimulai dari harga yang tertera di atas untuk ${LAUNCH_CLIENTS} klien pertama. Halaman tambahan, katalog, dua bahasa, atau booking dihitung di blueprint sebelum pekerjaan dimulai. Di luar itu ada biaya domain dan, bila perlu, hosting berbayar.` },
      { q: "Berapa lama sampai website tayang?", a: "Landing page selesai dalam 3 sampai 5 hari kerja setelah blueprint disetujui dan bahannya lengkap. Company profile dan katalog biasanya butuh satu sampai tiga minggu." },
      { q: "Apakah website-nya muncul di Google?", a: "Setiap website kami siapkan supaya bisa ditemukan: judul dan deskripsi yang tepat, sitemap, halaman yang cepat, dan Search Console atas nama Anda. Google sendiri yang menentukan urutannya, jadi kami tidak pernah menjanjikan peringkat satu. Siapa pun yang menjanjikannya patut dipertanyakan." },
      { q: "Saya belum punya foto dan teks. Bagaimana?", a: "Teksnya kami susun dari obrolan setengah jam dengan Anda. Untuk foto, HP dengan cahaya siang yang baik sudah cukup, dan kami kirimkan daftar foto apa saja yang perlu diambil." },
      { q: "Apa bedanya dengan membuat website sendiri memakai template?", a: "Template cocok kalau Anda punya waktu dan kebutuhannya sederhana. Memakai jasa masuk akal ketika website harus cepat tayang, berbeda dari pesaing, dan Anda ingin ada orang yang bertanggung jawab kalau ada yang rusak." },
    ],
  },
  "chatbot-whatsapp": {
    title: "Jasa Chatbot WhatsApp & AI di Cirebon",
    description: "Jasa chatbot WhatsApp dan AI di Cirebon: menjawab harga, stok, dan jam buka 24 jam, mencatat order, lalu meneruskan ke admin. Harga mulai {from}.",
    crumb: "Chatbot WhatsApp",
    card: "Asisten AI yang menjawab pelanggan dan mencatat order, siang dan malam.",
    headline: { lead: "Chatbot WhatsApp untuk usaha di Cirebon", em: "yang chat-nya tidak pernah sepi." },
    intro: "Asisten AI yang menjawab dari daftar harga dan aturan toko Anda sendiri, di website atau WhatsApp. Ia mencatat order, mengaku kalau tidak tahu, dan menyerahkan percakapan ke admin saat memang butuh manusia.",
    uses: {
      label: "Yang dijawab",
      title: "Pertanyaan yang sama, puluhan kali sehari.",
      sub: "Chatbot paling berguna untuk pertanyaan yang jawabannya sudah pasti. Ini contohnya di beberapa jenis usaha.",
      items: [
        { title: "Toko batik dan fashion", text: "Masih ada ukuran L? Berapa ongkir ke Bandung? Asisten mengecek stok, menghitung total, dan menyusun pesanan." },
        { title: "Rumah makan dan katering", text: "Buka sampai jam berapa? Bisa untuk 200 porsi? Asisten menjawab menu dan harga, lalu mencatat tanggal acaranya." },
        { title: "Travel dan rental", text: "Jadwal, harga per rute, dan syarat pemesanan, juga di jam dua pagi ketika calon pelanggan membandingkan." },
        { title: "Klinik dan salon", text: "Jadwal praktik, persiapan sebelum datang, dan pendaftaran. Pertanyaan medis langsung diteruskan ke petugas." },
        { title: "Kos dan properti", text: "Kamar kosong, fasilitas, dan jadwal survei, tanpa mengulang jawaban yang sama ke setiap calon penyewa." },
        { title: "Grosir dan distributor", text: "Pesanan rutin lewat teks atau voice note dirapikan menjadi daftar barang yang siap disiapkan gudang." },
      ],
    },
    guide: {
      label: "Persiapan",
      title: "Yang perlu Anda tahu sebelum memasang.",
      sub: "Bagian yang sering tidak disebutkan di awal.",
      items: [
        "Harga dasar mencakup asisten di website. Nomor WhatsApp dengan otak yang sama adalah upgrade yang dihitung di blueprint.",
        "WhatsApp otomatis yang resmi berjalan lewat WhatsApp Business Platform milik Meta, dan Meta mengenakan biaya per pesan. Perkiraannya kami tulis sebelum Anda setuju.",
        "Hindari bot yang memakai aplikasi WhatsApp tidak resmi. Lebih murah di awal, tetapi nomor usaha Anda bisa diblokir.",
        "Siapkan daftar harga, jam buka, aturan retur, dan 20 pertanyaan yang paling sering masuk. Itu sudah cukup untuk memulai.",
        "Tentukan kapan manusia mengambil alih: komplain, tawar-menawar, dan pesanan besar sebaiknya tetap ditangani orang.",
      ],
    },
    workTitle: "Ajak bicara asistennya.",
    workSub: "Tiga demo untuk bisnis fiktif: toko hijab di WhatsApp, kafe, dan toko sayur yang menerima pesanan lewat voice note. Asisten di pojok layar ini juga buatan kami.",
    faqs: [
      { q: "Apakah chatbot bisa memakai bahasa sehari-hari?", a: "Bisa. Asisten memahami bahasa Indonesia santai, singkatan, dan salah ketik. Untuk campuran bahasa daerah seperti bahasa Cirebon, kami uji dulu dengan contoh chat Anda, karena hasilnya tidak selalu sama." },
      { q: "Berapa biaya chatbot WhatsApp per bulan?", a: "Kami tidak mewajibkan langganan. Yang berjalan setiap bulan adalah pemakaian model AI dan biaya pesan WhatsApp dari Meta, tergantung jumlah chat Anda. Keduanya ditagih sesuai biaya asli dan diperkirakan di blueprint." },
      { q: "Apakah nomor WhatsApp yang sekarang bisa dipakai?", a: "Tergantung cara nomor itu dipakai saat ini. Kami cek bersama Anda, lalu memilih antara menyambungkan nomor lama atau memakai nomor khusus untuk bot." },
      { q: "Bagaimana kalau jawabannya salah?", a: `Asisten hanya menjawab dari bahan yang Anda setujui dan diminta mengaku kalau tidak tahu. Selama ${FIX_DAYS} hari setelah launch, kami membaca percakapannya dan memperbaiki jawaban yang meleset tanpa biaya.` },
    ],
  },
  "aplikasi-dashboard-otomasi": {
    title: "Software House Cirebon: Aplikasi Web, Dashboard & Otomasi",
    description: "Jasa software di Cirebon untuk dashboard penjualan, aplikasi web internal, dan otomasi laporan dari Excel atau Google Sheets. Harga mulai {from}.",
    crumb: "Aplikasi, dashboard, otomasi",
    card: "Dashboard penjualan, aplikasi web internal, dan laporan yang berjalan sendiri.",
    headline: { lead: "Software untuk usaha di Cirebon", em: "yang sudah kewalahan dengan Excel." },
    intro: "Dashboard, aplikasi web internal, dan otomasi yang dibangun di atas cara kerja yang sudah ada. Tim Anda tetap mencatat seperti biasa, sementara laporan, rekap, dan peringatan stok tersusun sendiri.",
    uses: {
      label: "Yang dibangun",
      title: "Pekerjaan kecil yang memakan satu hari.",
      sub: "Kami mulai dari satu masalah yang paling mengganggu, bukan dari sistem besar yang baru selesai tahun depan.",
      items: [
        { title: "Dashboard penjualan", text: "Omzet, produk terlaris, dan margin dari semua cabang dan marketplace di satu layar HP." },
        { title: "Stok dan bahan baku", text: "Peringatan sebelum barang habis, dan perkiraan kebutuhan minggu depan untuk dapur atau workshop." },
        { title: "Rekap order", text: "Pesanan dari chat, formulir, dan marketplace terkumpul di satu tabel, siap dikerjakan bagian produksi." },
        { title: "Invoice dan surat jalan", text: "Dokumen dibuat dari data yang sudah diketik, diberi nomor berurutan, dan tersimpan sebagai PDF." },
        { title: "Absensi dan shift", text: "Jadwal, kehadiran, dan rekap jam kerja yang siap dipakai saat menghitung gaji." },
        { title: "Laporan otomatis", text: "Angka kemarin sudah ada di HP pemilik sebelum toko buka, tanpa ada yang perlu lembur." },
      ],
    },
    guide: {
      label: "Beli atau buat",
      title: "Excel, aplikasi jadi, atau dibuatkan?",
      sub: "Membuat software tidak selalu jawabannya. Ini patokan yang kami pakai sendiri.",
      items: [
        "Tetap di Excel kalau hanya satu orang yang mengisi dan laporannya dibutuhkan sebulan sekali.",
        "Pakai aplikasi jadi kalau kebutuhannya umum, seperti kasir standar atau pembukuan dasar. Lebih murah dan sudah teruji.",
        "Tambahkan otomasi kalau aplikasinya sudah cocok, tetapi ada orang yang setiap hari menyalin data dari satu tempat ke tempat lain.",
        "Buat dashboard kalau datanya sudah ada di beberapa tempat dan tidak ada yang sempat menyatukannya.",
        "Buat aplikasi sendiri kalau cara kerja Anda memang berbeda dan aplikasi jadi memaksa tim mengubahnya.",
      ],
    },
    workTitle: "Klik, isi, dan lihat hasilnya.",
    workSub: "Tiga proyek konsep untuk bisnis fiktif: dashboard penjualan, kasir kafe, serta absensi dan gaji toko roti. Semuanya bisa dicoba tanpa mendaftar.",
    faqs: [
      { q: "Apakah kalian membuat aplikasi Android dan iOS?", a: "Yang kami kerjakan adalah aplikasi web: dibuka lewat browser di HP maupun laptop, tanpa mengunduh dari Play Store atau App Store. Untuk kebutuhan internal, cara ini lebih cepat dibuat dan semua orang selalu memakai versi terbaru." },
      { q: "Berapa biaya membuat aplikasi atau dashboard?", a: "Dashboard satu sumber data dimulai dari harga yang tertera di atas, dan otomasi satu workflow punya harga sendiri di halaman harga. Aplikasi yang lebih besar dihitung di blueprint per bagian, jadi Anda bisa memulai dari yang paling penting." },
      { q: "Data usaha kami aman?", a: "Data disimpan di akun milik Anda, aksesnya Anda yang mengatur, dan kami tidak menyimpan salinan setelah serah terima kecuali Anda memakai paket perawatan. Perjanjian kerahasiaan bisa ditandatangani sebelum kami melihat datanya." },
      { q: "Bisa datang melihat proses kerja kami dulu?", a: "Bisa. Untuk usaha di Cirebon, melihat langsung cara tim mencatat sering menghemat berhari-hari tanya jawab. Pertemuannya diatur dengan janji lewat WhatsApp." },
    ],
  },
  "video-promosi": {
    title: "Jasa Video Promosi Cirebon: Reels & TikTok dengan AI",
    description: `Jasa video promosi di Cirebon untuk Instagram Reels dan TikTok, dibuat dengan AI dari foto produk Anda. Maksimal ${VIDEO_SECONDS} detik, mulai {from} per video.`,
    crumb: "Video promosi",
    card: "Reels dan TikTok dari foto produk Anda, beserta daftar foto yang perlu diambil.",
    headline: { lead: "Video promosi untuk usaha di Cirebon,", em: "cukup dari foto di HP Anda." },
    intro: `Video vertikal maksimal ${VIDEO_SECONDS} detik untuk Instagram Reels dan TikTok. AI menggerakkan foto dan klip Anda, kami yang menulis naskah, mengarahkan, dan mengeditnya. Biaya AI sudah termasuk. Video ini bagian dari layanan AI Content, yang juga membuat postingan feed biasa.`,
    uses: {
      label: "Ide video",
      title: "Cerita yang sudah ada di tempat Anda.",
      sub: "Video yang ditonton sampai habis biasanya memperlihatkan proses, bukan hanya produk jadi.",
      items: [
        { title: "Batik, dari canting ke lemari", text: "Titik malam pertama, warna yang muncul, lalu kain yang dipakai. Tiga foto sudah cukup untuk satu cerita." },
        { title: "Dapur yang sedang ramai", text: "Uap, bumbu, dan piring yang disajikan. Ditutup dengan lokasi dan jam buka." },
        { title: "Rotan menjadi kursi", text: "Dari batang rotan sampai ruang tamu, untuk pembeli yang ingin tahu siapa pembuatnya." },
        { title: "Tur kamar atau rumah", text: "Pintu terbuka, kamera masuk, harga muncul. Orang datang survei karena sudah tahu isinya." },
        { title: "Sebelum dan sesudah", text: "Salon, bengkel, renovasi, dan laundry sepatu: hasilnya langsung terbukti dalam dua detik." },
        { title: "Pembukaan dan promo", text: "Satu video untuk cabang baru, menu baru, atau diskon akhir pekan, siap sebelum tanggalnya." },
      ],
    },
    guide: {
      label: "Bahan video",
      title: "Lima foto yang perlu Anda ambil.",
      sub: "Pakai HP, matikan flash, dan ambil di dekat jendela pada siang hari.",
      items: [
        "Bagian depan tempat usaha, tegak lurus, tanpa kendaraan yang menutupi papan nama.",
        "Satu produk andalan dari dekat, sampai teksturnya terlihat.",
        "Tangan yang sedang bekerja: mencanting, memasak, menganyam, atau menyetrika.",
        "Produk yang sedang dipakai atau dinikmati orang, dengan izin orangnya.",
        "Satu foto posisi tegak dengan ruang kosong di bagian atas, untuk gambar cover dan judul.",
      ],
    },
    workTitle: "",
    workSub: "",
    faqs: [
      { q: "Berapa harga jasa video promosi di Cirebon?", a: `Di kami, harga per video dan paket ${VIDEO.monthly.videos} video per bulan tertera di atas, sudah termasuk biaya AI, naskah, edit, caption, dan gambar cover. Model AI premium ada biaya tambahannya, dan Anda melihat harganya sebelum setuju.` },
      { q: "Bisa syuting langsung di tempat kami?", a: "Bisa sebagai upgrade dengan jadwal yang disepakati. Harganya, termasuk perjalanan ke Cirebon, ditulis di blueprint. Banyak video tidak membutuhkannya, jadi mulailah dari foto yang sudah ada." },
      { q: "Apakah kalian juga mengurus digital marketing?", a: "Kami membuat bahannya: video, landing page tujuan penonton, dan chatbot yang membalas mereka. Kalau akun Anda perlu diisi setiap hari, itu layanan Social media handling. Iklan berbayar tetap Anda jalankan dari akun sendiri, supaya pengikut dan datanya milik Anda." },
      { q: "Apakah penonton tahu videonya dibuat dengan AI?", a: "Instagram dan TikTok meminta label AI untuk video AI yang terlihat realistis, dan kami memberi tahu kapan video Anda membutuhkannya. Produk Anda tidak kami ubah, supaya pembeli menerima barang yang sama dengan yang mereka lihat." },
    ],
  },
  "kuningan-indramayu-majalengka": {
    title: "Jasa Pembuatan Website Kuningan, Indramayu & Majalengka",
    description: "Jasa pembuatan website, chatbot, dan dashboard untuk usaha di Kuningan, Indramayu, dan Majalengka. Bisa bertemu dengan janji, harga paket mulai {from}.",
    crumb: "Kuningan, Indramayu, Majalengka",
    card: "Untuk usaha di tiga kabupaten tetangga, dengan contoh kebutuhan masing-masing.",
    headline: { lead: "Website untuk usaha di Kuningan, Indramayu,", em: "dan Majalengka." },
    intro: "Kami bisa bertemu di Cirebon atau di tempat Anda dengan janji, saat memang diperlukan. Selebihnya, proyek berjalan lewat WhatsApp dan link preview, dengan harga yang sama seperti untuk usaha di Cirebon.",
    uses: {
      label: "Tiga daerah",
      title: "Kebutuhannya tidak sama, jadi sarannya juga berbeda.",
      sub: "Titik awal yang biasanya kami sarankan, berdasarkan jenis usaha yang banyak ditemui di masing-masing daerah.",
      items: [
        { title: "Kuningan: penginapan dan wisata", text: "Tamu memesan dari luar kota, jadi foto kamar, harga akhir pekan, dan petunjuk arah harus jelas sebelum mereka berangkat. Mulailah dari website dengan permintaan booking lewat WhatsApp." },
        { title: "Kuningan: kuliner dan oleh-oleh", text: "Pembeli singgah sebentar dan ingin memesan lagi dari rumah. Katalog yang bisa dibagikan sebagai link lebih berguna daripada brosur." },
        { title: "Indramayu: hasil laut dan pertanian", text: "Harga dan stok berubah setiap hari. Daftar harga yang mudah diperbarui dan chatbot yang membacanya menghemat banyak telepon." },
        { title: "Indramayu: jasa dan pemasok industri", text: "Calon mitra memeriksa profil usaha sebelum menghubungi. Company profile dengan layanan, pengalaman, dan dokumen legal menjawabnya." },
        { title: "Majalengka: genteng dan bahan bangunan", text: "Pembeli proyek membutuhkan ukuran, kebutuhan per meter persegi, dan ongkos kirim. Kalkulator sederhana di website bisa menjawab ketiganya." },
        { title: "Majalengka: usaha yang sedang tumbuh", text: "Cabang dan karyawan bertambah, sedangkan catatannya masih di buku. Dashboard dan rekap otomatis menjaga pemilik tetap tahu angkanya." },
      ],
    },
    guide: {
      label: "Jarak",
      title: "Bagaimana kalau tidak satu kota?",
      sub: "Hampir semua langkah berjalan online. Pertemuan hanya dilakukan kalau memang menghemat waktu Anda.",
      items: [
        "Obrolan pertama lewat WhatsApp atau telepon, sekitar setengah jam.",
        "Foto dan dokumen dikirim lewat WhatsApp atau Google Drive. Kami kirimkan daftarnya supaya tidak bolak-balik.",
        "Kunjungan dengan janji masuk akal untuk proyek yang mengubah cara kerja tim, seperti dashboard stok atau otomasi. Kalau ada biaya perjalanan, angkanya ditulis di blueprint.",
        "Serah terima dilakukan lewat video call yang bisa direkam, ditambah panduan tertulis singkat.",
      ],
    },
    workTitle: "Yang bisa Anda coba dari mana saja.",
    workSub: "Tiga proyek konsep untuk bisnis fiktif: agen properti, dapur yang memprediksi stok bahan, dan travel umrah.",
    faqs: [
      { q: "Apakah harganya berbeda dengan Cirebon?", a: "Tidak. Harga paket dan layanan sama untuk semua daerah. Yang bisa bertambah hanya biaya perjalanan kalau Anda meminta kunjungan, dan itu ditulis di blueprint sebelum Anda setuju." },
      { q: "Apakah kalian punya kantor di Kuningan, Indramayu, atau Majalengka?", a: "Tidak. Alamat studio kami di Bekasi, dan pertemuan di daerah ini diatur dengan janji. Kami lebih suka mengatakannya sejak awal daripada menampilkan alamat yang tidak ada." },
      { q: "Usaha saya belum ada di Google Maps. Bisa sekalian?", a: "Bisa, sebagai upgrade dari paket website. Kami bantu menyiapkan Google Business Profile atas nama Anda; verifikasinya tetap Anda yang melakukan karena Google meminta bukti dari pemilik usaha." },
      { q: "Bagaimana kalau internet di tempat saya lambat?", a: "Justru itu alasan kami menjaga website tetap ringan: gambar diperkecil tanpa terlihat pecah, dan tidak ada plugin yang ikut dimuat padahal tidak dipakai." },
    ],
  },
};

const en: Record<string, LocalText> = {
  "": {
    title: "Web Developer in Cirebon: Websites, AI Chatbots & Dashboards",
    description: "A web developer for businesses in Cirebon: websites, WhatsApp chatbots, dashboards and AI content. Published prices from {from}, meetings in person.",
    crumb: "Cirebon",
    card: "Everything we do for businesses in Cirebon, and how to meet us.",
    headline: { lead: "A web developer in Cirebon", em: "with prices in the open." },
    intro: `${site.name} is a two-person digital studio that works for businesses in Cirebon, West Java. We do websites, AI chatbots, data analytics & dashboards, workflow optimization and AI Content (videos and feed posts). You can meet the people who do the work in Cirebon by appointment, see the price before you ask, and try the demos right now.`,
    uses: {
      label: "Who it is for",
      title: "Built around how Cirebon does business.",
      sub: "A few examples that make sense here. Not on the list? Tell us what you do, and we will say honestly whether it is worth it.",
      items: [
        { title: "Batik and souvenirs", text: "A catalogue of patterns you can share as a link, with sizes, fabrics and stock. Buyers from other cities choose first, then order on WhatsApp." },
        { title: "Rattan and furniture", text: "A company profile in two languages for overseas buyers: production capacity, workshop photos, specifications and a quote request form." },
        { title: "Food and catering", text: "A menu that is always current, branch locations, event orders, and a chatbot that answers opening hours while the kitchen is busy." },
        { title: "Boarding houses, property and stays", text: "Room photos, prices and availability on one page, so people come to view with their questions already answered." },
        { title: "Clinics, schools and offices", text: "Pages that explain services, schedules and requirements clearly, so the calls you do get are the ones that need a person." },
        { title: "Shops and distributors", text: "A sales and stock dashboard from the Excel files you already keep, and a daily recap that sends itself to the owner's phone." },
      ],
    },
    guide: {
      label: "Working together",
      title: "In person when it helps, online when it is easier.",
      sub: "No sales visits. The person who shows up is a founder who works on your project.",
      items: [
        "Start on WhatsApp. Tell us about the business and we reply within one working day.",
        "For businesses in Cirebon we can meet in person by appointment, at your place or anywhere we agree on.",
        "You receive a written blueprint: scope, price and delivery date. Nothing is binding up to this point.",
        "While we build, you follow progress on a private preview link and ask for changes from your phone.",
        "Domain, hosting and data are opened in your name from the first day, so your business never depends on us.",
      ],
    },
    workTitle: "Try it before you trust it.",
    workSub: "We are a new studio, so what we show are concept projects: working demos built for fictional businesses that resemble the ones here.",
    faqs: [
      { q: `Can I meet ${site.name} in Cirebon?`, a: "The studio's address is in Bekasi. In Cirebon we meet clients in person by appointment, at your place or anywhere we agree on, arranged on WhatsApp. There is no walk-in office." },
      { q: "What does a web developer in Cirebon cost?", a: `Every studio is different, and many only name a price once you ask. Ours is on this page. The launch price is for our first ${LAUNCH_CLIENTS} clients; after that the regular price applies. Domain and hosting are billed at cost, with no markup.` },
      { q: "Are you a software house or a digital agency?", a: "Somewhere in between. Like a software house, we write the websites, chatbots and dashboards ourselves. Like a digital agency, we also think about the words, the look and the content you post, and we can run your social media accounts day by day. What we do not do is manage paid ads." },
      { q: "My business is small. Is this for me?", a: "Yes, and small businesses often feel the difference most. One clear landing page with a WhatsApp button is enough to start. If we think you do not need it yet, we will say so." },
      { q: "Do you work outside Cirebon?", a: "Yes. We can also meet by appointment in Kuningan, Indramayu and Majalengka, and in and around Bekasi. For the rest of Indonesia and abroad, everything runs online." },
    ],
  },
  "jasa-pembuatan-website": {
    title: "Website Design in Cirebon, from {from}",
    description: "Website design in Cirebon for small businesses and companies: landing pages, company profiles, catalogues. Launch price from {from}, live in 3–5 working days.",
    crumb: "Website design",
    card: "Landing pages, company profiles and catalogues, and how to compare quotes.",
    headline: { lead: "Website design in Cirebon", em: "with nothing hidden in the price." },
    intro: "Landing pages, company profiles and product catalogues designed for your business, quick to open on a phone and connected to WhatsApp. The price is published, fixed in writing, and the result is entirely yours.",
    uses: {
      label: "Kinds of website",
      title: "Start with what you actually need.",
      sub: "A bigger website is not always a more useful one. This is how we usually advise.",
      items: [
        { title: "Landing page", text: "One page for one goal: an offer, a new branch or a single service. The first choice for a business that only has Instagram so far." },
        { title: "Company profile", text: "Several pages about the business, its services and its registration. For contractors, distributors and suppliers who are asked for a profile before a tender." },
        { title: "Product catalogue", text: "Products with photos, sizes and prices that can be shared one by one. A good fit for batik, rattan furniture and souvenirs." },
        { title: "Website with booking", text: "Pick a time, a room or a table from a phone. For barbershops, boarding houses, clinics and restaurants." },
        { title: "Two languages", text: "Indonesian and English, each with its own page address. It matters when you are after export buyers." },
        { title: "Rebuild of an old website", text: "Content worth keeping is moved, old addresses are redirected, and your place on Google is protected as well as possible." },
      ],
    },
    guide: {
      label: "Before you choose",
      title: "Six questions for any web designer.",
      sub: "They apply to everyone you contact, us included. A vague answer usually turns into a bill later.",
      items: [
        "Whose name is the domain in? If it is not yours, you can lose your address when you change vendors. With us: yours.",
        "What does year two cost? A low first price is often followed by an expensive renewal. Ask for the figure now.",
        "Do I get the source code? Without it nobody else can continue the website. With us: yes, after the final payment.",
        `How many revisions, and what does an extra one cost? With us: ${REVISIONS.included} rounds guaranteed, {extraRound} for each extra round.`,
        `Who fixes errors after launch? With us: free for ${FIX_DAYS} days.`,
        "Can I open a live example on my own phone? A mockup picture shows neither the speed nor the real look.",
      ],
    },
    market: {
      label: "Price range",
      title: "What does a website cost in Cirebon?",
      sub: "We read the price lists of four web design providers with a page for Cirebon and put them next to ours.",
      columns: { what: "Compared", others: "Four other providers", ours: "ADFA STONES" },
      rows: [
        { what: "Cheapest package, first year", others: "Rp500,000 to Rp3,800,000", ours: "{from}, launch price for one landing page" },
        { what: "The package above it", others: "Rp2,500,000 to Rp5,500,000", ours: "Priced per page and feature in the blueprint" },
        { what: "Domain and hosting", others: "Included in the first year", ours: "Not included, billed at cost" },
        { what: "Renewal of the cheapest package", others: "Rp500,000 to Rp1,000,000 a year at three providers, one does not list it", ours: "The actual domain and hosting cost, no compulsory plan" },
      ],
      note: "Read from each provider's page on 2 January 2027, and subject to change. The packages are not identical: some use a ready-made design with several pages, while our price is for one page designed for you.",
    },
    workTitle: "Open them on your phone.",
    workSub: "Three concept projects for fictional businesses: a cafe, a boarding house and a car showroom. All live, so you can judge speed and looks yourself.",
    faqs: [
      { q: "How much does a website cost in Cirebon?", a: `With us, a landing page starts at the price shown above for the first ${LAUNCH_CLIENTS} clients. Extra pages, a catalogue, a second language or booking are priced in the blueprint before work starts. On top of that come the domain and, if needed, paid hosting.` },
      { q: "How long until the website is live?", a: "A landing page takes 3 to 5 working days once the blueprint is approved and the material is complete. Company profiles and catalogues usually take one to three weeks." },
      { q: "Will the website show up on Google?", a: "We prepare every website to be found: proper titles and descriptions, a sitemap, fast pages and Search Console in your name. Google decides the order, so we never promise first place. Be careful with anyone who does." },
      { q: "I have no photos or text yet. What now?", a: "We write the text from a half-hour talk with you. For photos, a phone and good daylight are enough, and we send a list of what to take." },
      { q: "How is this different from using a template myself?", a: "A template is fine when you have the time and simple needs. Hiring someone makes sense when the site has to be live soon, look different from competitors, and have a person responsible when something breaks." },
    ],
  },
  "chatbot-whatsapp": {
    title: "WhatsApp & AI Chatbots in Cirebon",
    description: "WhatsApp and AI chatbots for businesses in Cirebon: answers on prices, stock and opening hours day and night, orders noted, handover to staff. From {from}.",
    crumb: "WhatsApp chatbots",
    card: "An AI assistant that answers customers and notes orders, day and night.",
    headline: { lead: "WhatsApp chatbots for Cirebon businesses", em: "whose inbox never goes quiet." },
    intro: "An AI assistant that answers from your own price list and shop rules, on your website or WhatsApp. It notes orders, admits when it does not know, and hands over to your staff when a person is needed.",
    uses: {
      label: "What it answers",
      title: "The same questions, dozens of times a day.",
      sub: "A chatbot is most useful for questions with a fixed answer. Some examples by kind of business.",
      items: [
        { title: "Batik and fashion shops", text: "Do you still have an L? What is shipping to Bandung? The assistant checks stock, adds up the total and prepares the order." },
        { title: "Restaurants and catering", text: "How late are you open? Can you do 200 portions? It answers menu and prices, then notes the date of the event." },
        { title: "Travel and rental", text: "Schedules, prices per route and booking terms, also at two in the morning when people compare." },
        { title: "Clinics and salons", text: "Opening times, how to prepare and how to register. Medical questions go straight to staff." },
        { title: "Boarding houses and property", text: "Vacant rooms, facilities and viewing times, without repeating the same answer to every prospect." },
        { title: "Wholesale and distribution", text: "Regular orders by text or voice note become a tidy list of goods the warehouse can prepare." },
      ],
    },
    guide: {
      label: "Preparation",
      title: "What to know before you install one.",
      sub: "The parts that are often left out at the start.",
      items: [
        "The base price covers an assistant on your website. A WhatsApp number with the same brain is an upgrade, priced in the blueprint.",
        "Official WhatsApp automation runs on Meta's WhatsApp Business Platform, and Meta charges per message. You see the estimate before you agree.",
        "Avoid bots that rely on unofficial WhatsApp apps. They are cheaper at first, but your business number can be blocked.",
        "Prepare your price list, opening hours, return policy and the 20 questions you hear most. That is enough to begin.",
        "Decide when a person takes over: complaints, haggling and large orders are better handled by people.",
      ],
    },
    workTitle: "Talk to the assistants.",
    workSub: "Three demos for fictional businesses: a hijab shop on WhatsApp, a cafe, and a grocer who takes orders by voice note. The assistant in the corner of this screen is ours too.",
    faqs: [
      { q: "Does the chatbot understand everyday Indonesian?", a: "Yes. It handles casual Indonesian, abbreviations and typos. For a mix with regional languages such as Cirebonese we test with your own chats first, because results vary." },
      { q: "What does a WhatsApp chatbot cost per month?", a: "We require no subscription. What runs monthly is the use of the AI model and Meta's message charges, depending on how many chats you get. Both are billed at cost and estimated in the blueprint." },
      { q: "Can I keep my current WhatsApp number?", a: "It depends on how the number is used today. We check it with you, then either connect the existing number or set up one for the bot." },
      { q: "What if an answer is wrong?", a: `The assistant only answers from material you approved and is told to admit when it does not know. For ${FIX_DAYS} days after launch we read the conversations and correct answers that miss, free of charge.` },
    ],
  },
  "aplikasi-dashboard-otomasi": {
    title: "Software House in Cirebon: Web Apps, Dashboards & Automation",
    description: "Software for businesses in Cirebon: sales dashboards, internal web apps and automated reports from Excel or Google Sheets. Published prices from {from}.",
    crumb: "Apps, dashboards, automation",
    card: "Sales dashboards, internal web apps and reports that run themselves.",
    headline: { lead: "Software for Cirebon businesses", em: "that have outgrown Excel." },
    intro: "Dashboards, internal web apps and automations built on top of the way you already work. Your team keeps recording things as usual, while reports, recaps and stock alerts take care of themselves.",
    uses: {
      label: "What we build",
      title: "The small jobs that eat a whole day.",
      sub: "We start with the one problem that hurts most, not with a big system that is finished next year.",
      items: [
        { title: "Sales dashboard", text: "Revenue, best sellers and margin from every branch and marketplace on one phone screen." },
        { title: "Stock and materials", text: "A warning before things run out, and an estimate of next week's needs for a kitchen or workshop." },
        { title: "Order recap", text: "Orders from chat, forms and marketplaces gathered in one table, ready for production." },
        { title: "Invoices and delivery notes", text: "Documents made from data that was typed once, numbered in order and stored as PDF." },
        { title: "Attendance and shifts", text: "Schedules, attendance and hours worked, ready when it is time to calculate pay." },
        { title: "Automatic reports", text: "Yesterday's figures are on the owner's phone before the shop opens, and nobody stayed late for it." },
      ],
    },
    guide: {
      label: "Buy or build",
      title: "Excel, an existing app, or custom?",
      sub: "Building software is not always the answer. These are the rules we use ourselves.",
      items: [
        "Stay with Excel when one person fills it in and the report is needed once a month.",
        "Use an existing app for common needs, such as a standard till or basic bookkeeping. It is cheaper and already proven.",
        "Add automation when the apps fit, but someone copies data from one place to another every day.",
        "Build a dashboard when the data already exists in several places and nobody has time to bring it together.",
        "Build your own app when you really work differently and existing apps force the team to change.",
      ],
    },
    workTitle: "Click, type and see what happens.",
    workSub: "Three concept projects for fictional businesses: a sales dashboard, a cafe till, and attendance and payroll for a bakery. No sign-up needed.",
    faqs: [
      { q: "Do you make Android and iOS apps?", a: "What we build are web apps: they open in the browser on a phone or laptop, with nothing to download from a store. For internal use this is faster to build, and everyone always has the latest version." },
      { q: "What does an app or a dashboard cost?", a: "A dashboard with one data source starts at the price shown above, and a single automated workflow has its own price on the pricing page. Larger apps are priced in the blueprint part by part, so you can start with what matters most." },
      { q: "Is our business data safe?", a: "Data is stored in your own accounts, you control who has access, and we keep no copy after handover unless you take a care plan. A confidentiality agreement can be signed before we see any data." },
      { q: "Can you come and see how we work first?", a: "Yes. For businesses in Cirebon, watching how the team records things often saves days of questions. We arrange it by appointment on WhatsApp." },
    ],
  },
  "video-promosi": {
    title: "Promo Videos in Cirebon: Reels & TikTok made with AI",
    description: `Promo videos in Cirebon for Instagram Reels and TikTok, made with AI from your product photos. Up to ${VIDEO_SECONDS} seconds, from {from} per video.`,
    crumb: "Promo videos",
    card: "Reels and TikToks from your product photos, with a list of shots to take.",
    headline: { lead: "Promo videos for Cirebon businesses,", em: "made from photos on your phone." },
    intro: `Vertical videos of up to ${VIDEO_SECONDS} seconds for Instagram Reels and TikTok. AI sets your photos and clips in motion; we write, direct and edit. The AI cost is included. These videos are part of our AI Content service, which also makes regular posts for your feed.`,
    uses: {
      label: "Video ideas",
      title: "Stories that are already in your workshop.",
      sub: "Videos that get watched to the end usually show how something is made, not only the finished product.",
      items: [
        { title: "Batik, from canting to wardrobe", text: "The first drop of wax, the colour appearing, then the cloth being worn. Three photos are enough for one story." },
        { title: "A kitchen at full speed", text: "Steam, spices and plates going out. It ends with your address and opening hours." },
        { title: "Rattan becomes a chair", text: "From raw cane to a living room, for buyers who want to know who made it." },
        { title: "A tour of a room or house", text: "The door opens, the camera walks in, the price appears. People come to view because they know what is inside." },
        { title: "Before and after", text: "Salons, workshops, renovation, shoe cleaning: the result proves itself in two seconds." },
        { title: "Openings and offers", text: "One video for a new branch, a new menu or a weekend discount, ready before the date." },
      ],
    },
    guide: {
      label: "Material",
      title: "Five photos to take.",
      sub: "Use your phone, turn the flash off, and shoot near a window during the day.",
      items: [
        "The front of your place, straight on, with no vehicle covering the sign.",
        "One signature product up close, until you can see the texture.",
        "Hands at work: waxing, cooking, weaving or ironing.",
        "The product being used or enjoyed by someone, with their permission.",
        "One upright photo with empty space at the top, for the cover image and title.",
      ],
    },
    workTitle: "",
    workSub: "",
    faqs: [
      { q: "What does a promo video cost in Cirebon?", a: `With us, the price per video and for ${VIDEO.monthly.videos} videos a month is shown above, with AI cost, script, edit, captions and cover image included. A premium AI model costs extra, and you see that price before you agree.` },
      { q: "Can you film at our place?", a: "Yes, as an upgrade on a date we agree on. The price, including the trip to Cirebon, goes in the blueprint. Many videos do not need it, so start with the photos you have." },
      { q: "Do you also do digital marketing?", a: "We make the material: the video, the landing page viewers go to, and the chatbot that replies to them. If your account needs something new every day, that is our Social media handling service. Paid ads stay in your own accounts, so the followers and the data are yours." },
      { q: "Will viewers know the video was made with AI?", a: "Instagram and TikTok ask for an AI label on AI videos that look realistic, and we tell you when yours needs one. We do not alter your product, so buyers receive what they saw." },
    ],
  },
  "kuningan-indramayu-majalengka": {
    title: "Website Design in Kuningan, Indramayu & Majalengka",
    description: "Websites, chatbots and dashboards for businesses in Kuningan, Indramayu and Majalengka. Meetings by appointment, packages from {from}.",
    crumb: "Kuningan, Indramayu, Majalengka",
    card: "For businesses in the three neighbouring regencies, with examples for each.",
    headline: { lead: "Websites for businesses in Kuningan, Indramayu", em: "and Majalengka." },
    intro: "We can meet in Cirebon or at your place by appointment when it is needed. The rest of the project runs on WhatsApp and a preview link, at the same prices as for businesses in Cirebon.",
    uses: {
      label: "Three regencies",
      title: "Different needs, so different advice.",
      sub: "Where we usually suggest starting, based on the kinds of business common in each place.",
      items: [
        { title: "Kuningan: stays and tourism", text: "Guests book from other cities, so room photos, weekend prices and directions must be clear before they leave. Start with a website that takes booking requests on WhatsApp." },
        { title: "Kuningan: food and souvenirs", text: "Buyers stop briefly and want to order again from home. A catalogue you can share as a link does more than a flyer." },
        { title: "Indramayu: seafood and farming", text: "Prices and stock change daily. A price list that is easy to update, and a chatbot that reads it, saves many phone calls." },
        { title: "Indramayu: services and industrial suppliers", text: "Partners check your profile before they call. A company profile with services, experience and legal documents answers them." },
        { title: "Majalengka: roof tiles and building materials", text: "Project buyers need sizes, quantity per square metre and delivery cost. A simple calculator on the website can answer all three." },
        { title: "Majalengka: growing businesses", text: "More branches and staff, while the records are still in a notebook. A dashboard and automatic recaps keep the owner close to the numbers." },
      ],
    },
    guide: {
      label: "Distance",
      title: "What if we are not in the same town?",
      sub: "Almost every step happens online. We only meet when it saves you time.",
      items: [
        "The first talk is on WhatsApp or by phone, about half an hour.",
        "Photos and documents come by WhatsApp or Google Drive. We send a list, so there is no back and forth.",
        "A visit by appointment makes sense for projects that change how a team works, such as a stock dashboard or automation. Any travel cost is written in the blueprint.",
        "Handover is a video call you can record, plus a short written guide.",
      ],
    },
    workTitle: "Try these from anywhere.",
    workSub: "Three concept projects for fictional businesses: a property agent, a kitchen that forecasts its ingredients, and an umrah travel agency.",
    faqs: [
      { q: "Are prices different from Cirebon?", a: "No. Packages and services cost the same everywhere. Only travel can be added when you ask for a visit, and it is written in the blueprint before you agree." },
      { q: "Do you have an office in Kuningan, Indramayu or Majalengka?", a: "No. The studio's address is in Bekasi, and meetings in this region are by appointment. We would rather say so than show an address that does not exist." },
      { q: "My business is not on Google Maps yet. Can you help?", a: "Yes, as an upgrade to a website package. We help prepare a Google Business Profile in your name; you do the verification yourself, because Google asks for proof from the owner." },
      { q: "What if the internet here is slow?", a: "That is exactly why we keep websites light: images are made smaller without looking worse, and no plugins load that nobody uses." },
    ],
  },
};

const texts: Record<Lang, Record<string, LocalText>> = { en, id };

/** The lowest price on a page, written in the page's currency. */
export function localFrom(page: LocalPage, lang: Lang, currency: Currency): string {
  const price = page.prices === "bundles" ? BUNDLES[0]!.price : page.prices === "promo-videos" ? VIDEO.one.price : SINGLE[page.prices];
  return formatMoney(price[currency].launch, currency, lang);
}

export function getLocalPage(slug: string): LocalPage | undefined {
  return localPages.find((page) => page.slug === slug);
}

export function localText(lang: Lang, slug: string): LocalText {
  return texts[lang][slug]!;
}
