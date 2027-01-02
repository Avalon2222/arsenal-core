/**
 * Indonesian copy for content/services.ts. Only the words live here: slugs, prices, tiers,
 * icons and portfolio links always come from the English file, so they can never drift apart.
 */
import { FIX_DAYS, REVISIONS, SOCIAL_DAYS, SOCIAL_TERMS, VIDEO, VIDEO_SECONDS } from "./pricing.ts";

type PackageText = { label: string; name: string; meta: string; bestFor: string; features: string[]; priceNote?: string };

export type ServiceText = {
  name: string;
  shortName: string;
  headline: { lead: string; em: string };
  tagline: string;
  summary: string;
  timeline: string;
  deliverables: { title: string; text: string }[];
  fit: string[];
  /** The same number of entries as the English service, in the same order. */
  packages: PackageText[];
  upgrades: string[];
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
        label: "Mulai dari",
        name: "Landing page",
        meta: "3–5 hari kerja",
        bestFor: "Satu halaman yang menjual satu hal dengan baik, tayang minggu ini.",
        features: [
          "Satu halaman, maksimal 6 section",
          "Desain khusus dan perapian copy",
          "Tombol WhatsApp dan form kontak",
          "SEO dasar dan gambar preview media sosial",
          "Domain dan hosting dipasang atas nama Anda",
          `${REVISIONS.included} putaran revisi, dijamin`,
          `Perbaikan gratis ${FIX_DAYS} hari setelah launch`,
        ],
      },
    ],
    upgrades: ["Halaman lebih banyak: company profile lengkap sampai 6 halaman", "Blog atau katalog sampai 20 item", "Bahasa Indonesia dan Inggris", "Konten yang bisa Anda edit sendiri", "Booking, link pembayaran, atau peta", "Setup Search Console dan Google Business Profile"],
    faqs: [
      {
        q: "Pakai WordPress atau page builder?",
        a: "Tidak. Kami menulis website dengan framework web modern, jadi tetap cepat dan tidak ada plugin yang harus ditambal tiap bulan. Kalau ingin mengedit konten sendiri, editor sederhana adalah salah satu upgrade-nya.",
      },
      {
        q: "Bisa sekalian dibuatkan teksnya?",
        a: "Di semua paket, kami merapikan dan menyusun teks apa pun yang Anda berikan. Kalau mulai dari nol, kami wawancara Anda setengah jam lalu menyusun draft-nya. Setiap kata Anda setujui dulu sebelum tayang.",
      },
      {
        q: "Bagaimana dengan domain dan hosting?",
        a: "Kami daftarkan atau sambungkan domain atas nama Anda dan deploy ke hosting yang cocok dan memang mengizinkan pemakaian bisnis. Biaya hosting website kecil tergolong ringan, dan angkanya Anda lihat sebelum setuju: ditagih sesuai biaya asli, tanpa markup.",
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
        label: "Mulai dari",
        name: "Asisten website",
        meta: "4–6 hari kerja",
        bestFor: "FAQ Anda terjawab di situs, siang dan malam.",
        features: [
          "Widget chat untuk website",
          "Dilatih sampai 50 pertanyaan atau halaman",
          "Gaya bicara dan warna brand Anda",
          "Alih ke channel kontak Anda",
          "Bahasa Indonesia dan Inggris",
          `${REVISIONS.included} putaran revisi, dijamin`,
          `Tuning dan perbaikan gratis ${FIX_DAYS} hari`,
        ],
      },
    ],
    upgrades: ["Nomor WhatsApp Business dengan otak yang sama", "Lead dan order tercatat ke Google Sheets", "Alih ke manusia dengan notifikasi", "Data live: stok, status order, booking", "Alur bertahap: penawaran, booking, repeat order", "Channel tambahan: Telegram atau Discord"],
    faqs: [
      {
        q: "Apakah dia bisa mengarang jawaban?",
        a: "Ia dibuat supaya tidak begitu. Jawaban diambil dari konten yang Anda setujui, dan asistennya diinstruksikan untuk bilang tidak tahu daripada menebak. Asisten di situs ini bekerja dengan cara yang sama: coba tanyakan sesuatu yang tidak pernah kami tulis.",
      },
      {
        q: "Berapa biaya jalannya tiap bulan?",
        a: "Ada dua biaya pemakaian di luar fee kami: model AI dan, untuk WhatsApp, biaya pesan dari Meta. Keduanya kami perkirakan di blueprint sebelum Anda setuju, dan ditagih sesuai biaya asli tanpa markup.",
      },
      {
        q: "Perlu nomor WhatsApp baru?",
        a: "Otomasi WhatsApp berjalan di WhatsApp Business Platform milik Meta. Tergantung setup Anda, itu berarti nomor khusus atau menyambungkan nomor yang sudah dipakai. Kami cek mana yang berlaku dan mengurus pendaftarannya bersama Anda.",
      },
      {
        q: "Bagaimana kalau dia tidak bisa menjawab?",
        a: "Ia bilang terus terang ke pelanggan dan menawarkan channel kontak Anda. Dengan upgrade WhatsApp, Anda juga dapat notifikasi beserta transkripnya supaya bisa langsung turun tangan.",
      },
    ],
  },
  "data-dashboards": {
    name: "Data analytics & dashboard",
    shortName: "Data analytics & dashboard",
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
        label: "Mulai dari",
        name: "Satu tampilan",
        meta: "4–6 hari kerja",
        bestFor: "Satu sumber, satu halaman, yang penting-penting saja.",
        features: [
          "1 sumber data",
          "1 halaman, sampai 6 grafik dan KPI",
          "Filter tanggal dan kategori",
          "Pembaruan harian",
          "Tata letak ramah HP",
          `${REVISIONS.included} putaran revisi, dijamin`,
          `Perbaikan gratis ${FIX_DAYS} hari setelah launch`,
        ],
      },
    ],
    upgrades: ["Sumber lebih banyak: POS, ekspor marketplace, database", "Halaman tambahan dan login untuk tim Anda", "Ringkasan mingguan lewat email", "Peringatan saat angka melewati batas", "Prediksi penjualan atau stok", "Asisten untuk bertanya ke data"],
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
        a: "Bisa, sebagai upgrade. Anda mengetik pertanyaan dengan bahasa sehari-hari dan mendapat jawabannya dalam bentuk angka atau grafik, lengkap dengan baris data di baliknya supaya bisa dicek.",
      },
      {
        q: "Perlu lisensi Power BI atau Tableau?",
        a: "Tidak. Dashboard dibuat dengan tools open source, jadi tidak ada biaya lisensi per pengguna.",
      },
    ],
  },
  automation: {
    name: "Workflow optimization",
    shortName: "Workflow optimization",
    headline: { lead: "Kerjaan copy-paste,", em: "beres sebelum Anda bangun." },
    tagline: "Laporan, invoice, dan rekap yang berjalan sendiri.",
    summary:
      "Setiap bisnis punya pekerjaan yang sama setiap hari: laporan, rekap, invoice, cek stok. Kami rapikan langkahnya, lalu otomasi dengan script yang berjalan sesuai jadwal, mencatat apa yang dikerjakan, dan memberi tahu Anda kalau ada yang janggal.",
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
        label: "Mulai dari",
        name: "Satu workflow",
        meta: "3–5 hari kerja",
        bestFor: "Bereskan satu tugas yang paling menyebalkan.",
        features: [
          "1 workflow otomatis",
          "Sampai 2 aplikasi terhubung",
          "Berjalan sesuai jadwal atau pemicu",
          "Notifikasi saat gagal",
          "Dokumentasi bahasa sederhana",
          `${REVISIONS.included} putaran revisi, dijamin`,
          `Perbaikan gratis ${FIX_DAYS} hari setelah launch`,
        ],
      },
    ],
    upgrades: ["Workflow dan aplikasi terhubung lebih banyak", "Invoice, kuitansi, dan penawaran PDF", "Log run di Google Sheets", "Integrasi khusus lewat API", "Dashboard status terpusat", "Pendampingan staf"],
    faqs: [
      {
        q: "Apa saja yang bisa diotomasi?",
        a: "Patokan gampangnya: kalau langkahnya bisa Anda tulis di kertas dan selalu sama, kemungkinan besar bisa diotomasi. Ceritakan tugasnya, dan kami jawab jujur apakah sepadan.",
      },
      { q: "Apakah ini menggantikan staf saya?", a: "Ini menggantikan satu jam paling membosankan di hari mereka. Keputusan yang butuh pertimbangan tetap di tangan manusia." },
      {
        q: "Bagaimana kalau aplikasinya berubah dan otomasinya rusak?",
        a: `Kegagalan memicu notifikasi, tidak lewat diam-diam. Perbaikan gratis ${FIX_DAYS} hari setelah launch, sesudahnya ditanggung paket perawatan atau dibayar per perubahan.`,
      },
      {
        q: "Otomasinya berjalan di mana?",
        a: "Di layanan cloud yang terdaftar atas nama Anda. Workflow kecil sering muat di kuota gratis layanan yang memang mengizinkan pemakaian bisnis. Pemakaian berbayar ditagih sesuai biaya asli dan diperkirakan di awal.",
      },
    ],
  },
  "promo-videos": {
    name: "AI Content",
    shortName: "AI Content",
    headline: { lead: "Video dan postingan AI yang bikin", em: "jempol berhenti." },
    tagline: "Video dan postingan untuk Instagram dan TikTok, dibuat dengan AI dari produk dan tempat Anda sendiri.",
    summary:
      "Konten untuk feed Anda, dibuat dengan AI dan kami yang mengarahkan: video pendek untuk Instagram Reels dan TikTok, serta postingan feed biasa yang bukan video, berupa satu gambar atau carousel. Video bisa dipesan satu atau tiga per bulan, postingan satu, lima, atau sepuluh, semuanya dengan harga yang tertera.",
    timeline: "3–5 hari kerja per video",
    deliverables: [
      { title: "Hook yang kena", text: "Detik pertama menentukan apakah orang lanjut melihat. Setiap konten dibuka dengan pertanyaan, angka, atau gambar yang bikin orang bertahan." },
      { title: "Bahan Anda, diolah AI", text: "AI mengubah foto, klip, dan produk Anda jadi adegan yang bergerak dan gambar postingan yang baru. Kami mengarahkan semuanya dengan warna brand Anda dan memeriksanya sebelum sampai ke Anda, supaya produknya tetap sama dengan yang diterima pelanggan." },
      { title: "Video untuk Reels dan TikTok", text: `Vertikal 9:16, maksimal ${VIDEO_SECONDS} detik, dipotong mengikuti beat dan terbaca tanpa suara, lengkap dengan gambar cover dan caption.` },
      { title: "Postingan untuk feed Instagram dan TikTok", text: `Postingan biasa yang bukan video: satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide, misalnya foto produk, promo, atau tips. Ukurannya pas untuk feed Instagram dan mode foto TikTok, lengkap dengan caption.` },
      { title: "Langkah berikutnya yang jelas", text: "Setiap konten mengarah ke website, WhatsApp, atau penawaran Anda, supaya perhatian berubah jadi pertanyaan masuk." },
      { title: "Bebas dipakai ulang", text: "Anda menerima file jadinya. Posting, iklankan, atau pakai lagi di katalog dan brosur." },
    ],
    fit: [
      "Feed Anda sepi, atau foto produknya belum sebagus produk aslinya.",
      "Anda punya website, produk, atau promo baru dan ingin orang benar-benar melihatnya.",
      "Anda ingin video dan postingan yang terlihat profesional tanpa menyewa kru atau belajar aplikasi edit.",
    ],
    packages: [
      {
        label: "Per video",
        name: "Satu video AI",
        meta: "3–5 hari kerja",
        bestFor: "Untuk launching, promo, atau produk yang layak punya video sendiri.",
        features: [`Satu video vertikal, maksimal ${VIDEO_SECONDS} detik`, "Sudah termasuk biaya AI", "Naskah, visual AI, edit, caption, dan musik", "Gambar cover dan teks caption", "1 putaran revisi", "Diekspor untuk Reels dan TikTok"],
      },
      {
        label: "Bulanan",
        name: `${VIDEO.monthly.videos} video AI per bulan`,
        meta: "Satu video kira-kira tiap sepuluh hari",
        bestFor: "Feed tetap hidup tanpa harus Anda pikirkan.",
        priceNote: "Berhenti kapan saja",
        features: [`${VIDEO.monthly.videos} video vertikal setiap bulan, maksimal ${VIDEO_SECONDS} detik per video`, "Sudah termasuk biaya AI", "Rencana konten bulanan yang disepakati bersama", "Naskah, visual AI, edit, caption, dan musik untuk masing-masing", "Gambar cover dan teks caption", "1 putaran revisi per video"],
      },
      {
        label: "Satu postingan",
        name: "Satu postingan AI",
        meta: `Satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide`,
        bestFor: "Untuk satu promo, produk, atau pengumuman yang harus tampil rapi.",
        features: [`Satu postingan: satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide`, "Sudah termasuk biaya AI", "Desain dengan warna brand Anda", "Teks caption", "1 putaran revisi", "Ukuran pas untuk feed Instagram dan mode foto TikTok"],
      },
      {
        label: "Lima postingan",
        name: "5 postingan AI",
        meta: `Satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide per postingan`,
        bestFor: "Mengisi feed yang sepi, lebih hemat per postingan daripada pesan satu.",
        features: [`5 postingan, masing-masing satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide`, "Sudah termasuk biaya AI", "Topik disepakati bersama sebelum didesain", "Teks caption untuk tiap postingan", "1 putaran revisi per postingan", "Ukuran pas untuk feed Instagram dan mode foto TikTok"],
      },
      {
        label: "Sepuluh postingan",
        name: "10 postingan AI",
        meta: `Satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide per postingan`,
        bestFor: "Untuk launching atau stok konten sebulan, paling hemat per postingan.",
        features: [`10 postingan, masing-masing satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide`, "Sudah termasuk biaya AI", "Topik disepakati bersama sebelum didesain", "Teks caption untuk tiap postingan", "1 putaran revisi per postingan", "Ukuran pas untuk feed Instagram dan mode foto TikTok"],
      },
    ],
    upgrades: ["Model video AI premium", "Pengambilan gambar di lokasi Anda", "Voice-over dalam Bahasa Indonesia atau Inggris", "Landing page tujuan penonton"],
    faqs: [
      {
        q: "Bisa bikin postingan biasa juga, yang bukan video? Berapa harganya?",
        a: `Bisa, untuk feed Instagram dan TikTok: satu gambar atau carousel sampai ${SOCIAL_TERMS.carouselSlides} slide per postingan, lengkap dengan caption. Bisa pesan satu, lima, atau sepuluh: makin banyak sekaligus, makin hemat per postingan. Harganya tertera di halaman ini, termasuk satu putaran revisi per postingan. Butuh jumlah lain? Tulis di brief, dan harganya kami tulis di blueprint.`,
      },
      {
        q: "Apa bedanya dengan Social media handling?",
        a: "AI Content dibuat per konten: Anda memesan video atau postingan yang dibutuhkan, lalu mengunggahnya sendiri. Social media handling mengurus akun Anda selama 7 sampai 90 hari, dengan kalender, konten baru setiap hari, dan kalau mau, kami yang upload.",
      },
      {
        q: "Apakah semuanya dibuat dengan AI?",
        a: "AI membuat adegan dan gambarnya dari foto dan produk Anda sendiri; naskah, arahan, editan, dan pemeriksaannya kami yang kerjakan. Instagram dan TikTok meminta label AI untuk konten AI yang realistis, dan kami beri tahu kalau konten Anda membutuhkannya.",
      },
      {
        q: "Siapa yang mengunggahnya?",
        a: "Anda, dari akun Anda sendiri, supaya jangkauan dan pengikutnya tetap milik Anda. Anda menerima file jadi dan caption yang siap tempel. Mau kami yang upload juga, setiap hari? Itu layanan Social media handling.",
      },
      {
        q: "Apakah kalian syuting di tempat kami?",
        a: "Harga dasar bekerja dari bahan yang sudah Anda punya: foto, klip dari HP, rekaman layar website. Syuting di lokasi adalah upgrade yang kami hitung di blueprint, tergantung lokasi Anda.",
      },
      {
        q: "Bisa ditambahkan ke paket website?",
        a: "Bisa. Video dan postingan sama-sama bisa ditambahkan ke Foundation, Pillar, atau Keystone: satu video atau tiga per bulan, dan satu, lima, atau sepuluh postingan. Penyusun paket langsung menampilkan totalnya.",
      },
      {
        q: "Bagaimana dengan hak musik?",
        a: "Kami memakai musik yang berlisensi untuk bisnis, atau pustaka musik di dalam Instagram dan TikTok saat mengunggah. Kami tidak pernah memakai lagu yang bisa membuat akun Anda dibisukan.",
      },
    ],
  },
  "social-media": {
    name: "Social media handling",
    shortName: "Sosmed",
    headline: { lead: "Feed Anda hidup tiap hari,", em: "selama yang Anda mau." },
    tagline: "Reels dan postingan harian untuk Instagram dan TikTok, direncanakan, dibuat, dan diunggah untuk Anda, dari satu minggu sampai sembilan puluh hari.",
    summary:
      "Akun yang posting tiap hari terlihat hidup, dan akun yang hidup lebih dipercaya. Kami menyusun kontennya, membuat setiap Reels dan postingan dari bahan Anda, menulis caption-nya, dan kalau Anda mau, mengunggahnya untuk Anda, setiap hari selama periode yang Anda pilih. Geser durasinya dari 7 sampai 90 hari, pilih satu atau dua konten per hari, dan harganya langsung terlihat sebelum Anda menghubungi kami.",
    timeline: `Konten pertama dalam ${SOCIAL_TERMS.startDays} hari kerja`,
    deliverables: [
      { title: "Kalender yang Anda setujui dulu", text: "Setiap minggu dimulai dengan kalender konten: apa yang tayang di hari apa, kenapa, dan menjual apa. Anda menyetujuinya sebelum ada yang dibuat, jadi tidak ada kejutan di feed Anda." },
      { title: "Satu konten setiap hari", text: `Reels, postingan tunggal, dan carousel sampai ${SOCIAL_TERMS.carouselSlides} slide, masing-masing dengan caption, hashtag, dan gambar cover, dalam warna dan gaya bicara brand Anda. Satu per hari, atau satu Reels dan satu postingan tiap hari.` },
      { title: "Dibuat untuk dua aplikasi", text: "Setiap video dipotong untuk Instagram Reels dan TikTok, terbaca tanpa suara. Postingan diekspor untuk feed Instagram dan mode foto TikTok, jadi satu ide tayang di keduanya." },
      { title: "Kami yang upload, atau Anda", text: "Pilih 'kami yang upload' dan kami menjadwalkan serta memublikasikannya lewat akses resmi ke akun Anda. Pilih 'upload sendiri' dan setiap konten sampai sehari sebelumnya, siap diunggah." },
      { title: "Profil yang serasi", text: `Mulai ${SOCIAL_TERMS.profileFreeFrom} hari, foto profil, bio, dan cover highlight baru sudah termasuk, supaya kesan pertama senada dengan feed-nya. Untuk periode lebih pendek, ini tambahan kecil.` },
      { title: "Laporan di akhir periode", text: "Saat periode selesai Anda menerima laporan singkat: apa saja yang tayang, mana yang paling banyak ditonton, dan apa yang kami sarankan berikutnya. Lalu Anda yang memutuskan lanjut atau tidak." },
    ],
    fit: [
      "Postingan terakhir Anda dari berbulan-bulan lalu, padahal Anda tahu pelanggan mengecek dulu sebelum membeli.",
      "Anda ingin ada di TikTok dan Instagram setiap hari, tapi tidak sempat membuat konten.",
      "Ada launching, musim ramai, atau promo di depan mata, dan Anda ingin feed yang ramai persis selama itu.",
    ],
    packages: [
      {
        label: `${SOCIAL_DAYS[0]} hari`,
        name: "Satu minggu",
        meta: `${SOCIAL_DAYS[0]} konten, 1 konten per hari`,
        bestFor: "Minggu launching, promo, atau coba dulu.",
        features: [`${SOCIAL_DAYS[0]} konten, satu setiap hari`, `Sampai ${SOCIAL_TERMS.reelsPerWeek} Reels, sisanya postingan atau carousel`, "Caption, hashtag, dan gambar cover", "Diunggah oleh kami atau diserahkan siap posting", `${SOCIAL_TERMS.revisions} revisi per konten`],
      },
      {
        label: "30 hari",
        name: "Satu bulan",
        meta: "30 konten, 1 konten per hari",
        bestFor: "Sebulan penuh di feed, termasuk profil.",
        features: ["30 konten, satu setiap hari", "Kalender mingguan yang Anda setujui", "Foto profil, bio, dan cover highlight baru termasuk", "Caption, hashtag, dan gambar cover", "Diunggah oleh kami atau diserahkan siap posting", "Laporan singkat di akhir periode"],
      },
      {
        label: "90 hari",
        name: "Satu kuartal",
        meta: "90 konten, 1 konten per hari",
        bestFor: "Satu musim penuh, dengan harga per hari termurah.",
        features: ["90 konten, satu setiap hari", "Kalender mingguan yang Anda setujui", "Foto profil, bio, dan cover highlight baru termasuk", "Caption, hashtag, dan gambar cover", "Diunggah oleh kami atau diserahkan siap posting", "Laporan bulanan dan rencana untuk bulan berikutnya"],
      },
    ],
    upgrades: ["Pengambilan gambar di lokasi Anda", "Membalas komentar selama periode berjalan", "Chatbot AI yang menjawab DM Anda", "Landing page tujuan followers"],
    faqs: [
      {
        q: "Bagaimana kalian mendapat akses ke akun saya?",
        a: "Kalau kami yang upload, Anda menambahkan kami lewat alat resminya, Meta Business Suite untuk Instagram dan akun TikTok Business, lalu mencabutnya lagi saat periode selesai. Kalau Anda lebih suka upload sendiri, setiap konten Anda terima sehari sebelumnya dan kami tidak pernah menyentuh akun Anda.",
      },
      {
        q: "Berapa Reels dan berapa postingan?",
        a: `Dengan satu konten per hari, sampai ${SOCIAL_TERMS.reelsPerWeek} konten tiap minggunya berupa Reels dan sisanya postingan atau carousel. Dengan dua konten per hari, setiap hari ada satu Reels dan satu postingan. Kalender yang Anda setujui tiap minggu menunjukkan persis mana yang mana.`,
      },
      {
        q: "Saya cuma butuh beberapa video atau postingan. Apakah ini layanan yang tepat?",
        a: "Kalau begitu AI Content lebih pas: Anda memesan video atau postingan yang dibutuhkan, satu per satu, lalu mengunggahnya sendiri. Layanan ini untuk akun yang harus hidup setiap hari.",
      },
      {
        q: "Followers saya pasti naik?",
        a: "Kami menjanjikan yang bisa kami kendalikan: satu konten setiap hari, disetujui Anda, dibuat dengan benar, dan tayang tepat waktu. Jangkauan dan followers bergantung pada aplikasinya dan pada penawaran Anda, jadi tidak ada yang bisa menjanjikan angka dengan jujur. Laporan di akhir periode menunjukkan apa yang berhasil.",
      },
      {
        q: "Apakah kalian membalas DM dan komentar?",
        a: "Tidak di layanan ini: Anda tetap yang berbicara dengan pelanggan Anda. Membalas komentar selama periode adalah upgrade, dan chatbot AI untuk DM adalah layanan tersendiri.",
      },
      {
        q: "Kalau saya telat menyetujui kalendernya?",
        a: "Jadwalnya ikut bergeser. Tidak ada yang tayang tanpa persetujuan Anda, jadi minggu yang terlambat menggeser hari-hari sisanya; periodenya tidak pernah hangus. Anda bisa menjeda sekali, paling lama dua minggu.",
      },
    ],
  },
  "care-plans": {
    name: "Perawatan setelah launch",
    shortName: "Perawatan",
    headline: { lead: "Hari launch bukan", em: "hari terakhir." },
    tagline: "Tanpa langganan wajib. Bayar per perubahan, bulanan, atau sekali setahun.",
    summary:
      "Website, chatbot, dan otomasi perlu dirawat: update, backup, harga yang berubah, produk baru. Setiap proyek sudah termasuk perawatan bulan pertama gratis. Setelah itu Anda yang memilih: bayar hanya saat butuh, paket bulanan, atau sekali bayar untuk setahun penuh. Tidak ada tagihan otomatis, dan hasilnya tetap milik Anda apa pun pilihannya.",
    timeline: "Bulan pertama gratis",
    deliverables: [
      { title: "Tetap online", text: "Pemantauan uptime, perpanjangan SSL, dan hosting diurus. Kalau situs down, kami tahu lebih dulu dari Anda." },
      { title: "Tetap aman", text: "Update keamanan dan dependency dipasang, dan backup diambil sesuai jadwal." },
      { title: "Tetap terbaru", text: "Jam kerja bulanan untuk perubahan kecil: harga baru, foto, satu halaman, jawaban chatbot tambahan." },
      { title: "Tetap transparan", text: "Catatan singkat di setiap perubahan dan, di paket tahunan, sesi cek tiap kuartal: apa yang kami kerjakan, bagaimana performanya, apa langkah berikutnya." },
      { title: "Waktu respons yang jelas", text: "Anda tahu seberapa cepat kami membalas sebelum Anda membutuhkannya." },
      { title: "Tanpa kontrak mengikat", text: "Tidak ada langganan wajib. Paket bulanan bisa dihentikan kapan saja, dan semuanya tetap ada di akun Anda." },
    ],
    fit: [
      "Tidak ada orang teknis di tim Anda, dan Anda ingin tetap begitu.",
      "Anda ingin perubahan selesai dalam hitungan hari, bukan menunggu freelancer muncul lagi.",
      "Website atau chatbot berpengaruh ke penjualan dan tidak boleh rusak diam-diam.",
    ],
    packages: [
      {
        label: "Tanpa langganan",
        name: "Per perubahan",
        meta: "Dibalas maksimal 2 hari kerja",
        bestFor: "Untuk owner yang lebih suka bayar hanya saat ada yang perlu diubah.",
        priceNote: "Mulai {perChange} per perubahan",
        features: [
          "Situs Anda tetap online dan tetap milik Anda",
          `Error dari kami diperbaiki gratis ${FIX_DAYS} hari`,
          "Perubahan sesuai permintaan, dihitung per perubahan",
          "Update keamanan saat Anda minta",
          "Tidak ada tagihan bulanan, sama sekali",
        ],
      },
      {
        label: "Bulanan",
        name: "Perawatan bulanan",
        meta: "Dibalas maksimal 1 hari kerja",
        bestFor: "Untuk situs, chatbot, dan dashboard yang sering berubah.",
        priceNote: "Bulan pertama gratis, berhenti kapan saja",
        features: [
          "Hosting, SSL, dan uptime diurus",
          "Update keamanan dan dependency",
          "Backup bulanan",
          "Perubahan kecil tiap bulan: harga, foto, jawaban baru",
          "Update pengetahuan chatbot",
          "Berhenti kapan saja, tidak ada tagihan otomatis",
        ],
      },
      {
        label: "Tahunan",
        name: "Terima beres setahun",
        meta: "Dibalas di hari yang sama (hari kerja)",
        bestFor: "Pikirkan sekali setahun, sisanya biar kami yang urus.",
        priceNote: "Termasuk domain dan hosting",
        features: [
          "Semua yang ada di Perawatan bulanan",
          "Domain dan hosting standar, kami yang bayar",
          "Backup mingguan",
          "Prioritas perbaikan bug",
          "Sesi cek berkala tiap kuartal",
          "Sekitar 30% lebih hemat daripada bayar bulanan",
        ],
      },
    ],
    upgrades: [],
    faqs: [
      {
        q: "Apakah paket perawatan wajib?",
        a: "Tidak. Setiap proyek diserahkan dalam keadaan lengkap, dengan akun atas nama Anda, dan perawatan bulan pertama gratis untuk semua. Setelah itu Anda hanya membayar kalau memilih paket atau minta perubahan. Website Anda tetap jalan apa pun pilihannya.",
      },
      {
        q: "Apa maksudnya bayar saat butuh?",
        a: `Tidak ada tagihan bulanan. Saat ada yang perlu diubah, Anda minta, kami hitung per perubahan mulai {perChange}, lalu kami kerjakan. Error dari pekerjaan kami sendiri tetap diperbaiki gratis ${FIX_DAYS} hari setelah launch, dan itu tidak pernah memotong jatah revisi Anda.`,
      },
      {
        q: "Apa isi paket setahun?",
        a: "Sekali bayar untuk dua belas bulan perawatan, domain dan hosting standar, backup mingguan, dan prioritas perbaikan. Hitungannya sekitar 30% lebih hemat daripada bayar bulanan, dan Anda hanya memikirkannya setahun sekali.",
      },
      {
        q: "Paket bulanan bisa dihentikan?",
        a: "Bisa, kapan saja, dan tidak ada tagihan otomatis: paket hanya berlanjut karena Anda memilih melanjutkan. Semuanya tetap ada di akun Anda.",
      },
      {
        q: "Bisa merawat sistem yang bukan buatan Anda?",
        a: "Biasanya bisa, setelah review singkat soal cara pembuatannya. Kalau terlalu rapuh untuk dirawat dengan bertanggung jawab, kami akan bilang terus terang.",
      },
    ],
  },
};

export const alwaysIncludedId = [
  { title: "Harga terbuka, dikunci tertulis", text: "Anda melihat harganya sebelum menghubungi kami. Blueprint mengulangnya bersama scope dan tanggal, dan sejak itu tidak berubah." },
  { title: "Link preview pribadi", text: "Anda melihat pekerjaannya terbentuk sejak hari-hari pertama, bukan menunggu satu kejutan besar." },
  { title: "Akun atas nama Anda", text: "Domain, hosting, dan data dibuka atas nama Anda sejak hari pertama, dan kodenya sepenuhnya milik Anda begitu proyek lunas. Tidak ada yang disandera." },
  { title: "Serah terima yang mudah diikuti", text: "Panduan tertulis singkat dan sesi walkthrough, dengan bahasa sederhana." },
  { title: `${REVISIONS.included} putaran revisi, dijamin`, text: "Dua putaran perubahan adalah bagian dari setiap proyek website, chatbot AI, data analytics & dashboard, dan workflow optimization; video dan postingan AI Content mendapat satu putaran. Butuh lebih? Setiap putaran tambahan punya harga yang tertera, jadi tidak ada kejutan." },
  { title: `Perbaikan gratis ${FIX_DAYS} hari`, text: "Semua kesalahan kami diperbaiki gratis selama dua bulan setelah launch, dan itu tidak pernah memotong jatah revisi Anda." },
  { title: "Langsung ke pembuatnya", text: "Anda bicara dengan dua orang yang mengerjakannya. Tidak ada perantara." },
];
