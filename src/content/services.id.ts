/**
 * Indonesian copy for content/services.ts. Only the words live here: slugs, prices, tiers,
 * icons and portfolio links always come from the English file, so they can never drift apart.
 */
type PackageText = { label: string; name: string; meta: string; bestFor: string; features: string[] };

export type ServiceText = {
  name: string;
  shortName: string;
  headline: { lead: string; em: string };
  tagline: string;
  summary: string;
  timeline: string;
  deliverables: { title: string; text: string }[];
  fit: string[];
  packages: [PackageText, PackageText, PackageText];
  faqs: { q: string; a: string }[];
};

export const servicesId: Record<string, ServiceText> = {
  websites: {
    name: "Website & landing page",
    shortName: "Website",
    headline: { lead: "Website yang bekerja", em: "sekeras Anda." },
    tagline: "Cepat, jelas, dan dibuat untuk mengubah pengunjung jadi calon pelanggan.",
    summary:
      "Company profile, landing page, dan katalog yang didesain dari nol, dites di HP sungguhan, dan tayang dalam hitungan hari. Tanpa page builder, dan tanpa template yang juga dipakai sepuluh kompetitor Anda.",
    timeline: "3 hari sampai 3 minggu",
    deliverables: [
      { title: "Desain khusus untuk Anda", text: "Layout, tipografi, dan warna yang dibangun dari brand Anda, bukan tema jadi yang ditempeli logo." },
      { title: "Mobile first", text: "Sebagian besar pengunjung datang dari HP. Setiap halaman dicek dari lebar 360 px sampai monitor desktop." },
      {
        title: "Kecepatan yang terukur",
        text: "Gambar yang dioptimasi, font self-hosted, dan kode yang ramping. Target skor Lighthouse di atas 90 di mobile, dan laporannya kami tunjukkan.",
      },
      { title: "Mudah ditemukan di Google", text: "Judul dan deskripsi yang rapi, sitemap, gambar preview untuk media sosial, dan Search Console atas nama Anda." },
      { title: "Pesan sampai ke Anda", text: "Tombol WhatsApp dan form kontak yang tersambung ke channel yang benar-benar Anda cek." },
      { title: "Sepenuhnya milik Anda", text: "Domain, hosting, dan kode ada di akun Anda. Saat serah terima, Anda dapat panduan singkat dan sesi walkthrough." },
    ],
    fit: [
      "Selama ini pelanggan Anda arahkan ke bio Instagram atau halaman marketplace, dan Anda ingin punya rumah sendiri.",
      "Website Anda sekarang lambat, ketinggalan zaman, atau susah di-update.",
      "Anda sedang meluncurkan produk, cabang, atau kampanye dan butuh halaman yang tayang minggu ini.",
    ],
    packages: [
      {
        label: "Starter",
        name: "Landing page",
        meta: "3–5 hari kerja",
        bestFor: "Satu penawaran, satu halaman, tayang minggu ini.",
        features: [
          "Satu halaman, maksimal 6 section",
          "Desain khusus dan perapian copy",
          "Tombol WhatsApp dan form kontak",
          "SEO dasar dan gambar preview media sosial",
          "Setup domain dan hosting",
          "1 putaran revisi",
          "Perbaikan gratis 14 hari setelah launch",
        ],
      },
      {
        label: "Growth",
        name: "Company profile",
        meta: "7–10 hari kerja",
        bestFor: "Rumah digital lengkap untuk bisnis yang sudah berjalan.",
        features: [
          "Maksimal 6 halaman",
          "Design system khusus",
          "Blog atau katalog sampai 20 item",
          "Setup Search Console dan Google Business Profile",
          "Analytics yang ramah privasi",
          "2 putaran revisi",
          "Perbaikan gratis 30 hari setelah launch",
        ],
      },
      {
        label: "Pro",
        name: "Custom build",
        meta: "2–3 minggu",
        bestFor: "Dua bahasa, terintegrasi, dan siap berkembang.",
        features: [
          "Maksimal 12 halaman",
          "Bahasa Inggris dan Bahasa Indonesia",
          "Konten yang bisa Anda edit sendiri",
          "Integrasi: booking, link pembayaran, peta",
          "Asisten FAQ bawaan",
          "3 putaran revisi",
          "Perbaikan gratis 30 hari setelah launch",
        ],
      },
    ],
    faqs: [
      {
        q: "Pakai WordPress atau page builder?",
        a: "Tidak. Kami menulis website dengan framework web modern, jadi tetap cepat dan tidak ada plugin yang harus ditambal tiap bulan. Kalau ingin mengedit konten sendiri, paket Pro sudah termasuk editor sederhana.",
      },
      {
        q: "Bisa sekalian dibuatkan teksnya?",
        a: "Di semua paket, kami merapikan dan menyusun teks apa pun yang Anda berikan. Kalau mulai dari nol, kami wawancara Anda setengah jam lalu menyusun draft-nya. Setiap kata Anda setujui dulu sebelum tayang.",
      },
      {
        q: "Bagaimana dengan domain dan hosting?",
        a: "Kami daftarkan atau sambungkan domain atas nama Anda dan deploy ke hosting yang cocok. Kebanyakan website kecil cukup di tier gratis. Kalau ada yang berbayar, ditagih sesuai biaya asli dan disepakati dulu.",
      },
      {
        q: "Bisa bangun ulang website yang sudah ada?",
        a: "Bisa. Konten yang masih layak kami pindahkan, redirect kami pasang supaya Google tidak kehilangan halaman Anda, lalu website lama dipensiunkan.",
      },
    ],
  },
  "ai-chatbots": {
    name: "Chatbot AI",
    shortName: "Chatbot",
    headline: { lead: "Asisten yang tetap menjawab", em: "saat Anda tidur." },
    tagline: "Di WhatsApp atau website, dengan gaya bahasa Anda, dari informasi Anda sendiri.",
    summary:
      "Chatbot yang dilatih dari daftar harga, katalog, dan kebijakan bisnis Anda. Ia menjawab pertanyaan yang datang empat puluh kali sehari, mencatat order dan lead, lalu menyerahkan percakapan ke Anda saat butuh manusia.",
    timeline: "4 hari sampai 4 minggu",
    deliverables: [
      {
        title: "Berpegang pada konten Anda",
        text: "Jawabannya diambil dari FAQ, daftar harga, dan dokumen Anda. Kalau jawabannya tidak ada, ia bilang terus terang dan menawarkan bicara dengan manusia. Tidak ada harga karangan.",
      },
      { title: "WhatsApp dan web", text: "Widget di website, nomor WhatsApp Business, atau keduanya, dengan satu otak yang sama." },
      { title: "Order dan lead tercatat", text: "Nama, kebutuhan, dan detail order masuk ke Google Sheet atau inbox Anda, siap di-follow up." },
      { title: "Serah ke manusia", text: "Komplain, negosiasi, dan hal sensitif diteruskan ke Anda lengkap dengan riwayat percakapannya." },
      { title: "Dua bahasa", text: "Membalas dalam Bahasa Indonesia atau Inggris, mengikuti bahasa si penanya." },
      { title: "Disetel setelah launch", text: "Selama masa tuning, kami baca transkrip asli dan memperbaiki jawaban yang meleset." },
    ],
    fit: [
      "Tim Anda seharian menjawab pertanyaan yang sama soal harga, stok, dan jam buka.",
      "Pertanyaan masuk malam hari dan sudah dingin keesokan paginya.",
      "Anda ingin menerima order atau booking tanpa menambah admin.",
    ],
    packages: [
      {
        label: "Starter",
        name: "Asisten website",
        meta: "4–6 hari kerja",
        bestFor: "FAQ Anda terjawab di website, siang dan malam.",
        features: [
          "Widget chat untuk website Anda",
          "Dilatih dari maksimal 50 pertanyaan atau halaman",
          "Gaya bahasa dan warna brand Anda",
          "Arahkan ke channel kontak Anda saat tidak tahu",
          "Bahasa Indonesia dan Inggris",
          "Tuning 14 hari",
        ],
      },
      {
        label: "Growth",
        name: "WhatsApp + web",
        meta: "10–14 hari kerja",
        bestFor: "Jualan dan layanan pelanggan di tempat pelanggan Anda berada.",
        features: [
          "WhatsApp Business dan widget website",
          "Dilatih dari maksimal 200 pertanyaan atau halaman",
          "Lead dan order masuk ke Google Sheets",
          "Serah ke manusia dengan notifikasi",
          "Ringkasan percakapan bulanan",
          "Tuning 30 hari",
        ],
      },
      {
        label: "Pro",
        name: "Asisten terhubung",
        meta: "3–4 minggu",
        bestFor: "Jawaban dari stok, order, dan booking yang live.",
        features: [
          "Semua yang ada di Growth",
          "Data live: stok, status order, booking",
          "Alur bertahap: penawaran, booking, repeat order",
          "Halaman admin untuk update pengetahuannya",
          "Channel tambahan: Telegram atau Discord",
          "Tuning 60 hari",
        ],
      },
    ],
    faqs: [
      {
        q: "Apakah dia bisa mengarang jawaban?",
        a: "Ia dibuat supaya tidak begitu. Jawaban diambil dari konten yang Anda setujui, dan asistennya diinstruksikan untuk bilang tidak tahu daripada menebak. Asisten di situs ini bekerja dengan cara yang sama: coba tanyakan sesuatu yang tidak pernah kami tulis.",
      },
      {
        q: "Berapa biaya jalannya tiap bulan?",
        a: "Ada dua biaya pemakaian di luar fee kami: model AI dan, untuk WhatsApp, biaya percakapan dari Meta. Keduanya kami perkirakan di blueprint sebelum Anda setuju, dan ditagih sesuai biaya asli tanpa markup.",
      },
      {
        q: "Perlu nomor WhatsApp baru?",
        a: "Otomasi WhatsApp berjalan di WhatsApp Business Platform milik Meta. Tergantung setup Anda, itu berarti nomor khusus atau menyambungkan nomor yang sudah dipakai. Kami cek mana yang berlaku dan mengurus pendaftarannya bersama Anda.",
      },
      {
        q: "Bagaimana kalau dia tidak bisa menjawab?",
        a: "Ia bilang terus terang ke pelanggan dan menawarkan channel kontak Anda. Mulai paket Growth, Anda juga dapat notifikasi beserta transkripnya supaya bisa langsung turun tangan.",
      },
    ],
  },
  "data-dashboards": {
    name: "Dashboard data",
    shortName: "Dashboard",
    headline: { lead: "Angka bisnis Anda di satu layar,", em: "selalu terbaru." },
    tagline: "Penjualan, stok, dan arus kas, tanpa ada yang perlu membuka Excel.",
    summary:
      "Kami sambungkan spreadsheet dan file ekspor yang sudah Anda punya, merapikannya, lalu mengubahnya jadi dashboard yang bisa dibaca di HP sebelum toko buka.",
    timeline: "4 hari sampai 4 minggu",
    deliverables: [
      {
        title: "Pakai yang sudah ada",
        text: "Excel, Google Sheets, ekspor POS dan marketplace, atau database. Tim Anda tetap mencatat dengan cara yang sekarang.",
      },
      { title: "Data rapi masuk, grafik jelas keluar", text: "Tahap pembersihan menangkap salah ketik, duplikat, dan tanggal yang hilang sebelum grafiknya jadi menyesatkan." },
      {
        title: "Angka yang penting saja",
        text: "Omzet, margin, produk terlaris, stok lambat, dan tren, dipilih bersama Anda, bukan semua grafik yang bisa kami gambar.",
      },
      { title: "Update sendiri", text: "Diperbarui sesuai jadwal, jadi rapat hari Senin dimulai dengan angka hari Senin." },
      { title: "Dibuat untuk HP", text: "Tampilan untuk owner cukup satu jempol. Detailnya satu ketukan lebih dalam." },
      { title: "Setiap angka dijelaskan", text: "Glosarium singkat menjelaskan cara menghitung tiap angka, supaya tidak ada yang berdebat soal definisi." },
    ],
    fit: [
      "Tutup bulan berarti seharian copy-paste antar spreadsheet.",
      "Anda baru tahu produk habis setelah pelanggan yang memberi tahu.",
      "Anda punya data penjualan bertahun-tahun tapi tidak ada cara mudah melihat polanya.",
    ],
    packages: [
      {
        label: "Starter",
        name: "Satu tampilan",
        meta: "4–6 hari kerja",
        bestFor: "Satu sumber, satu halaman, yang penting-penting saja.",
        features: [
          "1 sumber data",
          "1 halaman dengan maksimal 6 grafik dan KPI",
          "Filter tanggal dan kategori",
          "Refresh harian",
          "Layout ramah HP",
          "Perbaikan gratis 14 hari setelah launch",
        ],
      },
      {
        label: "Growth",
        name: "Dashboard operasional",
        meta: "8–12 hari kerja",
        bestFor: "Penjualan, stok, dan keuangan di satu tempat.",
        features: [
          "Maksimal 3 sumber data",
          "Maksimal 4 halaman",
          "Pembersihan dan refresh otomatis",
          "Login untuk tim Anda",
          "Ringkasan mingguan lewat email",
          "Perbaikan gratis 30 hari setelah launch",
        ],
      },
      {
        label: "Pro",
        name: "Platform data",
        meta: "3–4 minggu",
        bestFor: "Pipeline yang serius di balik grafiknya.",
        features: [
          "Database pusat dan pipeline terjadwal",
          "Akses berdasarkan peran",
          "Peringatan saat angka melewati batas",
          "Prediksi penjualan atau stok",
          "Asisten untuk bertanya ke data",
          "Perbaikan gratis 60 hari setelah launch",
        ],
      },
    ],
    faqs: [
      {
        q: "Data kami berantakan. Masalah?",
        a: "Itu titik awal yang normal. Membersihkan data adalah bagian dari pekerjaan, dan kami tunjukkan apa saja yang diperbaiki supaya sumbernya bisa makin rapi ke depannya.",
      },
      {
        q: "Data kami disimpan di mana?",
        a: "Di akun milik Anda. Untuk skala kecil bisa di Google Sheet yang sudah Anda pakai; untuk yang lebih besar, di database yang kami buat atas nama Anda. Kami tidak menyimpan salinan setelah serah terima, kecuali Anda berlangganan paket perawatan.",
      },
      {
        q: "Bisa bertanya ke data pakai bahasa sehari-hari?",
        a: "Bisa, di paket Pro. Anda mengetik pertanyaan dengan bahasa sehari-hari dan mendapat jawabannya dalam bentuk angka atau grafik, lengkap dengan baris data di baliknya supaya bisa dicek.",
      },
      {
        q: "Perlu lisensi Power BI atau Tableau?",
        a: "Tidak. Dashboard dibuat dengan tools open source, jadi tidak ada biaya lisensi per pengguna.",
      },
    ],
  },
  automation: {
    name: "Otomasi workflow",
    shortName: "Otomasi",
    headline: { lead: "Kerjaan copy-paste,", em: "beres sebelum Anda bangun." },
    tagline: "Laporan, invoice, dan rekap yang berjalan sendiri.",
    summary:
      "Setiap bisnis punya pekerjaan yang sama setiap hari: laporan, rekap, invoice, cek stok. Kami ubah semuanya jadi script yang berjalan sesuai jadwal, mencatat apa yang dikerjakan, dan memberi tahu Anda kalau ada yang janggal.",
    timeline: "3 hari sampai 4 minggu",
    deliverables: [
      { title: "Laporan autopilot", text: "Angka harian atau mingguan dirangkum dan dikirim ke inbox atau grup tim Anda di jam yang Anda pilih." },
      { title: "Dokumen dibuat otomatis", text: "Invoice, kuitansi, dan penawaran dibuat dari form atau sheet, diberi nomor, dan disimpan sebagai PDF." },
      { title: "Order direkap", text: "Order dari chat, form, atau marketplace dikumpulkan di satu Google Sheet, bukan lima tab dan satu buku catatan." },
      { title: "Peringatan yang penting", text: "Stok menipis, pembayaran telat, atau hari yang tidak biasa ditandai selagi masih sempat bertindak." },
      { title: "Tercatat dan dipantau", text: "Setiap eksekusi dicatat. Kalau ada langkah yang gagal, Anda dapat notifikasi, bukan kekosongan diam-diam." },
      { title: "Terdokumentasi", text: "Catatan dengan bahasa sederhana: apa yang dikerjakan tiap otomasi, di mana berjalannya, dan cara menjedanya." },
    ],
    fit: [
      "Ada orang di tim Anda yang menghabiskan satu jam sehari memindahkan data antar aplikasi.",
      "Laporan telat atau terlewat setiap kali orang itu tidak masuk.",
      "Kesalahan di invoice atau rekap manual membuat Anda rugi uang atau malu.",
    ],
    packages: [
      {
        label: "Starter",
        name: "Satu workflow",
        meta: "3–5 hari kerja",
        bestFor: "Bereskan satu tugas yang paling menyebalkan.",
        features: [
          "1 workflow otomatis",
          "Maksimal 2 aplikasi yang tersambung",
          "Berjalan sesuai jadwal atau pemicu",
          "Notifikasi saat gagal",
          "Dokumentasi dengan bahasa sederhana",
          "Perbaikan gratis 14 hari setelah launch",
        ],
      },
      {
        label: "Growth",
        name: "Paket workflow",
        meta: "8–12 hari kerja",
        bestFor: "Kembalikan pagi hari admin Anda.",
        features: [
          "Maksimal 4 workflow",
          "Maksimal 5 aplikasi yang tersambung",
          "Invoice, kuitansi, dan penawaran PDF",
          "Log eksekusi di Google Sheets",
          "Walkthrough untuk staf",
          "Perbaikan gratis 30 hari setelah launch",
        ],
      },
      {
        label: "Pro",
        name: "Suite operasional",
        meta: "3–4 minggu",
        bestFor: "Rutinitas back-office, dari ujung ke ujung.",
        features: [
          "Maksimal 10 workflow",
          "Integrasi khusus lewat API",
          "Dashboard status terpusat",
          "Peringatan lewat email atau chat",
          "Workshop pemetaan proses",
          "Perbaikan gratis 60 hari setelah launch",
        ],
      },
    ],
    faqs: [
      {
        q: "Apa saja yang bisa diotomasi?",
        a: "Patokan gampangnya: kalau langkahnya bisa Anda tulis di kertas dan selalu sama, kemungkinan besar bisa diotomasi. Ceritakan tugasnya, dan kami jawab jujur apakah sepadan.",
      },
      { q: "Apakah ini menggantikan staf saya?", a: "Ini menggantikan satu jam paling membosankan di hari mereka. Keputusan yang butuh pertimbangan tetap di tangan manusia." },
      {
        q: "Bagaimana kalau aplikasinya berubah dan otomasinya rusak?",
        a: "Kegagalan memicu notifikasi, tidak lewat diam-diam. Perbaikan gratis selama masa setelah launch, dan sesudahnya ditanggung paket perawatan.",
      },
      {
        q: "Otomasinya berjalan di mana?",
        a: "Di layanan cloud yang terdaftar atas nama Anda. Banyak workflow kecil muat di tier gratis. Pemakaian berbayar ditagih sesuai biaya asli dan diperkirakan di awal.",
      },
    ],
  },
  "care-plans": {
    name: "Perawatan bulanan",
    shortName: "Perawatan",
    headline: { lead: "Hari launch bukan", em: "hari terakhir." },
    tagline: "Hosting, update, backup, dan perubahan kecil, diurus setiap bulan.",
    summary:
      "Website, chatbot, dan otomasi perlu dirawat: update, backup, harga yang berubah, produk baru. Paket perawatan menjadikan semua itu tugas seseorang, dan orang itu yang membangunnya.",
    timeline: "Bulanan",
    deliverables: [
      { title: "Tetap online", text: "Pemantauan uptime, perpanjangan SSL, dan hosting diurus. Kalau situs down, kami tahu lebih dulu dari Anda." },
      { title: "Tetap aman", text: "Update keamanan dan dependency dipasang, dan backup diambil sesuai jadwal." },
      { title: "Tetap terbaru", text: "Jam kerja bulanan untuk perubahan kecil: harga baru, foto, satu halaman, jawaban chatbot tambahan." },
      { title: "Tetap transparan", text: "Mulai paket Growth, laporan bulanan singkat: apa yang kami kerjakan, bagaimana performanya, apa langkah berikutnya." },
      { title: "Waktu respons yang jelas", text: "Anda tahu seberapa cepat kami membalas sebelum Anda membutuhkannya." },
      { title: "Tanpa kontrak mengikat", text: "Berhenti kapan saja dengan pemberitahuan 30 hari. Semuanya tetap ada di akun Anda." },
    ],
    fit: [
      "Tidak ada orang teknis di tim Anda, dan Anda ingin tetap begitu.",
      "Anda ingin perubahan selesai dalam hitungan hari, bukan menunggu freelancer muncul lagi.",
      "Website atau chatbot berpengaruh ke penjualan dan tidak boleh rusak diam-diam.",
    ],
    packages: [
      {
        label: "Essential",
        name: "Perawatan Essential",
        meta: "Dibalas maksimal 2 hari kerja",
        bestFor: "Menjaga situs kecil tetap aman dan online.",
        features: [
          "Pengelolaan hosting dan SSL",
          "Pemantauan uptime",
          "Update keamanan dan dependency",
          "Backup bulanan",
          "1 jam perubahan per bulan",
          "Dibalas maksimal 2 hari kerja",
        ],
      },
      {
        label: "Growth",
        name: "Perawatan Growth",
        meta: "Dibalas maksimal 1 hari kerja",
        bestFor: "Untuk situs dan chatbot yang sering berubah.",
        features: [
          "Semua yang ada di Essential",
          "Backup mingguan",
          "3 jam perubahan per bulan",
          "Update pengetahuan chatbot",
          "Laporan performa bulanan",
          "Dibalas maksimal 1 hari kerja",
        ],
      },
      {
        label: "Priority",
        name: "Perawatan Priority",
        meta: "Dibalas di hari yang sama (hari kerja)",
        bestFor: "Saat situs atau bot jadi bagian dari cara Anda berjualan.",
        features: [
          "Semua yang ada di Growth",
          "Backup harian",
          "8 jam perubahan atau fitur baru",
          "Sesi perencanaan tiap kuartal",
          "Prioritas perbaikan bug",
          "Dibalas di hari yang sama (hari kerja)",
        ],
      },
    ],
    faqs: [
      {
        q: "Apakah paket perawatan wajib?",
        a: "Tidak. Setiap proyek diserahkan dalam keadaan lengkap, dengan akun atas nama Anda. Paket perawatan untuk owner yang tidak mau memikirkan urusan teknis.",
      },
      {
        q: "Apa yang dihitung sebagai perubahan?",
        a: "Apa pun yang muat di jam bulanan: teks, gambar, harga, section baru, jawaban chatbot tambahan, penyesuaian laporan. Pekerjaan yang lebih besar dapat penawaran harga tetap tersendiri.",
      },
      {
        q: "Jam yang tidak terpakai bisa dibawa ke bulan depan?",
        a: "Jam di-reset tiap bulan, itulah yang membuat paketnya terjangkau. Kalau bulan depan akan sibuk, kabari kami dan kami atur jadwalnya.",
      },
      {
        q: "Bisa merawat sistem yang bukan buatan Anda?",
        a: "Biasanya bisa, setelah review singkat soal cara pembuatannya. Kalau terlalu rapuh untuk dirawat dengan bertanggung jawab, kami akan bilang terus terang.",
      },
      {
        q: "Apakah sudah termasuk hosting?",
        a: "Pengelolaannya termasuk. Kebanyakan situs kecil cukup di tier hosting gratis. Kalau butuh tier berbayar, ditagih sesuai biaya asli tanpa markup.",
      },
    ],
  },
};

export const alwaysIncludedId = [
  { title: "Harga disepakati, tertulis", text: "Blueprint mencantumkan scope, harga, dan tanggal. Tidak ada argo per jam yang jalan diam-diam." },
  { title: "Link preview pribadi", text: "Anda melihat pekerjaannya terbentuk sejak hari-hari pertama, bukan menunggu satu kejutan besar." },
  { title: "Akun atas nama Anda", text: "Domain, hosting, data, dan kode milik Anda sejak hari pertama. Tidak ada yang disandera." },
  { title: "Serah terima yang mudah diikuti", text: "Panduan tertulis singkat dan sesi walkthrough, dengan bahasa sederhana." },
  { title: "Masa perbaikan setelah launch", text: "Antara 14 dan 60 hari, tergantung paket, saat semua kesalahan kami diperbaiki gratis." },
  { title: "Langsung ke pembuatnya", text: "Anda bicara dengan dua orang yang mengerjakannya. Tidak ada perantara." },
];
