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
      { term: "Chat messages", text: "What you type to the Quartermaster, so it can answer. We do not save conversations. Please do not write anything private there." },
      { term: "Searches", text: "What you type into the site search is matched in your own browser. A search the browser cannot place is also sent to the AI model, which only points at pages of this site. Searches are not saved." },
      { term: "Emails and direct messages", text: "What you send us by email, Instagram or TikTok, so we can reply." },
      { term: "Technical data", text: "Like any website, our hosting processes your IP address and browser type to deliver pages and to block abuse." },
    ],
  },
  {
    id: "use",
    title: "What we use it for",
    paragraphs: ["To answer you, prepare a quote, carry out the project if you hire us, and keep the site safe. That is all. We do not sell your data, build advertising profiles or add you to a mailing list."],
  },
  {
    id: "cookies",
    title: "Cookies and trackers",
    paragraphs: ["There are none: no advertising pixels, no analytics and no tracking cookies. The site only remembers your language choice in your own browser, and you can clear that in your browser settings."],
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
    ],
  },
  {
    id: "keep",
    title: "How long we keep it",
    paragraphs: ["We keep briefs and emails for as long as we need them for the conversation or the project, and for as long as the law asks us to keep business records. Ask us to delete yours sooner and we will, unless the law requires us to keep it."],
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
      { term: "Pesan di chat", text: "Yang Anda ketik ke Quartermaster, supaya ia bisa menjawab. Percakapannya tidak kami simpan. Mohon jangan menulis data pribadi di sana." },
      { term: "Pencarian", text: "Yang Anda ketik di kolom pencarian dicocokkan di browser Anda sendiri. Pencarian yang tidak bisa ditebak browser juga dikirim ke model AI, yang hanya menunjuk ke halaman situs ini. Pencarian tidak kami simpan." },
      { term: "Email dan DM", text: "Yang Anda kirim lewat email, Instagram, atau TikTok, supaya kami bisa membalas." },
      { term: "Data teknis", text: "Seperti website lain, hosting kami memproses alamat IP dan jenis browser untuk menampilkan halaman dan mencegah penyalahgunaan." },
    ],
  },
  {
    id: "use",
    title: "Dipakai untuk apa",
    paragraphs: ["Untuk membalas Anda, menyusun penawaran, mengerjakan proyek kalau Anda jadi klien, dan menjaga keamanan situs. Hanya itu. Data Anda tidak kami jual, tidak dijadikan profil iklan, dan tidak dimasukkan ke mailing list."],
  },
  {
    id: "cookies",
    title: "Cookie dan tracker",
    paragraphs: ["Tidak ada: tanpa pixel iklan, tanpa analytics, dan tanpa cookie pelacak. Situs ini hanya mengingat pilihan bahasa di browser Anda sendiri, dan itu bisa dihapus lewat pengaturan browser."],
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
    ],
  },
  {
    id: "keep",
    title: "Berapa lama disimpan",
    paragraphs: ["Brief dan email kami simpan selama masih diperlukan untuk obrolan atau proyeknya, dan selama aturan hukum mewajibkan penyimpanan catatan usaha. Kalau Anda minta dihapus lebih cepat, kami hapus, kecuali hukum mewajibkan kami menyimpannya."],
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
