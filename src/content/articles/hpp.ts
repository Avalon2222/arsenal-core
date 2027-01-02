import type { Article } from "./types.ts";

export const hpp: Article = {
  slug: "cara-menghitung-hpp",
  published: "2026-12-28",
  updated: "2027-01-02",
  service: "data-dashboards",
  work: ["laris-board", "takar"],
  sources: [],
  words: ["hpp", "harga pokok", "harga jual", "margin", "modal", "food cost"],
  id: {
    title: "Cara Menghitung HPP Makanan & Minuman per Porsi",
    description: "Cara menghitung HPP produk, makanan per porsi, dan minuman per cup, lengkap dengan contoh, rumus harga jual, dan kalkulator HPP Excel gratis.",
    headline: { lead: "Cara menghitung HPP", em: "sampai ketemu harga jualnya." },
    intro: "HPP per porsi adalah semua bahan yang habis untuk satu porsi, dihitung dari takaran yang dipakai, bukan dari harga belanjaan. Tambahkan bagian gaji, sewa, dan listrik, baru tentukan harga jual.",
    sections: [
      {
        title: "Kalkulator HPP di Excel",
        blocks: [
          "[Unduh kalkulator HPP](/unduh/kalkulator-hpp.xlsx), gratis dan tanpa mendaftar. Isi harga beli, isi kemasan, dan takaran per porsi. Biaya per porsi, harga jual, dan labanya terhitung sendiri. Bisa juga dibuka di Google Sheets.",
          "Tidak ingin mengunduh? Pakai [kalkulator HPP online](/alat/kalkulator-hpp) yang sekaligus menghitung harga di aplikasi dan titik impas.",
        ],
      },
      {
        title: "Rumus bahan per porsi",
        blocks: [
          "**Harga beli dibagi isi kemasan, dikali takaran.** Contoh minuman per cup, dengan angka contoh:",
          {
            list: [
              "Biji kopi Rp 200.000 per 1.000 gram, dipakai 18 gram: Rp 3.600.",
              "Susu Rp 20.000 per 1.000 ml, dipakai 120 ml: Rp 2.400.",
              "Gula aren Rp 40.000 per 1.000 gram, dipakai 20 gram: Rp 800.",
              "Gelas, tutup, dan sedotan Rp 60.000 per 50 set: Rp 1.200.",
              "**Biaya bahan per cup: Rp 8.000.**",
            ],
          },
        ],
      },
      {
        title: "Makanan yang dimasak sekaligus",
        blocks: [
          "Untuk satu panci, jumlahkan seluruh bahannya lalu bagi dengan porsi yang benar-benar tersaji. Bahan Rp 450.000 yang menghasilkan 30 porsi berarti Rp 15.000 per porsi. Kalau rata-rata dua porsi terbuang setiap hari, bagi dengan 28, dan hasilnya naik menjadi sekitar Rp 16.070.",
        ],
      },
      {
        title: "Tambahkan biaya bulanan",
        blocks: [
          "Gaji, sewa, listrik, dan internet tetap berjalan walaupun tidak ada pembeli. Jumlahkan, lalu bagi dengan porsi yang terjual dalam sebulan. Rp 6.000.000 dibagi 1.500 cup adalah Rp 4.000 per cup, sehingga biaya penuhnya menjadi Rp 12.000.",
          "Dalam akuntansi, tidak semua biaya ini disebut HPP, misalnya sewa toko masuk beban usaha. Untuk menentukan harga jual, keduanya tetap harus tertutup.",
        ],
      },
      {
        title: "Dari biaya ke harga jual",
        blocks: [
          "**Harga jual = biaya penuh dibagi (1 dikurangi margin).** Dengan margin 40%: Rp 12.000 dibagi 0,6 menjadi Rp 20.000.",
          "Kesalahan yang paling sering adalah menambahkan 40% ke biaya. Hasilnya Rp 16.800, dan laba sebenarnya hanya sekitar 29% dari harga jual.",
          "Kalau berjualan lewat aplikasi yang memotong komisi, kurangi juga komisinya. Dengan komisi 20%: Rp 12.000 dibagi 0,4 menjadi Rp 30.000. Karena itulah harga di aplikasi sering berbeda dengan harga di kedai.",
        ],
      },
      {
        title: "HPP penjualan sebulan",
        blocks: [
          "Untuk laporan laba rugi, rumusnya: **persediaan awal ditambah pembelian, dikurangi persediaan akhir.** Persediaan awal Rp 10 juta, belanja Rp 25 juta, dan sisa Rp 8 juta berarti HPP bulan itu Rp 27 juta. Angka ini hanya benar kalau stoknya dihitung, jadi mulailah dari [catatan stok barang](/artikel/stok-barang-excel).",
        ],
      },
      {
        title: "Kapan dihitung ulang",
        blocks: [
          "Setiap harga bahan utama berubah, dan paling lambat tiga bulan sekali. Bandingkan juga takaran di resep dengan takaran di dapur. Selisih lima gram per porsi tidak terlihat di meja, tetapi terlihat di akhir bulan.",
        ],
      },
    ],
    faqs: [
      { q: "Berapa margin yang wajar untuk makanan?", a: "Tidak ada satu angka yang benar, karena tergantung sewa, jumlah penjualan, dan harga di sekitar Anda. Mulailah dari biaya penuh, lalu periksa apakah harga yang keluar masih mau dibayar pembeli." },
      { q: "Apakah ongkos kirim dan kemasan masuk HPP?", a: "Kemasan ya, karena habis untuk setiap porsi. Ongkos kirim bahan juga ditambahkan ke harga belinya. Ongkos kirim ke pembeli dihitung terpisah kalau ditagihkan." },
      { q: "Bagaimana menghitung gaji pemilik?", a: "Masukkan sebesar gaji orang yang bisa menggantikan Anda. Tanpa itu, usaha terlihat untung padahal Anda bekerja gratis." },
    ],
  },
  en: {
    title: "How to Work Out Cost per Portion and a Selling Price",
    description: "How to work out the cost of food per portion or drinks per cup, with an example, the selling price formula and a free Excel calculator.",
    headline: { lead: "How to work out cost per portion,", em: "down to the selling price." },
    intro: "The cost of a portion is everything used up to make it, measured by the amount used and not by the shopping bill. Add a share of wages, rent and power, and only then set the price.",
    sections: [
      {
        title: "An Excel calculator",
        blocks: [
          "[Download the cost calculator](/unduh/cost-calculator.xlsx), free and without signing up. Fill in the purchase price, pack size and amount per portion. The cost, selling price and profit follow by themselves. It opens in Google Sheets too.",
          "Nothing to download: the [online cost calculator](/alat/kalkulator-hpp) also works out the app price and the break-even point.",
        ],
      },
      {
        title: "Ingredients per portion",
        blocks: [
          "**Purchase price divided by pack size, times the amount used.** An example for one cup, with made-up prices:",
          {
            list: [
              "Coffee beans Rp 200,000 per 1,000 grams, 18 grams used: Rp 3,600.",
              "Milk Rp 20,000 per 1,000 ml, 120 ml used: Rp 2,400.",
              "Palm sugar Rp 40,000 per 1,000 grams, 20 grams used: Rp 800.",
              "Cup, lid and straw Rp 60,000 per 50 sets: Rp 1,200.",
              "**Ingredients per cup: Rp 8,000.**",
            ],
          },
        ],
      },
      {
        title: "Food cooked in one batch",
        blocks: [
          "For a pot, add up all the ingredients and divide by the portions really served. Rp 450,000 of ingredients for 30 portions is Rp 15,000 each. If two portions a day are usually thrown away, divide by 28 and the cost rises to about Rp 16,070.",
        ],
      },
      {
        title: "Add the monthly costs",
        blocks: [
          "Wages, rent, power and internet go on without any customers. Add them up and divide by the portions sold in a month. Rp 6,000,000 divided by 1,500 cups is Rp 4,000 a cup, so the full cost becomes Rp 12,000.",
          "Accountants do not count all of these as cost of goods sold; shop rent, for instance, is an operating expense. For setting a price, both still have to be covered.",
        ],
      },
      {
        title: "From cost to price",
        blocks: [
          "**Selling price = full cost divided by (1 minus the margin).** With a 40% margin: Rp 12,000 divided by 0.6 is Rp 20,000.",
          "The most common mistake is to add 40% to the cost. That gives Rp 16,800, and the real profit is only about 29% of the price.",
          "If you sell through an app that takes a commission, subtract that as well. With 20% commission: Rp 12,000 divided by 0.4 is Rp 30,000. That is why prices in an app often differ from those in the shop.",
        ],
      },
      {
        title: "Cost of goods sold in a month",
        blocks: [
          "For a profit and loss report the formula is **opening stock plus purchases, minus closing stock.** Opening stock of Rp 10 million, purchases of Rp 25 million and Rp 8 million left means a cost of Rp 27 million. The figure is only right if the stock was counted, so begin with a [stock record](/artikel/stok-barang-excel).",
        ],
      },
      {
        title: "When to do it again",
        blocks: [
          "Whenever a main ingredient changes in price, and at least every three months. Compare the recipe with what the kitchen really uses, too. Five grams more per portion cannot be seen on the table, but shows at the end of the month.",
        ],
      },
    ],
    faqs: [
      { q: "What is a fair margin for food?", a: "There is no single right number. It depends on rent, sales volume and prices around you. Start from the full cost, then check whether buyers will still pay the price that comes out." },
      { q: "Do packaging and delivery count?", a: "Packaging does, because it is used up with every portion. Delivery of ingredients is added to their purchase price. Delivery to the buyer is kept apart if you charge for it." },
      { q: "What about the owner's pay?", a: "Include what it would cost to hire someone in your place. Without it the business looks profitable while you work for free." },
    ],
  },
};
