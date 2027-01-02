/**
 * Everything the brief form asks beyond a name and a way to reply, in one place.
 * The form (components/brief), the server (lib/intake.ts), the email, the dashboard and the
 * "what to prepare" lists on the process page all read these definitions, so a question
 * added here shows up everywhere at once.
 *
 * Rules for a new question: it must be something the studio would otherwise have to ask later,
 * it is optional unless the brief cannot be answered without it, and it never asks for a
 * password, a code or a card number. Access to accounts is given by invitation after the
 * blueprint is approved (see ACCESS_NOTE).
 */
import type { Lang } from "../lib/i18n.ts";

export type L = Record<Lang, string>;

export type Option = { id: string; label: L; /** Shown instead when prices are in US dollars. */ usd?: L };

type Base = { id: string; label: L; hint?: L; placeholder?: L };

export type Field =
  | (Base & { kind: "text"; max?: number; inputMode?: "text" | "tel" | "email" | "url"; autoComplete?: string })
  | (Base & { kind: "long"; max?: number })
  | (Base & { kind: "date" })
  | (Base & { kind: "one"; options: Option[] })
  | (Base & { kind: "many"; options: Option[]; other?: L })
  | (Base & { kind: "colors" });

export const SERVICE_GROUPS = ["websites", "ai-chatbots", "data-dashboards", "automation", "promo-videos", "care-plans", "social-media"] as const;
export type ServiceGroupId = (typeof SERVICE_GROUPS)[number];
export type GroupId = "business" | ServiceGroupId | "unsure" | "brand" | "access" | "contact" | "plan" | "invoice";

export type Group = {
  id: GroupId;
  title: L;
  lead?: L;
  fields: Field[];
  /** What a client can get ready for this part, for the checklist on the process page. */
  prepare?: L[];
};

export const STEP_IDS = ["services", "business", "details", "materials", "send"] as const;
export type StepId = (typeof STEP_IDS)[number];

export const STEPS: Record<StepId, { name: L; title: L; lead: L }> = {
  services: {
    name: { en: "Services", id: "Layanan" },
    title: { en: "What can we build for you?", id: "Apa yang bisa kami bangun untuk Anda?" },
    lead: { en: "Pick everything that sounds right. The questions that follow adapt to your choice.", id: "Pilih semua yang terasa cocok. Pertanyaan berikutnya menyesuaikan pilihan Anda." },
  },
  business: {
    name: { en: "Business", id: "Bisnis" },
    title: { en: "Tell us about your business.", id: "Ceritakan bisnis Anda." },
    lead: { en: "A few lines are enough. The better we understand it, the sharper your blueprint.", id: "Beberapa baris sudah cukup. Makin kami paham, makin tepat blueprint Anda." },
  },
  details: {
    name: { en: "Details", id: "Detail" },
    title: { en: "The details that matter.", id: "Detail yang menentukan." },
    lead: { en: "Only for the services you picked. Skip what you do not know yet.", id: "Hanya untuk layanan yang Anda pilih. Lewati yang belum Anda tahu." },
  },
  materials: {
    name: { en: "Materials", id: "Bahan" },
    title: { en: "Your brand and materials.", id: "Brand dan bahan Anda." },
    lead: { en: "Share what you already have. Nothing here is required, and anything missing we can make together.", id: "Bagikan yang sudah ada. Tidak ada yang wajib, dan yang belum ada bisa kita siapkan bersama." },
  },
  send: {
    name: { en: "Send", id: "Kirim" },
    title: { en: "Where do we send your blueprint?", id: "Ke mana blueprint Anda kami kirim?" },
    lead: { en: "A founder reads every brief and replies within one working day.", id: "Founder membaca setiap brief dan membalas dalam satu hari kerja." },
  },
};

const opt = (id: string, en: string, idn: string, usd?: [string, string]): Option => ({ id, label: { en, id: idn }, ...(usd ? { usd: { en: usd[0], id: usd[1] } } : {}) });
const OTHER: L = { en: "Something else", id: "Lainnya" };

export const ACCESS_NOTE: L = {
  en: "Never send a password. Once the blueprint is approved we send a short guide for inviting us as an admin, or you sign in yourself during a shared session. Access is removed again at handover.",
  id: "Jangan pernah kirim password. Setelah blueprint disetujui, kami kirim panduan singkat untuk mengundang kami sebagai admin, atau Anda login sendiri saat sesi bersama. Akses dicabut lagi saat serah terima.",
};

export const SAMPLE_NOTE: L = {
  en: "Sharing sample data? Please blur or replace your customers' names and phone numbers first. We only need the shape of the data.",
  id: "Mau melampirkan contoh data? Mohon samarkan dulu nama dan nomor HP pelanggan Anda. Kami hanya perlu bentuk datanya.",
};

export const GROUPS: Group[] = [
  {
    id: "business",
    title: { en: "Your business", id: "Bisnis Anda" },
    fields: [
      {
        id: "industry",
        kind: "one",
        label: { en: "Line of business", id: "Bidang usaha" },
        options: [
          opt("food", "Food and drink", "Kuliner"),
          opt("retail", "Retail or online shop", "Retail atau toko online"),
          opt("services", "Services", "Jasa"),
          opt("property", "Property or construction", "Properti atau kontraktor"),
          opt("health", "Health or beauty", "Kesehatan atau kecantikan"),
          opt("education", "Education", "Pendidikan"),
          opt("travel", "Travel or hospitality", "Travel atau penginapan"),
          opt("other", "Something else", "Lainnya"),
        ],
      },
      { id: "city", kind: "text", label: { en: "City", id: "Kota" }, placeholder: { en: "Cirebon", id: "Cirebon" }, max: 80, autoComplete: "address-level2" },
      {
        id: "links",
        kind: "text",
        label: { en: "Current website, Instagram or Google Maps", id: "Website, Instagram, atau Google Maps saat ini" },
        placeholder: { en: "instagram.com/yourbusiness", id: "instagram.com/namausaha" },
        max: 300,
        inputMode: "url",
      },
      {
        id: "audience",
        kind: "text",
        label: { en: "Who buys from you?", id: "Siapa pembeli Anda?" },
        placeholder: { en: "Office workers nearby, 25 to 40, mostly ordering by WhatsApp", id: "Karyawan kantor sekitar, 25 sampai 40 tahun, kebanyakan pesan lewat WhatsApp" },
        max: 300,
      },
      {
        id: "goals",
        kind: "many",
        label: { en: "What should change once this is live?", id: "Apa yang harus berubah setelah ini live?" },
        options: [
          opt("orders", "More orders or enquiries", "Lebih banyak pesanan atau pertanyaan masuk"),
          opt("trust", "Look more professional", "Terlihat lebih profesional"),
          opt("time", "Less manual work", "Kerja manual berkurang"),
          opt("numbers", "Know my numbers", "Tahu angka bisnis saya"),
          opt("replies", "Faster replies to customers", "Balas pelanggan lebih cepat"),
          opt("content", "Steady promo content", "Konten promosi rutin"),
        ],
        other: OTHER,
      },
    ],
    prepare: [
      { en: "The name of the business and what it sells", id: "Nama usaha dan apa yang dijual" },
      { en: "The main problem you want solved, in your own words", id: "Masalah utama yang ingin diselesaikan, dengan bahasa Anda sendiri" },
      { en: "Who your buyers are and the result you hope for", id: "Siapa pembeli Anda dan hasil yang diharapkan" },
    ],
  },
  {
    id: "websites",
    title: { en: "Website", id: "Website" },
    lead: { en: "What the site should hold, and whether the content exists yet.", id: "Isi yang perlu ada di situs, dan apakah kontennya sudah siap." },
    fields: [
      {
        id: "pages",
        kind: "many",
        label: { en: "What should the site have?", id: "Apa saja yang perlu ada di situs?" },
        options: [
          opt("profile", "Business profile", "Profil usaha"),
          opt("catalogue", "Products and prices", "Produk dan harga"),
          opt("booking", "Booking or reservations", "Booking atau reservasi"),
          opt("gallery", "Gallery or portfolio", "Galeri atau portofolio"),
          opt("shop", "Online checkout", "Checkout online"),
          opt("contact", "Contact and WhatsApp button", "Kontak dan tombol WhatsApp"),
          opt("map", "Map and opening hours", "Peta dan jam buka"),
          opt("blog", "Articles", "Artikel"),
        ],
        other: OTHER,
      },
      {
        id: "content",
        kind: "one",
        label: { en: "Are the texts and photos ready?", id: "Teks dan fotonya sudah siap?" },
        options: [opt("ready", "Ready to send", "Sudah siap"), opt("partly", "Partly", "Sebagian"), opt("help", "Not yet, please help", "Belum, tolong dibantu")],
      },
      {
        id: "products",
        kind: "long",
        label: { en: "Products or services, with prices", id: "Produk atau layanan, beserta harganya" },
        hint: { en: "A rough list is fine. A price list file can be attached in the next step.", id: "Daftar kasar sudah cukup. File daftar harga bisa dilampirkan di langkah berikutnya." },
        placeholder: { en: "Iced latte 22,000\nCroissant 18,000", id: "Es kopi susu 22.000\nCroissant 18.000" },
        max: 2000,
      },
      {
        id: "location",
        kind: "long",
        label: { en: "Address, opening hours and the contact to show", id: "Alamat, jam buka, dan kontak yang ditampilkan" },
        placeholder: { en: "Jl. Kartini 12, Cirebon. Daily 08.00 to 21.00. WhatsApp 0812 3456 7890", id: "Jl. Kartini 12, Cirebon. Setiap hari 08.00 sampai 21.00. WhatsApp 0812 3456 7890" },
        max: 600,
      },
      {
        id: "domain",
        kind: "one",
        label: { en: "Do you have a domain?", id: "Sudah punya domain?" },
        options: [opt("have", "Yes, I have one", "Sudah punya"), opt("need", "No, please arrange it", "Belum, tolong uruskan"), opt("unsure", "Not sure what that is", "Belum paham soal domain")],
      },
      { id: "domainName", kind: "text", label: { en: "Domain name, owned or wanted", id: "Nama domain, yang dimiliki atau diinginkan" }, placeholder: { en: "yourbusiness.com", id: "namausaha.com" }, max: 120, inputMode: "url" },
    ],
    prepare: [
      { en: "Profile text, or a few lines we can polish", id: "Teks profil, atau beberapa baris yang bisa kami rapikan" },
      { en: "List of products or services with prices", id: "Daftar produk atau layanan beserta harga" },
      { en: "Address, opening hours and contact", id: "Alamat, jam buka, dan kontak" },
      { en: "The domain account, if you already own one", id: "Akun domain, kalau sudah punya" },
    ],
  },
  {
    id: "ai-chatbots",
    title: { en: "AI chatbot", id: "Chatbot AI" },
    lead: { en: "Where it answers, and what it has to know.", id: "Di mana ia menjawab, dan apa yang harus ia tahu." },
    fields: [
      {
        id: "channels",
        kind: "many",
        label: { en: "Where should it answer?", id: "Di mana chatbot menjawab?" },
        options: [opt("whatsapp", "WhatsApp", "WhatsApp"), opt("web", "On the website", "Di website"), opt("instagram", "Instagram DM", "DM Instagram")],
      },
      { id: "number", kind: "text", label: { en: "Business WhatsApp number it will use", id: "Nomor WhatsApp bisnis yang akan dipakai" }, placeholder: { en: "0812 3456 7890", id: "0812 3456 7890" }, max: 40, inputMode: "tel" },
      {
        id: "questions",
        kind: "long",
        label: { en: "Questions customers ask most", id: "Pertanyaan yang paling sering masuk" },
        hint: { en: "Screenshots of real chats can be attached in the next step, with names covered.", id: "Screenshot chat asli bisa dilampirkan di langkah berikutnya, dengan nama ditutup." },
        placeholder: { en: "Are you open today? How much is delivery? Can I pay by transfer?", id: "Hari ini buka? Ongkirnya berapa? Bisa bayar transfer?" },
        max: 2000,
      },
      {
        id: "rules",
        kind: "long",
        label: { en: "Prices, delivery, hours and shop rules it must know", id: "Harga, ongkir, jam buka, dan aturan toko yang harus ia tahu" },
        placeholder: { en: "Free delivery above 100,000. Returns within 3 days with the receipt.", id: "Gratis ongkir di atas 100.000. Retur maksimal 3 hari dengan nota." },
        max: 2000,
      },
      { id: "handoff", kind: "text", label: { en: "When it cannot answer, who takes over?", id: "Kalau bot tidak bisa menjawab, diteruskan ke siapa?" }, placeholder: { en: "The shop admin, 09.00 to 17.00", id: "Admin toko, 09.00 sampai 17.00" }, max: 200 },
      {
        id: "tone",
        kind: "one",
        label: { en: "How should it sound?", id: "Gaya bahasanya?" },
        options: [opt("casual", "Friendly and casual", "Ramah dan santai"), opt("formal", "Polite and formal", "Sopan dan formal"), opt("brand", "Like our brand already writes", "Ikuti gaya brand kami")],
      },
    ],
    prepare: [
      { en: "The questions customers ask most", id: "Pertanyaan yang paling sering masuk" },
      { en: "Prices, delivery rules and opening hours", id: "Harga, aturan ongkir, dan jam buka" },
      { en: "A few real chats, with names covered", id: "Beberapa chat asli, dengan nama ditutup" },
      { en: "The WhatsApp number it will use", id: "Nomor WhatsApp yang akan dipakai" },
    ],
  },
  {
    id: "data-dashboards",
    title: { en: "Data analytics & dashboard", id: "Data analytics & dashboard" },
    lead: { en: "Where the numbers live now, and which ones you want to watch.", id: "Di mana angkanya sekarang, dan angka mana yang ingin Anda pantau." },
    fields: [
      {
        id: "sources",
        kind: "many",
        label: { en: "Where is the data now?", id: "Datanya ada di mana sekarang?" },
        options: [
          opt("sheets", "Excel or Google Sheets", "Excel atau Google Sheets"),
          opt("pos", "Cashier app (POS)", "Aplikasi kasir"),
          opt("marketplace", "Marketplace", "Marketplace"),
          opt("paper", "Notebook or paper", "Buku atau catatan manual"),
          opt("accounting", "Accounting software", "Software akuntansi"),
        ],
        other: OTHER,
      },
      {
        id: "metrics",
        kind: "many",
        label: { en: "What do you want to watch?", id: "Angka apa yang ingin dipantau?" },
        options: [
          opt("sales", "Sales and revenue", "Penjualan dan omzet"),
          opt("stock", "Stock", "Stok"),
          opt("profit", "Profit and cost", "Laba dan HPP"),
          opt("top", "Best sellers", "Produk terlaris"),
          opt("staff", "Staff performance", "Kinerja karyawan"),
          opt("customers", "Customers", "Pelanggan"),
        ],
        other: OTHER,
      },
      {
        id: "question",
        kind: "long",
        label: { en: "The one question the dashboard must answer", id: "Satu pertanyaan yang harus bisa dijawab dashboard" },
        placeholder: { en: "Which branch loses money on weekdays, and why?", id: "Cabang mana yang rugi di hari kerja, dan kenapa?" },
        max: 800,
      },
      { id: "viewers", kind: "text", label: { en: "Who may see it?", id: "Siapa saja yang boleh melihat?" }, placeholder: { en: "Me and two store managers", id: "Saya dan dua manajer toko" }, max: 200 },
      {
        id: "refresh",
        kind: "one",
        label: { en: "How fresh should the numbers be?", id: "Seberapa baru angkanya harus tampil?" },
        options: [opt("live", "Close to live", "Hampir langsung"), opt("daily", "Daily", "Harian"), opt("weekly", "Weekly", "Mingguan"), opt("monthly", "Monthly", "Bulanan")],
      },
    ],
    prepare: [
      { en: "A sample of your sales or stock data (Excel, cashier export, marketplace report)", id: "Contoh data penjualan atau stok (Excel, ekspor kasir, laporan marketplace)" },
      { en: "The numbers you want to watch", id: "Angka yang ingin Anda pantau" },
      { en: "Who may see the dashboard", id: "Siapa saja yang boleh melihat dashboard" },
    ],
  },
  {
    id: "automation",
    title: { en: "Workflow optimization", id: "Workflow optimization" },
    lead: { en: "Describe the work as it happens today. We find what a machine can take over.", id: "Ceritakan pekerjaannya seperti yang terjadi hari ini. Kami cari bagian yang bisa diambil alih mesin." },
    fields: [
      {
        id: "workflow",
        kind: "long",
        label: { en: "The steps you do by hand today", id: "Urutan kerja manualnya sekarang" },
        placeholder: { en: "Order comes in on WhatsApp, we type it into Excel, make the invoice by hand, then remind the customer to pay.", id: "Order masuk lewat WhatsApp, dicatat di Excel, invoice dibuat manual, lalu pelanggan diingatkan bayar." },
        max: 2000,
      },
      {
        id: "tools",
        kind: "many",
        label: { en: "Apps involved", id: "Aplikasi yang dipakai" },
        options: [
          opt("whatsapp", "WhatsApp", "WhatsApp"),
          opt("sheets", "Excel or Google Sheets", "Excel atau Google Sheets"),
          opt("email", "Email", "Email"),
          opt("marketplace", "Marketplace", "Marketplace"),
          opt("pos", "Cashier app (POS)", "Aplikasi kasir"),
          opt("accounting", "Accounting software", "Software akuntansi"),
          opt("forms", "Google Forms", "Google Form"),
        ],
        other: OTHER,
      },
      {
        id: "volume",
        kind: "one",
        label: { en: "How often does it happen?", id: "Seberapa sering terjadi?" },
        options: [opt("few", "A few times a day", "Beberapa kali sehari"), opt("tens", "Dozens a day", "Puluhan kali sehari"), opt("hundreds", "Hundreds a day", "Ratusan kali sehari"), opt("weekly", "Weekly or monthly", "Mingguan atau bulanan")],
      },
      { id: "pain", kind: "text", label: { en: "The part that eats the most time or goes wrong", id: "Bagian yang paling makan waktu atau sering salah" }, placeholder: { en: "Copying orders into the spreadsheet", id: "Menyalin order ke spreadsheet" }, max: 300 },
    ],
    prepare: [
      { en: "The steps of the manual work, in order", id: "Urutan langkah kerja manualnya" },
      { en: "The apps used along the way", id: "Aplikasi yang dipakai di tiap langkah" },
      { en: "A sample of the sheet or form involved", id: "Contoh sheet atau formulir yang dipakai" },
    ],
  },
  {
    id: "promo-videos",
    title: { en: "AI Content", id: "AI Content" },
    lead: { en: "Videos or photos, where they go out, what they sell, and what must stay out.", id: "Video atau foto, tayang di mana, menjual apa, dan apa yang tidak boleh muncul." },
    fields: [
      {
        id: "formats",
        kind: "many",
        label: { en: "What do you need?", id: "Butuh konten apa?" },
        options: [opt("video", "Videos for Reels or TikTok", "Video untuk Reels atau TikTok"), opt("photo", "Photos for posts", "Foto untuk postingan"), opt("carousel", "Carousels", "Carousel"), opt("story", "Stories", "Stories")],
        other: OTHER,
      },
      { id: "amount", kind: "text", label: { en: "Roughly how many?", id: "Kira-kira berapa banyak?" }, placeholder: { en: "3 videos and 10 photos", id: "3 video dan 10 foto" }, max: 200 },
      {
        id: "platforms",
        kind: "many",
        label: { en: "Where will it be posted?", id: "Akan tayang di mana?" },
        options: [opt("reels", "Instagram Reels", "Instagram Reels"), opt("feed", "Instagram feed", "Feed Instagram"), opt("tiktok", "TikTok", "TikTok"), opt("shorts", "YouTube Shorts", "YouTube Shorts"), opt("facebook", "Facebook", "Facebook")],
        other: OTHER,
      },
      { id: "accounts", kind: "text", label: { en: "Account names", id: "Nama akun" }, placeholder: { en: "@yourbusiness", id: "@namausaha" }, max: 200 },
      {
        id: "promote",
        kind: "long",
        label: { en: "Products or promos to feature", id: "Produk atau promo yang mau diangkat" },
        placeholder: { en: "New menu in January, free delivery every Friday", id: "Menu baru Januari, gratis ongkir tiap Jumat" },
        max: 1200,
      },
      {
        id: "footage",
        kind: "one",
        label: { en: "Do you have real photos or footage?", id: "Punya foto atau video asli?" },
        options: [opt("plenty", "Yes, plenty", "Ada, banyak"), opt("some", "A little", "Ada sedikit"), opt("none", "Not yet", "Belum ada")],
      },
      {
        id: "avoid",
        kind: "long",
        label: { en: "What must never be said or shown?", id: "Apa yang tidak boleh ditulis atau ditampilkan?" },
        placeholder: { en: "No price comparisons with competitors, no staff faces", id: "Jangan bandingkan harga dengan kompetitor, wajah karyawan jangan tampil" },
        max: 800,
      },
    ],
    prepare: [
      { en: "Real photos and footage of the product or place", id: "Foto dan video asli produk atau tempat" },
      { en: "The promos or products to feature", id: "Promo atau produk yang mau diangkat" },
      { en: "Things that must not be said or shown", id: "Hal yang tidak boleh ditulis atau ditampilkan" },
      { en: "Account names; access is given by invitation, never by password", id: "Nama akun; akses lewat undangan, bukan password" },
    ],
  },
  {
    id: "social-media",
    title: { en: "Social media handling", id: "Social media handling" },
    lead: { en: "Which accounts, what to show every day, and how you want to work with us.", id: "Akun yang mana, apa yang ditampilkan tiap hari, dan cara kerja sama yang Anda mau." },
    fields: [
      {
        id: "accounts",
        kind: "text",
        label: { en: "Instagram and TikTok account names", id: "Nama akun Instagram dan TikTok" },
        placeholder: { en: "@yourbusiness on both", id: "@namausaha di keduanya" },
        hint: { en: "Not yet on one of them? Say so and we set it up with you.", id: "Belum punya salah satunya? Tulis saja, kami bantu buatkan." },
        max: 200,
      },
      {
        id: "posting",
        kind: "one",
        label: { en: "Who presses publish?", id: "Siapa yang menekan tombol unggah?" },
        options: [opt("studio", "You post for me, through official access", "Kalian yang upload, lewat akses resmi"), opt("self", "I post it myself from the files you send", "Saya upload sendiri dari file yang kalian kirim"), opt("unsure", "Not sure yet", "Belum tahu")],
      },
      {
        id: "pillars",
        kind: "many",
        label: { en: "What should the feed show?", id: "Feed-nya menampilkan apa saja?" },
        options: [opt("products", "Products and prices", "Produk dan harga"), opt("behind", "Behind the scenes", "Di balik layar"), opt("tips", "Tips and education", "Tips dan edukasi"), opt("reviews", "Customer stories", "Cerita pelanggan"), opt("promo", "Promos and events", "Promo dan acara"), opt("team", "The team and the place", "Tim dan tempat usaha")],
        other: OTHER,
      },
      {
        id: "voice",
        kind: "one",
        label: { en: "How should the captions sound?", id: "Caption-nya bergaya seperti apa?" },
        options: [opt("relaxed", "Relaxed and friendly", "Santai dan akrab"), opt("formal", "Formal and polished", "Formal dan rapi"), opt("fun", "Playful and bold", "Ceria dan berani"), opt("match", "Match my current posts", "Ikuti postingan saya sekarang")],
      },
      {
        id: "footage",
        kind: "one",
        label: { en: "Do you have real photos or footage?", id: "Punya foto atau video asli?" },
        options: [opt("plenty", "Yes, plenty", "Ada, banyak"), opt("some", "A little", "Ada sedikit"), opt("none", "Not yet", "Belum ada")],
      },
      {
        id: "start",
        kind: "date",
        label: { en: "When should the first post go out?", id: "Kapan konten pertama tayang?" },
        hint: { en: "We need your materials at least three working days before it.", id: "Bahan Anda kami perlukan paling lambat tiga hari kerja sebelumnya." },
      },
      {
        id: "avoid",
        kind: "long",
        label: { en: "What must never be said or shown?", id: "Apa yang tidak boleh ditulis atau ditampilkan?" },
        placeholder: { en: "No competitor names, no staff faces, no discount promises", id: "Jangan sebut kompetitor, wajah karyawan jangan tampil, jangan janjikan diskon" },
        max: 800,
      },
    ],
    prepare: [
      { en: "The account names, and who currently manages them", id: "Nama akun, dan siapa yang mengelolanya sekarang" },
      { en: "Photos and clips of the products, the place and the team", id: "Foto dan klip produk, tempat, dan tim" },
      { en: "Logo, brand colours and a few posts you like, yours or others'", id: "Logo, warna brand, dan beberapa postingan yang Anda suka, milik sendiri atau orang lain" },
    ],
  },
  {
    id: "care-plans",
    title: { en: "Care after launch", id: "Perawatan setelah launch" },
    lead: { en: "What needs looking after, and who built it.", id: "Apa yang perlu dirawat, dan siapa yang membangunnya." },
    fields: [
      { id: "site", kind: "text", label: { en: "Address of the site or app", id: "Alamat situs atau aplikasinya" }, placeholder: { en: "yourbusiness.com", id: "namausaha.com" }, max: 200, inputMode: "url" },
      {
        id: "builtBy",
        kind: "one",
        label: { en: "Who built it?", id: "Siapa yang membangunnya?" },
        options: [opt("adfa", "ADFA STONES", "ADFA STONES"), opt("other", "Another developer", "Developer lain"), opt("self", "I did, with a site builder", "Saya sendiri, pakai website builder")],
      },
      {
        id: "needs",
        kind: "many",
        label: { en: "What do you need most?", id: "Yang paling dibutuhkan?" },
        options: [
          opt("content", "Content updates", "Update konten"),
          opt("fixes", "Bug fixes", "Perbaikan bug"),
          opt("safety", "Backups and security", "Backup dan keamanan"),
          opt("hosting", "Domain and hosting", "Domain dan hosting"),
          opt("report", "A monthly report", "Laporan bulanan"),
        ],
      },
    ],
    prepare: [{ en: "The address of the site or app and who built it", id: "Alamat situs atau aplikasi dan siapa yang membangunnya" }],
  },
  {
    id: "unsure",
    title: { en: "Not sure yet? We will suggest a fit.", id: "Belum yakin? Kami bantu pilihkan." },
    lead: { en: "Tick what bothers you most right now. Your blueprint will recommend where to start.", id: "Centang yang paling mengganggu saat ini. Blueprint Anda akan menyarankan harus mulai dari mana." },
    fields: [
      {
        id: "needs",
        kind: "many",
        label: { en: "What bothers you most right now?", id: "Apa yang paling mengganggu saat ini?" },
        options: [
          opt("found", "People cannot find us online", "Orang sulit menemukan kami di internet"),
          opt("chat", "Too many chats to answer", "Chat masuk terlalu banyak"),
          opt("numbers", "I do not know my numbers", "Saya tidak tahu angka bisnis saya"),
          opt("manual", "Too much repeated manual work", "Terlalu banyak kerja manual berulang"),
          opt("content", "No time to make content", "Tidak sempat bikin konten"),
        ],
        other: OTHER,
      },
    ],
  },
  {
    id: "brand",
    title: { en: "Brand", id: "Brand" },
    fields: [
      {
        id: "vibe",
        kind: "many",
        label: { en: "How should it feel?", id: "Kesan yang diinginkan?" },
        options: [
          opt("clean", "Clean and minimal", "Clean dan minimalis"),
          opt("premium", "Premium", "Premium"),
          opt("warm", "Warm and friendly", "Hangat dan ramah"),
          opt("bold", "Bold and modern", "Berani dan modern"),
          opt("playful", "Playful", "Ceria"),
          opt("corporate", "Corporate", "Korporat"),
        ],
      },
      { id: "colors", kind: "colors", label: { en: "Brand colours", id: "Warna brand" }, hint: { en: "Up to three. Leave empty and we will propose a palette.", id: "Maksimal tiga. Kosongkan dan kami usulkan paletnya." } },
      { id: "font", kind: "text", label: { en: "Brand font, if you have one", id: "Font brand, kalau ada" }, placeholder: { en: "Poppins", id: "Poppins" }, max: 120 },
      {
        id: "references",
        kind: "long",
        label: { en: "Two or three sites or accounts whose style you like", id: "Dua atau tiga situs atau akun yang gayanya Anda suka" },
        placeholder: { en: "apple.com for how clean it is\n@somebrand for its photos", id: "apple.com karena bersihnya\n@namabrand karena fotonya" },
        max: 800,
      },
      {
        id: "folder",
        kind: "text",
        label: { en: "Link to a folder with more material", id: "Link folder berisi bahan lainnya" },
        hint: { en: "Google Drive, Dropbox or similar. Best for videos and large files.", id: "Google Drive, Dropbox, atau sejenisnya. Cocok untuk video dan file besar." },
        placeholder: { en: "drive.google.com/…", id: "drive.google.com/…" },
        max: 400,
        inputMode: "url",
      },
    ],
    prepare: [
      { en: "Logo file, brand colours and font", id: "File logo, warna, dan font brand" },
      { en: "Real photos of the product, place or team", id: "Foto asli produk, tempat, atau tim" },
      { en: "Two or three examples of a style you like", id: "Dua atau tiga contoh gaya yang Anda suka" },
    ],
  },
  {
    id: "access",
    title: { en: "Accounts you already have", id: "Akun yang sudah Anda punya" },
    lead: ACCESS_NOTE,
    fields: [
      {
        id: "accounts",
        kind: "many",
        label: { en: "Tick what exists. We only need to know, not the login.", id: "Centang yang sudah ada. Kami hanya perlu tahu, bukan login-nya." },
        options: [
          opt("domain", "Domain", "Domain"),
          opt("hosting", "Hosting", "Hosting"),
          opt("instagram", "Instagram", "Instagram"),
          opt("tiktok", "TikTok", "TikTok"),
          opt("wabusiness", "WhatsApp Business", "WhatsApp Business"),
          opt("gbp", "Google Business Profile", "Google Business Profile"),
          opt("marketplace", "Marketplace shop", "Toko marketplace"),
          opt("pos", "Cashier app", "Aplikasi kasir"),
        ],
      },
    ],
  },
  {
    id: "contact",
    title: { en: "About you", id: "Tentang Anda" },
    fields: [
      {
        id: "role",
        kind: "one",
        label: { en: "Your role", id: "Peran Anda" },
        hint: { en: "So we know whether someone else also needs to approve the blueprint.", id: "Supaya kami tahu apakah blueprint perlu disetujui orang lain juga." },
        options: [opt("owner", "Owner", "Pemilik"), opt("manager", "Manager", "Manajer"), opt("staff", "Staff", "Staf"), opt("other", "Something else", "Lainnya")],
      },
      {
        id: "via",
        kind: "one",
        label: { en: "Best way to reach you", id: "Paling nyaman dihubungi lewat" },
        options: [opt("whatsapp", "WhatsApp", "WhatsApp"), opt("email", "Email", "Email"), opt("call", "A phone call", "Telepon")],
      },
    ],
  },
  {
    id: "plan",
    title: { en: "Budget and timing", id: "Budget dan waktu" },
    fields: [
      {
        id: "budget",
        kind: "one",
        label: { en: "Budget you have in mind", id: "Budget yang Anda siapkan" },
        hint: { en: "It lets us propose the right scope instead of guessing. The price in your blueprint is fixed in writing.", id: "Supaya scope yang kami usulkan pas, bukan tebakan. Harga di blueprint Anda tertulis dan tidak berubah." },
        options: [
          opt("lt1", "Under Rp 1 million", "Di bawah Rp 1 juta", ["Under $100", "Di bawah $100"]),
          opt("1-3", "Rp 1 to 3 million", "Rp 1 sampai 3 juta", ["$100 to $250", "$100 sampai $250"]),
          opt("3-5", "Rp 3 to 5 million", "Rp 3 sampai 5 juta", ["$250 to $400", "$250 sampai $400"]),
          opt("5-10", "Rp 5 to 10 million", "Rp 5 sampai 10 juta", ["$400 to $800", "$400 sampai $800"]),
          opt("gt10", "Above Rp 10 million", "Di atas Rp 10 juta", ["Above $800", "Di atas $800"]),
          opt("unsure", "Not sure yet", "Belum tahu"),
        ],
      },
      { id: "deadline", kind: "date", label: { en: "A date you are aiming for", id: "Tanggal yang dikejar" } },
      { id: "occasion", kind: "text", label: { en: "What is the date for?", id: "Ada momen apa di tanggal itu?" }, placeholder: { en: "Grand opening, Ramadan promo, an exhibition", id: "Grand opening, promo Ramadan, pameran" }, max: 200 },
    ],
    prepare: [{ en: "A budget range and the date you are aiming for", id: "Kisaran budget dan tanggal yang dikejar" }],
  },
  {
    id: "invoice",
    title: { en: "For the contract and invoice", id: "Untuk kontrak dan invoice" },
    lead: { en: "Optional now. Filling it in saves one round of messages once you approve the blueprint.", id: "Opsional untuk sekarang. Kalau diisi, kita hemat satu putaran pesan begitu blueprint Anda setujui." },
    fields: [
      { id: "name", kind: "text", label: { en: "Name on the contract and invoice", id: "Nama di kontrak dan invoice" }, placeholder: { en: "PT, CV, or your own name", id: "PT, CV, atau nama Anda sendiri" }, max: 160, autoComplete: "organization" },
      { id: "address", kind: "long", label: { en: "Billing address", id: "Alamat penagihan" }, max: 400 },
      { id: "email", kind: "text", label: { en: "Email for invoices", id: "Email untuk invoice" }, placeholder: { en: "finance@yourbusiness.com", id: "keuangan@namausaha.com" }, max: 160, inputMode: "email" },
    ],
    prepare: [{ en: "The name and address for the contract and invoice", id: "Nama dan alamat untuk kontrak dan invoice" }],
  },
];

export function getGroup(id: string): Group | undefined {
  return GROUPS.find((group) => group.id === id);
}

export function isServiceGroup(value: string): value is ServiceGroupId {
  return (SERVICE_GROUPS as readonly string[]).includes(value);
}

/** The groups each step of the form shows, given the services that were picked. */
export function groupsFor(step: StepId, services: readonly string[]): Group[] {
  const pick = (ids: GroupId[]) => ids.map((id) => getGroup(id)!).filter(Boolean);
  if (step === "business") return pick(["business"]);
  if (step === "details") {
    const chosen = SERVICE_GROUPS.filter((id) => services.includes(id));
    return pick(chosen.length ? [...chosen] : ["unsure"]);
  }
  if (step === "materials") return pick(["brand", "access"]);
  if (step === "send") return pick(["contact", "plan", "invoice"]);
  return [];
}

/** Every group a brief with these services can hold, in the order they are asked. */
export function relevantGroups(services: readonly string[]): Group[] {
  return STEP_IDS.flatMap((step) => groupsFor(step, services));
}

export function optionLabel(option: Option, lang: Lang, usd = false): string {
  return (usd && option.usd ? option.usd : option.label)[lang];
}

/* ---------- files ---------- */

export const FILE_SLOTS = ["logo", "photos", "docs"] as const;
export type FileSlot = (typeof FILE_SLOTS)[number];

export function isFileSlot(value: unknown): value is FileSlot {
  return typeof value === "string" && (FILE_SLOTS as readonly string[]).includes(value);
}

export const FILE_LIMITS = {
  /** Per brief, all slots together. */
  count: 8,
  /** Per file, after photos have been made smaller in the browser. */
  bytes: 3 * 1024 * 1024,
  perSlot: { logo: 1, photos: 5, docs: 4 } as Record<FileSlot, number>,
} as const;

export const SLOT_TEXT: Record<FileSlot, { label: L; hint: L; accept: string }> = {
  logo: {
    label: { en: "Logo", id: "Logo" },
    hint: { en: "PNG, SVG, JPG or PDF. No logo yet? Skip it and tell us.", id: "PNG, SVG, JPG, atau PDF. Belum punya logo? Lewati saja dan beri tahu kami." },
    accept: ".png,.jpg,.jpeg,.webp,.svg,.pdf,image/png,image/jpeg,image/webp,image/svg+xml,application/pdf",
  },
  photos: {
    label: { en: "Real photos", id: "Foto asli" },
    hint: { en: "Up to five of your product, place or team. Large photos are made lighter before sending.", id: "Maksimal lima foto produk, tempat, atau tim. Foto besar diringankan otomatis sebelum dikirim." },
    accept: "image/png,image/jpeg,image/webp,image/heic,image/heif,.png,.jpg,.jpeg,.webp,.heic,.heif",
  },
  docs: {
    label: { en: "Price list, sample data or chat screenshots", id: "Daftar harga, contoh data, atau screenshot chat" },
    hint: { en: "Excel, CSV, PDF, Word or an image, up to four files.", id: "Excel, CSV, PDF, Word, atau gambar, maksimal empat file." },
    accept: ".xlsx,.xls,.csv,.pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.webp",
  },
};
