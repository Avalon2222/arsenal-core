import type { Article } from "./types.ts";

export const biayaAplikasi: Article = {
  slug: "biaya-pembuatan-aplikasi",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "data-dashboards",
  work: ["tepat-shift", "ketuk-pos"],
  sources: [
    { label: "Google Play Console: pendaftaran", href: "https://support.google.com/googleplay/android-developer/answer/6112435" },
    { label: "Google Play Console: syarat pengujian", href: "https://support.google.com/googleplay/android-developer/answer/14151465" },
    { label: "Apple Developer Program", href: "https://developer.apple.com/programs/whats-included/" },
  ],
  words: ["biaya aplikasi", "harga aplikasi", "aplikasi android", "play store", "app cost", "software house"],
  id: {
    title: "Biaya Pembuatan Aplikasi Android & Web, Apa Saja?",
    description: "Biaya pembuatan aplikasi Android, iOS, dan web: biaya resmi Play Store dan App Store, hal yang membuat harganya naik, dan cara memulai lebih hemat.",
    headline: { lead: "Biaya pembuatan aplikasi,", em: "dari Play Store sampai perawatan." },
    intro: "Harga aplikasi ditentukan oleh jumlah peran, layar, dan sambungannya, bukan oleh idenya. Biaya resmi tokonya kecil: US$25 sekali di Google Play dan US$99 per tahun di Apple. Sering kali aplikasi web sudah cukup, dan tidak membutuhkan keduanya.",
    sections: [
      {
        title: "Tiga pilihan dengan biaya berbeda",
        blocks: [
          {
            list: [
              "**Langganan aplikasi jadi**: paling murah untuk kasir, akuntansi, dan absensi yang umum. Anda mengikuti cara kerjanya.",
              "**Aplikasi web buatan sendiri**: dibuka di browser HP dan komputer, satu versi untuk semua perangkat. Cocok untuk operasional internal dan pemesanan.",
              "**Aplikasi Android dan iOS**: dipasang dari toko aplikasi. Dibutuhkan untuk sensor khusus, pemakaian berat tanpa internet, atau pelanggan yang membukanya setiap hari.",
            ],
          },
        ],
      },
      {
        title: "Biaya resmi yang pasti ada",
        blocks: [
          {
            list: [
              "**Google Play**: pendaftaran US$25, dibayar sekali.",
              "**Apple**: US$99 per tahun. Kalau berhenti dibayar, aplikasinya tidak lagi tersedia di App Store.",
              "**Server, database, dan domain**: berjalan setiap bulan atau tahun, sesuai pemakaian.",
              "**Layanan tambahan**: peta, SMS, pesan WhatsApp, atau pembayaran, dengan tarif masing-masing penyedia.",
            ],
          },
          "Akun Google Play pribadi yang dibuat setelah 13 November 2023 juga wajib menjalankan uji tertutup dengan minimal 12 penguji selama 14 hari berturut-turut sebelum boleh terbit. Masukkan dua minggu itu ke jadwal Anda.",
        ],
      },
      {
        title: "Yang membuat harganya naik",
        blocks: [
          {
            list: [
              "Setiap peran tambahan, misalnya admin, kasir, kurir, dan pelanggan, karena masing-masing punya layar dan izin sendiri.",
              "Pembayaran di dalam aplikasi, termasuk pembatalan dan pengembalian uang.",
              "Bekerja tanpa internet lalu menyamakan data saat tersambung lagi.",
              "Sambungan ke sistem lain yang dokumentasinya tidak lengkap.",
              "Permintaan yang berubah di tengah jalan. Ini biasanya yang paling mahal.",
            ],
          },
        ],
      },
      {
        title: "Aplikasi seperti Gojek atau Tokopedia",
        blocks: [
          "Yang terlihat sebagai satu aplikasi sebenarnya beberapa: untuk pelanggan, untuk mitra, dan untuk tim di belakangnya, ditambah peta, pembayaran, serta layanan pelanggan sepanjang hari. Meniru semuanya bukan proyek pertama yang baik.",
          "Pilih satu kota, satu layanan, dan satu alur. Terima pesanan lewat halaman web, atur kurirnya lewat WhatsApp, dan lihat apakah ada orang yang memesan dua kali. Kalau ada, barulah bagian yang paling merepotkan dibuatkan aplikasinya.",
        ],
      },
      {
        title: "Cara memulai lebih hemat",
        blocks: [
          "Tulis satu kalimat: siapa melakukan apa, dan apa yang terjadi sesudahnya. Gambar layarnya di kertas. Buat versi pertama untuk satu alur itu saja, pakai selama sebulan, lalu putuskan kelanjutannya dari catatan pemakaian, bukan dari daftar keinginan.",
          "Harga aplikasi web dan dashboard kami terbuka di [halaman harga](/pricing). Cara kami mengerjakannya bertahap dijelaskan di [software house Bekasi](/bekasi/software-house-aplikasi).",
        ],
      },
      {
        title: "Pertanyaan untuk setiap penawaran",
        blocks: [
          {
            list: [
              "Akun toko aplikasi, server, dan domainnya atas nama siapa?",
              "Apakah kode sumbernya diserahkan?",
              "Berapa biaya bulanannya setelah selesai, dan untuk apa saja?",
              "Siapa yang memperbarui aplikasi saat versi Android atau iOS berganti?",
              "Apa yang terjadi kalau kerja samanya berhenti di tengah?",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Bisakah aplikasi web dipasang di HP seperti aplikasi biasa?", a: "Bisa. Di Android dan iPhone, halaman web dapat ditambahkan ke layar utama dan dibuka dari ikonnya. Tidak perlu lewat toko aplikasi." },
      { q: "Berapa lama membuat aplikasi?", a: "Versi pertama dengan satu alur jauh lebih cepat daripada yang lengkap. Mintalah tanggal per bagian, bukan satu tanggal untuk semuanya, supaya keterlambatan terlihat sejak awal." },
      { q: "Apakah ada biaya setelah aplikasi selesai?", a: "Ada: server, domain, biaya toko aplikasi, dan pembaruan. Tanyakan angkanya sebelum mulai, karena biaya ini berjalan selama aplikasinya dipakai." },
    ],
  },
  en: {
    title: "What Does It Cost to Build an App in Indonesia?",
    description: "The cost of building an Android, iOS or web app: official Play Store and App Store fees, what raises the price, and how to start for less.",
    headline: { lead: "The cost of building an app,", em: "from store fees to upkeep." },
    intro: "The price depends on the number of roles, screens and connections, not on the idea. Official store fees are small: US$25 once for Google Play and US$99 a year for Apple. Often a web app is enough, and needs neither.",
    sections: [
      {
        title: "Three choices, three budgets",
        blocks: [
          {
            list: [
              "**Subscribing to a ready-made app**: cheapest for ordinary tills, accounting and attendance. You follow its way of working.",
              "**A web app of your own**: opens in the browser on phones and computers, one version for all. Suits internal operations and orders.",
              "**Android and iOS apps**: installed from a store. Needed for special sensors, heavy use without internet, or customers who open it daily.",
            ],
          },
        ],
      },
      {
        title: "Official costs you cannot avoid",
        blocks: [
          {
            list: [
              "**Google Play**: US$25 to register, paid once.",
              "**Apple**: US$99 a year. If you stop paying, the app is no longer available in the App Store.",
              "**Server, database and domain**: monthly or yearly, by use.",
              "**Extra services**: maps, SMS, WhatsApp messages or payments, at each provider's rates.",
            ],
          },
          "Personal Google Play accounts created after 13 November 2023 must also run a closed test with at least 12 testers for 14 days in a row before they may publish. Put those two weeks in your schedule.",
        ],
      },
      {
        title: "What raises the price",
        blocks: [
          {
            list: [
              "Every extra role, such as admin, cashier, courier and customer, because each has its own screens and permissions.",
              "Payments inside the app, including cancellations and refunds.",
              "Working without internet and matching the data afterwards.",
              "Connections to other systems with incomplete documentation.",
              "Requests that change halfway. This is usually the most expensive one.",
            ],
          },
        ],
      },
      {
        title: "An app like Gojek or Tokopedia",
        blocks: [
          "What looks like one app is really several: one for customers, one for partners and one for the team behind them, plus maps, payments and support all day. Copying all of it is not a good first project.",
          "Choose one town, one service and one flow. Take orders on a web page, arrange couriers on WhatsApp, and see whether anyone orders twice. If they do, build an app for the most troublesome part.",
        ],
      },
      {
        title: "Starting for less",
        blocks: [
          "Write one sentence: who does what, and what happens next. Draw the screens on paper. Build the first version for that flow only, use it for a month, and decide what follows from how it was used, not from a wish list.",
          "Our prices for web apps and dashboards are open on the [price page](/pricing). How we work in small parts is explained at [software house in Bekasi](/bekasi/software-house-aplikasi).",
        ],
      },
      {
        title: "Questions for every quote",
        blocks: [
          {
            list: [
              "In whose name are the store account, server and domain?",
              "Is the source code handed over?",
              "What does it cost per month afterwards, and for what?",
              "Who updates the app when Android or iOS changes version?",
              "What happens if we stop working together halfway?",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Can a web app be installed on a phone like an ordinary app?", a: "Yes. On Android and iPhone a web page can be added to the home screen and opened from its icon, without an app store." },
      { q: "How long does it take?", a: "A first version with one flow is much quicker than a complete one. Ask for a date per part instead of one for everything, so a delay shows early." },
      { q: "Are there costs after the app is finished?", a: "Yes: server, domain, store fees and updates. Ask for the figures before you start, because they go on as long as the app is used." },
    ],
  },
};
