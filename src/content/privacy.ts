import { site } from "./site.ts";

/**
 * The privacy policy. It describes what the site really does, so update it together with
 * the brief form (lib/brief.ts), the assistant (app/api/chat) or the hosting.
 */
export type PrivacySection = { id: string; title: string; paragraphs?: string[]; items?: { term?: string; text: string }[] };

/** ISO date of the last change to the text below. */
export const PRIVACY_UPDATED = "2026-12-25";

const email = site.contact.email;

const en: PrivacySection[] = [
  {
    id: "collect",
    title: "What we collect",
    items: [
      { term: "Your brief", text: "Your name, your email address or WhatsApp number, the services, package and timeline you pick, and whatever you write about your project. Your business name is optional. Nothing leaves your browser until you press Send." },
      { term: "Chat messages", text: "What you type to the Quartermaster, so it can answer. Questions and answers are kept for 90 days so we can see what visitors ask and improve the site. Please do not write anything private there." },
      { term: "Searches", text: "What you type into the site search is matched in your own browser. A search the browser cannot place is also sent to the AI model, which only points at pages of this site. We keep the words of a search when you pick a result, without any name or address." },
      { term: "Your account", text: "If you create one: your name, email address and a password, which we store only as an irreversible hash. A profile photo, WhatsApp number, company, city and a short note about you are optional, shown only to you and to the studio, and you can change or remove them at any time. An account is optional; the brief form works without one." },
      { term: "Emails and direct messages", text: "What you send us by email, Instagram or TikTok, so we can reply." },
      { term: "Visit statistics", text: "Which pages are opened, how long, from which country, device and referring site, and which buttons and demos are clicked. We count without cookies: your IP address and browser type are mixed with a random code that changes every day and hashed, so the result cannot be turned back into you, and we never store the address itself. Browsers that send Do Not Track or Global Privacy Control are not counted at all." },
      { term: "Technical data", text: "Like any website, our hosting processes your IP address and browser type to deliver pages and to block abuse." },
    ],
  },
  {
    id: "use",
    title: "What we use it for",
    paragraphs: ["To answer you, prepare a quote, carry out the project if you hire us, understand which pages and demos help visitors, and keep the site safe. That is all. We do not sell your data, build advertising profiles or add you to a mailing list. The statistics are seen only by the two founders."],
  },
  {
    id: "cookies",
    title: "Cookies and trackers",
    paragraphs: ["No advertising pixels, no third-party analytics and no tracking cookies. Our visit statistics are our own and work without cookies. The site remembers your language choice in your own browser, and if you sign in it sets one cookie that keeps you signed in; signing out removes it."],
  },
  {
    id: "share",
    title: "Who helps us process it",
    paragraphs: ["A few services handle data on our behalf. Some of them run servers outside Indonesia, and each has its own privacy policy."],
    items: [
      { term: "Vercel", text: "hosts this site." },
      { term: "Web3Forms", text: "delivers your brief to our inboxes." },
      { term: "Google (Gmail)", text: "holds our email, including briefs." },
      { term: "Groq", text: "runs the AI model that answers in the chat and helps the site search." },
      { term: "Neon", text: "hosts the database that holds briefs, accounts, chat messages and visit statistics, in Singapore." },
    ],
  },
  {
    id: "keep",
    title: "How long we keep it",
    paragraphs: ["We keep briefs and emails for as long as we need them for the conversation or the project, and for as long as the law asks us to keep business records. Chat messages are deleted after 90 days and visit statistics after about a year; neither contains your name or address. Ask us to delete yours sooner and we will, unless the law requires us to keep it."],
  },
  {
    id: "rights",
    title: "Your rights",
    paragraphs: [
      "You can ask to see, correct or delete your data, or withdraw your consent, at any time. These rights are part of Indonesia's Personal Data Protection Law (Law No. 27 of 2022).",
      `Write to ${email}. We may ask a question or two to make sure the data is really yours.`,
    ],
  },
  {
    id: "changes",
    title: "Links and changes",
    paragraphs: ["Our demos, Instagram and TikTok open on other addresses, and the social networks follow their own policies. If this policy changes, the new version appears here with a new date."],
  },
];

const id: PrivacySection[] = [
  {
    id: "collect",
    title: "Data yang kami terima",
    items: [
      { term: "Brief Anda", text: "Nama, email atau nomor WhatsApp, layanan, paket dan waktu yang dipilih, serta cerita Anda tentang proyeknya. Nama bisnis opsional. Tidak ada yang keluar dari browser sebelum Anda menekan Kirim." },
      { term: "Pesan di chat", text: "Yang Anda ketik ke Quartermaster, supaya ia bisa menjawab. Pertanyaan dan jawabannya kami simpan 90 hari untuk melihat apa yang ditanyakan pengunjung dan memperbaiki situs. Mohon jangan menulis data pribadi di sana." },
      { term: "Pencarian", text: "Yang Anda ketik di kolom pencarian dicocokkan di browser Anda sendiri. Pencarian yang tidak bisa ditebak browser juga dikirim ke model AI, yang hanya menunjuk ke halaman situs ini. Kata pencarian kami simpan saat Anda memilih hasilnya, tanpa nama atau alamat apa pun." },
      { term: "Akun Anda", text: "Kalau Anda membuatnya: nama, alamat email, dan kata sandi yang hanya kami simpan sebagai hash yang tidak bisa dibalik. Foto profil, nomor WhatsApp, perusahaan, kota, dan catatan singkat tentang Anda bersifat opsional, hanya tampil untuk Anda dan studio, dan bisa diubah atau dihapus kapan saja. Akun bersifat opsional; form brief tetap bisa dipakai tanpa akun." },
      { term: "Email dan DM", text: "Yang Anda kirim lewat email, Instagram, atau TikTok, supaya kami bisa membalas." },
      { term: "Statistik kunjungan", text: "Halaman mana yang dibuka, berapa lama, dari negara, perangkat, dan situs perujuk mana, serta tombol dan demo mana yang diklik. Kami menghitung tanpa cookie: alamat IP dan jenis browser dicampur dengan kode acak yang berganti setiap hari lalu di-hash, sehingga hasilnya tidak bisa dikembalikan menjadi diri Anda, dan alamatnya sendiri tidak pernah kami simpan. Browser yang mengirim Do Not Track atau Global Privacy Control tidak dihitung sama sekali." },
      { term: "Data teknis", text: "Seperti website lain, hosting kami memproses alamat IP dan jenis browser untuk menampilkan halaman dan mencegah penyalahgunaan." },
    ],
  },
  {
    id: "use",
    title: "Dipakai untuk apa",
    paragraphs: ["Untuk membalas Anda, menyusun penawaran, mengerjakan proyek kalau Anda jadi klien, memahami halaman dan demo mana yang membantu pengunjung, dan menjaga keamanan situs. Hanya itu. Data Anda tidak kami jual, tidak dijadikan profil iklan, dan tidak dimasukkan ke mailing list. Statistiknya hanya dilihat oleh dua founder."],
  },
  {
    id: "cookies",
    title: "Cookie dan tracker",
    paragraphs: ["Tanpa pixel iklan, tanpa analytics pihak ketiga, dan tanpa cookie pelacak. Statistik kunjungan kami buat sendiri dan bekerja tanpa cookie. Situs ini mengingat pilihan bahasa di browser Anda sendiri, dan kalau Anda masuk ke akun, ada satu cookie yang menjaga Anda tetap masuk; keluar dari akun menghapusnya."],
  },
  {
    id: "share",
    title: "Siapa yang membantu memprosesnya",
    paragraphs: ["Beberapa layanan memproses data atas nama kami. Sebagian servernya berada di luar Indonesia, dan masing-masing punya kebijakan privasi sendiri."],
    items: [
      { term: "Vercel", text: "menjalankan hosting situs ini." },
      { term: "Web3Forms", text: "mengantar brief Anda ke inbox kami." },
      { term: "Google (Gmail)", text: "menyimpan email kami, termasuk brief." },
      { term: "Groq", text: "menjalankan model AI yang menjawab di chat dan membantu pencarian situs." },
      { term: "Neon", text: "menyimpan database berisi brief, akun, pesan chat, dan statistik kunjungan, di Singapura." },
    ],
  },
  {
    id: "keep",
    title: "Berapa lama disimpan",
    paragraphs: ["Brief dan email kami simpan selama masih diperlukan untuk obrolan atau proyeknya, dan selama aturan hukum mewajibkan penyimpanan catatan usaha. Pesan chat dihapus setelah 90 hari dan statistik kunjungan setelah sekitar setahun; keduanya tidak berisi nama atau alamat Anda. Kalau Anda minta dihapus lebih cepat, kami hapus, kecuali hukum mewajibkan kami menyimpannya."],
  },
  {
    id: "rights",
    title: "Hak Anda",
    paragraphs: [
      "Kapan saja Anda bisa meminta untuk melihat, memperbaiki, atau menghapus data Anda, atau menarik persetujuan. Hak ini diatur dalam Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022).",
      `Kirim email ke ${email}. Kami mungkin bertanya satu atau dua hal untuk memastikan datanya memang milik Anda.`,
    ],
  },
  {
    id: "changes",
    title: "Tautan dan perubahan",
    paragraphs: ["Demo kami, Instagram, dan TikTok dibuka di alamat lain, dan media sosial mengikuti kebijakannya masing-masing. Kalau kebijakan ini berubah, versi barunya tampil di sini dengan tanggal baru."],
  },
];

export function privacyFor(lang: "en" | "id"): PrivacySection[] {
  return lang === "id" ? id : en;
}
