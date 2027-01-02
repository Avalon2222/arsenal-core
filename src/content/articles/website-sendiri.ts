import type { Article } from "./types.ts";

export const websiteSendiri: Article = {
  slug: "cara-membuat-website-sendiri",
  published: "2026-12-28",
  updated: "2027-01-02",
  service: "websites",
  work: ["sela-coffee", "adfa-cafe"],
  sources: [
    { label: "Google Sites: domain kustom", href: "https://support.google.com/sites/answer/9068867" },
    { label: "Canva: website gratis", href: "https://www.canva.com/help/publishing-websites-for-free/" },
  ],
  words: ["website gratis", "website sendiri", "google sites", "canva", "free website"],
  id: {
    title: "Cara Membuat Website Sendiri, Gratis dan Tanpa Coding",
    description: "Cara membuat website sendiri secara gratis dengan Google Sites, Canva, atau AI: langkahnya, batasnya, dan kapan sebaiknya beralih ke yang berbayar.",
    headline: { lead: "Cara membuat website sendiri,", em: "gratis dalam satu sore." },
    intro: "Untuk halaman sederhana, Anda tidak perlu membayar siapa pun. Siapkan teks dan foto lebih dulu, lalu pilih Google Sites kalau butuh yang gratis dengan domain sendiri, atau Canva kalau tampilannya lebih penting.",
    sections: [
      {
        title: "Siapkan isinya dulu",
        blocks: [
          "Sebagian besar website buatan sendiri berhenti karena isinya belum ada, bukan karena alatnya sulit. Tulis ini di catatan HP:",
          {
            list: [
              "Satu kalimat: apa yang Anda jual, untuk siapa, dan di mana.",
              "Tiga sampai enam produk atau layanan, masing-masing dengan harga atau kisarannya.",
              "Lima foto terang yang Anda ambil sendiri.",
              "Jam buka, alamat atau area layanan, dan nomor WhatsApp.",
              "Tiga pertanyaan yang paling sering masuk, beserta jawabannya.",
            ],
          },
        ],
      },
      {
        title: "Google Sites: gratis, bisa memakai domain sendiri",
        blocks: [
          {
            list: [
              "Buka **sites.google.com** dengan akun Google, lalu pilih halaman kosong atau template.",
              "Ganti judul, lalu masukkan teks dan foto dari panel di kanan.",
              "Tambahkan tombol dengan alamat **https://wa.me/62** diikuti nomor Anda tanpa angka nol di depan, atau pakai [pembuat link WA](/alat/buat-link-wa).",
              "Klik **Publikasikan** dan pilih nama alamatnya.",
              "Punya domain? Buka **Setelan**, lalu **Domain kustom**, dan ikuti petunjuknya. Domainnya tetap dibeli sendiri di registrar.",
            ],
          },
          "Kelebihannya: tidak ada biaya hosting dan mudah diubah. Kekurangannya: pilihan tampilannya sedikit, dan tidak ada keranjang belanja atau pembayaran.",
        ],
      },
      {
        title: "Canva: lebih bebas menata tampilan",
        blocks: [
          "Cari template **Website** di Canva, ganti isinya, lalu terbitkan sebagai situs web. Dengan akun gratis, Canva mengizinkan sampai lima website di alamat my.canva.site. Domain sendiri termasuk dalam langganan berbayar. Cocok untuk undangan, portofolio, atau promosi singkat.",
          "Periksa hasilnya di HP sebelum dibagikan, karena susunan yang rapi di layar lebar bisa berubah urutannya di layar kecil.",
        ],
      },
      {
        title: "Memakai AI",
        blocks: [
          "Pembuat website dengan AI bisa menghasilkan halaman dari satu perintah. Perintah yang baik menyebut usahanya, pembelinya, isi tiap bagian, dan satu tombol tujuan. Contoh: Buat satu halaman untuk laundry kiloan di perumahan. Isinya daftar harga, cara antar jemput, jam buka, lima pertanyaan umum, dan tombol WhatsApp.",
          "Setelah jadi, periksa setiap kalimat. AI senang menambahkan angka pelanggan, penghargaan, dan testimoni yang tidak pernah ada. Hapus semuanya.",
        ],
      },
      {
        title: "Supaya bisa ditemukan",
        blocks: [
          "Website yang sudah terbit belum tentu muncul di pencarian. Daftarkan di Search Console dan kirim halamannya, seperti di [cara agar website muncul di Google](/artikel/cara-agar-website-muncul-di-google).",
        ],
      },
      {
        title: "Kapan perlu yang dibuat khusus",
        blocks: [
          {
            list: [
              "Anda memasang iklan, dan setiap detik memuat halaman berarti biaya.",
              "Pembeli perlu memesan, membayar, atau memilih jadwal di website.",
              "Anda butuh dua bahasa, puluhan produk, atau tampilan yang tidak mirip siapa pun.",
              "Waktu Anda untuk mengutak-atik sudah lebih mahal daripada membayar orang.",
            ],
          },
          "Kalau belum ada yang cocok dengan daftar itu, pakai yang gratis dulu. [Rincian biaya website](/website/biaya) menjelaskan apa yang dibayar saat waktunya tiba.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah website gratis benar-benar gratis selamanya?", a: "Google Sites dan paket gratis Canva tidak menagih biaya bulanan. Yang tetap berbayar adalah domain sendiri, dan di Canva pemakaian domain itu membutuhkan langganan. Aturan penyedia bisa berubah, jadi simpan salinan teks dan fotonya." },
      { q: "Bisa membuat website dari HP?", a: "Bisa, terutama dengan aplikasi Canva. Untuk menata halaman yang panjang, komputer pinjaman selama satu jam akan menghemat banyak waktu." },
      { q: "Apakah website sekolah bisa memakai Google Sites?", a: "Bisa, dan cukup untuk profil, pengumuman, dan galeri. Untuk domain .sch.id, siapkan dokumen sekolah yang diminta registrar." },
    ],
  },
  en: {
    title: "How to Make Your Own Website, Free and Without Code",
    description: "How to make your own website for free with Google Sites, Canva or AI: the steps, the limits, and when it is time to pay for something better.",
    headline: { lead: "How to make your own website,", em: "free, in an afternoon." },
    intro: "A simple page needs no one's help. Prepare the text and photos first, then choose Google Sites if you want it free with your own domain, or Canva if the look matters more.",
    sections: [
      {
        title: "Prepare the content first",
        blocks: [
          "Most home-made websites stall because the content is missing, not because the tool is hard. Write this in your phone's notes:",
          {
            list: [
              "One sentence: what you sell, to whom and where.",
              "Three to six products or services, each with a price or a range.",
              "Five bright photos you took yourself.",
              "Opening hours, address or service area, and a WhatsApp number.",
              "The three questions you hear most, with their answers.",
            ],
          },
        ],
      },
      {
        title: "Google Sites: free, and works with your own domain",
        blocks: [
          {
            list: [
              "Open **sites.google.com** with a Google account and pick a blank page or a template.",
              "Change the title, then add text and photos from the panel on the right.",
              "Add a button that leads to **https://wa.me/62** followed by your number without its first zero, or use the [WhatsApp link generator](/alat/buat-link-wa).",
              "Click **Publish** and choose the address.",
              "Do you have a domain? Open **Settings**, then **Custom domains**, and follow the steps. You still buy the domain from a registrar.",
            ],
          },
          "The good part: no hosting fee, and easy to change. The limits: few layouts, and no cart or payments.",
        ],
      },
      {
        title: "Canva: more freedom over the look",
        blocks: [
          "Search Canva for a **Website** template, replace the content and publish it as a website. A free account may publish up to five on a my.canva.site address. Using your own domain is part of a paid plan. It suits invitations, portfolios and short promotions.",
          "Check the result on a phone before you share it, because a layout that is tidy on a wide screen can change its order on a small one.",
        ],
      },
      {
        title: "Using AI",
        blocks: [
          "AI website builders can make a page from a single prompt. A good prompt names the business, the buyer, the content of each part and one button. For example: Make one page for a laundry in a housing estate, with a price list, how pickup works, opening hours, five common questions and a WhatsApp button.",
          "Then check every sentence. AI likes to add customer numbers, awards and testimonials that never existed. Delete them all.",
        ],
      },
      {
        title: "Being found",
        blocks: [
          "A published website does not automatically appear in search. Add it to Search Console and submit the page, as in [how to get your website on Google](/artikel/cara-agar-website-muncul-di-google).",
        ],
      },
      {
        title: "When a custom one is worth it",
        blocks: [
          {
            list: [
              "You run ads, and every second of loading costs money.",
              "Buyers need to order, pay or pick a time on the website.",
              "You need two languages, dozens of products, or a look of your own.",
              "Your hours of tinkering cost more than paying someone.",
            ],
          },
          "If none of these fits yet, use the free one. [What a website costs](/website/biaya) explains what you pay for when the time comes.",
        ],
      },
    ],
    faqs: [
      { q: "Is a free website really free forever?", a: "Google Sites and Canva's free plan have no monthly fee. A domain of your own still costs money, and in Canva using one needs a paid plan. Providers can change their rules, so keep a copy of your text and photos." },
      { q: "Can I make a website on my phone?", a: "Yes, especially with the Canva app. For a long page, an hour on a borrowed computer will save a lot of time." },
      { q: "Can a school website use Google Sites?", a: "Yes, and it is enough for a profile, announcements and a gallery. For a .sch.id domain, prepare the school documents the registrar asks for." },
    ],
  },
};
