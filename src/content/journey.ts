/**
 * The whole road a client travels, from the first brief to life after launch.
 *
 * `process.ts` keeps the four short steps that service pages and the assistant use. This file
 * tells the same story in six stages and from the client's side: what you do, what we do and
 * what you hold at the end of each stage. Every figure here repeats the terms of service and
 * the price list; the numbers that live in `pricing.ts` are read from there.
 */
import type { IconName } from "../components/Icon.tsx";
import type { Lang } from "../lib/i18n.ts";
import { FIX_DAYS, REVISIONS } from "./pricing.ts";

type L = Record<Lang, string>;

export type Stage = {
  id: "brief" | "blueprint" | "build" | "revisions" | "launch" | "care";
  icon: IconName;
  name: L;
  when: L;
  title: L;
  text: L;
  /** What the client does. */
  you: L[];
  /** What the studio does. */
  we: L[];
  /** What the client holds when the stage ends. */
  get: L[];
  /** Two or three short terms worth remembering. */
  facts: L[];
};

export const STAGES: Stage[] = [
  {
    id: "brief",
    icon: "mail",
    name: { en: "Brief", id: "Brief" },
    when: { en: "Day 0", id: "Hari 0" },
    title: { en: "You tell us once.", id: "Anda cerita sekali." },
    text: {
      en: "Five short steps on the brief form, with only the questions that fit the services you pick. Your logo, photos and price list go in the same form.",
      id: "Lima langkah singkat di form brief, hanya pertanyaan yang sesuai layanan pilihan Anda. Logo, foto, dan daftar harga ikut di form yang sama.",
    },
    you: [
      { en: "Fill in the brief, about five minutes", id: "Mengisi brief, sekitar lima menit" },
      { en: "Attach what you already have", id: "Melampirkan bahan yang sudah ada" },
    ],
    we: [
      { en: "Read every answer ourselves", id: "Membaca sendiri semua jawaban Anda" },
      { en: "Ask only about what is still unclear", id: "Bertanya hanya soal yang belum jelas" },
    ],
    get: [
      { en: "A brief code, proof that it arrived", id: "Kode brief, bukti brief Anda sudah masuk" },
      { en: "A founder's reply within one working day", id: "Balasan founder dalam satu hari kerja" },
    ],
    facts: [
      { en: "Free", id: "Gratis" },
      { en: "No obligation", id: "Tanpa kewajiban" },
    ],
  },
  {
    id: "blueprint",
    icon: "file",
    name: { en: "Blueprint", id: "Blueprint" },
    when: { en: "Day 1–2", id: "Hari 1–2" },
    title: { en: "One page, before any money moves.", id: "Satu halaman, sebelum ada uang berpindah." },
    text: {
      en: "You receive a blueprint: what we build, what it costs and when it ships. Nothing starts until you approve it.",
      id: "Anda menerima blueprint: apa yang dibangun, berapa biayanya, dan kapan selesai. Tidak ada yang dimulai sebelum Anda setuju.",
    },
    you: [
      { en: "Read the blueprint", id: "Membaca blueprint-nya" },
      { en: "Approve it, or ask for changes", id: "Menyetujui, atau meminta perubahan" },
    ],
    we: [
      { en: "Write down scope, price and date", id: "Menuliskan scope, harga, dan tanggal" },
      { en: "Answer your questions before you decide", id: "Menjawab pertanyaan Anda sebelum memutuskan" },
    ],
    get: [
      { en: "A price that stays put once you approve", id: "Harga yang tidak berubah setelah Anda setuju" },
      { en: "A launch date in writing", id: "Tanggal launch secara tertulis" },
    ],
    facts: [
      { en: "Valid for 14 days", id: "Berlaku 14 hari" },
      { en: "Not right? You owe nothing", id: "Belum pas? Tidak ada biaya" },
    ],
  },
  {
    id: "build",
    icon: "browser",
    name: { en: "Build", id: "Build" },
    when: { en: "From day 3", id: "Mulai hari 3" },
    title: { en: "You watch it take shape.", id: "Anda melihatnya terbentuk." },
    text: {
      en: "Work starts when the first payment arrives. A private preview link goes up early and updates as the work lands, so you never wait in the dark.",
      id: "Pekerjaan dimulai saat pembayaran pertama diterima. Link preview pribadi naik sejak awal dan terus diperbarui, jadi Anda tidak menunggu tanpa kabar.",
    },
    you: [
      { en: "Pay the first 50%", id: "Membayar 50% pertama" },
      { en: "Invite us as admin where we need access", id: "Mengundang kami sebagai admin di akun yang diperlukan" },
    ],
    we: [
      { en: "Build what the blueprint says", id: "Membangun sesuai blueprint" },
      { en: "Check speed on a phone before you see it", id: "Mengecek kecepatan di HP sebelum Anda melihatnya" },
    ],
    get: [
      { en: "A preview link you can open any time", id: "Link preview yang bisa dibuka kapan saja" },
      { en: "Word from us first if anything is at risk", id: "Kabar dari kami lebih dulu kalau ada risiko" },
    ],
    facts: [
      { en: "50% to start", id: "50% di awal" },
      { en: "Never a password, only an invitation", id: "Tanpa password, cukup undangan" },
      { en: "Third-party costs at cost", id: "Biaya pihak ketiga tanpa markup" },
    ],
  },
  {
    id: "revisions",
    icon: "chat",
    name: { en: "Revisions", id: "Revisi" },
    when: { en: "On the schedule", id: "Masuk jadwal" },
    title: { en: "You shape it, twice, guaranteed.", id: "Anda mengarahkannya, dua kali, dijamin." },
    text: {
      en: "Feedback rounds are part of the schedule from the start. When the work is ready we ask you to check it against the blueprint.",
      id: "Putaran feedback sudah masuk jadwal sejak awal. Saat pekerjaan siap, kami minta Anda memeriksanya terhadap blueprint.",
    },
    you: [
      { en: "Send your notes in one go per round", id: "Mengirim catatan sekaligus di tiap putaran" },
      { en: "Accept the result, or list what differs", id: "Menerima hasilnya, atau mencatat yang berbeda" },
    ],
    we: [
      { en: "Work through every note", id: "Mengerjakan semua catatan Anda" },
      { en: "Show it again until it matches the blueprint", id: "Menunjukkannya lagi sampai sesuai blueprint" },
    ],
    get: [
      { en: "The version you approved, ready to go live", id: "Versi yang Anda setujui, siap tayang" },
    ],
    facts: [
      { en: `${REVISIONS.included} feedback rounds included`, id: `${REVISIONS.included} putaran feedback termasuk` },
      { en: "7 days to accept", id: "7 hari untuk menerima" },
      { en: "Extra rounds at the published price", id: "Putaran tambahan sesuai harga tertera" },
    ],
  },
  {
    id: "launch",
    icon: "spark",
    name: { en: "Launch", id: "Launch" },
    when: { en: "Launch day", id: "Hari launch" },
    title: { en: "It goes live, in your name.", id: "Tayang, atas nama Anda." },
    text: {
      en: "We deploy, connect your domain and hand over every account with a short guide. Domain, hosting and data sit in your own accounts.",
      id: "Kami deploy, menyambungkan domain, dan menyerahkan semua akun beserta panduan singkat. Domain, hosting, dan data berada di akun Anda sendiri.",
    },
    you: [
      { en: "Pay the remaining 50%", id: "Membayar 50% sisanya" },
      { en: "Receive the accounts and the guide", id: "Menerima akun dan panduannya" },
    ],
    we: [
      { en: "Deploy and connect the domain", id: "Deploy dan menyambungkan domain" },
      { en: "Remove our own access at handover", id: "Mencabut akses kami saat serah terima" },
    ],
    get: [
      { en: "A product that is live and yours", id: "Produk yang sudah live dan milik Anda" },
      { en: "The source code and design, once paid in full", id: "Source code dan desain, setelah lunas" },
    ],
    facts: [
      { en: "50% at launch", id: "50% saat launch" },
      { en: "You own everything", id: "Semuanya milik Anda" },
    ],
  },
  {
    id: "care",
    icon: "shield",
    name: { en: "Care", id: "Perawatan" },
    when: { en: "After launch", id: "Setelah launch" },
    title: { en: "We stay, on your terms.", id: "Kami tetap ada, sesuai pilihan Anda." },
    text: {
      en: "Errors in what we built are fixed for free after launch, and the first month of care is on us. After that you choose how to go on, and nothing is billed automatically.",
      id: "Kesalahan pada yang kami bangun diperbaiki gratis setelah launch, dan perawatan bulan pertama kami tanggung. Setelah itu Anda yang memilih kelanjutannya, tanpa tagihan otomatis.",
    },
    you: [
      { en: "Tell us when something looks wrong", id: "Memberi tahu kalau ada yang janggal" },
      { en: "Pick a care option, or none", id: "Memilih perawatan, atau tidak sama sekali" },
    ],
    we: [
      { en: "Fix our own errors at no cost", id: "Memperbaiki kesalahan kami tanpa biaya" },
      { en: "Update, back up and keep watch", id: "Update, backup, dan memantau" },
    ],
    get: [
      { en: "A product that keeps working", id: "Produk yang terus berjalan" },
      { en: "Freedom to leave whenever you like", id: "Kebebasan berhenti kapan saja" },
    ],
    facts: [
      { en: `Free fixes for ${FIX_DAYS} days`, id: `Perbaikan gratis ${FIX_DAYS} hari` },
      { en: "First month of care free", id: "Perawatan bulan pertama gratis" },
      { en: "No automatic billing", id: "Tanpa tagihan otomatis" },
    ],
  },
];

export const JOURNEY_TEXT = {
  en: {
    you: "You",
    we: "We",
    get: "You get",
    stage: "Stage",
    of: "of",
    prev: "Previous stage",
    next: "Next stage",
    start: "Start your brief",
    full: "See the whole flow",
    pause: "Pause",
    play: "Play",
  },
  id: {
    you: "Anda",
    we: "Kami",
    get: "Anda terima",
    stage: "Tahap",
    of: "dari",
    prev: "Tahap sebelumnya",
    next: "Tahap berikutnya",
    start: "Mulai brief Anda",
    full: "Lihat alur lengkapnya",
    pause: "Jeda",
    play: "Putar",
  },
} as const;

/** The promises that hold through every stage, for the summary tiles on the flow page. */
export const PROMISES: { value: L; label: L; text: L }[] = [
  {
    value: { en: "1 day", id: "1 hari" },
    label: { en: "to a reply", id: "sampai dibalas" },
    text: { en: "A founder answers every brief within one working day.", id: "Founder membalas setiap brief dalam satu hari kerja." },
  },
  {
    value: { en: "50 / 50", id: "50 / 50" },
    label: { en: "payment", id: "pembayaran" },
    text: { en: "Half to start, half at launch. Nothing before you approve the blueprint.", id: "Separuh di awal, separuh saat launch. Tidak ada biaya sebelum blueprint disetujui." },
  },
  {
    value: { en: `${REVISIONS.included}`, id: `${REVISIONS.included}` },
    label: { en: "feedback rounds", id: "putaran feedback" },
    text: { en: "Guaranteed in every project, and planned into the schedule.", id: "Dijamin di setiap proyek, dan sudah masuk jadwal." },
  },
  {
    value: { en: `${FIX_DAYS} days`, id: `${FIX_DAYS} hari` },
    label: { en: "of free fixes", id: "perbaikan gratis" },
    text: { en: "Errors in what we built are fixed at no cost after launch.", id: "Kesalahan pada yang kami bangun diperbaiki tanpa biaya setelah launch." },
  },
  {
    value: { en: "0", id: "0" },
    label: { en: "passwords asked", id: "password diminta" },
    text: { en: "Access goes through an admin invitation and is removed at handover.", id: "Akses lewat undangan admin, dan dicabut saat serah terima." },
  },
  {
    value: { en: "100%", id: "100%" },
    label: { en: "yours", id: "milik Anda" },
    text: { en: "Domain, data, design and source code are yours once the project is paid.", id: "Domain, data, desain, dan source code jadi milik Anda setelah proyek lunas." },
  },
];
