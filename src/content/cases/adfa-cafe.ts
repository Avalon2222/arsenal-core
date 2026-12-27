import type { ConceptCase } from "../work.ts";

const adfaCafe: ConceptCase = {
  en: {
    slug: "adfa-cafe",
    title: "ADFA Cafe",
    kind: "Website · Café ordering system",
    hook: "A café you scroll through like a short film, wired to its own cashier, kitchen screen and owner dashboard.",
    summary:
      "A bilingual website for a neighbourhood café in South Jakarta. It opens as a film driven by scroll and cut from real footage: beans, grinder, tamper, espresso and latte art, with the dose and the seconds counting as you move. Behind it sits a whole working café: a menu where every item opens full screen, ordering from the table with a simulated QRIS payment and a live tracker, table booking on a floor plan, a stamp card for members, and Bara, an assistant that recommends, fills the cart and prepares a booking from a chat. The same order then appears at the cashier, on the kitchen screen and in the owner's dashboard.",
    proves: "One build that serves the guest, the counter, the kitchen and the owner, instead of four apps that never talk.",
    stack: ["Next.js", "TypeScript", "Canvas scroll film", "POS & kitchen display", "AI chat"],
    services: ["websites", "ai-chatbots", "data-dashboards"],
    live: "https://cafe.adfastones.com",
    image: "adfa-cafe",
    imageAlt: "ADFA Cafe: the scroll film paused on espresso pouring into two glasses, beside the chapter heading and live counters for brew time, yield, pressure and water temperature",
    by: "adam",
    caseStudy: {
      problem:
        "A café usually runs on pieces that do not talk to each other: a website that is only a brochure, a menu photo on Instagram, a cashier app, paper tickets for the kitchen and a spreadsheet the owner fills in at night. Guests wave for a waiter to order, the kitchen retypes what the cashier wrote, and nobody knows what sold until closing.",
      solution:
        "One site on one set of data. The front page tells how a cup is made as a film the guest controls by scrolling, then shows the café right now: open or closed, the queue at the bar and the free tables. Guests order from their table, choose size, milk and notes, pay through a simulated QRIS code and follow the order on a tracker. A floor plan takes bookings table by table, and a nine-stamp card brings members back. Staff get three screens from the same address: a cashier with item options, cash, QRIS and debit, receipts and shift totals; a kitchen display in three columns with a timer on every ticket; and an owner dashboard with sales charts, stock and a CSV export. Bara, the assistant, answers from the café's own menu and hours, puts \"2 iced lattes and a croissant\" in the cart, and turns \"a table for four at seven\" into a filled booking form.",
      result:
        "Guests order without waiting to be noticed, the kitchen cooks from a screen instead of a shout, and the owner reads the day from a dashboard rather than a pile of receipts. In the demo everything runs in the browser, so anyone can place an order and watch it travel to the kitchen.",
    },
  },
  id: {
    kind: "Website · Sistem pemesanan kafe",
    hook: "Kafe yang dijelajahi seperti film pendek, tersambung ke kasir, layar dapur, dan dashboard pemiliknya.",
    summary:
      "Website dua bahasa untuk kafe lingkungan di Jakarta Selatan. Pembukanya berupa film yang digerakkan scroll dan dipotong dari rekaman asli: biji kopi, penggiling, tamper, espresso, dan latte art, dengan takaran dan hitungan detik yang berjalan mengikuti scroll. Di baliknya ada kafe yang benar-benar bekerja: menu yang tiap itemnya terbuka satu layar penuh, pemesanan dari meja dengan simulasi pembayaran QRIS dan pelacak pesanan, reservasi meja di atas denah, kartu stempel untuk member, serta Bara, asisten yang memberi rekomendasi, mengisi keranjang, dan menyiapkan reservasi dari obrolan. Pesanan yang sama lalu muncul di kasir, di layar dapur, dan di dashboard pemilik.",
    proves: "Satu sistem untuk tamu, kasir, dapur, dan pemilik, bukan empat aplikasi yang tidak saling terhubung.",
    imageAlt: "ADFA Cafe: film scroll berhenti saat espresso mengalir ke dua gelas, di samping judul bab dan penghitung waktu seduh, hasil, tekanan, dan suhu air",
    caseStudy: {
      problem:
        "Kafe biasanya berjalan dengan potongan yang tidak saling terhubung: website yang hanya jadi brosur, foto menu di Instagram, aplikasi kasir, kertas pesanan untuk dapur, dan spreadsheet yang diisi pemilik setiap malam. Tamu melambai memanggil pelayan untuk memesan, dapur mengetik ulang catatan kasir, dan tidak ada yang tahu menu mana yang laku sebelum kafe tutup.",
      solution:
        "Satu website di atas satu sumber data. Halaman depannya menceritakan pembuatan secangkir kopi sebagai film yang dikendalikan tamu lewat scroll, lalu menampilkan keadaan kafe saat itu: buka atau tutup, antrean di bar, dan meja yang kosong. Tamu memesan dari mejanya, memilih ukuran, susu, dan catatan, membayar lewat kode QRIS simulasi, lalu mengikuti pesanannya di pelacak. Denah meja menerima reservasi meja demi meja, dan kartu sembilan stempel membuat member datang lagi. Staf mendapat tiga layar dari alamat yang sama: kasir dengan opsi menu, tunai, QRIS, dan debit, struk, serta rekap shift; layar dapur tiga kolom dengan penghitung waktu di tiap tiket; dan dashboard pemilik berisi grafik penjualan, stok, dan ekspor CSV. Bara, asistennya, menjawab dari menu dan jam buka kafe itu sendiri, memasukkan \"2 es latte dan 1 croissant\" ke keranjang, dan mengubah \"meja untuk empat orang jam tujuh\" menjadi formulir reservasi yang sudah terisi.",
      result:
        "Tamu memesan tanpa menunggu dilirik, dapur memasak dari layar alih-alih teriakan, dan pemilik membaca hari itu dari dashboard, bukan dari tumpukan struk. Di demonya semua berjalan di browser, sehingga siapa pun bisa membuat pesanan dan melihatnya sampai ke dapur.",
    },
  },
};

export default adfaCafe;
