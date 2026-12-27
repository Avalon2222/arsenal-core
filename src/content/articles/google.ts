import type { Article } from "./types.ts";

export const google: Article = {
  slug: "cara-agar-website-muncul-di-google",
  published: "2026-12-28",
  updated: "2026-12-28",
  service: "websites",
  work: ["adfa-cafe"],
  sources: [
    { label: "Google Search Central: SEO Starter Guide", href: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide" },
    { label: "Google Search Central: Spam policies", href: "https://developers.google.com/search/docs/essentials/spam-policies" },
  ],
  words: ["seo", "google", "search console", "sitemap", "indeks", "index"],
  id: {
    title: "Cara agar Website Muncul di Google, Langkah demi Langkah",
    description: "Cara agar website muncul di Google: cek indeks, daftar Search Console, kirim sitemap, tulis judul yang tepat, dan apa yang tidak perlu dilakukan.",
    headline: { lead: "Cara agar website muncul di Google,", em: "tanpa trik." },
    intro: "Ada dua urusan yang sering tercampur: masuk ke Google, dan naik di Google. Yang pertama bisa Anda bereskan minggu ini. Yang kedua butuh waktu, dan tidak seorang pun bisa menjaminnya.",
    sections: [
      {
        title: "Cek dulu: sudah masuk atau belum?",
        blocks: [
          "Ketik **site:namadomain.com** di Google, tanpa spasi. Kalau halamannya muncul, website Anda sudah terindeks dan masalahnya adalah urutan. Kalau kosong, Google belum mengenalnya, dan bagian berikut ini yang perlu dikerjakan.",
          "Untuk domain baru, hasil kosong di minggu pertama adalah hal biasa. Google sendiri menulis bahwa perubahan bisa terlihat dalam hitungan jam, bisa juga beberapa bulan.",
        ],
      },
      {
        title: "Supaya masuk ke Google",
        blocks: [
          {
            list: [
              "Daftarkan website di **Google Search Console** dan buktikan kepemilikannya. Gratis, dan inilah satu-satunya tempat Google bercerita langsung tentang website Anda.",
              "Kirim **sitemap**, daftar alamat halaman yang biasanya ada di /sitemap.xml.",
              "Buka **Inspeksi URL**, tempel alamat halaman terpenting, lalu minta pengindeksan. Ada batas harian, jadi dahulukan yang utama.",
              "Periksa bahwa halaman tidak dikunci: tidak ada tanda noindex, dan robots.txt tidak melarang Google.",
              "Tautkan halaman baru dari halaman yang sudah ada. Google menemukan sebagian besar halaman dengan mengikuti link.",
            ],
          },
        ],
      },
      {
        title: "Supaya naik di hasil pencarian",
        blocks: [
          "Bayangkan orang yang mengetik kata kuncinya, lalu tanyakan apakah halaman Anda benar-benar menjawabnya. Satu halaman untuk satu pertanyaan bekerja lebih baik daripada satu halaman untuk semuanya.",
          {
            list: [
              "Tulis judul halaman yang menyebut layanan dan kotanya, bila Anda memang melayani di kota itu. Judul seperti Beranda tidak menjelaskan apa pun.",
              "Jawab pertanyaan utamanya di paragraf pertama, baru jelaskan detailnya.",
              "Pakai foto sendiri dengan keterangan yang menjelaskan isinya.",
              "Pastikan halamannya cepat dan nyaman di HP.",
              "Dapatkan link dari tempat yang mengenal Anda: pemasok, asosiasi, kampus, media lokal, atau pelanggan.",
            ],
          },
          "Untuk pencarian dengan nama kota, kotak peta biasanya tampil di atas semua website. Karena itu [profil Google Bisnis](/artikel/cara-daftar-google-bisnisku) sering lebih cepat terasa daripada perubahan di website.",
        ],
      },
      {
        title: "Yang sebaiknya tidak dilakukan",
        blocks: [
          "Menumpuk kata kunci di bagian bawah halaman, atau membuat puluhan halaman yang sama dengan nama kota berbeda. Google menyebut keduanya spam, dan akibatnya bisa berupa peringkat yang turun atau halaman yang dikeluarkan dari hasil pencarian.",
          "Mengisi tag meta keywords. Google sudah lama tidak memakainya.",
          "Membayar jasa yang menjanjikan peringkat satu. Urutan ditentukan Google, dan janji seperti itu biasanya berlaku untuk kata kunci yang tidak dicari siapa pun.",
        ],
      },
      {
        title: "Angka yang perlu dilihat",
        blocks: [
          "Di Search Console, buka laporan Performa sebulan sekali. **Tayangan** berarti halaman Anda muncul, **klik** berarti orang memilihnya, dan **posisi** adalah urutan rata-ratanya. Kata kunci dengan banyak tayangan dan sedikit klik adalah pekerjaan paling menguntungkan: judulnya perlu diperbaiki, bukan halamannya ditambah.",
        ],
      },
    ],
    faqs: [
      { q: "Berapa lama sampai website baru muncul di Google?", a: "Dari beberapa hari sampai beberapa minggu untuk masuk indeks. Untuk naik di kata kunci yang ramai, hitungannya bulan, dan tergantung pesaingnya." },
      { q: "Apakah harus membayar iklan supaya muncul?", a: "Tidak. Iklan menempati tempat yang terpisah dan berhenti saat anggarannya habis. Hasil pencarian biasa tidak bisa dibeli." },
      { q: "Apakah ADFA STONES bisa menjamin peringkat?", a: "Tidak, dan kami menuliskannya di depan. Yang kami pastikan adalah fondasinya: judul, sitemap, kecepatan, dan Search Console atas nama Anda." },
    ],
  },
  en: {
    title: "How to Get Your Website on Google, Step by Step",
    description: "How to get a website on Google: check the index, set up Search Console, send a sitemap, write good titles, and what you can safely skip.",
    headline: { lead: "How to get your website on Google,", em: "without tricks." },
    intro: "Two things get mixed up: getting into Google, and moving up in Google. The first you can settle this week. The second takes time, and nobody can guarantee it.",
    sections: [
      {
        title: "Check first: are you in or not?",
        blocks: [
          "Type **site:yourdomain.com** into Google, without a space. If your pages appear, the website is indexed and the question is ranking. If the result is empty, Google does not know it yet, and the next part is your work.",
          "For a new domain, an empty result in the first week is normal. Google itself says that changes can show within hours or take several months.",
        ],
      },
      {
        title: "Getting into Google",
        blocks: [
          {
            list: [
              "Add the website to **Google Search Console** and prove that you own it. It is free, and the only place where Google talks directly about your site.",
              "Send a **sitemap**, the list of page addresses that usually lives at /sitemap.xml.",
              "Open **URL Inspection**, paste the address of your most important page and request indexing. There is a daily limit, so begin with what matters.",
              "Check that nothing is locked: no noindex tag, and no robots.txt rule that keeps Google out.",
              "Link to new pages from pages that already exist. Google finds most pages by following links.",
            ],
          },
        ],
      },
      {
        title: "Moving up in the results",
        blocks: [
          "Picture the person typing the search, and ask whether your page really answers it. One page per question works better than one page for everything.",
          {
            list: [
              "Write a title that names the service, and the city if you truly serve it. A title such as Home explains nothing.",
              "Answer the main question in the first paragraph, then go into detail.",
              "Use your own photos, with alt text that says what they show.",
              "Make sure the page is fast and comfortable on a phone.",
              "Earn links from places that know you: suppliers, associations, a campus, local media or customers.",
            ],
          },
          "For searches with a city name, the map box usually sits above every website. That is why a [Google Business Profile](/artikel/cara-daftar-google-bisnisku) often pays off sooner than changes to the site.",
        ],
      },
      {
        title: "What not to do",
        blocks: [
          "Do not pile up keywords at the bottom of a page, or publish dozens of identical pages with a different city name. Google calls both spam, and pages can drop or disappear from the results.",
          "Do not bother with the meta keywords tag. Google stopped using it long ago.",
          "Do not pay for a promised first place. Google decides the order, and such promises tend to hold only for terms nobody searches.",
        ],
      },
      {
        title: "The numbers worth watching",
        blocks: [
          "Open the Performance report in Search Console once a month. **Impressions** mean that your page was shown, **clicks** that people chose it, and **position** is its average place. A term with many impressions and few clicks is the best work you can find: the title needs fixing, not more pages.",
        ],
      },
    ],
    faqs: [
      { q: "How long until a new website shows up?", a: "From a few days to a few weeks to be indexed. Rising for busy terms is measured in months and depends on the competition." },
      { q: "Do I have to pay for ads to appear?", a: "No. Ads sit in a separate place and stop when the budget runs out. The ordinary results cannot be bought." },
      { q: "Can ADFA STONES guarantee a ranking?", a: "No, and we say so up front. What we take care of is the foundation: titles, sitemap, speed and a Search Console in your name." },
    ],
  },
};
