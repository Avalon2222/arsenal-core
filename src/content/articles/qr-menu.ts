import type { Article } from "./types.ts";

export const qrMenu: Article = {
  slug: "cara-membuat-qr-code-menu",
  published: "2026-12-28",
  updated: "2027-01-02",
  service: "websites",
  work: ["adfa-cafe", "ketuk-pos"],
  sources: [],
  words: ["qr", "qr code", "menu digital", "barcode menu", "qr menu"],
  id: {
    title: "Cara Membuat QR Code Menu untuk Cafe & Rumah Makan",
    description: "Cara membuat QR code menu gratis untuk cafe dan rumah makan: menyiapkan menu online, membuat kodenya, ukuran cetak, dan kesalahan yang sering terjadi.",
    headline: { lead: "Cara membuat QR code menu", em: "yang tidak perlu dicetak ulang." },
    intro: "QR code hanyalah alamat website dalam bentuk gambar. Kuncinya ada di alamat itu: buat halaman menu yang bisa diubah kapan saja, lalu buat kodenya sekali. Harga boleh berganti, stiker di meja tetap sama.",
    sections: [
      {
        title: "1. Letakkan menunya di alamat yang tetap",
        blocks: [
          {
            list: [
              "**Halaman website**: paling nyaman dibaca di HP dan paling mudah diperbarui. [Google Sites](/artikel/cara-membuat-website-sendiri) yang gratis pun bisa.",
              "**Katalog WhatsApp Business**: cocok kalau pesanan memang masuk lewat chat.",
              "**PDF di Google Drive**: cepat, tetapi tulisannya kecil dan harus diperbesar di HP. Kalau harga berubah, ganti versi berkasnya, jangan mengunggah berkas baru, supaya alamatnya tetap.",
            ],
          },
        ],
      },
      {
        title: "2. Buat kodenya",
        blocks: [
          "Cara tercepat: tempel alamatnya di [pembuat QR code](/alat/buat-qr-code) kami, lalu unduh PNG atau SVG. Gratis, tanpa daftar, dan kodenya statis.",
          "Cara lain: di Chrome komputer, buka halaman menunya, klik kanan di bagian kosong, lalu pilih pembuatan kode QR. Canva juga punya aplikasi QR code di dalam editornya. Tempel alamatnya, lalu unduh gambarnya.",
          "Pilih QR statis, yaitu yang langsung berisi alamat Anda. Kode seperti itu tidak punya masa berlaku. Kode dinamis dari layanan pihak ketiga mengarah ke alamat mereka lebih dulu, dan bisa berhenti bekerja saat langganannya habis.",
        ],
      },
      {
        title: "3. Cetak dengan ukuran yang benar",
        blocks: [
          {
            list: [
              "Di meja: sisi 3 sampai 4 cm. Di dinding: kira-kira sepersepuluh dari jarak bacanya, jadi 20 cm untuk dua meter.",
              "Kode gelap di atas latar terang, dengan pinggiran kosong di semua sisi.",
              "Pakai permukaan doff, karena pantulan lampu di laminasi mengilap mengganggu kamera.",
              "Tulis ajakannya, misalnya Pindai untuk melihat menu, dan alamat pendeknya di bawah kode.",
              "Coba dengan dua HP berbeda di meja yang paling gelap sebelum mencetak semuanya.",
            ],
          },
        ],
      },
      {
        title: "4. Isi menu yang membantu orang memilih",
        blocks: [
          "Urutkan menurut cara orang memesan, bukan menurut dapur. Tandai menu pedas, tanpa daging, dan yang mengandung kacang. Sebutkan harga akhir atau tulis dengan jelas pajak dan biaya layanan yang ditambahkan. Foto cukup untuk menu andalan supaya halamannya tetap ringan.",
        ],
      },
      {
        title: "Dari melihat menu ke memesan",
        blocks: [
          "Langkah berikutnya adalah QR berbeda untuk tiap meja, sehingga pesanan masuk bersama nomor mejanya. Itu membutuhkan sistem kasir, bukan hanya gambar. Kalau antrean kasir belum jadi masalah, menu digital saja sudah cukup.",
        ],
      },
      {
        title: "Jaga keamanannya",
        blocks: [
          "Stiker QR bisa ditempeli stiker lain oleh orang yang berniat menipu, terutama kode pembayaran. Periksa setiap pagi, dan jangan menggabungkan QR menu dengan QRIS dalam satu lembar yang membingungkan.",
        ],
      },
    ],
    faqs: [
      { q: "Apakah QR code menu bisa kedaluwarsa?", a: "QR statis tidak. Yang bisa mati adalah halaman yang dituju atau langganan layanan QR dinamis. Karena itu, pakai alamat milik sendiri." },
      { q: "Apakah menu cetak masih perlu?", a: "Sediakan beberapa. Tidak semua tamu nyaman dengan HP, dan baterai bisa habis." },
      { q: "Apakah tamu perlu memasang aplikasi?", a: "Tidak. Kamera di sebagian besar HP Android dan iPhone sekarang bisa membaca QR langsung dan membuka halamannya di browser." },
    ],
  },
  en: {
    title: "How to Make a QR Code Menu for a Cafe or Restaurant",
    description: "How to make a free QR code menu for a cafe or restaurant: putting the menu online, creating the code, print sizes and common mistakes.",
    headline: { lead: "How to make a QR code menu", em: "you never have to reprint." },
    intro: "A QR code is only a web address drawn as a picture. The address is what matters: make a menu page you can change at any time, then create the code once. Prices may change, the sticker on the table stays.",
    sections: [
      {
        title: "1. Give the menu a lasting address",
        blocks: [
          {
            list: [
              "**A web page**: easiest to read on a phone and to update. Even a free [Google Sites page](/artikel/cara-membuat-website-sendiri) will do.",
              "**A WhatsApp Business catalogue**: good if orders arrive by chat anyway.",
              "**A PDF on Google Drive**: quick, but the text is small and needs zooming on a phone. When prices change, replace the version of the file rather than uploading a new one, so the address stays.",
            ],
          },
        ],
      },
      {
        title: "2. Create the code",
        blocks: [
          "The quickest way: paste the address into our [QR code generator](/alat/buat-qr-code) and download a PNG or SVG. It is free, needs no account and makes a static code.",
          "Another way: in Chrome on a computer, open the menu page, right-click an empty part and choose to create a QR code. Canva also has a QR code app inside its editor. Paste the address and download the picture.",
          "Choose a static code, which holds your address directly. It has no expiry date. Dynamic codes from other services lead to their address first, and can stop working when the subscription ends.",
        ],
      },
      {
        title: "3. Print it at the right size",
        blocks: [
          {
            list: [
              "On a table: 3 to 4 cm wide. On a wall: about a tenth of the reading distance, so 20 cm for two metres.",
              "A dark code on a light background, with an empty margin on every side.",
              "Use a matt surface, because lamps reflecting on glossy lamination disturb the camera.",
              "Say what it does, such as Scan to see the menu, with a short address under the code.",
              "Try it with two different phones at the darkest table before printing them all.",
            ],
          },
        ],
      },
      {
        title: "4. A menu that helps people choose",
        blocks: [
          "Sort it by how people order, not by how the kitchen works. Mark dishes that are spicy, meat-free or contain nuts. Show the final price, or state clearly which tax and service charge is added. Photos of the signature dishes are enough, so the page stays light.",
        ],
      },
      {
        title: "From reading to ordering",
        blocks: [
          "The next step is a different code per table, so that orders arrive with the table number. That needs a till system, not just a picture. If the queue at the till is not a problem yet, a digital menu is enough.",
        ],
      },
      {
        title: "Keep it safe",
        blocks: [
          "Someone dishonest can stick another code over yours, especially over a payment code. Check every morning, and do not put the menu code and the QRIS payment code on one confusing sheet.",
        ],
      },
    ],
    faqs: [
      { q: "Can a QR code menu expire?", a: "A static code cannot. What can disappear is the page it leads to, or the subscription of a dynamic code service. So use an address you own." },
      { q: "Do I still need printed menus?", a: "Keep a few. Not every guest is comfortable with a phone, and batteries run out." },
      { q: "Do guests need an app?", a: "No. The camera on most Android phones and iPhones now reads QR codes directly and opens the page in the browser." },
    ],
  },
};
