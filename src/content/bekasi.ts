import { bekasiEn } from "./bekasi.en.ts";
import type { LocalPage, LocalText } from "./local.ts";
import { FIX_DAYS, LAUNCH_CLIENTS, REVISIONS, VIDEO, VIDEO_SECONDS } from "./pricing.ts";
import { site } from "./site.ts";

/**
 * Pages for businesses in and around Bekasi, the home town of the studio.
 * The same rules as in local.ts: every page answers its own question, and no text is a copy of
 * a Cirebon page with the name of the town swapped. The English copy lives in bekasi.en.ts.
 */
type Lang = "en" | "id";

export const BEKASI_ROOT = "/bekasi";

/** ISO date of the last real change to these pages, for the sitemap. */
export const BEKASI_UPDATED = "2026-12-28";

export type BekasiPage = LocalPage & {
  /** Words the site search should answer with this page. */
  words: string[];
};

const BEKASI = ["Kota Bekasi", "Kabupaten Bekasi"];

export const bekasiPages: BekasiPage[] = [
  { slug: "", prices: "bundles", work: ["adfa-saos", "laris-board", "sigap-wa"], areas: [...BEKASI, "Kabupaten Karawang", "Jakarta Timur"], words: ["website developer", "software house", "digital agency"] },
  { slug: "jasa-pembuatan-website", prices: "websites", service: "websites", work: ["sangga-wastu", "adfa-cafe", "dwara-properti"], areas: BEKASI, words: ["jasa website", "jasa web"] },
  { slug: "software-house-aplikasi", prices: "data-dashboards", service: "data-dashboards", work: ["takar", "tepat-shift", "ops-autopilot"], areas: BEKASI, words: ["aplikasi", "software house", "android", "sistem"] },
  { slug: "chatbot-whatsapp", prices: "ai-chatbots", service: "ai-chatbots", work: ["sigap-wa", "telusur", "tutur"], areas: BEKASI, words: ["chatbot", "whatsapp"] },
  { slug: "video-company-profile", prices: "promo-videos", service: "promo-videos", work: [], areas: BEKASI, words: ["video", "edit video", "reels"] },
  { slug: "seo-digital-marketing", prices: "websites", service: "websites", work: ["sahut-review"], areas: BEKASI, words: ["seo", "digital marketing", "google maps"] },
  { slug: "cikarang-karawang", prices: "websites", service: "websites", work: ["adfa-saos", "sangga-wastu", "pindai-nota"], areas: ["Cikarang", "Cibitung", "Kabupaten Karawang"], words: ["cikarang", "cibitung", "karawang", "pabrik", "industri"] },
  { slug: "jakarta-depok-bogor", prices: "bundles", work: ["notaris-wiradipta", "garis-barber", "kafilah-zamrud"], areas: ["DKI Jakarta", "Kota Depok", "Kota Bogor", "Kabupaten Bogor"], words: ["jakarta", "jakarta timur", "depok", "bogor", "jabodetabek"] },
];

export const bekasiPath = (slug: string) => (slug ? `${BEKASI_ROOT}/${slug}` : BEKASI_ROOT);

const id: Record<string, LocalText> = {
  "": {
    title: "Website Developer Bekasi: Website, Aplikasi & Chatbot",
    description: "Website developer di Bekasi untuk website, aplikasi web, chatbot WhatsApp, dashboard, dan AI Content. Harga tertera mulai {from}, bisa bertemu langsung.",
    crumb: "Bekasi",
    card: "Semua layanan kami untuk usaha di Bekasi, dari ruko sampai kawasan industri.",
    headline: { lead: "Website developer di Bekasi,", em: "dengan harga yang sudah tertulis." },
    intro: `${site.name} adalah studio digital dua orang yang beralamat di Bekasi. Kami menulis sendiri website, aplikasi web, chatbot, dan dashboard yang kami jual, lalu memasang harganya di halaman ini. Anda berbicara dengan orang yang mengerjakan, bukan dengan bagian penjualan.`,
    uses: {
      label: "Untuk siapa",
      title: "Satu kota, enam macam kebutuhan.",
      sub: "Bekasi berisi pabrik, perumahan, ruko, dan orang yang bekerja di Jakarta. Yang mereka cari di internet tidak sama.",
      items: [
        { title: "Ruko dan usaha di perumahan", text: "Tetangga mencari dari HP sebelum keluar rumah. Halaman dengan jam buka, harga, dan rute menang melawan akun Instagram yang harus digulir dulu." },
        { title: "Pemasok dan kontraktor pabrik", text: "Bagian pengadaan memeriksa nama Anda sebelum mengundang. Company profile dengan legalitas, kapasitas, dan daftar mesin membuat Anda layak masuk daftar." },
        { title: "Developer dan agen properti", text: "Tipe rumah, simulasi cicilan, dan jarak ke tol atau stasiun di satu halaman, sehingga calon pembeli yang datang sudah tahu apa yang ingin dilihat." },
        { title: "Bimbel, kursus, dan sekolah swasta", text: "Orang tua membandingkan tiga tempat pada malam hari. Jadwal, biaya, dan formulir pendaftaran harus bisa dibaca tanpa menunggu admin." },
        { title: "Bengkel, laundry, dan jasa panggilan", text: "Pelanggan butuh jawaban sekarang. Tombol WhatsApp yang sudah terisi nama layanan dan alamat memangkas tanya jawab." },
        { title: "Distributor dan gudang", text: "Stok, pesanan, dan tagihan yang masih tersebar di grup chat disatukan menjadi satu layar yang bisa dibuka pemilik dari mana saja." },
      ],
    },
    guide: {
      label: "Cara mulai",
      title: "Dari chat pertama sampai tayang.",
      sub: "Macet di jalan tidak perlu menjadi bagian dari proyek. Bertemu hanya kalau memang membantu.",
      items: [
        "Kirim satu pesan WhatsApp: usahanya apa, masalahnya apa, dan kapan dibutuhkan.",
        "Kami membalas dengan saran paling kecil yang menyelesaikannya, kadang tanpa perlu membeli apa pun.",
        "Kalau cocok, kita bertemu dengan janji di Bekasi atau lewat video call, mana yang lebih menghemat waktu Anda.",
        "Harga, isi pekerjaan, dan tanggal selesai dikunci di blueprint sebelum uang muka dibayar.",
        "Anda melihat hasilnya tumbuh lewat link preview, lalu menerima semua akses saat serah terima.",
      ],
    },
    workTitle: "Jangan percaya kata-kata kami, buka demonya.",
    workSub: "Studio kami berdiri Desember 2026, jadi belum ada daftar klien untuk dipamerkan. Sebagai gantinya ada proyek konsep yang benar-benar berjalan: perusahaan saus, dashboard penjualan, dan toko di WhatsApp. Semua bisnisnya fiktif.",
    faqs: [
      { q: "Di mana alamat kantornya di Bekasi?", a: "Studio kami beralamat di Bekasi, tetapi bukan kantor yang bisa dikunjungi tanpa janji. Pertemuan diatur lewat WhatsApp, di tempat usaha Anda atau di tempat yang disepakati." },
      { q: "Berapa tarif website developer di Bekasi?", a: `Rentangnya lebar, karena template dan rancangan dari nol sama-sama disebut website. Tarif kami tertera di atas, dan harga launching-nya untuk ${LAUNCH_CLIENTS} klien pertama. Kalau Anda menerima penawaran lain, bandingkan isinya: domain atas nama siapa, berapa revisi, dan siapa yang memperbaiki kalau rusak.` },
      { q: "Apa bedanya dengan software house atau digital agency di Bekasi?", a: "Software house biasanya kuat di sistem, digital agency di tampilan dan promosi. Kami mengerjakan keduanya dalam ukuran kecil: dua pendiri yang mengerjakannya sendiri. Untuk proyek yang butuh belasan orang, kami akan menyarankan Anda mencari yang lebih besar." },
      { q: "Usaha saya baru buka. Apa yang dibuat duluan?", a: "Google Business Profile yang gratis, lalu satu landing page. Chatbot, dashboard, dan video lebih baik menyusul setelah ada chat dan penjualan yang perlu diurus." },
      { q: "Apakah melayani Tambun, Cibitung, Cikarang, dan Karawang?", a: "Ya, semuanya masih mudah dijangkau untuk bertemu dengan janji. Kebutuhan perusahaan di kawasan industri kami tulis di halaman tersendiri." },
    ],
  },
  "jasa-pembuatan-website": {
    title: "Jasa Pembuatan Website Bekasi, Mulai {from}",
    description: "Jasa pembuatan website di Bekasi: landing page, company profile, katalog, dan website perumahan. Harga launching mulai {from}, 3–5 hari kerja.",
    crumb: "Jasa pembuatan website",
    card: "Landing page sampai website perumahan, dan isi penawaran yang wajar.",
    headline: { lead: "Jasa pembuatan website di Bekasi", em: "yang selesai, bukan yang dijanjikan." },
    intro: "Buat web untuk toko, perusahaan, atau proyek perumahan Anda dengan rancangan sendiri, bukan tema yang dipakai ratusan orang. Dibuka cepat di sinyal HP yang pas-pasan, tersambung ke WhatsApp, dan domainnya atas nama Anda.",
    uses: {
      label: "Pilihan",
      title: "Enam website yang paling sering ditanyakan.",
      sub: "Pilih berdasarkan apa yang harus terjadi setelah orang membacanya.",
      items: [
        { title: "Halaman untuk iklan", text: "Satu penawaran, satu tombol. Dipakai sebagai tujuan iklan Google, Instagram, atau brosur dengan QR." },
        { title: "Website perumahan", text: "Siteplan, tipe unit, fasilitas, dan akses jalan. Satu proyek satu alamat, supaya mudah dipasang di spanduk." },
        { title: "Website perusahaan", text: "Layanan, izin, sertifikat, dan kontak per bagian. Ditulis untuk dibaca orang pengadaan dalam dua menit." },
        { title: "Katalog grosir", text: "Barang per kategori dengan minimum pembelian. Pelanggan menandai yang dibutuhkan, lalu daftarnya terkirim ke WhatsApp." },
        { title: "Jadwal dan pendaftaran", text: "Kursus, klinik, lapangan olahraga, dan studio: orang memilih jam yang masih kosong tanpa menelepon." },
        { title: "Ganti website lama", text: "Website yang tidak bisa diubah karena pembuatnya sudah hilang kami bangun ulang, dan halaman lamanya dialihkan ke yang baru." },
      ],
    },
    guide: {
      label: "Baca penawaran",
      title: "Isi penawaran website yang wajar.",
      sub: "Pakai daftar ini untuk memeriksa penawaran siapa pun. Yang tidak tertulis biasanya ditagih belakangan.",
      items: [
        "Jumlah halaman dan nama tiap halamannya, bukan hanya kata lengkap atau premium.",
        "Biaya domain dan hosting tahun pertama, dan angka perpanjangan di tahun berikutnya.",
        `Jumlah revisi dan harga setelahnya. Kami: ${REVISIONS.included} putaran, lalu {extraRound} per putaran.`,
        "Siapa yang menulis teks dan mengambil foto. Ini penyebab proyek website paling sering terlambat.",
        "Tanggal selesai yang dihitung dari hari tertentu, misalnya sejak bahan lengkap.",
        `Masa perbaikan setelah tayang. Kami: ${FIX_DAYS} hari tanpa biaya.`,
      ],
    },
    workTitle: "Tiga website yang bisa dibuka sekarang.",
    workSub: "Kontraktor, kafe, dan agen properti fiktif. Coba dari HP sambil mematikan Wi-Fi, supaya kecepatannya terasa sebenarnya.",
    faqs: [
      { q: "Berapa harga jasa buat website di Bekasi?", a: "Landing page mengikuti harga yang tertera di halaman ini. Website perusahaan, katalog, atau perumahan dihitung dari jumlah halaman dan fiturnya, dan angkanya sudah pasti sebelum Anda membayar uang muka." },
      { q: "Bisa jadi dalam satu minggu?", a: "Landing page bisa, asalkan teks, foto, dan persetujuan tidak tertunda: 3 sampai 5 hari kerja. Untuk website beberapa halaman, tanggalnya ditulis di blueprint." },
      { q: "Apakah termasuk jasa SEO website?", a: "Dasarnya termasuk: judul, deskripsi, sitemap, dan kecepatan. Yang lebih dalam, seperti halaman per layanan dan profil Google Maps, adalah pekerjaan tambahan yang kami jelaskan di halaman SEO." },
      { q: "Website lama saya dibuat orang lain dan aksesnya hilang. Masih bisa diselamatkan?", a: "Sering kali bisa. Yang pertama kami periksa adalah siapa pemegang domainnya, karena alamat jauh lebih sulit diganti daripada isinya. Teks dan gambar yang masih tampil bisa dipindahkan." },
      { q: "Bisa ketemu dulu sebelum bayar?", a: "Bisa. Pertemuan pertama di Bekasi diatur dengan janji dan tidak mewajibkan apa pun. Bawa contoh website yang Anda suka dan yang tidak Anda suka, keduanya sama bergunanya." },
    ],
  },
  "software-house-aplikasi": {
    title: "Software House Bekasi: Jasa Pembuatan Aplikasi Web",
    description: "Software house di Bekasi untuk aplikasi web, dashboard, sistem stok, absensi, dan otomasi Excel. Dibuka di Android tanpa instal. Harga mulai {from}.",
    crumb: "Software house & aplikasi",
    card: "Aplikasi web, sistem stok, absensi, dan otomasi untuk operasional harian.",
    headline: { lead: "Software house di Bekasi", em: "untuk pekerjaan yang diulang tiap hari." },
    intro: "Kami membuat aplikasi web untuk operasional: stok gudang, absensi shift, laporan harian, dan persetujuan. Dibuka dari browser HP Android, iPhone, atau komputer kantor, dan bisa dimulai dari satu bagian dulu.",
    uses: {
      label: "Aplikasi",
      title: "Yang biasanya masih memakai kertas.",
      sub: "Kalau sebuah formulir difoto lalu diketik ulang, di situlah aplikasi mulai menghemat.",
      items: [
        { title: "Stok gudang", text: "Barang masuk dan keluar dicatat dari HP, dengan batas minimum yang memberi tanda sebelum kehabisan." },
        { title: "Absensi shift", text: "Tiga shift, tukar jadwal, dan lembur dihitung otomatis menjadi rekap yang siap diperiksa bagian gaji." },
        { title: "Laporan harian lapangan", text: "Teknisi atau pengawas mengisi dari lokasi, lengkap dengan foto. Kantor membacanya tanpa menunggu mereka kembali." },
        { title: "Permintaan dan persetujuan", text: "Pembelian, cuti, dan pengeluaran punya status yang jelas, sehingga tidak ada yang bertanya sudah sampai mana." },
        { title: "Data dari nota dan faktur", text: "Foto dokumen dibaca AI menjadi baris tabel, lalu diperiksa orang sebelum disimpan." },
        { title: "Dashboard pemilik", text: "Penjualan, piutang, dan stok di satu halaman yang terbuka dalam hitungan detik, bukan file yang dikirim tiap Senin." },
      ],
    },
    guide: {
      label: "Mulai kecil",
      title: "Urutan yang menghindari proyek mangkrak.",
      sub: "Aplikasi internal lebih sering gagal karena terlalu besar daripada karena salah teknologi.",
      items: [
        "Pilih satu formulir yang paling sering diisi, bukan seluruh perusahaan sekaligus.",
        "Hitung berapa menit sehari yang dihabiskan untuk itu. Kalau di bawah lima belas menit, tunda dulu.",
        "Uji dengan tiga orang yang benar-benar akan memakainya, termasuk yang paling tidak suka komputer.",
        "Jalankan bersama cara lama selama dua minggu, lalu cocokkan hasilnya.",
        "Baru setelah angkanya sama, tambahkan bagian berikutnya.",
      ],
    },
    workTitle: "Coba isi datanya sendiri.",
    workSub: "Tiga proyek konsep untuk bisnis fiktif: perkiraan stok dapur, absensi dan gaji toko roti, serta otomasi laporan kedai kopi.",
    faqs: [
      { q: "Apakah menerima jasa pembuatan aplikasi Android di Bekasi?", a: "Kami membuat aplikasi web yang berjalan di Android dan iPhone lewat browser, dan bisa dipasang sebagai ikon di layar utama. Untuk aplikasi yang wajib ada di Play Store, misalnya yang memakai sensor khusus, kami akan menyarankan pengembang aplikasi native." },
      { q: "Berapa biaya pembuatan aplikasi?", a: "Tampilan data dari satu sumber mengikuti harga di halaman ini. Aplikasi dengan login, peran, dan beberapa formulir dihitung per bagian di blueprint. Anda bisa berhenti setelah bagian pertama dan tetap memiliki sesuatu yang berguna." },
      { q: "Bisa disambungkan ke Accurate, marketplace, atau mesin absensi?", a: "Tergantung apakah alat itu menyediakan API atau setidaknya ekspor file. Kami memeriksanya sebelum menawarkan harga, dan mengatakan terus terang kalau jalannya buntu." },
      { q: "Siapa yang memegang source code dan datanya?", a: "Anda. Kode diserahkan setelah pelunasan, dan database berada di akun atas nama perusahaan Anda sejak awal." },
      { q: "Apakah menerima jasa IT support?", a: "Tidak untuk perbaikan komputer, jaringan, atau CCTV. Yang kami rawat adalah website dan aplikasi yang kami buat." },
    ],
  },
  "chatbot-whatsapp": {
    title: "Jasa Chatbot WhatsApp Bekasi untuk Toko & Perusahaan",
    description: "Jasa chatbot WhatsApp dan AI di Bekasi: menyaring calon pembeli, menjawab harga, mencatat pesanan, dan membantu karyawan. Harga mulai {from}.",
    crumb: "Chatbot WhatsApp",
    card: "Asisten untuk pelanggan, calon pembeli rumah, dan karyawan baru.",
    headline: { lead: "Chatbot WhatsApp di Bekasi", em: "yang tahu kapan harus memanggil Anda." },
    intro: "Chat masuk saat Anda di jalan tol, di gudang, atau sudah tidur. Asisten AI menjawab dari bahan Anda sendiri, menanyakan hal yang perlu diketahui, lalu meneruskan percakapan yang serius lengkap dengan ringkasannya.",
    uses: {
      label: "Tugas",
      title: "Bukan hanya menjawab harga.",
      sub: "Enam pekerjaan yang bisa diserahkan, dari yang paling mudah sampai yang butuh persiapan.",
      items: [
        { title: "Menyaring calon pembeli rumah", text: "Asisten menanyakan anggaran, tipe, dan rencana KPR, sehingga tim penjualan menelepon orang yang memang siap." },
        { title: "Pesan ulang galon, gas, dan sembako", text: "Pelanggan tetap cukup menulis pesan seperti biasa. Alamat dan jumlahnya dirapikan menjadi daftar antar." },
        { title: "Pendaftaran bimbel", text: "Kelas yang masih kosong, biaya, dan jadwal uji coba dijawab malam hari, saat orang tua sempat bertanya." },
        { title: "Jadwal servis", text: "Bengkel dan servis AC menerima keluhan, tipe unit, dan jam yang diinginkan sebelum teknisi berangkat." },
        { title: "Permintaan penawaran", text: "Spesifikasi, jumlah, dan tenggat dikumpulkan dulu, supaya penawaran pertama Anda sudah tepat." },
        { title: "Tanya aturan perusahaan", text: "Karyawan baru bertanya soal cuti dan prosedur, lalu asisten menjawab dari dokumen internal dengan menyebut halamannya." },
      ],
    },
    guide: {
      label: "Ukur dulu",
      title: "Apakah Anda sudah membutuhkannya?",
      sub: "Lakukan pemeriksaan sepuluh menit ini di WhatsApp Anda sebelum menghubungi siapa pun.",
      items: [
        "Buka chat seminggu terakhir dan hitung pertanyaan yang jawabannya selalu sama.",
        "Tandai chat yang baru dibalas lebih dari tiga jam. Berapa yang tidak membalas lagi?",
        "Kalau jumlahnya sedikit, aktifkan balasan cepat gratis di WhatsApp Business dan selesai.",
        "Kalau puluhan, kumpulkan pertanyaan itu di satu dokumen. Dokumen inilah bahan utama asistennya.",
        "Tentukan satu orang yang menerima percakapan terusan, lengkap dengan jam kerjanya.",
      ],
    },
    workTitle: "Tanya sesuatu yang sulit.",
    workSub: "Toko hijab di WhatsApp, asisten dokumen klinik, dan pesanan lewat voice note. Ketiganya demo untuk bisnis fiktif, dan ketiganya boleh Anda uji sampai menyerah.",
    faqs: [
      { q: "Apakah bot ini bisa dipakai di nomor kantor?", a: "Bisa, lewat jalur resmi Meta. Ada nomor yang bisa disambungkan langsung dan ada yang lebih aman dipisah. Kami memeriksanya sebelum mengubah apa pun, supaya chat lama tidak hilang." },
      { q: "Berapa biaya bulanannya?", a: "Ada dua: pemakaian model AI dan biaya pesan dari Meta, keduanya mengikuti jumlah chat dan ditagih sesuai harga asli. Tidak ada langganan wajib kepada kami." },
      { q: "Bagaimana kalau pelanggan marah?", a: "Kata-kata keluhan memicu penyerahan ke manusia. Asisten meminta maaf seperlunya, tidak berdebat, dan mengirim ringkasan supaya pelanggan tidak perlu mengulang cerita." },
      { q: "Apakah data pelanggan dipakai melatih AI?", a: "Kami tidak memakainya untuk melatih apa pun. Penyedia model yang dipakai ditulis di blueprint beserta ketentuan datanya, supaya bisa Anda periksa sebelum setuju." },
    ],
  },
  "video-company-profile": {
    title: "Jasa Video Bekasi: Company Profile Pendek & Promosi",
    description: `Jasa video di Bekasi untuk promosi dan company profile pendek: naskah, animasi AI dari foto Anda, dan edit. Maksimal ${VIDEO_SECONDS} detik, mulai {from}.`,
    crumb: "Video promosi & company profile",
    card: "Video pendek dari foto dan klip yang sudah Anda punya, sampai siap unggah.",
    headline: { lead: "Jasa video di Bekasi,", em: "dari foto yang sudah ada di galeri." },
    intro: `Kami menulis naskah, menggerakkan foto dengan AI, dan mengeditnya menjadi video vertikal sampai ${VIDEO_SECONDS} detik. Cocok untuk Reels, TikTok, status WhatsApp, dan pembuka presentasi perusahaan. Bagian dari layanan AI Content, yang juga membuat foto untuk postingan.`,
    uses: {
      label: "Kegunaan",
      title: "Satu video, satu pekerjaan.",
      sub: "Video yang mencoba menceritakan semuanya biasanya ditutup di detik ketiga.",
      items: [
        { title: "Company profile singkat", text: "Siapa Anda, apa yang dibuat, dan untuk siapa. Diputar di awal rapat atau dikirim bersama penawaran." },
        { title: "Tur rumah contoh", text: "Dari gerbang sampai dapur dalam satu gerakan, dengan harga dan nomor marketing di akhir." },
        { title: "Lowongan kerja", text: "Suasana tempat kerja dan syaratnya, lebih sering dibagikan daripada poster penuh tulisan." },
        { title: "Animasi produk", text: "Botol yang berputar atau mesin yang terurai menjadi bagian-bagiannya, tanpa menyewa studio." },
        { title: "Edit klip mentah", text: "Rekaman HP yang terlalu panjang dipotong, diberi teks, dan disesuaikan dengan ukuran layar." },
        { title: "Video untuk iklan", text: "Dua pembuka berbeda untuk isi yang sama, supaya Anda tahu mana yang membuat orang berhenti menggulir." },
      ],
    },
    guide: {
      label: "Brief video",
      title: "Lima jawaban sebelum mulai mengedit.",
      sub: "Kirimkan ini lewat WhatsApp, dan naskah pertamanya biasanya langsung mendekati.",
      items: [
        "Siapa yang menonton: pembeli, calon karyawan, atau calon mitra?",
        "Satu kalimat yang harus mereka ingat besok pagi.",
        "Apa yang harus mereka lakukan setelah menonton?",
        "Video lain yang Anda suka, dan bagian mana yang disukai.",
        "Hal yang tidak boleh terlihat, misalnya wajah karyawan atau merek pelanggan.",
      ],
    },
    workTitle: "",
    workSub: "",
    faqs: [
      { q: "Berapa harga jasa edit video di Bekasi?", a: `Kami tidak menghitung per jam. Harga satu video dan paket ${VIDEO.monthly.videos} video per bulan tertera di atas, termasuk naskah, edit, teks di layar, dan biaya AI.` },
      { q: "Bisa membuat video company profile yang panjang?", a: `Video kami sengaja pendek, sampai ${VIDEO_SECONDS} detik. Untuk film lima menit dengan drone, wawancara, dan kru, Anda lebih cocok dengan rumah produksi, dan potongan pendeknya tetap bisa kami kerjakan.` },
      { q: "Apakah kalian datang mengambil gambar?", a: "Bisa sebagai tambahan untuk lokasi di Bekasi, dengan harga yang ditulis lebih dulu. Untuk area pabrik, izin mengambil gambar perlu Anda urus." },
      { q: "Musiknya aman dari klaim hak cipta?", a: "Kami memakai musik berlisensi atau menyarankan musik dari pustaka aplikasinya. Perlu diingat, lagu populer di pustaka itu sering tidak boleh dipakai akun bisnis untuk promosi." },
    ],
  },
  "seo-digital-marketing": {
    title: "Jasa SEO Website Bekasi & Digital Marketing Dasar",
    description: "Jasa SEO website di Bekasi untuk usaha lokal: halaman per layanan, Google Maps, kecepatan, dan Search Console. Tanpa janji peringkat satu.",
    crumb: "SEO & digital marketing",
    card: "Apa yang benar-benar membuat usaha lokal ditemukan di Google.",
    headline: { lead: "Jasa SEO website di Bekasi", em: "tanpa janji peringkat satu." },
    intro: "Orang yang mengetik nama layanan ditambah Bekasi sudah siap membeli. Kami membangun halaman yang menjawab mereka, merapikan Google Maps, dan memperlihatkan angkanya di Search Console. Konten media sosial harian ada di layanan Social media handling, sedangkan iklan berbayar tidak kami kerjakan.",
    uses: {
      label: "Pekerjaan SEO",
      title: "Enam hal yang bisa diperiksa hasilnya.",
      sub: "Kalau sebuah pekerjaan SEO tidak bisa ditunjukkan, ada baiknya bertanya apa yang sebenarnya dibayar.",
      items: [
        { title: "Halaman per layanan", text: "Servis AC dan cuci AC dicari dengan kata yang berbeda, jadi masing-masing layak punya halaman dengan isi sendiri." },
        { title: "Profil Google Maps", text: "Kategori, jam, area layanan, dan foto yang benar. Untuk pencarian lokal, kotak peta sering tampil di atas semua website." },
        { title: "Kecepatan di HP", text: "Gambar dan skrip yang berat dipangkas, lalu skornya diukur sebelum dan sesudah." },
        { title: "Data terstruktur", text: "Keterangan yang dibaca mesin tentang usaha, layanan, dan pertanyaan umum, supaya Google tidak perlu menebak." },
        { title: "Halaman yang tidak terindeks", text: "Dicari penyebabnya di Search Console: terblokir, kembar, atau terlalu tipis untuk ditampilkan." },
        { title: "Artikel yang menjawab", text: "Satu pertanyaan nyata dari pelanggan, dijawab tuntas. Lebih berguna daripada sepuluh tulisan yang mengulang kata kunci." },
      ],
    },
    guide: {
      label: "Waspada",
      title: "Tawaran SEO yang sebaiknya ditolak.",
      sub: "Beberapa cara menaikkan posisi berakhir dengan website yang hilang dari Google.",
      items: [
        "Jaminan nomor satu. Tidak ada yang mengatur urutan Google, termasuk mitra resminya.",
        "Ribuan backlink dalam seminggu. Tautan yang dibeli massal melanggar kebijakan spam Google.",
        "Puluhan halaman kota dengan isi yang sama. Google menyebutnya doorway page.",
        "Ulasan Maps yang dibeli. Ulasannya bisa dihapus dan profilnya dibatasi.",
        "Laporan tanpa akses. Mintalah Search Console atas nama Anda, lalu baca angkanya sendiri.",
      ],
    },
    workTitle: "Balasan ulasan yang ikut bekerja.",
    workSub: "Demo untuk rumah makan fiktif: setiap ulasan Google Maps dibaca, lalu disiapkan balasannya untuk diperiksa pemilik.",
    faqs: [
      { q: "Berapa biaya jasa SEO website?", a: "Dasar SEO sudah termasuk di setiap website yang kami buat. Untuk website yang sudah ada, kami periksa dulu, lalu mengirim daftar perbaikan dengan harga per pekerjaan. Tidak ada kontrak bulanan wajib." },
      { q: "Berapa lama sampai muncul di Google?", a: "Halaman baru bisa terindeks dalam hitungan hari sampai minggu. Naik ke posisi yang terlihat butuh lebih lama dan bergantung pada pesaingnya. Kata kunci yang spesifik hampir selalu lebih cepat daripada yang umum." },
      { q: "Apakah mengelola iklan Google dan Instagram?", a: "Tidak. Kami menyiapkan halaman tujuan, video, dan chatbot yang membalasnya. Iklannya bisa Anda jalankan sendiri atau lewat agency iklan, dengan akun yang tetap milik Anda." },
      { q: "Apa bukti bahwa kalian paham SEO?", a: "Website ini sendiri. Halaman yang Anda baca ditulis untuk pencarian di Bekasi, dan judul, data terstruktur, serta kecepatannya bisa Anda periksa sendiri. Hasil untuk klien belum kami punya, karena studionya baru." },
    ],
  },
  "cikarang-karawang": {
    title: "Jasa Website Cikarang & Karawang untuk Industri",
    description: "Jasa website di Cikarang, Cibitung, dan Karawang untuk pabrik, vendor, dan kontraktor: company profile dua bahasa siap tender. Mulai {from}.",
    crumb: "Cikarang & Karawang",
    card: "Company profile dan sistem kecil untuk vendor kawasan industri.",
    headline: { lead: "Website untuk vendor dan pabrik", em: "di Cikarang dan Karawang." },
    intro: "Di kawasan industri, website jarang menjual langsung. Tugasnya membuat bagian pengadaan yakin bahwa perusahaan Anda ada, mampu, dan mudah dihubungi. Karena itu isinya spesifikasi, kapasitas, dan dokumen, bukan slogan.",
    uses: {
      label: "Isi halaman",
      title: "Yang dicari orang pengadaan.",
      sub: "Mereka membuka banyak tab sekaligus. Informasi yang tidak ditemukan dalam satu menit dianggap tidak ada.",
      items: [
        { title: "Kemampuan produksi", text: "Jenis mesin, ukuran maksimal, toleransi, bahan, dan kapasitas per bulan dalam tabel yang mudah dibandingkan." },
        { title: "Sertifikat dan izin", text: "Nomor dan masa berlaku ISO, NIB, dan sertifikat lain, dengan dokumen yang dikirim saat diminta." },
        { title: "Dua atau tiga bahasa", text: "Indonesia dan Inggris sebagai dasar. Untuk Jepang, Korea, atau Mandarin, terjemahannya sebaiknya diperiksa penutur aslinya, dan halamannya kami siapkan." },
        { title: "Permintaan penawaran", text: "Formulir dengan unggahan gambar teknik, jumlah, dan tenggat, yang langsung masuk ke email bagian penjualan." },
        { title: "Jasa pendukung pabrik", text: "Katering karyawan, transportasi, kebersihan, dan perawatan mesin: jangkauan, jumlah armada, dan contoh jadwal layanan." },
        { title: "Dokumen yang menumpuk", text: "Surat jalan dan faktur yang difoto diubah menjadi data, sehingga pencocokan tagihan tidak menunggu akhir bulan." },
      ],
    },
    guide: {
      label: "Siapkan dulu",
      title: "Berkas yang mempercepat pengerjaan.",
      sub: "Kirim apa yang sudah ada. PDF company profile lama pun sangat membantu.",
      items: [
        "Daftar mesin atau armada, lengkap dengan jumlah dan ukurannya.",
        "Foto area kerja yang boleh dipublikasikan, tanpa merek atau produk pelanggan yang dirahasiakan.",
        "Izin tertulis kalau ingin menampilkan logo pelanggan. Tanpa itu, sebutkan bidang industrinya saja.",
        "Nama, jabatan, dan email untuk setiap jenis pertanyaan: penjualan, pembelian, dan lowongan.",
        "Alamat pabrik dan petunjuk masuk kawasan untuk pengemudi, yang hampir selalu lupa ditulis.",
      ],
    },
    workTitle: "Contoh untuk perusahaan yang membuat sesuatu.",
    workSub: "Produsen saus, kontraktor, dan pembaca nota otomatis. Perusahaannya fiktif, websitenya sungguhan.",
    faqs: [
      { q: "Bisa sekalian membuat company profile PDF?", a: "Bisa sebagai tambahan. Isinya sama dengan website, jadi angka dan dokumennya tidak saling berbeda. Banyak perusahaan cukup mengirim link, karena isinya selalu yang terbaru." },
      { q: "Perlu email dengan nama perusahaan?", a: "Sangat disarankan untuk urusan pengadaan. Kami bantu memasangnya di domain Anda. Biaya layanan emailnya dibayar langsung ke penyedia, sesuai jumlah akun." },
      { q: "Perusahaan kami meminta NDA. Tidak masalah?", a: "Tidak masalah. NDA bisa disepakati dan ditandatangani sebelum Anda mengirim gambar teknik atau data pelanggan, dan proyeknya tidak kami tampilkan tanpa izin." },
      { q: "Bisa datang ke pabrik di Cikarang atau Karawang?", a: "Bisa dengan janji. Beri tahu aturan masuknya lebih awal, misalnya sepatu keselamatan atau surat pengantar, supaya kunjungan tidak berhenti di pos satpam." },
      { q: "Apakah domain .co.id lebih baik untuk PT?", a: "Domain itu menunjukkan bahwa ada badan usaha di baliknya, karena pendaftarannya memerlukan NIB. Untuk pembeli luar negeri, .com lebih dikenal. Memiliki keduanya dan mengalihkan salah satunya adalah pilihan yang aman." },
    ],
  },
  "jakarta-depok-bogor": {
    title: "Jasa Website Jakarta Timur, Depok & Bogor",
    description: "Jasa website, chatbot, dan aplikasi untuk usaha di Jakarta, Depok, dan Bogor dari studio di Bekasi. Harga paket mulai {from}, sama untuk semua kota.",
    crumb: "Jakarta, Depok, Bogor",
    card: "Untuk usaha di kota tetangga, dengan harga yang sama seperti di Bekasi.",
    headline: { lead: "Jasa website untuk Jakarta, Depok, dan Bogor,", em: "harga tidak ikut naik di tol." },
    intro: "Alamat kami di Bekasi, dan Jakarta Timur hanya di seberang batas kota. Harga proyek tidak bergantung pada kode pos Anda. Yang berubah hanya cara bertemu, karena satu jam di jalan sering lebih baik dipakai untuk mengerjakan websitenya.",
    uses: {
      label: "Per wilayah",
      title: "Titik awal yang berbeda di tiap kota.",
      sub: "Persaingannya tidak sama, jadi yang perlu didahulukan juga berbeda.",
      items: [
        { title: "Jakarta Timur: bengkel, toko, dan jasa rumah", text: "Pelanggan mencari yang paling dekat. Halaman per layanan dengan nama wilayah yang memang Anda jangkau lebih penting daripada tampilan mewah." },
        { title: "Jakarta Selatan dan Pusat: kantor jasa", text: "Notaris, konsultan, dan klinik dinilai dari kerapian. Halaman yang tenang, lengkap, dan cepat berbicara lebih baik daripada animasi." },
        { title: "Jakarta Barat dan Utara: grosir dan impor", text: "Katalog dengan minimum pembelian dan pertanyaan stok lewat chatbot mengurangi chat yang tidak menjadi pesanan." },
        { title: "Depok: kursus, kos, dan usaha dekat kampus", text: "Pembelinya muda dan memutuskan dari HP. Harga harus terlihat tanpa bertanya, dan pendaftaran selesai dalam satu menit." },
        { title: "Bogor: penginapan, kafe, dan tempat acara", text: "Orang merencanakan dari kota lain. Foto saat hujan, akses parkir, dan harga akhir pekan menjawab keraguan mereka." },
        { title: "Usaha dengan beberapa cabang", text: "Satu website dengan halaman per cabang, dan satu dashboard yang membandingkan penjualannya setiap pagi." },
      ],
    },
    guide: {
      label: "Kerja jarak dekat",
      title: "Bertemu, atau tidak perlu?",
      sub: "Patokan yang kami pakai supaya waktu Anda tidak habis untuk rapat.",
      items: [
        "Landing page dan video: cukup lewat WhatsApp dan satu panggilan singkat.",
        "Website perusahaan: satu video call untuk menyusun isi, satu lagi untuk memeriksa hasilnya.",
        "Aplikasi dan dashboard: satu pertemuan di tempat Anda layak dilakukan, karena cara kerja lebih mudah dilihat daripada diceritakan.",
        "Biaya perjalanan, kalau ada, ditulis sebagai satu baris di blueprint. Tidak ada tagihan tambahan setelahnya.",
      ],
    },
    workTitle: "Tiga usaha kota yang fiktif, tiga website yang nyata.",
    workSub: "Kantor notaris, barbershop dengan booking, dan travel umrah. Buka semuanya, lalu pilih mana yang paling dekat dengan usaha Anda.",
    faqs: [
      { q: "Apakah kalian punya kantor di Jakarta?", a: "Tidak. Alamat kami di Bekasi. Kami menyebutkannya di awal supaya Anda tidak mencari kantor yang tidak ada." },
      { q: "Mengapa memilih studio di Bekasi, bukan agency Jakarta?", a: "Kalau Anda butuh tim besar, manajer akun, dan rapat mingguan, agency lebih cocok. Kalau yang dibutuhkan website yang bagus dengan harga jelas, dua orang yang mengerjakannya langsung biasanya lebih cepat." },
      { q: "Apakah harganya sama dengan di Bekasi?", a: "Sama persis. Halaman harga berlaku untuk semua kota, dan blueprint menuliskan angka akhirnya." },
      { q: "Usaha saya di Tangerang. Bisa juga?", a: "Bisa, sebagian besar proyek memang berjalan online. Kunjungan ke Tangerang kami atur kalau proyeknya memang membutuhkannya." },
    ],
  },
};

const texts: Record<Lang, Record<string, LocalText>> = { id, en: bekasiEn };

export function getBekasiPage(slug: string): BekasiPage | undefined {
  return bekasiPages.find((page) => page.slug === slug);
}

export function bekasiText(lang: Lang, slug: string): LocalText {
  return texts[lang][slug]!;
}
