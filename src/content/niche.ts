import { FIX_DAYS, formatMoney, LAUNCH_CLIENTS, REVISIONS, SINGLE } from "./pricing.ts";
import type { Currency } from "./pricing.ts";
import type { LocalPage, LocalText } from "./local.ts";
import { nicheEn } from "./niche.en.ts";

/**
 * One page per kind of business that people search a website for, plus a page about cost.
 * Each page holds what that business in particular needs, and points to the demo closest to it.
 * A page without advice of its own does not belong here: near copies with another word swapped in
 * are what Google calls doorway pages. The English copy lives in niche.en.ts, with the same outline.
 */
type Lang = "en" | "id";

export const NICHE_ROOT = "/website";

/** ISO date of the last real change to these pages, for the sitemap. */
export const NICHE_UPDATED = "2026-12-28";

export type NichePage = Omit<LocalPage, "areas" | "prices"> & {
  prices: "websites";
  /** Words the site search should answer with this page. */
  words: string[];
};

const page = (slug: string, work: string[], words: string[] = []): NichePage => ({ slug, prices: "websites", service: "websites", work, words });

export const nichePages: NichePage[] = [
  page("", ["adfa-cafe", "kafilah-zamrud", "dwara-properti"], ["jenis usaha", "kinds of business"]),
  page("umkm", ["dulang-laras", "garis-barber", "sela-coffee"], ["umkm", "usaha kecil", "small business"]),
  page("company-profile", ["adfa-saos", "sangga-wastu", "notaris-wiradipta"], ["company profile", "perusahaan", "compro", "pt", "cv"]),
  page("toko-online", ["adfa-cafe", "sela-coffee", "sigap-wa"], ["toko online", "katalog", "online store", "ecommerce"]),
  page("restoran-kafe", ["adfa-cafe", "sela-coffee", "ketuk-pos"], ["restoran", "kafe", "menu digital"]),
  page("travel-umroh", ["kafilah-zamrud"], ["umroh", "travel", "tour", "ppiu"]),
  page("rental-dealer-mobil", ["arka-motor-gallery"], ["rental mobil", "dealer mobil", "sales mobil", "showroom"]),
  page("properti-kos", ["dwara-properti", "adfa-kos"], ["properti", "perumahan", "kos", "kost"]),
  page("kontraktor-interior", ["sangga-wastu"], ["kontraktor", "interior", "arsitek"]),
  page("sekolah", [], ["sekolah", "school", "ppdb", "spmb", "pesantren", "kursus", "sch.id"]),
  page("klinik-salon", ["garis-barber", "telusur"], ["klinik", "salon", "barbershop", "dokter gigi"]),
  page("wedding-katering", ["sekar-janji", "dulang-laras"], ["wedding", "katering", "event organizer"]),
  page("notaris-konsultan", ["notaris-wiradipta"], ["notaris", "konsultan", "pengacara", "akuntan"]),
  page("biaya", ["adfa-kos", "arka-motor-gallery", "sekar-janji"], ["biaya", "harga website", "website cost"]),
];

export const nichePath = (slug: string) => (slug ? `${NICHE_ROOT}/${slug}` : NICHE_ROOT);

const id: Record<string, LocalText> = {
  "": {
    title: "Jasa Pembuatan Website untuk Setiap Jenis Usaha",
    description: "Jasa pembuatan website untuk UMKM, perusahaan, toko online, restoran, travel umroh, sekolah, klinik, dan lainnya. Mulai {from}, demonya bisa dicoba.",
    crumb: "Website per jenis usaha",
    card: "Semua jenis usaha, dengan kebutuhan dan demonya masing-masing.",
    headline: { lead: "Website untuk usaha Anda,", em: "bukan untuk usaha siapa saja." },
    intro: "Pengunjung website travel umroh mencari hal yang berbeda dari pengunjung website kafe. Karena itu kami menulis satu halaman untuk setiap jenis usaha: apa yang harus ada, apa yang bisa menyusul, dan demo yang bisa Anda buka sekarang.",
    uses: {
      label: "Tugas website",
      title: "Enam pekerjaan yang bisa diambil alih.",
      sub: "Hampir semua website usaha mengerjakan satu atau dua dari enam tugas ini. Tentukan yang utama dulu, sisanya mengikuti.",
      items: [
        { title: "Meyakinkan", text: "Calon pelanggan mengecek nama Anda sebelum mentransfer. Website dengan alamat, izin, dan foto asli menjawab keraguan itu." },
        { title: "Menjelaskan", text: "Harga, syarat, dan cara pesan yang ditulis sekali, lalu dibaca ratusan orang tanpa admin mengetik ulang." },
        { title: "Memajang", text: "Produk, kamar, menu, atau hasil proyek yang tertata, dan setiap itemnya punya link untuk dibagikan." },
        { title: "Menerima pesanan", text: "Dari tombol WhatsApp dengan pesan yang sudah terisi sampai keranjang belanja lengkap dengan pembayaran." },
        { title: "Mengatur jadwal", text: "Pelanggan memilih jam atau tanggal yang benar-benar kosong, dan bentrok jadwal berhenti terjadi." },
        { title: "Ditemukan", text: "Halaman yang menjawab pertanyaan orang di Google, sehingga pengunjung datang tanpa Anda membayar iklan setiap hari." },
      ],
    },
    guide: {
      label: "Cara memilih",
      title: "Mulai kecil, tumbuh saat terbukti.",
      sub: "Urutan yang kami sarankan untuk usaha yang baru pertama kali punya website.",
      items: [
        "Tulis satu kalimat: setelah membuka website, pengunjung harus melakukan apa? Itulah tombol utamanya.",
        "Kumpulkan sepuluh pertanyaan yang paling sering masuk ke WhatsApp. Jawabannya adalah isi halaman pertama Anda.",
        "Mulai dari landing page. Katalog, booking, dan dua bahasa bisa ditambahkan tanpa membangun ulang.",
        "Pakai domain atas nama sendiri sejak awal, supaya reputasinya di Google terkumpul di alamat milik Anda.",
        "Lihat angkanya setelah satu bulan: halaman mana yang dibaca, tombol mana yang ditekan. Baru putuskan tambahannya.",
      ],
    },
    workTitle: "Tiga usaha, tiga website yang berbeda.",
    workSub: "Kafe, travel umroh, dan agen properti. Semuanya proyek konsep untuk bisnis fiktif, dibuat untuk menunjukkan cara kami bekerja, dan semuanya live.",
    faqs: [
      { q: "Jenis usaha saya tidak ada di daftar. Bisa?", a: "Bisa. Daftar ini hanya yang paling sering dicari. Bengkel, percetakan, laundry, distributor, yayasan, sampai komunitas memakai proses yang sama: satu obrolan, satu blueprint tertulis, lalu pengerjaan." },
      { q: "Apakah harganya berbeda untuk setiap jenis usaha?", a: "Tidak. Harga awal landing page sama untuk semua. Yang mengubah angka adalah fiturnya, seperti katalog, booking, atau dua bahasa, dan itu tertulis di blueprint sebelum Anda setuju." },
      { q: "Apakah kalian memakai template per jenis usaha?", a: "Tidak. Demonya menunjukkan kemampuan, bukan tema yang tinggal diganti logonya. Tampilan website Anda dirancang dari brand dan isi Anda sendiri." },
    ],
  },
  umkm: {
    title: "Jasa Pembuatan Website UMKM, Mulai {from}",
    description: "Jasa pembuatan website UMKM mulai {from}: satu halaman yang jelas, tombol WhatsApp, dan domain atas nama Anda. Tayang dalam 3–5 hari kerja.",
    crumb: "Website UMKM",
    card: "Satu halaman yang jelas untuk usaha yang selama ini hidup di Instagram dan WhatsApp.",
    headline: { lead: "Website UMKM yang sederhana,", em: "dan langsung bekerja." },
    intro: "Usaha kecil jarang membutuhkan website besar. Yang dibutuhkan adalah satu alamat yang bisa dipercaya: apa yang dijual, berapa harganya, di mana lokasinya, dan tombol untuk memesan.",
    uses: {
      label: "Isi halaman",
      title: "Enam bagian, satu halaman, selesai.",
      sub: "Susunan ini cukup untuk sebagian besar UMKM, dan sudah masuk dalam harga awal.",
      items: [
        { title: "Kalimat pembuka", text: "Apa yang Anda jual dan untuk siapa, terbaca dalam tiga detik di layar HP." },
        { title: "Produk andalan", text: "Tiga sampai enam produk terlaris dengan foto dan harga. Sisanya cukup di Instagram atau marketplace." },
        { title: "Alasan memilih Anda", text: "Bahan, proses, atau garansi yang benar-benar Anda jalankan, bukan kalimat umum yang dipakai semua orang." },
        { title: "Izin yang dimiliki", text: "NIB, PIRT, atau sertifikat halal, bila ada. Pembeli dari luar kota memperhatikannya." },
        { title: "Lokasi dan jam buka", text: "Peta, patokan, dan jam yang benar, supaya tidak ada pelanggan yang datang saat tutup." },
        { title: "Tombol pesan", text: "Membuka WhatsApp dengan pesan yang sudah terisi nama produknya, jadi admin tidak perlu bertanya dari awal." },
      ],
    },
    guide: {
      label: "Jujur dulu",
      title: "Kapan UMKM belum perlu website.",
      sub: "Lebih baik Anda tahu sekarang daripada menyesal setelah membayar.",
      items: [
        "Kalau produknya masih berganti setiap minggu, tunda dulu. Rapikan katalog di WhatsApp Business yang gratis.",
        "Kalau semua pembeli datang dari satu marketplace dan Anda belum ingin keluar dari sana, website belum mendesak.",
        "Kalau orang sering bertanya \"ini asli tidak?\" atau \"tokonya di mana?\", website mulai terasa manfaatnya.",
        "Kalau Anda ingin memasok ke hotel, kantor, atau toko lain, website hampir selalu ditanyakan.",
        "Kalau anggaran terbatas, dahulukan profil Google Maps yang gratis, lalu landing page setelahnya.",
      ],
    },
    workTitle: "Contoh untuk usaha yang tidak besar.",
    workSub: "Katering, barbershop, dan coffee shop fiktif. Fiturnya lebih lengkap dari harga awal, supaya Anda melihat sejauh mana website bisa tumbuh.",
    faqs: [
      { q: "Berapa biaya website UMKM per tahun?", a: "Setelah website selesai, yang rutin adalah perpanjangan domain, ditagih sesuai biaya aslinya. Untuk landing page biasa, hosting sering kali cukup memakai paket gratis. Perawatan dari kami tidak wajib." },
      { q: "Bukankah ada website gratis untuk UMKM?", a: "Ada, dan untuk mencoba-coba itu pilihan yang masuk akal. Batasnya biasanya alamat yang bukan milik Anda sendiri, tampilan yang seragam, dan fitur yang sulit ditambah saat usaha berkembang." },
      { q: "Apakah saya bisa mengganti harga sendiri?", a: "Bisa, dengan upgrade editor sederhana. Kalau perubahannya jarang, lebih hemat meminta kami mengerjakannya per perubahan tanpa berlangganan." },
    ],
  },
  "company-profile": {
    title: "Jasa Pembuatan Website Company Profile Perusahaan",
    description: "Jasa pembuatan website company profile untuk PT, CV, dan pabrik: profil, legalitas, portofolio, dan dua bahasa. Harga awal {from}, tertera terbuka.",
    crumb: "Company profile",
    card: "Untuk PT, CV, dan pabrik yang dicek dulu sebelum diajak kerja sama.",
    headline: { lead: "Website company profile", em: "yang lolos pemeriksaan calon klien." },
    intro: "Bagian pengadaan membuka website Anda sebelum membalas penawaran. Mereka mencari bukti: siapa di baliknya, apa kapasitasnya, dan apakah perusahaan ini benar-benar ada.",
    uses: {
      label: "Halaman",
      title: "Yang dibaca bagian pengadaan.",
      sub: "Urutan berdasarkan apa yang biasanya dicek lebih dulu, bukan berdasarkan struktur organisasi.",
      items: [
        { title: "Ringkasan perusahaan", text: "Bidang usaha, tahun berdiri, dan wilayah kerja dalam satu paragraf yang bisa disalin ke laporan mereka." },
        { title: "Produk atau jasa", text: "Satu halaman per lini usaha dengan spesifikasi, bukan satu daftar panjang yang sulit dibandingkan." },
        { title: "Kapasitas", text: "Jumlah produksi, armada, alat, atau tenaga ahli. Angka yang nyata lebih meyakinkan daripada kata terpercaya." },
        { title: "Legalitas", text: "NIB, akta, dan sertifikat ditampilkan seperlunya. Nomor dokumen boleh terlihat, salinan lengkapnya cukup dikirim saat diminta." },
        { title: "Pengalaman", text: "Proyek yang boleh Anda sebutkan, dengan tahun dan lingkupnya. Mintalah izin klien sebelum memajang logonya." },
        { title: "Unduhan PDF", text: "Profil perusahaan dalam satu berkas, karena banyak proses tender masih memintanya." },
      ],
    },
    guide: {
      label: "Detail kecil",
      title: "Yang membedakan profil serius dari formalitas.",
      sub: "Kebanyakan company profile gagal di bagian ini, bukan di desainnya.",
      items: [
        "Pakai email dengan domain perusahaan. Penawaran dari alamat gratis terlihat kurang meyakinkan di sebelah website yang rapi.",
        "Domain .co.id membutuhkan dokumen legal perusahaan. Kalau dokumennya belum siap, .com bisa tayang lebih dulu.",
        "Pakai foto kantor, gudang, dan tim yang asli. Foto stok orang bersalaman langsung dikenali.",
        "Tulis versi bahasa Inggris hanya kalau memang ada pembeli asing, dan terjemahkan dengan benar sampai istilah teknisnya.",
        "Tentukan siapa yang memperbarui halaman ini setiap enam bulan. Profil dengan berita terakhir tiga tahun lalu justru merugikan.",
      ],
    },
    workTitle: "Perusahaan fiktif, website sungguhan.",
    workSub: "Produsen saus yang mengekspor, kontraktor, dan kantor notaris. Tiga cara berbeda untuk menunjukkan bahwa sebuah perusahaan bisa dipercaya.",
    faqs: [
      { q: "Berapa harga website company profile?", a: "Harga awal di halaman ini berlaku untuk satu halaman. Company profile lengkap sampai enam halaman adalah upgrade, dan angkanya kami kunci di blueprint setelah tahu jumlah halaman serta bahasanya." },
      { q: "Kami sudah punya company profile PDF. Bisa dipakai?", a: "Bisa, dan itu mempercepat pekerjaan. Isinya kami susun ulang untuk layar, karena teks yang nyaman di brosur biasanya terlalu padat untuk HP." },
      { q: "Apakah source code diserahkan ke perusahaan kami?", a: "Ya, setelah pelunasan. Domain dan hosting juga terdaftar atas nama perusahaan Anda, jadi tim IT internal bisa melanjutkannya kapan saja." },
    ],
  },
  "toko-online": {
    title: "Jasa Pembuatan Website Toko Online & Katalog Produk",
    description: "Jasa pembuatan website toko online dan katalog produk: foto, varian, keranjang, dan pesanan ke WhatsApp. Mulai {from}, tanpa potongan dari kami.",
    crumb: "Toko online",
    card: "Dari katalog dengan pesanan WhatsApp sampai keranjang dan pembayaran.",
    headline: { lead: "Website toko online", em: "yang datanya milik Anda." },
    intro: "Di marketplace, pelanggan mengingat nama marketplace-nya. Di toko sendiri, mereka mengingat Anda. Keduanya bisa berjalan bersama: marketplace untuk ditemukan, website untuk pelanggan yang kembali.",
    uses: {
      label: "Tiga tingkat",
      title: "Pilih sesuai jumlah pesanan, bukan sesuai keinginan.",
      sub: "Toko dengan lima pesanan sehari tidak membutuhkan sistem untuk lima ratus.",
      items: [
        { title: "Katalog", text: "Produk dengan foto, ukuran, dan harga. Tombol pesan membuka WhatsApp dengan nama barangnya. Tidak ada keranjang yang perlu dirawat." },
        { title: "Keranjang ke WhatsApp", text: "Pembeli memilih beberapa barang, totalnya terhitung, lalu seluruh pesanan terkirim sebagai satu chat yang rapi." },
        { title: "Pembayaran online", text: "QRIS dan transfer lewat payment gateway, dengan status lunas otomatis. Masuk akal ketika mengecek mutasi mulai menyita waktu." },
        { title: "Varian dan stok", text: "Ukuran atau warna yang habis tidak bisa dipilih, sehingga Anda berhenti meminta maaf setelah pembeli mentransfer." },
        { title: "Ongkos kirim", text: "Tarif tetap per wilayah untuk memulai. Penghitungan otomatis per kurir bisa menyusul saat volumenya sudah ada." },
        { title: "Halaman per produk", text: "Setiap produk punya alamat sendiri, bisa dibagikan di status, dan bisa muncul di pencarian Google." },
      ],
    },
    guide: {
      label: "Sebelum membuka",
      title: "Pekerjaan yang bukan soal website.",
      sub: "Toko online berhasil atau gagal di sini, siapa pun yang membuat websitenya.",
      items: [
        "Foto setiap produk dengan latar dan cahaya yang sama. Ini lebih berpengaruh daripada desain apa pun.",
        "Tulis ukuran dalam sentimeter dan bahan dengan nama yang jelas, supaya retur berkurang.",
        "Tetapkan aturan retur dan waktu kirim sebelum pesanan pertama, lalu tampilkan di halaman produk.",
        "Daftarkan payment gateway lebih awal. Pemeriksaan dokumennya bisa lebih lama daripada pembuatan websitenya.",
        "Siapkan satu orang yang memeriksa pesanan setiap hari. Website tidak mengemas barang.",
      ],
    },
    workTitle: "Coba berbelanja sebentar.",
    workSub: "Kafe dengan pemesanan dari meja, coffee shop yang mengirim keranjang ke WhatsApp, dan toko hijab yang dilayani asisten AI. Semuanya fiktif, jadi pesan saja sepuasnya.",
    faqs: [
      { q: "Berapa biaya membuat website toko online?", a: "Halaman pembuka dimulai dari harga yang tertera di atas. Katalog sampai 20 item, keranjang, dan pembayaran adalah upgrade dengan angka tertulis di blueprint. Payment gateway memungut biaya per transaksi, langsung dari mereka, tanpa tambahan dari kami." },
      { q: "Bisa dibuatkan toko seperti marketplace besar?", a: "Marketplace dengan banyak penjual adalah pekerjaan yang jauh lebih besar dari yang kami tawarkan, dan jarang dibutuhkan di awal. Untuk satu merek dengan produknya sendiri, kami orang yang tepat." },
      { q: "Apakah toko di Shopee atau Tokopedia tetap jalan?", a: "Tetap. Website bisa menautkan ke sana untuk pembeli yang lebih nyaman di marketplace, dan dashboard kami bisa menggabungkan angka penjualannya bila dibutuhkan." },
    ],
  },
  "restoran-kafe": {
    title: "Jasa Pembuatan Website Restoran, Cafe & Menu Digital",
    description: "Jasa pembuatan website restoran dan cafe: menu digital QR, reservasi, dan lokasi yang mudah ditemukan. Mulai {from}, coba demonya dari meja Anda.",
    crumb: "Restoran & kafe",
    card: "Menu digital, reservasi, dan jam buka yang selalu benar.",
    headline: { lead: "Website restoran dan kafe", em: "yang membuat orang lapar." },
    intro: "Orang membuka website tempat makan untuk tiga hal: menunya, jam bukanya, dan cara ke sana. Kalau ketiganya terjawab dalam satu layar, mereka berangkat. Kalau menunya berupa PDF, sebagian menyerah.",
    uses: {
      label: "Di website",
      title: "Dari melihat menu sampai duduk di meja.",
      sub: "Tiga yang pertama cukup untuk memulai. Tiga berikutnya untuk tempat yang sudah ramai.",
      items: [
        { title: "Menu yang terbaca", text: "Teks sungguhan dengan harga dan foto, bukan foto daftar menu. Bisa dicari, bisa diterjemahkan, dan cepat dibuka." },
        { title: "Jam buka hari ini", text: "Status buka atau tutup yang menyesuaikan hari, termasuk hari libur dan jam pesanan terakhir." },
        { title: "Lokasi dan parkir", text: "Peta, patokan, dan keterangan parkir mobil. Rombongan memutuskan tempat dari hal seperti ini." },
        { title: "Menu QR di meja", text: "Satu kode per meja. Harga berubah di satu tempat, dan tidak ada lagi menu cetak yang dicoret." },
        { title: "Reservasi", text: "Tamu memilih jam, jumlah orang, dan area. Anda menerima ringkasannya tanpa percakapan panjang." },
        { title: "Pesan dari meja", text: "Pesanan masuk ke kasir dan dapur dengan nomor mejanya. Berguna saat pelayan kewalahan di akhir pekan." },
      ],
    },
    guide: {
      label: "Dapur dulu",
      title: "Lima hal yang sering terlewat.",
      sub: "Dari membuat demo kafe, kasir, dan katering, ini yang selalu perlu dibereskan di awal.",
      items: [
        "Tandai menu pedas, vegetarian, dan alergen. Pertanyaan ini datang setiap hari dan jawabannya tidak berubah.",
        "Tulis apakah harga sudah termasuk pajak dan layanan. Kejutan di kasir berakhir di ulasan Google.",
        "Foto sepuluh menu terlaris saja, tetapi foto dengan baik. Menu lain boleh tanpa gambar.",
        "Samakan jam buka di website, Google Maps, dan Instagram. Yang salah satu akan dipercaya orang.",
        "Putuskan siapa yang boleh menandai menu habis, dan pastikan orang itu bisa melakukannya dari HP.",
      ],
    },
    workTitle: "Pesan kopi yang tidak ada.",
    workSub: "Dua kafe fiktif dan satu aplikasi kasir. Di ADFA Cafe, pesanan dari meja benar-benar muncul di layar dapur demo.",
    faqs: [
      { q: "Apakah menu digital QR termasuk harga awal?", a: "Menu singkat di satu halaman termasuk, dan QR-nya bisa mengarah ke sana. Menu lengkap dengan foto per item, pesan dari meja, atau reservasi adalah upgrade yang dihitung di blueprint." },
      { q: "Bisa tersambung ke kasir yang sudah dipakai?", a: "Tergantung aplikasi kasirnya menyediakan sambungan resmi atau tidak. Kami periksa lebih dulu, dan mengatakan apa adanya kalau tidak bisa." },
      { q: "Apa bedanya dengan halaman di GoFood atau GrabFood?", a: "Aplikasi antar bagus untuk pesan antar. Website melayani orang yang ingin datang, memesan tempat untuk acara, atau melihat menu tanpa memasang aplikasi." },
    ],
  },
  "travel-umroh": {
    title: "Jasa Pembuatan Website Travel Umroh & Tour",
    description: "Jasa pembuatan website travel umroh, haji khusus, dan tour: paket, jadwal, sisa kursi, dan nomor izin. Mulai {from}, lihat demo Kafilah Zamrud.",
    crumb: "Travel umroh & tour",
    card: "Paket, jadwal, dan izin yang bisa diperiksa jamaah.",
    headline: { lead: "Website travel umroh", em: "yang menenangkan calon jamaah." },
    intro: "Calon jamaah menitipkan tabungan bertahun-tahun. Sebelum bertanya harga, mereka ingin yakin travelnya resmi, jadwalnya jelas, dan orangnya bisa dihubungi. Website yang baik menjawab ketiganya lebih dulu.",
    uses: {
      label: "Wajib ada",
      title: "Yang dicari jamaah dan keluarganya.",
      sub: "Sering kali yang membuka website adalah anaknya, yang mengecek atas nama orang tua.",
      items: [
        { title: "Nomor izin", text: "Izin PPIU atau PIHK di tempat yang terlihat, dengan saran untuk mencocokkannya di kanal resmi pemerintah." },
        { title: "Paket yang bisa dibandingkan", text: "Hotel, jarak ke masjid, maskapai, dan lama perjalanan dalam susunan yang sama untuk setiap paket." },
        { title: "Jadwal dan sisa kursi", text: "Tanggal berangkat dengan status kursi yang diperbarui, supaya admin tidak menjawab pertanyaan ini puluhan kali." },
        { title: "Termasuk dan tidak termasuk", text: "Visa, perlengkapan, handling, dan biaya lain ditulis terpisah. Kejelasan di sini mencegah kekecewaan di bandara." },
        { title: "Pembimbing", text: "Nama dan latar belakang pembimbing ibadah. Untuk banyak keluarga, ini penentu pilihan." },
        { title: "Cara mendaftar", text: "Langkah, dokumen, dan jadwal pembayaran, dari uang muka sampai pelunasan." },
      ],
    },
    guide: {
      label: "Kepercayaan",
      title: "Menulis dengan hati-hati.",
      sub: "Kasus travel bermasalah membuat calon jamaah waspada. Hargai kewaspadaan itu.",
      items: [
        "Jangan memakai foto jamaah tanpa izin, terutama saat mereka sedang beribadah.",
        "Hindari hitungan mundur dan kalimat yang menekan. Untuk ibadah, tekanan justru menimbulkan curiga.",
        "Tulis aturan pembatalan dan pengembalian dana dengan bahasa biasa, bukan hanya di lembar kontrak.",
        "Cantumkan rekening atas nama perusahaan, dan sebutkan bahwa pembayaran tidak pernah diminta ke rekening pribadi.",
        "Sediakan panduan manasik atau daftar perlengkapan. Isinya berguna, sering dibagikan di grup keluarga, dan membawa pengunjung baru.",
      ],
    },
    workTitle: "Perjalanan dalam satu scroll.",
    workSub: "Kafilah Zamrud adalah travel fiktif. Scroll-nya mengikuti perjalanan dari kantor sampai Makkah, dan di baliknya ada paket, jadwal, kalkulator biaya, serta asisten tanya jawab.",
    faqs: [
      { q: "Apakah website seperti demo Kafilah Zamrud sama harganya?", a: "Tidak. Harga awal di halaman ini adalah satu halaman dengan paket, izin, dan tombol WhatsApp. Film scroll, kalkulator, dan pelacak pendaftaran dihitung terpisah, dan bisa ditambahkan bertahap." },
      { q: "Kami agen atau cabang, belum punya izin sendiri. Bisa dibuatkan?", a: "Bisa, selama website menyebut dengan jelas travel berizin yang menaungi Anda. Kami tidak menulis seolah-olah agen adalah penyelenggara." },
      { q: "Bisa untuk open trip dan tour biasa?", a: "Bisa. Susunannya mirip: itinerary per hari, titik kumpul, kuota, dan apa yang perlu dibawa. Bagian perizinan menyesuaikan jenis usahanya." },
    ],
  },
  "rental-dealer-mobil": {
    title: "Jasa Pembuatan Website Rental, Dealer & Sales Mobil",
    description: "Jasa pembuatan website rental mobil, dealer, showroom, dan sales mobil: daftar unit, harga, simulasi kredit, dan booking via WhatsApp. Mulai {from}.",
    crumb: "Rental & dealer mobil",
    card: "Daftar unit, harga sewa, dan booking, untuk rental, showroom, atau sales.",
    headline: { lead: "Website rental dan dealer mobil", em: "yang unitnya selalu siap dilihat." },
    intro: "Pembeli dan penyewa mobil membandingkan tiga sampai lima tempat sekaligus. Yang menang biasanya bukan yang termurah, melainkan yang paling cepat memberi foto, harga, dan syarat yang lengkap.",
    uses: {
      label: "Tiga usaha",
      title: "Rental, showroom, dan sales punya kebutuhan sendiri.",
      sub: "Ambil bagian yang sesuai. Tidak ada yang perlu semuanya.",
      items: [
        { title: "Rental: harga per durasi", text: "12 jam, 24 jam, dalam atau luar kota, dengan atau tanpa sopir. Tabel yang jelas memangkas separuh percakapan." },
        { title: "Rental: syarat sewa", text: "Dokumen, jaminan, dan aturan keterlambatan ditulis di depan, supaya yang menghubungi sudah siap." },
        { title: "Showroom: kondisi unit", text: "Tahun, kilometer, pajak, dan riwayat servis per mobil. Sebutkan juga kekurangannya, karena pembeli akan menemukannya." },
        { title: "Showroom: status terjual", text: "Unit yang laku ditandai hari itu juga. Mobil bekas yang sudah tidak ada adalah keluhan nomor satu pembeli." },
        { title: "Sales: harga dan promo bulan ini", text: "Harga OTR per kota dan promo dengan tanggal berakhir, supaya calon pembeli tahu halamannya masih berlaku." },
        { title: "Sales: simulasi kredit", text: "Uang muka dan tenor menghasilkan perkiraan cicilan, lengkap dengan catatan bahwa angka akhirnya dari leasing." },
      ],
    },
    guide: {
      label: "Foto unit",
      title: "Mobil dijual lewat foto, jadi mulai dari situ.",
      sub: "Bisa dengan HP. Yang penting konsisten untuk setiap unit.",
      items: [
        "Cuci mobilnya, lalu foto saat pagi atau sore. Matahari siang membuat cat terlihat kusam dan penuh pantulan.",
        "Ambil delapan sudut yang sama untuk semua unit: depan, belakang, dua sisi, dashboard, jok, bagasi, dan odometer.",
        "Tutup pelat nomor bila unitnya milik orang lain atau masih disewa.",
        "Foto juga baret atau penyok. Pembeli yang tahu sejak awal jarang menawar habis-habisan di lokasi.",
        "Untuk sales, pakai foto resmi dari merek hanya bila diizinkan, dan jelaskan bahwa website itu milik sales, bukan situs resmi merek.",
      ],
    },
    workTitle: "Masuk ke showroom-nya.",
    workSub: "Arka Motor Gallery adalah showroom fiktif: katalog, perbandingan berdampingan, simulasi pembiayaan, dan booking kunjungan, semuanya bisa dicoba.",
    faqs: [
      { q: "Saya sales perorangan. Apakah perlu website sendiri?", a: "Berguna kalau Anda ingin pelanggan mengingat nama Anda, bukan hanya mereknya. Satu halaman dengan daftar harga, promo, dan WhatsApp sudah cukup, dan tetap milik Anda saat pindah dealer." },
      { q: "Bisakah unit ditambah sendiri tanpa menghubungi kalian?", a: "Bisa, dengan upgrade editor. Anda mengisi foto, tahun, dan harga dari HP, lalu unitnya langsung tampil dengan susunan yang sama." },
      { q: "Apakah booking rental bisa mencegah jadwal bentrok?", a: "Bisa, kalau semua pemesanan dicatat di kalender yang sama, termasuk yang lewat telepon. Fitur ini dihitung terpisah dari halaman awal." },
    ],
  },
  "properti-kos": {
    title: "Jasa Pembuatan Website Properti, Perumahan & Kos",
    description: "Jasa pembuatan website properti untuk developer perumahan, agen, dan pemilik kos: tipe unit, site plan, ketersediaan, jadwal survei. Mulai {from}.",
    crumb: "Properti & kos",
    card: "Untuk developer perumahan, agen properti, dan pemilik kos.",
    headline: { lead: "Website properti dan kos", em: "yang menyaring sebelum survei." },
    intro: "Survei yang sia-sia menghabiskan waktu kedua pihak. Website properti yang baik membuat orang datang sesudah tahu harga, ukuran, dan lokasinya, sehingga yang tersisa tinggal memastikan kecocokan.",
    uses: {
      label: "Isi utama",
      title: "Untuk perumahan, agen, dan kos.",
      sub: "Setiap baris di bawah menjawab pertanyaan yang biasanya datang lewat chat.",
      items: [
        { title: "Tipe dan denah", text: "Luas tanah, luas bangunan, dan denah dengan ukuran per ruang, bukan sekadar gambar tiga dimensi." },
        { title: "Site plan", text: "Kavling yang masih tersedia, dipesan, dan terjual dalam satu gambar yang bisa diklik." },
        { title: "Perkiraan cicilan", text: "Simulasi KPR dari harga dan uang muka, dengan catatan bahwa keputusan akhirnya ada di bank." },
        { title: "Status dokumen", text: "Jenis sertifikat dan perizinan bangunan. Pembeli yang serius menanyakannya paling awal." },
        { title: "Kamar kos", text: "Ukuran, fasilitas, dan listrik termasuk atau tidak, dengan ketersediaan per kamar." },
        { title: "Lingkungan sekitar", text: "Waktu tempuh yang jujur ke kampus, pabrik, stasiun, atau tol pada jam sibuk." },
      ],
    },
    guide: {
      label: "Sebelum tayang",
      title: "Yang membuat iklan properti dipercaya.",
      sub: "Berlaku untuk satu rumah kos maupun satu perumahan.",
      items: [
        "Bedakan foto asli dan gambar rancangan. Beri keterangan pada setiap gambar yang masih berupa rencana.",
        "Tulis harga mulai beserta tipe yang dimaksud, supaya calon pembeli tidak merasa terpancing.",
        "Untuk kos, tulis aturan tamu, jam malam, dan deposit. Penyewa yang cocok justru mencari aturan yang jelas.",
        "Untuk perumahan, pisahkan fasilitas yang sudah jadi dari yang masih direncanakan.",
        "Cabut unit yang sudah laku. Satu iklan basi membuat seluruh daftar diragukan.",
      ],
    },
    workTitle: "Survei tanpa berangkat.",
    workSub: "Dwara Properti dan ADFA Kos sama-sama fiktif. Pintu rumahnya terbuka saat Anda scroll, lalu Anda bisa memeriksa denah, harga, dan ketersediaannya.",
    faqs: [
      { q: "Pemilik kos dengan sepuluh kamar, apakah sepadan?", a: "Sepadan kalau Anda sering menjawab pertanyaan yang sama atau ingin mengurangi ketergantungan pada aplikasi pencari kos. Kalau kamar selalu penuh dari mulut ke mulut, Anda belum membutuhkannya." },
      { q: "Bisa untuk satu proyek perumahan saja?", a: "Bisa, dan itu bentuk yang paling umum: satu landing page per proyek dengan tipe, site plan, dan formulir survei. Setelah habis terjual, halamannya bisa diarahkan ke proyek berikutnya." },
      { q: "Bisakah data peminat langsung masuk ke tim marketing?", a: "Bisa. Formulir dapat mengirim ke WhatsApp atau Google Sheets, lengkap dengan tipe yang diminati, sehingga pembagian ke sales tidak perlu disalin manual." },
    ],
  },
  "kontraktor-interior": {
    title: "Jasa Pembuatan Website Kontraktor, Arsitek & Interior",
    description: "Jasa pembuatan website kontraktor, arsitek, dan desain interior: portofolio proyek, lingkup kerja, dan permintaan penawaran. Harga awal {from}.",
    crumb: "Kontraktor & interior",
    card: "Portofolio proyek yang bercerita, dan permintaan penawaran yang lengkap.",
    headline: { lead: "Website kontraktor dan interior", em: "yang dibangun dari hasil kerja." },
    intro: "Pemilik rumah takut pada dua hal: biaya yang membengkak dan proyek yang ditinggal. Website Anda sebaiknya menjawab dua ketakutan itu, bukan sekadar memajang foto bangunan yang indah.",
    uses: {
      label: "Portofolio",
      title: "Satu proyek yang lengkap mengalahkan tiga puluh foto.",
      sub: "Susun setiap proyek seperti cerita pendek. Lima proyek sudah cukup untuk memulai.",
      items: [
        { title: "Kondisi awal", text: "Foto sebelum pengerjaan dan masalah yang harus diselesaikan. Tanpa ini, hasil akhirnya kehilangan konteks." },
        { title: "Lingkup kerja", text: "Struktur, renovasi, interior, atau semuanya, dengan luas dan lokasi kota tanpa alamat lengkap pemiliknya." },
        { title: "Proses", text: "Tiga atau empat foto saat pengerjaan. Besi dan pipa yang rapi meyakinkan orang yang paham." },
        { title: "Waktu", text: "Rencana dan kenyataan jadwalnya. Keterlambatan yang dijelaskan lebih dipercaya daripada tidak disebut." },
        { title: "Material", text: "Merek dan spesifikasi yang dipakai, karena di sinilah penawaran murah dan mahal biasanya berbeda." },
        { title: "Hasil", text: "Sudut yang sama dengan foto awal, supaya perubahannya langsung terlihat." },
      ],
    },
    guide: {
      label: "Penawaran",
      title: "Formulir yang menyaring peminat.",
      sub: "Pertanyaan yang tepat menghemat survei yang tidak akan menjadi proyek.",
      items: [
        "Tanyakan jenis pekerjaan, luas, kota, dan kapan ingin dimulai. Empat jawaban ini cukup untuk telepon pertama.",
        "Tanyakan kisaran anggaran dalam pilihan rentang. Orang enggan mengetik angka, tetapi mau memilih.",
        "Izinkan unggahan foto atau denah. Satu gambar sering menggantikan sepuluh pertanyaan.",
        "Tampilkan harga per meter persegi hanya bila Anda siap menjelaskan apa yang tidak termasuk di dalamnya.",
        "Cantumkan SBU, NIB, dan tenaga bersertifikat bila mengejar proyek pemerintah atau perusahaan.",
      ],
    },
    workTitle: "Dari gambar kerja menjadi rumah.",
    workSub: "Sangga Wastu adalah kontraktor fiktif. Scroll mengubah gambarnya menjadi rumah jadi, lalu ada kalkulator estimasi dan dasbor progres untuk pemilik proyek.",
    faqs: [
      { q: "Proyek kami banyak, tetapi fotonya berantakan. Bagaimana?", a: "Kirimkan semuanya. Kami memilih yang layak, merapikan cahaya dan potongannya, lalu memberi daftar foto yang sebaiknya diambil ulang di proyek berikutnya." },
      { q: "Bisa ada kalkulator estimasi biaya bangun?", a: "Bisa, sebagai upgrade. Rumus dan harga satuannya dari Anda, karena angka yang keluar harus bisa Anda pertanggungjawabkan saat survei." },
      { q: "Apakah klien bisa memantau progres dari website?", a: "Bisa, dengan dashboard proyek berisi foto mingguan dan persentase. Ini pekerjaan tersendiri di luar halaman profil, dan masuk akal bila Anda menangani beberapa proyek bersamaan." },
    ],
  },
  sekolah: {
    title: "Jasa Pembuatan Website Sekolah, Pesantren & Kursus",
    description: "Jasa pembuatan website sekolah, pesantren, dan lembaga kursus: profil, penerimaan murid baru, pengumuman, dan domain sch.id. Harga awal {from}.",
    crumb: "Sekolah & kursus",
    card: "Profil, penerimaan murid baru, dan pengumuman yang mudah diperbarui guru.",
    headline: { lead: "Website sekolah", em: "yang dibaca orang tua murid." },
    intro: "Banyak website sekolah berhenti di sambutan kepala sekolah. Padahal orang tua mencari biaya, jadwal pendaftaran, dan suasana belajarnya. Kami menyusunnya dari pertanyaan mereka.",
    uses: {
      label: "Kebutuhan",
      title: "Untuk orang tua, guru, dan calon murid.",
      sub: "Bagian mana yang didahulukan tergantung musimnya. Menjelang tahun ajaran baru, pendaftaran yang utama.",
      items: [
        { title: "Penerimaan murid baru", text: "Jadwal, syarat, biaya, dan alur pendaftaran di satu halaman, dengan status dibuka atau ditutup." },
        { title: "Program belajar", text: "Kurikulum, ekstrakurikuler, atau target hafalan, ditulis untuk orang tua dan bukan untuk asesor." },
        { title: "Biaya", text: "Uang pangkal, SPP, seragam, dan kegiatan. Kalau belum ingin memajang angka, tulis cara menanyakannya." },
        { title: "Pengumuman", text: "Libur, ujian, dan kegiatan, dalam tulisan pendek yang bisa dibagikan ke grup wali murid." },
        { title: "Guru dan fasilitas", text: "Foto ruang kelas yang sebenarnya dan nama pengajarnya, tanpa data pribadi mereka." },
        { title: "Kursus dan bimbel", text: "Level, jadwal, dan sisa tempat per kelas, dengan tombol untuk ikut kelas percobaan." },
      ],
    },
    guide: {
      label: "Perlu dijaga",
      title: "Data murid bukan bahan konten.",
      sub: "Lima kebiasaan yang kami sarankan untuk lembaga pendidikan mana pun.",
      items: [
        "Minta persetujuan tertulis orang tua sebelum menampilkan wajah murid, dan hapus bila mereka berubah pikiran.",
        "Jangan memajang nama lengkap bersama kelas, NISN, atau nilai. Pengumuman kelulusan cukup memakai nomor peserta.",
        "Domain sch.id memerlukan surat dari sekolah. Siapkan lebih awal karena ada pemeriksaan dokumen.",
        "Daftarkan domain dan hosting atas nama lembaga, bukan guru TIK yang mungkin pindah tugas.",
        "Pilih dua orang yang bisa memperbarui pengumuman, supaya website tidak berhenti saat satu orang cuti.",
      ],
    },
    workTitle: "",
    workSub: "",
    faqs: [
      { q: "Apakah sudah ada contoh website sekolah buatan kalian?", a: "Belum. Demo kami baru mencakup kafe, properti, travel, notaris, dan usaha lain, dan semuanya bisa dibuka di halaman Karya. Cara kerjanya sama, dan kami lebih suka mengatakannya di depan." },
      { q: "Apakah website sekolah bisa untuk ujian online?", a: "Sistem ujian adalah aplikasi yang jauh lebih besar. Untuk itu kami menyarankan platform yang sudah matang, dan website sekolah cukup menautkan ke sana." },
      { q: "Bagaimana kalau anggaran sekolah cair per tahun ajaran?", a: "Pekerjaan bisa dibagi: profil dan pendaftaran dulu, pengumuman serta halaman lain di anggaran berikutnya. Setiap tahap punya blueprint dan invoice sendiri." },
    ],
  },
  "klinik-salon": {
    title: "Jasa Pembuatan Website Klinik, Salon & Barbershop",
    description: "Jasa pembuatan website klinik, dokter gigi, salon, dan barbershop: jadwal praktik, layanan, dan booking yang tidak bentrok. Harga awal {from}.",
    crumb: "Klinik, salon & barbershop",
    card: "Jadwal, layanan, dan booking untuk usaha yang bekerja per jam.",
    headline: { lead: "Website klinik, salon, dan barbershop", em: "yang mengisi jam kosong." },
    intro: "Usaha yang bekerja per jam kehilangan uang setiap kali kursi kosong. Website dengan jadwal yang jelas membuat orang memesan pada malam hari, ketika resepsionis sudah pulang.",
    uses: {
      label: "Fungsi",
      title: "Dari mencari jadwal sampai duduk di kursi.",
      sub: "Klinik lebih banyak menjelaskan, salon lebih banyak memajang. Keduanya butuh jadwal.",
      items: [
        { title: "Jadwal praktik", text: "Siapa praktik hari apa, termasuk perubahan mendadak. Ini halaman yang paling sering dibuka pasien." },
        { title: "Layanan dan durasi", text: "Lama pengerjaan dan kisaran harga, supaya pelanggan memilih waktu yang cukup." },
        { title: "Booking", text: "Hanya jam yang benar-benar kosong yang bisa dipilih, per dokter, terapis, atau barber." },
        { title: "Pengingat", text: "Pesan WhatsApp sehari sebelumnya dengan pilihan ganti jadwal, untuk menekan pelanggan yang tidak datang." },
        { title: "Persiapan", text: "Puasa sebelum tes, larangan setelah perawatan, atau dokumen yang dibawa, ditulis per layanan." },
        { title: "Hasil kerja", text: "Galeri potongan rambut, riasan, atau kuku yang asli, dengan izin orang di fotonya." },
      ],
    },
    guide: {
      label: "Khusus kesehatan",
      title: "Klinik punya batas yang tidak dimiliki salon.",
      sub: "Aturan promosi layanan kesehatan lebih ketat. Mintalah penanggung jawab klinik memeriksa teksnya sebelum tayang.",
      items: [
        "Hindari janji sembuh, kata paling, dan perbandingan dengan klinik lain. Jelaskan tindakannya, bukan keajaibannya.",
        "Periksa aturan yang berlaku sebelum memasang testimoni pasien atau foto sebelum dan sesudah tindakan medis.",
        "Cantumkan nama dan nomor izin praktik tenaga medis, karena pasien berhak memeriksanya.",
        "Jangan meminta keluhan medis lewat formulir biasa. Nama, layanan, dan jam sudah cukup untuk booking.",
        "Tulis nomor darurat atau rumah sakit rujukan, supaya kasus gawat tidak menunggu balasan chat.",
      ],
    },
    workTitle: "Coba booking potong rambut.",
    workSub: "Garis Barber adalah barbershop fiktif dengan booking lengkap. Telusur adalah asisten yang menjawab staf klinik fiktif dari SOP-nya sendiri.",
    faqs: [
      { q: "Apakah fitur booking termasuk harga awal?", a: "Belum. Harga awal mencakup halaman dengan layanan, jadwal, dan tombol WhatsApp. Booking dengan kalender adalah upgrade, dan sering kali baru sepadan saat admin mulai kewalahan." },
      { q: "Bisakah pelanggan membayar uang muka saat booking?", a: "Bisa, lewat payment gateway atas nama usaha Anda. Uang muka kecil biasanya cukup untuk mengurangi pemesan yang tidak datang." },
      { q: "Apakah data pasien aman?", a: "Cara paling aman adalah tidak mengumpulkannya. Website hanya menyimpan yang dibutuhkan untuk janji temu, dan rekam medis tetap di sistem klinik Anda." },
    ],
  },
  "wedding-katering": {
    title: "Jasa Pembuatan Website Wedding Organizer & Katering",
    description: "Jasa pembuatan website wedding organizer, katering, dekorasi, dan EO: paket, cek tanggal, dan penawaran yang cepat. Mulai {from}, demo tersedia.",
    crumb: "Wedding & katering",
    card: "Paket, cek tanggal, dan penawaran untuk usaha acara.",
    headline: { lead: "Website wedding organizer dan katering", em: "yang menjawab \"tanggal ini kosong?\"" },
    intro: "Calon pengantin menghubungi beberapa vendor dalam satu malam. Yang mendapat jadwal temu adalah yang paling cepat menjawab tanggal, kisaran harga, dan gaya kerjanya, bahkan sebelum Anda bangun.",
    uses: {
      label: "Alat jualan",
      title: "Mengurangi chat, bukan mengurangi kehangatan.",
      sub: "Bagian teknis dijawab website, sehingga pertemuan pertama bisa langsung membicarakan acaranya.",
      items: [
        { title: "Cek tanggal", text: "Tersedia, tinggal satu, atau penuh. Pertanyaan pertama setiap pasangan, terjawab tanpa menunggu." },
        { title: "Paket per jumlah tamu", text: "100, 300, atau 500 tamu dengan isi yang bisa dibandingkan, karena tamu adalah penentu biaya terbesar." },
        { title: "Kalkulator menu", text: "Untuk katering: pilih menu dan porsi, lalu total serta uang mukanya langsung terlihat." },
        { title: "Galeri per acara", text: "Satu acara satu halaman, dari persiapan sampai resepsi, dengan nama vendor lain yang terlibat." },
        { title: "Gaya dan adat", text: "Dekorasi, busana, dan urutan adat yang pernah Anda tangani, supaya keluarga besar ikut yakin." },
        { title: "Alur kerja", text: "Dari konsultasi, uang muka, rapat teknis, sampai hari H, dengan tanggung jawab masing-masing pihak." },
      ],
    },
    guide: {
      label: "Musim ramai",
      title: "Siapkan sebelum bulan baik tiba.",
      sub: "Permintaan datang bergelombang. Website harus siap ketika Anda justru sedang paling sibuk.",
      items: [
        "Perbarui kalender setiap kali uang muka masuk. Tanggal yang salah lebih merusak daripada tidak ada kalender.",
        "Tampilkan harga mulai. Pasangan dengan anggaran yang jauh berbeda akan menyaring dirinya sendiri.",
        "Minta izin pasangan dan fotografernya sebelum memajang foto, lalu cantumkan nama fotografernya.",
        "Tulis aturan pindah tanggal dan pembatalan sejak halaman paket, bukan baru di kontrak.",
        "Untuk katering, jelaskan tes rasa: gratis atau berbayar, untuk berapa orang, dan hari apa.",
      ],
    },
    workTitle: "Rencanakan acara yang tidak akan terjadi.",
    workSub: "Sekar Janji adalah wedding organizer fiktif di Bali, dan Dulang Laras katering fiktif di Jakarta Selatan. Kalkulator dan cek tanggalnya bisa Anda coba.",
    faqs: [
      { q: "Apakah kalian membuat undangan pernikahan digital?", a: "Bukan sebagai layanan tersendiri. Fokus kami adalah website untuk vendornya. Untuk satu undangan, penyedia khusus undangan digital lebih cepat dan lebih murah." },
      { q: "Bisa menampilkan harga tanpa membukanya untuk pesaing?", a: "Tampilkan harga mulai dan apa yang memengaruhinya, lalu rincian lengkap dikirim setelah calon klien mengisi tanggal dan jumlah tamu. Pesaing biasanya sudah tahu harga Anda." },
      { q: "Berapa lama membuat website untuk vendor acara?", a: "Halaman awal dalam 3 sampai 5 hari kerja setelah foto dan paketnya siap. Yang paling sering memperlambat justru memilih foto, jadi mulailah dari lima acara terbaik." },
    ],
  },
  "notaris-konsultan": {
    title: "Jasa Pembuatan Website Notaris, Pengacara & Konsultan",
    description: "Jasa pembuatan website notaris, PPAT, kantor hukum, dan konsultan: layanan, daftar dokumen, dan janji temu, dengan bahasa yang pantas. Mulai {from}.",
    crumb: "Notaris & konsultan",
    card: "Website yang menjelaskan tanpa beriklan, untuk profesi dengan kode etik.",
    headline: { lead: "Website notaris dan konsultan", em: "yang menjelaskan, bukan beriklan." },
    intro: "Klien kantor profesional datang dengan masalah yang belum mereka pahami. Website terbaik untuk Anda adalah yang membuat mereka mengerti langkahnya, membawa dokumen yang benar, dan datang tepat waktu.",
    uses: {
      label: "Isi yang pantas",
      title: "Informasi yang menghemat waktu kantor.",
      sub: "Setiap bagian mengurangi satu telepon yang sebenarnya tidak perlu.",
      items: [
        { title: "Daftar layanan", text: "Disusun menurut kebutuhan klien, seperti membeli rumah atau mendirikan PT, bukan menurut istilah hukum." },
        { title: "Dokumen yang dibawa", text: "Daftar per layanan dan per keadaan, misalnya bila pemilik sudah menikah atau sudah meninggal." },
        { title: "Alur dan waktu", text: "Tahapan dengan perkiraan lamanya, serta bagian mana yang bergantung pada instansi lain." },
        { title: "Komponen biaya", text: "Pajak dan biaya negara dipisahkan dari honorarium, supaya klien tahu uangnya ke mana." },
        { title: "Profil dan izin", text: "Nama, SK pengangkatan atau izin praktik, wilayah kerja, dan bahasa yang dikuasai." },
        { title: "Janji temu", text: "Pilihan jam dengan keterangan singkat keperluannya, tanpa meminta rincian perkara lewat formulir." },
      ],
    },
    guide: {
      label: "Kode etik",
      title: "Batas yang perlu dijaga bersama.",
      sub: "Beberapa profesi dibatasi dalam mempromosikan diri. Periksa kode etik organisasi Anda; teksnya selalu Anda setujui sebelum tayang.",
      items: [
        "Notaris dan advokat dibatasi untuk beriklan. Tulis informasi yang netral, tanpa kata terbaik, termurah, atau ajakan yang menekan.",
        "Jangan menyebut nama klien atau perkara, juga ketika hasilnya membanggakan.",
        "Beri tanggal pada artikel tentang peraturan, dan tandai bila aturannya sudah berubah.",
        "Tulis bahwa isi website bukan nasihat hukum, pajak, atau keuangan untuk keadaan tertentu.",
        "Kirim dokumen lewat jalur yang disepakati. Formulir website bukan tempat untuk KTP dan sertipikat.",
      ],
    },
    workTitle: "Satu akta, dari berkas sampai cap.",
    workSub: "Notaris Wiradipta adalah kantor fiktif: daftar dokumen yang menyesuaikan keadaan, simulasi pajak, dan lacak berkas.",
    faqs: [
      { q: "Apakah notaris boleh punya website?", a: "Batasnya diatur kode etik profesi, dan penafsirannya bisa berbeda di tiap daerah. Yang kami sarankan adalah website informasi tanpa unsur promosi, dan Anda memastikannya ke organisasi profesi sebelum tayang." },
      { q: "Bisa untuk konsultan pajak, akuntan, atau psikolog?", a: "Bisa. Susunannya serupa: masalah yang ditangani, cara kerja, izin, dan janji temu. Batas promosinya menyesuaikan aturan masing-masing profesi." },
      { q: "Bisakah klien melacak berkasnya sendiri?", a: "Bisa, sebagai upgrade. Klien memasukkan nomor berkas dan melihat tahapannya, tanpa isi dokumennya ditampilkan." },
    ],
  },
  biaya: {
    title: "Biaya Pembuatan Website: Rincian Harga yang Jujur",
    description: "Berapa biaya pembuatan website? Rincian domain, hosting, desain, dan perawatan, yang wajib dan yang bisa ditunda. Harga kami mulai {from}.",
    crumb: "Biaya pembuatan website",
    card: "Apa saja yang dibayar, mana yang wajib, dan mana yang bisa ditunda.",
    headline: { lead: "Berapa biaya pembuatan website?", em: "Ini rinciannya." },
    intro: "Penawaran untuk website yang terdengar sama bisa berbeda sepuluh kali lipat. Bukan selalu karena ada yang curang, melainkan karena isinya berbeda. Halaman ini menjelaskan apa yang sebenarnya Anda bayar.",
    uses: {
      label: "Komponen",
      title: "Enam hal di balik satu angka.",
      sub: "Mintalah setiap penawaran dipecah seperti ini, lalu bandingkan baris demi baris.",
      items: [
        { title: "Domain", text: "Alamat website, dibayar per tahun. Yang perlu dicek adalah harga perpanjangannya, karena promo tahun pertama sering jauh lebih rendah." },
        { title: "Hosting", text: "Tempat website berjalan. Landing page ringan sering cukup dengan paket gratis, sedangkan toko dan aplikasi membutuhkan yang berbayar." },
        { title: "Desain", text: "Template jadi, template yang disesuaikan, atau rancangan dari nol. Di sinilah selisih harga paling besar muncul." },
        { title: "Isi", text: "Menulis teks, memilih foto, dan menerjemahkan. Sering tidak disebut, lalu ternyata menjadi tugas Anda." },
        { title: "Fitur", text: "Setiap booking, pembayaran, atau login menambah pekerjaan dan pengujian. Daftar fitur yang pendek adalah penghematan terbaik." },
        { title: "Perawatan", text: "Perubahan isi, pembaruan keamanan, dan cadangan data. Tanyakan apakah wajib dan apa yang terjadi bila Anda berhenti." },
      ],
    },
    guide: {
      label: "Berhemat",
      title: "Mengurangi biaya tanpa mengurangi mutu.",
      sub: "Cara yang benar-benar menurunkan angka penawaran, termasuk penawaran dari kami.",
      items: [
        "Datang dengan teks dan foto yang sudah siap. Bahan yang lengkap memotong waktu pengerjaan.",
        "Mulai dari satu halaman. Lima halaman yang setengah kosong lebih mahal dan kurang meyakinkan.",
        "Tunda fitur yang belum pernah diminta pelanggan. Hampir semuanya bisa menyusul.",
        `Kumpulkan masukan menjadi satu daftar per putaran. Di kami ada ${REVISIONS.included} putaran revisi yang dijamin, dan tambahannya {extraRound} per putaran.`,
        "Waspadai kata seumur hidup. Domain dan hosting selalu punya biaya tahunan, dan seseorang harus membayarnya.",
      ],
    },
    workTitle: "Lihat apa yang mungkin.",
    workSub: "Tiga proyek konsep di ujung atas skala: film scroll, kalkulator, dan asisten. Website pertama Anda tidak perlu serumit ini.",
    faqs: [
      { q: "Mengapa ada jasa website ratusan ribu dan ada yang puluhan juta?", a: "Yang termurah umumnya memasang template yang sama dan mengganti isinya. Yang termahal mencakup riset, rancangan khusus, dan tim besar. Keduanya sah, selama Anda tahu mana yang sedang dibeli." },
      { q: "Mengapa harga kalian serendah itu?", a: `Karena studio kami baru, dan harga launching berlaku untuk ${LAUNCH_CLIENTS} klien pertama. Harga normalnya tertera di sebelahnya, dan berlaku sesudah itu.` },
      { q: "Apakah ada biaya tersembunyi?", a: `Tidak. Domain, hosting berbayar, dan layanan pihak ketiga ditagih sesuai biaya asli dan ditulis di blueprint. Perbaikan error gratis selama ${FIX_DAYS} hari, dan perawatan sesudahnya tidak wajib.` },
      { q: "Bagaimana cara pembayarannya?", a: "Setengah di awal dan setengah saat launch, setelah blueprint berisi harga dan scope Anda setujui. Tidak ada tagihan yang muncul di tengah jalan tanpa persetujuan tertulis." },
    ],
  },
};

const texts: Record<Lang, Record<string, LocalText>> = { en: nicheEn, id };

export function getNichePage(slug: string): NichePage | undefined {
  return nichePages.find((item) => item.slug === slug);
}

export function nicheText(lang: Lang, slug: string): LocalText {
  return texts[lang][slug]!;
}

/** The lowest price on a page, written in the page's currency. */
export function nicheFrom(lang: Lang, currency: Currency): string {
  return formatMoney(SINGLE.websites[currency].launch, currency, lang);
}
