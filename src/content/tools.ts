import type { IconName } from "../components/Icon.tsx";
import type { ArticleBlock } from "./articles/types.ts";
import type { Faq } from "./faq.ts";

/**
 * Free tools for business owners. They run in the browser of the visitor: nothing typed into them is
 * sent or stored. The form itself is a component per slug in components/tools; the words are here.
 */
type Lang = "en" | "id";

export type ToolSlug = "buat-link-wa" | "buat-qr-code" | "kalkulator-hpp" | "invoice-online" | "kwitansi-online" | "kalkulator-diskon";

export type ToolText = {
  /** The short name, for links and lists. */
  name: string;
  /** One line under the name in lists. */
  card: string;
  title: string;
  description: string;
  headline: { lead: string; em: string };
  intro: string;
  steps: { title: string; text: string }[];
  sections: { title: string; blocks: ArticleBlock[] }[];
  faqs: Faq[];
};

export type Tool = {
  slug: ToolSlug;
  icon: IconName;
  updated: string;
  /** Articles that explain the subject. */
  articles: string[];
  /** The service that does the same thing by itself. */
  service: string;
  sources: { label: string; href: string }[];
  words: string[];
  en: ToolText;
  id: ToolText;
};

export const TOOLS_ROOT = "/alat";

export const toolPath = (slug: string) => `${TOOLS_ROOT}/${slug}`;

export const TOOLS_UPDATED = "2027-01-02";

export const tools: Tool[] = [
  {
    slug: "buat-link-wa",
    icon: "whatsapp",
    updated: TOOLS_UPDATED,
    articles: ["cara-membuat-chatbot-whatsapp", "cara-membuat-katalog-produk"],
    service: "ai-chatbots",
    sources: [],
    words: ["link wa", "buat link wa", "wa.me", "link whatsapp", "wa link", "link wa otomatis", "whatsapp link generator", "click to chat"],
    id: {
      name: "Buat link WA",
      card: "Link wa.me dengan pesan yang sudah terisi, lengkap dengan QR-nya.",
      title: "Buat Link WA Gratis: wa.me, Pesan Otomatis & QR",
      description: "Buat link WA (wa.me) dengan pesan yang sudah terisi, langsung jadi dan gratis. Salin link-nya untuk bio Instagram, atau unduh QR-nya untuk meja dan kemasan.",
      headline: { lead: "Buat link WA", em: "yang langsung membuka chat." },
      intro: "Ketik nomor dan pesannya, link jadi saat itu juga. Pelanggan tidak perlu menyimpan nomor Anda, dan pesan pertamanya sudah tertulis.",
      steps: [
        { title: "Ketik nomor WhatsApp", text: "Tulis seperti biasa, misalnya 0812 3456 7890. Angka nol di depan diganti 62 secara otomatis." },
        { title: "Tulis pesan pembukanya", text: "Pilih salah satu contoh atau tulis sendiri. Pelanggan masih bisa mengubahnya sebelum mengirim." },
        { title: "Salin atau unduh", text: "Salin link-nya untuk bio dan iklan, atau unduh QR-nya untuk dicetak. Coba dulu sekali dari HP lain." },
      ],
      sections: [
        {
          title: "Bentuk link WA yang benar",
          blocks: [
            "Link resmi WhatsApp berbentuk **https://wa.me/** diikuti nomor dengan kode negara, tanpa tanda plus, spasi, atau angka nol di depan. Nomor 0812 3456 7890 ditulis menjadi **https://wa.me/6281234567890**.",
            "Untuk menambahkan pesan, tulis **?text=** di belakangnya. Spasi, baris baru, dan tanda baca harus diubah ke kode khusus, dan bagian itulah yang dikerjakan alat ini.",
          ],
        },
        {
          title: "Pesan pembuka yang membantu",
          blocks: [
            "Pesan yang baik memberi tahu Anda dari mana pelanggan datang dan apa yang dicari. Buat link yang berbeda untuk setiap tempat, lalu hitung sendiri mana yang paling sering dipakai:",
            {
              list: [
                "**Bio Instagram**: Halo, saya lihat di Instagram. Produk ini masih ada?",
                "**Kemasan**: Halo, saya mau pesan lagi yang seperti kemarin.",
                "**Google Maps**: Halo, hari ini buka sampai jam berapa?",
              ],
            },
            "Pendek saja. Pesan yang panjang membuat orang ragu menekan tombol kirim.",
          ],
        },
        {
          title: "Kalau chat-nya mulai kewalahan",
          blocks: [
            "Link yang mudah ditekan berarti chat lebih banyak. Kalau pertanyaan yang sama datang puluhan kali sehari, mulailah dari balasan cepat di WhatsApp Business. Langkah berikutnya ada di [cara membuat chatbot WhatsApp](/artikel/cara-membuat-chatbot-whatsapp).",
          ],
        },
      ],
      faqs: [
        { q: "Apakah link WA ini bisa kedaluwarsa?", a: "Tidak. Link-nya langsung ke wa.me milik WhatsApp dan tidak lewat server kami, jadi tetap bekerja selama nomornya aktif." },
        { q: "Bisa untuk WhatsApp Business?", a: "Bisa. Link yang sama membuka chat ke WhatsApp biasa maupun WhatsApp Business." },
        { q: "Bisakah link WA mengarah ke grup?", a: "Tidak dengan nomor. Untuk grup, pakai tautan undangan dari menu info grup di WhatsApp." },
        { q: "Kenapa link WA saya tidak terbuka?", a: "Biasanya karena angka nol di depan masih ikut, kode negaranya belum ada, atau nomornya belum terdaftar di WhatsApp." },
        { q: "Apakah nomor saya disimpan?", a: "Tidak. Link dan QR dibuat di HP atau komputer Anda sendiri. Nomor dan pesannya tidak dikirim ke kami." },
      ],
    },
    en: {
      name: "WhatsApp link generator",
      card: "A wa.me link with the message already typed, plus its QR code.",
      title: "WhatsApp Link Generator: wa.me Link With Message & QR",
      description: "Create a free WhatsApp link (wa.me) with the first message already typed. Copy it for your bio, website or ads, or download the QR code to print.",
      headline: { lead: "A WhatsApp link", em: "that opens the chat at once." },
      intro: "Type a number and a message, and the link is ready. Customers do not have to save your number, and their first message is already written.",
      steps: [
        { title: "Type the WhatsApp number", text: "Start with the country code, such as +44 or +1. Spaces and dashes are removed for you." },
        { title: "Write the opening message", text: "Pick an example or write your own. Customers can still change it before they send it." },
        { title: "Copy or download", text: "Copy the link for your bio and ads, or download the QR code to print. Try it once from another phone." },
      ],
      sections: [
        {
          title: "What a correct link looks like",
          blocks: [
            "The official WhatsApp link is **https://wa.me/** followed by the number with its country code, without the plus sign, spaces or a leading zero. The Indonesian number 0812 3456 7890 becomes **https://wa.me/6281234567890**.",
            "A message is added with **?text=** at the end. Spaces, new lines and punctuation have to be turned into codes, which is the part this tool does for you.",
          ],
        },
        {
          title: "An opening message that helps",
          blocks: [
            "A good message tells you where the customer came from and what they want. Make a different link for every place, and you can count which one works:",
            {
              list: [
                "**Instagram bio**: Hi, I saw this on Instagram. Is it still available?",
                "**Packaging**: Hi, I would like to order the same again.",
                "**Google Maps**: Hi, until what time are you open today?",
              ],
            },
            "Keep it short. A long message makes people hesitate to press send.",
          ],
        },
        {
          title: "When the chats pile up",
          blocks: [
            "An easy link means more chats. If the same question arrives dozens of times a day, start with quick replies in WhatsApp Business. The next step is described in [how to make a WhatsApp chatbot](/artikel/cara-membuat-chatbot-whatsapp).",
          ],
        },
      ],
      faqs: [
        { q: "Does the link expire?", a: "No. It leads straight to WhatsApp's own wa.me address and not through our server, so it works as long as the number is active." },
        { q: "Does it work with WhatsApp Business?", a: "Yes. The same link opens a chat with a regular WhatsApp or a WhatsApp Business number." },
        { q: "Can the link lead to a group?", a: "Not with a number. For a group, use the invite link from the group info screen in WhatsApp." },
        { q: "Why does my link not open?", a: "Usually the leading zero is still there, the country code is missing, or the number is not registered on WhatsApp." },
        { q: "Do you store my number?", a: "No. The link and the QR code are made on your own device. The number and message are not sent to us." },
      ],
    },
  },
  {
    slug: "buat-qr-code",
    icon: "qr",
    updated: TOOLS_UPDATED,
    articles: ["cara-membuat-qr-code-menu", "cara-daftar-google-bisnisku"],
    service: "websites",
    sources: [],
    words: ["qr", "qr code", "buat qr code", "buat barcode", "barcode", "qr wifi", "qr code generator", "qr gratis", "kode qr"],
    id: {
      name: "Buat QR code",
      card: "Untuk link, WiFi, WhatsApp, atau teks. Unduh PNG dan SVG.",
      title: "Buat QR Code Gratis: Link, WiFi, WA, Tanpa Kedaluwarsa",
      description: "Buat QR code gratis untuk link, WiFi, WhatsApp, atau teks. Tanpa daftar, tanpa watermark, dan tidak kedaluwarsa. Unduh PNG atau SVG yang siap cetak.",
      headline: { lead: "Buat QR code", em: "yang tidak pernah kedaluwarsa." },
      intro: "QR statis berisi alamat Anda langsung, tanpa lewat server siapa pun. Pilih isinya, atur warnanya, lalu unduh dalam ukuran yang siap dicetak.",
      steps: [
        { title: "Pilih isinya", text: "Link website, jaringan WiFi, chat WhatsApp, atau teks biasa. QR-nya berubah selagi Anda mengetik." },
        { title: "Atur tampilannya", text: "Pilih warna dan bentuk titiknya, lalu tambahkan ajakan singkat seperti Pindai untuk melihat menu." },
        { title: "Unduh dan coba", text: "PNG untuk dokumen dan media sosial, SVG untuk percetakan. Pindai dengan dua HP berbeda sebelum mencetak banyak." },
      ],
      sections: [
        {
          title: "QR statis dan QR dinamis",
          blocks: [
            "**QR statis** menyimpan alamat tujuan di dalam gambarnya. Tidak ada masa berlaku dan tidak ada langganan. Yang dibuat di halaman ini adalah jenis ini.",
            "**QR dinamis** mengarah ke alamat penyedia layanan lebih dulu, baru diteruskan. Tujuannya bisa diganti, tetapi kodenya berhenti bekerja kalau langganannya habis. Cara yang lebih aman: arahkan QR statis ke halaman di domain Anda sendiri, lalu ubah isi halamannya kapan saja.",
          ],
        },
        {
          title: "Ukuran cetak yang aman",
          blocks: [
            {
              list: [
                "Kartu nama dan kemasan: paling kecil 2 cm.",
                "Di meja: 3 sampai 4 cm.",
                "Poster dan dinding: sekitar sepersepuluh dari jarak bacanya, jadi 20 cm untuk dua meter.",
                "Jangan memotong pinggiran putihnya. Kamera memerlukannya untuk menemukan kode.",
              ],
            },
          ],
        },
        {
          title: "QR WiFi untuk tamu",
          blocks: [
            "Tamu cukup mengarahkan kamera, lalu HP menawarkan untuk bergabung tanpa mengetik kata sandi. Kata sandinya tersimpan di dalam gambar, jadi pakai jaringan khusus tamu dan buat QR baru setiap kali kata sandinya diganti.",
            "Untuk kafe dan rumah makan, langkah lengkapnya ada di [cara membuat QR code menu](/artikel/cara-membuat-qr-code-menu).",
          ],
        },
      ],
      faqs: [
        { q: "Apakah QR code ini benar-benar gratis?", a: "Ya, tanpa daftar, tanpa watermark, dan tanpa batas jumlah. Boleh dipakai untuk usaha." },
        { q: "Apakah QR code bisa kedaluwarsa?", a: "QR statis tidak. Yang bisa berhenti adalah halaman yang dituju, misalnya kalau alamatnya diganti atau dihapus." },
        { q: "Bisakah isinya diganti setelah dicetak?", a: "Tidak, karena isinya ada di dalam gambar. Arahkan ke halaman milik Anda sendiri supaya yang diganti cukup isi halamannya." },
        { q: "Apakah ini sama dengan barcode?", a: "Orang sering menyebutnya barcode, tetapi barcode garis di kemasan produk berbeda. Itu berisi nomor barang dan dibaca mesin kasir." },
        { q: "Bisa untuk QRIS?", a: "Tidak. Kode QRIS diterbitkan oleh bank atau penyedia pembayaran yang berizin. Jangan membuat ulang atau mengubah gambarnya." },
      ],
    },
    en: {
      name: "QR code generator",
      card: "For a link, Wi-Fi, WhatsApp or text. Download PNG and SVG.",
      title: "Free QR Code Generator: Link, Wi-Fi & WhatsApp",
      description: "Make a free QR code for a link, Wi-Fi, WhatsApp or text. No sign-up, no watermark and no expiry date. Download a PNG or an SVG that is ready to print.",
      headline: { lead: "A QR code", em: "that never expires." },
      intro: "A static code holds your address directly, without going through anyone's server. Choose what it contains, set the colour and download it at print size.",
      steps: [
        { title: "Choose the content", text: "A web address, a Wi-Fi network, a WhatsApp chat or plain text. The code changes while you type." },
        { title: "Set the look", text: "Pick a colour and the shape of the dots, and add a short line such as Scan to see the menu." },
        { title: "Download and test", text: "PNG for documents and social media, SVG for the printer. Scan it with two different phones before printing many." },
      ],
      sections: [
        {
          title: "Static and dynamic codes",
          blocks: [
            "**A static code** holds the address inside the picture. There is no expiry date and no subscription. This page makes this kind.",
            "**A dynamic code** leads to the address of a provider first and is then passed on. Its destination can change, but it stops working when the subscription ends. A safer way: point a static code to a page on your own domain, and change that page whenever you like.",
          ],
        },
        {
          title: "Safe sizes for print",
          blocks: [
            {
              list: [
                "Business cards and packaging: 2 cm at the very least.",
                "On a table: 3 to 4 cm.",
                "Posters and walls: about a tenth of the reading distance, so 20 cm for two metres.",
                "Do not crop the white margin. A camera needs it to find the code.",
              ],
            },
          ],
        },
        {
          title: "Wi-Fi codes for guests",
          blocks: [
            "Guests point their camera and the phone offers to join, without typing a password. The password is stored in the picture, so use a separate guest network and make a new code whenever it changes.",
            "For cafes and restaurants, the full steps are in [how to make a QR code menu](/artikel/cara-membuat-qr-code-menu).",
          ],
        },
      ],
      faqs: [
        { q: "Is it really free?", a: "Yes, without sign-up, watermark or limit. You may use the codes for your business." },
        { q: "Can a QR code expire?", a: "A static code cannot. What can stop is the page it leads to, for example when its address changes or is removed." },
        { q: "Can I change the content after printing?", a: "No, because it is inside the picture. Point the code to a page of your own, so only the page has to change." },
        { q: "Is this the same as a barcode?", a: "People use the word for both, but the striped barcode on a product is different. It holds an item number for a till." },
        { q: "Can it make a payment code such as QRIS?", a: "No. Payment codes are issued by a bank or licensed payment provider. Do not recreate or change them." },
      ],
    },
  },
  {
    slug: "kalkulator-hpp",
    icon: "chart",
    updated: TOOLS_UPDATED,
    articles: ["cara-menghitung-hpp", "stok-barang-excel"],
    service: "data-dashboards",
    sources: [],
    words: ["hpp", "kalkulator hpp", "hitung hpp", "harga jual", "margin", "food cost", "bep", "titik impas", "cost calculator", "selling price"],
    id: {
      name: "Kalkulator HPP",
      card: "Biaya per porsi, harga jual, harga di aplikasi, dan titik impas.",
      title: "Kalkulator HPP Online: Harga Jual, Margin & BEP",
      description: "Hitung HPP makanan, minuman, atau produk per porsi secara online. Langsung keluar harga jual, harga di aplikasi, laba per porsi, dan titik impasnya. Gratis.",
      headline: { lead: "Kalkulator HPP", em: "sampai ketemu harga jualnya." },
      intro: "Isi bahan, biaya bulanan, dan margin. Biaya per porsi, harga jual, dan titik impasnya terhitung selagi Anda mengetik. Angka awalnya contoh segelas kopi susu.",
      steps: [
        { title: "Isi bahan per resep", text: "Tulis harga beli, isi kemasan, dan jumlah yang dipakai dengan satuan yang sama, misalnya gram semua." },
        { title: "Tambahkan biaya bulanan", text: "Jumlahkan gaji, sewa, listrik, dan internet, lalu perkirakan berapa porsi yang terjual sebulan." },
        { title: "Geser marginnya", text: "Lihat harga jual dan laba berubah. Kalau berjualan di aplikasi, isi juga potongan komisinya." },
      ],
      sections: [
        {
          title: "Rumus yang dipakai",
          blocks: [
            {
              list: [
                "**Biaya bahan** = harga beli dibagi isi kemasan, dikali jumlah yang dipakai, dibagi hasil jadi.",
                "**Biaya penuh** = biaya bahan ditambah biaya bulanan dibagi porsi terjual.",
                "**Harga jual** = biaya penuh dibagi (1 dikurangi margin).",
                "**Harga di aplikasi** = biaya penuh dibagi (1 dikurangi margin dan komisi).",
                "**Titik impas** = biaya bulanan dibagi selisih harga jual dan biaya bahan.",
              ],
            },
            "Penjelasan langkah demi langkah dengan contohnya ada di [cara menghitung HPP](/artikel/cara-menghitung-hpp), lengkap dengan versi Excel.",
          ],
        },
        {
          title: "Margin tidak sama dengan tambahan ke modal",
          blocks: [
            "Margin 40% berarti 40% dari harga jual menjadi laba. Kalau modal Rp 12.000, harganya Rp 20.000. Menambahkan 40% ke modal hanya menghasilkan Rp 16.800, dan laba sebenarnya sekitar 29%.",
          ],
        },
        {
          title: "Membaca titik impas",
          blocks: [
            "Titik impas adalah jumlah porsi yang harus terjual supaya biaya bulanan tertutup. Bagi dengan hari buka untuk mendapat target harian. Kalau hasilnya lebih banyak dari yang realistis, naikkan harga, kurangi biaya tetap, atau kecilkan bahan, lalu hitung lagi.",
          ],
        },
      ],
      faqs: [
        { q: "Bagaimana kalau bahannya dimasak sekaligus?", a: "Isi bahan untuk satu kali masak, lalu tulis jumlah porsinya di kolom hasil jadi. Biaya per porsinya dibagi otomatis." },
        { q: "Harga beli per kilo, tetapi pemakaian per gram. Bagaimana?", a: "Samakan satuannya. Satu kilo ditulis 1.000 gram dan satu liter ditulis 1.000 ml." },
        { q: "Apakah gaji pemilik ikut dihitung?", a: "Sebaiknya ya, sebesar gaji orang yang bisa menggantikan Anda. Tanpa itu, usaha terlihat untung padahal Anda bekerja gratis." },
        { q: "Bisa untuk produk selain makanan?", a: "Bisa. Untuk kue, sabun, baju, atau kerajinan, anggap satu porsi sebagai satu barang jadi." },
        { q: "Apakah angka saya disimpan?", a: "Tidak. Perhitungannya berjalan di browser Anda dan hilang saat halaman ditutup. Pakai tombol salin untuk menyimpan hasilnya." },
      ],
    },
    en: {
      name: "Cost and price calculator",
      card: "Cost per portion, selling price, app price and break-even.",
      title: "Food Cost Calculator: Selling Price, Margin, Break-Even",
      description: "Work out the cost per portion of food, drinks or products online. See the selling price, delivery app price, profit per portion and break-even point. Free.",
      headline: { lead: "From cost per portion", em: "to the selling price." },
      intro: "Fill in ingredients, monthly costs and a margin. Cost per portion, selling price and break-even follow as you type. The first numbers are an example for one cup of coffee.",
      steps: [
        { title: "List the ingredients", text: "Enter the purchase price, the pack size and the amount used in the same unit, for example all in grams." },
        { title: "Add the monthly costs", text: "Add up wages, rent, power and internet, and estimate how many portions you sell in a month." },
        { title: "Move the margin", text: "Watch the price and profit change. If you sell through an app, enter its commission as well." },
      ],
      sections: [
        {
          title: "The formulas",
          blocks: [
            {
              list: [
                "**Ingredient cost** = purchase price divided by pack size, times the amount used, divided by the yield.",
                "**Full cost** = ingredient cost plus monthly costs divided by portions sold.",
                "**Selling price** = full cost divided by (1 minus the margin).",
                "**App price** = full cost divided by (1 minus margin and commission).",
                "**Break-even** = monthly costs divided by the difference between selling price and ingredient cost.",
              ],
            },
            "A step-by-step explanation with an example is in [how to work out cost per portion](/artikel/cara-menghitung-hpp), together with an Excel version.",
          ],
        },
        {
          title: "A margin is not a markup",
          blocks: [
            "A 40% margin means 40% of the selling price is profit. A cost of 12 gives a price of 20. Adding 40% to the cost gives only 16.80, and the real profit is about 29%.",
          ],
        },
        {
          title: "Reading the break-even point",
          blocks: [
            "Break-even is the number of portions that covers the monthly costs. Divide it by your opening days for a daily target. If that is more than you can realistically sell, raise the price, cut fixed costs or use less, and calculate again.",
          ],
        },
      ],
      faqs: [
        { q: "What if I cook one large batch?", a: "Enter the ingredients for the whole batch and put the number of portions in the yield field. The cost is divided for you." },
        { q: "I buy by the kilo but use grams. What do I enter?", a: "Use one unit for both. A kilo is 1,000 grams and a litre is 1,000 ml." },
        { q: "Should my own pay be included?", a: "Yes, at what it would cost to hire someone in your place. Without it the business looks profitable while you work for free." },
        { q: "Does it work for products other than food?", a: "Yes. For cakes, soap, clothes or crafts, read one portion as one finished item." },
        { q: "Do you store my numbers?", a: "No. Everything is calculated in your browser and disappears when you close the page. Use the copy button to keep the result." },
      ],
    },
  },
  {
    slug: "invoice-online",
    icon: "file",
    updated: TOOLS_UPDATED,
    articles: ["cara-membuat-invoice", "ciri-bukti-transfer-palsu"],
    service: "automation",
    sources: [{ label: "Direktorat Jenderal Pajak: PMK 131/2024", href: "https://pajak.go.id/id/artikel/pmk-1312024-tarif-ppn-sebelas-dua-belas" }],
    words: ["invoice", "invoice online", "buat invoice", "contoh invoice", "nota", "nota online", "tagihan", "template invoice", "invoice generator", "faktur"],
    id: {
      name: "Invoice dan nota online",
      card: "Isi, lihat hasilnya, lalu simpan sebagai PDF atau cetak.",
      title: "Buat Invoice & Nota Online Gratis, Simpan Jadi PDF",
      description: "Buat invoice atau nota online gratis tanpa daftar dan tanpa watermark. Total, diskon, PPN, dan uang muka terhitung otomatis. Cetak atau simpan sebagai PDF.",
      headline: { lead: "Buat invoice online,", em: "langsung jadi PDF." },
      intro: "Isi kolomnya dan lihat invoice-nya terbentuk. Total, diskon, PPN, dan sisa setelah uang muka terhitung sendiri. Tanpa daftar, tanpa watermark.",
      steps: [
        { title: "Isi data penagih dan pelanggan", text: "Nama, kontak, nomor, dan jatuh tempo. Logo boleh ditambahkan, dan gambarnya tetap berada di perangkat Anda." },
        { title: "Tambahkan barang atau jasa", text: "Tulis keterangan, jumlah, dan harga satuan. Diskon, PPN, dan uang muka bisa diisi kalau ada." },
        { title: "Cetak atau simpan PDF", text: "Tekan tombolnya, lalu pilih printer atau Simpan sebagai PDF. Nama berkasnya mengikuti nomor invoice." },
      ],
      sections: [
        {
          title: "Invoice atau nota?",
          blocks: [
            "**Invoice** dipakai untuk menagih, jadi ada jatuh tempo dan nomor rekeningnya. **Nota** mencatat barang yang sudah dibeli dan biasanya langsung dibayar. Pilih jenisnya di bagian atas, dan kolom yang tidak diperlukan akan hilang.",
            "Kalau yang dibutuhkan adalah bukti uang sudah diterima, pakai [kwitansi online](/alat/kwitansi-online).",
          ],
        },
        {
          title: "Menomori invoice",
          blocks: [
            "Format yang mudah dicari adalah **INV/2027/01/001**: tahun, bulan, lalu nomor urut. Jangan memakai satu nomor dua kali, walaupun invoice sebelumnya dibatalkan.",
            "Isi lain yang wajib ada, cara menagih dengan uang muka, dan versi Excel-nya dibahas di [cara membuat invoice](/artikel/cara-membuat-invoice).",
          ],
        },
        {
          title: "Kapan PPN dicantumkan",
          blocks: [
            "Hanya Pengusaha Kena Pajak yang boleh memungut PPN. Kalau Anda bukan PKP, biarkan pilihannya mati. Untuk barang dan jasa yang bukan barang mewah, hasil akhirnya 11% dari harga. Invoice ini bukan pengganti faktur pajak.",
          ],
        },
      ],
      faqs: [
        { q: "Apakah data invoice saya disimpan?", a: "Tidak. Semuanya diproses di browser Anda dan tidak dikirim ke kami. Karena itu, simpan PDF-nya sebelum menutup halaman." },
        { q: "Bagaimana menyimpan PDF di HP?", a: "Tekan tombol cetak. Di Android pilih Simpan sebagai PDF di daftar printer. Di iPhone, tekan ikon bagikan di layar cetak, lalu simpan ke File. Buka halaman ini di Chrome atau Safari, bukan di dalam Instagram." },
        { q: "Bisakah memakai mata uang lain?", a: "Bisa. Pilih rupiah, dolar AS, euro, dan beberapa mata uang lain di bagian atas." },
        { q: "Apakah invoice ini sah?", a: "Invoice adalah permintaan pembayaran, dan yang terpenting adalah datanya benar dan lengkap. Beberapa perusahaan punya syarat tambahan seperti stempel atau nomor PO, jadi tanyakan lebih dulu." },
        { q: "Bisa dibuat otomatis dari pesanan?", a: "Alat ini untuk satu invoice setiap kali. Kalau jumlahnya puluhan sebulan, otomasi bisa membuat, menomori, dan mengirimnya dari data pesanan Anda." },
      ],
    },
    en: {
      name: "Invoice generator",
      card: "Fill it in, see the result, then print it or save a PDF.",
      title: "Free Invoice Generator: Fill In, Print or Save as PDF",
      description: "Create an invoice or sales receipt online for free, without sign-up or watermark. Totals, discount, tax and deposit are calculated for you. Save as PDF.",
      headline: { lead: "An invoice online,", em: "ready as a PDF." },
      intro: "Fill in the fields and watch the invoice take shape. Total, discount, tax and the amount left after a deposit are worked out for you. No sign-up, no watermark.",
      steps: [
        { title: "Enter both sides", text: "Names, contacts, number and due date. You can add a logo, and the picture stays on your device." },
        { title: "Add goods or services", text: "Write a description, quantity and unit price. Discount, tax and deposit are optional." },
        { title: "Print or save as PDF", text: "Press the button and choose a printer or Save as PDF. The file is named after the invoice number." },
      ],
      sections: [
        {
          title: "Invoice or sales receipt?",
          blocks: [
            "**An invoice** asks for payment, so it has a due date and bank details. **A sales receipt** lists what was bought and is usually paid on the spot. Choose the kind at the top, and the fields you do not need disappear.",
            "To confirm that money was received, use the [receipt maker](/alat/kwitansi-online).",
          ],
        },
        {
          title: "Numbering invoices",
          blocks: [
            "A format that is easy to search is **INV/2027/01/001**: year, month and a running number. Never use a number twice, even when an earlier invoice was cancelled.",
            "What else belongs on it, how to bill a deposit and an Excel version are covered in [how to make an invoice](/artikel/cara-membuat-invoice).",
          ],
        },
        {
          title: "When to add tax",
          blocks: [
            "Only add VAT if your business is registered for it, and use the rate of your own country. In Indonesia only a registered taxable business (PKP) may charge VAT, which comes to 11% of the price for ordinary goods and services. This invoice does not replace an official Indonesian tax invoice.",
          ],
        },
      ],
      faqs: [
        { q: "Do you store my invoice?", a: "No. Everything happens in your browser and nothing is sent to us. So save the PDF before you close the page." },
        { q: "How do I save a PDF on a phone?", a: "Press print. On Android choose Save as PDF from the list of printers. On an iPhone, tap the share icon in the print screen and save to Files. Open this page in Chrome or Safari, not inside Instagram." },
        { q: "Can I use another currency?", a: "Yes. Choose US dollars, euros, pounds, rupiah and a few others at the top." },
        { q: "Is the invoice valid?", a: "An invoice is a request for payment, and what matters most is that its details are right and complete. Some companies also want a stamp or a purchase order number, so ask first." },
        { q: "Can it be created from orders automatically?", a: "This tool makes one invoice at a time. If you send dozens a month, an automation can create, number and send them from your order data." },
      ],
    },
  },
  {
    slug: "kwitansi-online",
    icon: "receipt",
    updated: TOOLS_UPDATED,
    articles: ["cara-membuat-invoice", "ciri-bukti-transfer-palsu"],
    service: "automation",
    sources: [{ label: "UU Nomor 10 Tahun 2020 tentang Bea Meterai", href: "https://jdih.setkab.go.id/PUUdoc/176264/UU_Nomor_10_Tahun_2020.pdf" }],
    words: ["kwitansi", "kuitansi", "kwitansi online", "buat kwitansi", "contoh kwitansi", "terbilang", "bukti pembayaran", "receipt maker", "tanda terima"],
    id: {
      name: "Kwitansi online",
      card: "Terbilangnya tertulis sendiri, lalu cetak atau simpan PDF.",
      title: "Buat Kwitansi Online Gratis, Terbilang Otomatis",
      description: "Buat kwitansi pembayaran online gratis. Jumlah uang langsung ditulis dalam terbilang, ada pengingat meterai, lalu cetak atau simpan sebagai PDF.",
      headline: { lead: "Buat kwitansi online,", em: "terbilangnya tertulis sendiri." },
      intro: "Isi nama pembayar, jumlah, dan keperluannya. Kwitansi yang rapi langsung terbentuk, siap dicetak, ditandatangani, atau dikirim sebagai PDF.",
      steps: [
        { title: "Isi siapa dan berapa", text: "Tulis nama pembayar dan jumlah uangnya. Terbilang muncul otomatis, jadi tidak ada salah ketik." },
        { title: "Jelaskan untuk apa", text: "Sebutkan barang, jasa, atau nomor invoice, misalnya Pelunasan invoice INV/2027/01/001." },
        { title: "Cetak dan tanda tangani", text: "Cetak untuk ditandatangani, atau simpan sebagai PDF. Pakai bea meterai kalau jumlahnya di atas Rp 5.000.000." },
      ],
      sections: [
        {
          title: "Isi kwitansi yang lengkap",
          blocks: [
            {
              list: [
                "Nomor kwitansi yang tidak pernah dipakai dua kali.",
                "**Sudah terima dari**: nama orang atau perusahaan yang membayar.",
                "**Uang sejumlah**: angka dan terbilangnya harus sama.",
                "**Untuk pembayaran**: barang, jasa, atau nomor invoice yang dilunasi.",
                "Tempat, tanggal, nama, dan tanda tangan penerima uang.",
              ],
            },
          ],
        },
        {
          title: "Kapan perlu meterai",
          blocks: [
            "Dokumen yang menyatakan penerimaan uang lebih dari Rp 5.000.000 dikenai bea meterai Rp 10.000. Tempel meterai, lalu tanda tangani sehingga sebagian tanda tangan mengenai meterai dan sebagian mengenai kertas. Untuk dokumen elektronik dipakai meterai elektronik.",
          ],
        },
        {
          title: "Kwitansi, invoice, dan nota",
          blocks: [
            "Invoice meminta pembayaran, nota mencatat barang yang dibeli, dan kwitansi menyatakan uang sudah diterima. Urutannya biasanya: [invoice](/alat/invoice-online) dikirim, uang masuk, lalu kwitansi dibuat.",
            "Periksa uangnya di mutasi rekening sebelum menandatangani. Cara mengenali yang palsu ada di [ciri bukti transfer palsu](/artikel/ciri-bukti-transfer-palsu).",
          ],
        },
      ],
      faqs: [
        { q: "Kwitansi atau kuitansi, mana yang benar?", a: "Bentuk baku di KBBI adalah kuitansi. Kwitansi lebih sering ditulis orang, dan keduanya dipahami sama." },
        { q: "Apakah kwitansi tanpa meterai tetap berlaku?", a: "Meterai adalah pajak atas dokumen, bukan syarat sahnya pembayaran. Untuk jumlah di atas Rp 5.000.000 bea meterainya tetap terutang, dan perlu dilunasi kalau dokumennya dipakai sebagai alat bukti di pengadilan." },
        { q: "Siapa yang menandatangani kwitansi?", a: "Penerima uang, atau orang yang diberi wewenang menerima atas namanya." },
        { q: "Apakah data saya disimpan?", a: "Tidak. Kwitansinya dibuat di browser Anda dan tidak dikirim ke kami." },
      ],
    },
    en: {
      name: "Receipt maker",
      card: "The amount is written out in words, then print or save a PDF.",
      title: "Free Receipt Maker With the Amount in Words",
      description: "Make a payment receipt online for free. The amount is written out in words for you. Print it, sign it or save it as a PDF, without sign-up or watermark.",
      headline: { lead: "A payment receipt,", em: "with the amount in words." },
      intro: "Enter who paid, how much and what for. A tidy receipt takes shape at once, ready to print, sign or send as a PDF.",
      steps: [
        { title: "Who and how much", text: "Enter the payer and the amount. The words appear by themselves, so there are no typing mistakes." },
        { title: "Say what it was for", text: "Name the goods, the service or an invoice number, such as Final payment of invoice INV/2027/01/001." },
        { title: "Print and sign", text: "Print it to sign by hand, or save it as a PDF and send it." },
      ],
      sections: [
        {
          title: "What a complete receipt contains",
          blocks: [
            {
              list: [
                "A receipt number that is never used twice.",
                "**Received from**: the person or company that paid.",
                "**The sum of**: the figure and the words must match.",
                "**For**: the goods, service or invoice that was paid.",
                "Place, date, name and signature of whoever received the money.",
              ],
            },
          ],
        },
        {
          title: "Stamp duty in Indonesia",
          blocks: [
            "A document stating that more than Rp 5,000,000 was received carries a stamp duty of Rp 10,000 in Indonesia. Stick the stamp on and sign partly across it. Electronic documents use an electronic stamp. Other countries have rules of their own.",
          ],
        },
        {
          title: "Receipt, invoice and sales slip",
          blocks: [
            "An invoice asks for payment, a sales slip lists what was bought, and a receipt states that money was received. The usual order: the [invoice](/alat/invoice-online) is sent, the money arrives, and the receipt is written.",
            "Check your account statement before you sign. How to recognise a fake is explained in [how to spot a fake transfer receipt](/artikel/ciri-bukti-transfer-palsu).",
          ],
        },
      ],
      faqs: [
        { q: "Who signs a receipt?", a: "Whoever received the money, or a person allowed to receive it on their behalf." },
        { q: "Is a receipt valid without a signature?", a: "Rules differ per country, and many shops issue receipts without one. For larger amounts between people or companies, a signature prevents arguments later." },
        { q: "Can I make one in Indonesian?", a: "Yes. Switch this page to Indonesian at the top, and the receipt and the amount in words are in Indonesian." },
        { q: "Do you store my details?", a: "No. The receipt is made in your browser and nothing is sent to us." },
      ],
    },
  },
  {
    slug: "kalkulator-diskon",
    icon: "tag",
    updated: TOOLS_UPDATED,
    articles: ["cara-promosi-usaha", "cara-menghitung-hpp"],
    service: "data-dashboards",
    sources: [{ label: "Direktorat Jenderal Pajak: PMK 131/2024", href: "https://pajak.go.id/id/artikel/pmk-1312024-tarif-ppn-sebelas-dua-belas" }],
    words: ["diskon", "kalkulator diskon", "hitung diskon", "diskon ganda", "ppn", "kalkulator ppn", "ppn 11", "discount calculator", "percent off", "potongan harga"],
    id: {
      name: "Kalkulator diskon",
      card: "Harga akhir, diskon ganda, persen potongan, dan PPN 11%.",
      title: "Kalkulator Diskon Online: Diskon Ganda & PPN 11%",
      description: "Hitung harga setelah diskon, diskon ganda seperti 50% + 20%, persen potongan, dan harga awal sebelum diskon. Bisa langsung ditambah PPN 11%. Gratis.",
      headline: { lead: "Kalkulator diskon,", em: "termasuk yang 50% + 20%." },
      intro: "Masukkan harga dan persennya, harga akhir langsung terlihat. Bisa juga dibalik: mencari berapa persen diskonnya, atau berapa harga aslinya.",
      steps: [
        { title: "Pilih yang dicari", text: "Harga akhir, besar diskonnya dalam persen, atau harga awal sebelum dipotong." },
        { title: "Masukkan angkanya", text: "Tulis harga dan persennya. Diskon tambahan dihitung dari harga yang sudah dipotong, seperti di kasir." },
        { title: "Tambahkan PPN kalau perlu", text: "Nyalakan PPN kalau harga di label belum termasuk pajak." },
      ],
      sections: [
        {
          title: "Diskon 50% + 20% bukan 70%",
          blocks: [
            "Diskon kedua dihitung dari harga yang sudah dipotong. Barang Rp 200.000 dengan diskon 50% menjadi Rp 100.000, lalu dipotong 20% menjadi Rp 80.000. Potongan sebenarnya **60%**, bukan 70%.",
          ],
        },
        {
          title: "Rumus diskon",
          blocks: [
            {
              list: [
                "**Harga akhir** = harga awal dikali (100 dikurangi persen diskon) dibagi 100.",
                "**Persen diskon** = selisih harga dibagi harga awal, dikali 100.",
                "**Harga awal** = harga setelah diskon dibagi (100 dikurangi persen diskon), dikali 100.",
              ],
            },
          ],
        },
        {
          title: "PPN 11% atau 12%?",
          blocks: [
            "Tarif yang tertulis di undang-undang adalah 12%. Untuk barang dan jasa yang bukan barang mewah, pajaknya dihitung dari sebelas per dua belas harga, sehingga hasil akhirnya tetap **11% dari harga jual**. Barang mewah dihitung penuh 12%.",
          ],
        },
        {
          title: "Sebelum memberi diskon di toko sendiri",
          blocks: [
            "Hitung dulu sisa labanya. Barang dengan margin 40% yang didiskon 20% kehilangan separuh labanya, jadi penjualannya harus dua kali lipat supaya hasilnya sama. Cek modalnya di [kalkulator HPP](/alat/kalkulator-hpp).",
          ],
        },
      ],
      faqs: [
        { q: "Berapa harga Rp 150.000 diskon 30%?", a: "Rp 105.000. Potongannya Rp 45.000, yaitu 30% dari Rp 150.000." },
        { q: "Diskon dulu atau PPN dulu?", a: "Diskon dulu. PPN dihitung dari harga setelah potongan yang tercantum di faktur." },
        { q: "Apa bedanya diskon dan cashback?", a: "Diskon langsung mengurangi yang Anda bayar. Cashback dibayar penuh dulu, lalu sebagian kembali sebagai saldo atau poin, sering dengan syarat dan batas." },
        { q: "Bagaimana tahu diskonnya jujur?", a: "Cari harga normalnya di beberapa hari atau toko lain. Harga awal yang dinaikkan sebelum promo membuat diskonnya tampak lebih besar." },
      ],
    },
    en: {
      name: "Discount calculator",
      card: "Final price, stacked discounts, percent off and tax.",
      title: "Discount Calculator: Percent Off, Stacked Deals & Tax",
      description: "Work out the price after a discount, stacked discounts such as 50% + 20%, the percent off, or the original price before a sale. Add tax if you need it.",
      headline: { lead: "A discount calculator", em: "that handles 50% + 20%." },
      intro: "Enter a price and a percentage to see what you pay. Or turn it around: find out how large the discount was, or what the original price must have been.",
      steps: [
        { title: "Choose what you want to know", text: "The final price, the discount as a percentage, or the price before the sale." },
        { title: "Enter the numbers", text: "Type the price and percentage. An extra discount is taken from the reduced price, as a till does it." },
        { title: "Add tax if needed", text: "Switch tax on when the label does not include it, and set the rate." },
      ],
      sections: [
        {
          title: "50% + 20% is not 70% off",
          blocks: [
            "The second discount is taken from the reduced price. An item of 200 at 50% off is 100, and another 20% makes it 80. The real discount is **60%**, not 70%.",
          ],
        },
        {
          title: "The formulas",
          blocks: [
            {
              list: [
                "**Final price** = original price times (100 minus the discount) divided by 100.",
                "**Percent off** = the difference divided by the original price, times 100.",
                "**Original price** = price paid divided by (100 minus the discount), times 100.",
              ],
            },
          ],
        },
        {
          title: "VAT in Indonesia: 11% or 12%?",
          blocks: [
            "The rate in the law is 12%. For goods and services that are not luxury goods, tax is charged on eleven twelfths of the price, so it still comes to **11% of the selling price**. Luxury goods are charged the full 12%.",
          ],
        },
        {
          title: "Before you offer a discount yourself",
          blocks: [
            "Check what is left of the profit. An item with a 40% margin sold at 20% off loses half its profit, so you have to sell twice as many for the same result. Work out the cost with the [cost and price calculator](/alat/kalkulator-hpp).",
          ],
        },
      ],
      faqs: [
        { q: "What is 30% off 150?", a: "105. The discount is 45, which is 30% of 150." },
        { q: "Discount first or tax first?", a: "Discount first. Tax is normally charged on the price after the discount shown on the bill." },
        { q: "How does cashback differ from a discount?", a: "A discount lowers what you pay now. With cashback you pay in full and get part of it back later, often with conditions and a limit." },
        { q: "How do I know a discount is genuine?", a: "Look up the usual price on other days or in other shops. A price raised before the sale makes the discount look larger than it is." },
      ],
    },
  },
];

export const getTool = (slug: string): Tool | undefined => tools.find((tool) => tool.slug === slug);

/** The tools that go with an article. */
export const toolsForArticle = (slug: string): Tool[] => tools.filter((tool) => tool.articles.includes(slug));

const pageText = {
  en: {
    crumb: "Free tools",
    title: "Free Business Tools: Invoice, QR Code, WhatsApp Link",
    description: "Six free tools for your business: WhatsApp link, QR code, cost and price calculator, invoice, receipt and discount. No sign-up, and nothing is stored.",
    headline: { lead: "Free tools", em: "for the daily work of a business." },
    intro: "Six small tools we made for shop owners and freelancers. They open at once, ask for no account, and do all the work on your own device.",
  },
  id: {
    crumb: "Alat gratis",
    title: "Alat Gratis untuk Usaha: Invoice, QR, Link WA, HPP",
    description: "Enam alat gratis untuk usaha: buat link WA, QR code, kalkulator HPP, invoice, kwitansi, dan kalkulator diskon. Tanpa daftar, dan isinya tidak disimpan.",
    headline: { lead: "Alat gratis", em: "untuk urusan usaha sehari-hari." },
    intro: "Enam alat kecil yang kami buat untuk pemilik usaha dan pekerja lepas. Langsung terbuka, tanpa akun, dan semuanya dikerjakan di perangkat Anda sendiri.",
  },
};

export const toolsText = (lang: Lang) => pageText[lang];
