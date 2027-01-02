import { servicesFor } from "./services.ts";
import { COMPANY_EXPANSION, COMPANY_NAME, site } from "./site.ts";

/**
 * The studio profile: a reference page about the studio itself, written like an
 * encyclopedia entry. Every statement must be checkable against a source in `profileRefs`.
 * No clients, awards or coverage unless they exist and can be linked.
 *
 * A `[^key]` in a text points at the reference with that key and is shown as a numbered note.
 */
type Lang = "en" | "id";

/** ISO date of the last check of the facts below. Shown on the page and used as the access date. */
export const PROFILE_UPDATED = "2027-01-02";

export type ProfileRef = {
  key: string;
  /** Who published the source. */
  by: string;
  title: string;
  /** A path on this site ("/pricing") or a full address. Leave out for unpublished records. */
  href?: string;
  /** Where the source lives or what kind of source it is. */
  note?: string;
};

const refText = {
  en: {
    home: "Home page",
    about: "About and founders",
    faq: "Frequently asked questions",
    work: "Work",
    records: "Founding date and change history of the studio website, 18 to 26 December 2026",
    recordsNote: "Studio records, not published separately.",
    servicePage: "Service page",
    pricing: "Packages and prices",
    process: "How we work",
    privacy: "Privacy policy",
    terms: "Terms of service",
    pdpBy: "Republic of Indonesia",
    pdp: "Law No. 27 of 2022 on Personal Data Protection",
    pdpNote: "Regulation database of the Audit Board of Indonesia (BPK).",
    instagram: `${COMPANY_NAME} (@adfastones)`,
    tiktok: `${COMPANY_NAME} (@adfastones)`,
  },
  id: {
    home: "Halaman utama",
    about: "Tentang dan pendiri",
    faq: "Pertanyaan yang sering diajukan",
    work: "Karya",
    records: "Tanggal pendirian dan riwayat perubahan situs studio, 18 sampai 26 Desember 2026",
    recordsNote: "Catatan studio, tidak dipublikasikan terpisah.",
    servicePage: "Halaman layanan",
    pricing: "Paket dan harga",
    process: "Cara kerja",
    privacy: "Kebijakan privasi",
    terms: "Syarat layanan",
    pdpBy: "Republik Indonesia",
    pdp: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi",
    pdpNote: "Database Peraturan BPK.",
    instagram: `${COMPANY_NAME} (@adfastones)`,
    tiktok: `${COMPANY_NAME} (@adfastones)`,
  },
} satisfies Record<Lang, unknown>;

/** The sources, in the order they are numbered on the page. */
export function profileRefs(lang: Lang): ProfileRef[] {
  const t = refText[lang];
  const social = (kind: string) => site.social.find((profile) => profile.kind === kind)?.href;
  return [
    { key: "home", by: COMPANY_NAME, title: t.home, href: "/" },
    { key: "about", by: COMPANY_NAME, title: t.about, href: "/#about" },
    { key: "faq", by: COMPANY_NAME, title: t.faq, href: "/#faq" },
    { key: "work", by: COMPANY_NAME, title: t.work, href: "/work" },
    { key: "records", by: COMPANY_NAME, title: t.records, note: t.recordsNote },
    { key: "pricing", by: COMPANY_NAME, title: t.pricing, href: "/pricing" },
    ...servicesFor(lang).map((service) => ({ key: `service-${service.slug}`, by: COMPANY_NAME, title: `${t.servicePage}: ${service.name}`, href: `/services/${service.slug}` })),
    { key: "process", by: COMPANY_NAME, title: t.process, href: "/#process" },
    { key: "privacy", by: COMPANY_NAME, title: t.privacy, href: "/privacy" },
    { key: "terms", by: COMPANY_NAME, title: t.terms, href: "/terms" },
    { key: "pdp", by: t.pdpBy, title: t.pdp, href: "https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022", note: t.pdpNote },
    { key: "instagram", by: "Instagram", title: t.instagram, href: social("instagram") },
    { key: "tiktok", by: "TikTok", title: t.tiktok, href: social("tiktok") },
  ];
}

export type ProfileSectionId = "name" | "vision" | "history" | "services" | "process" | "principles" | "projects" | "site" | "founders" | "status" | "channels" | "references";

/** Section order on the page and in the table of contents. */
export const PROFILE_SECTIONS: ProfileSectionId[] = ["name", "vision", "history", "services", "process", "principles", "projects", "site", "founders", "status", "channels", "references"];

type ProfileText = {
  title: string;
  description: string;
  eyebrow: string;
  h1em: string;
  heroLead: string;
  /** The note that says who wrote the page. */
  notice: { label: string; text: string };
  updated: string;
  accessed: string;
  toc: string;
  noteLabel: string;
  sections: Record<ProfileSectionId, string>;
  /** In any text, `{count}` becomes the public project count (content/count.ts) and `{date}` the date of the last check. */
  lead: string[];
  facts: {
    caption: string;
    standsFor: string;
    type: string;
    typeValue: string;
    founded: string;
    foundedValue: string;
    founders: string;
    base: string;
    area: string;
    areaValue: string;
    team: string;
    teamValue: string;
    languages: string;
    services: string;
    projects: string;
    projectsValue: string;
    website: string;
    email: string;
    social: string;
  };
  name: string[];
  /** The sentences around the vision and mission themselves, which live in content/vision.ts. */
  vision: { intro: string; missionIntro: string };
  history: { intro: string; events: { date: string; iso: string; text: string }[] };
  services: {
    intro: string;
    columns: { service: string; covers: string; packages: string; delivery: string; projects: string };
    covers: Record<string, string>;
    none: string;
    outro: string;
  };
  process: {
    intro: string;
    steps: { title: string; when: string; text: string }[];
    termsIntro: string;
    terms: { term: string; text: string }[];
  };
  principles: { intro: string; items: string[] };
  projects: {
    paragraphs: string[];
    columns: { project: string; type: string; stack: string; demo: string };
    main: string;
    caption: string;
    outro: string;
  };
  site: string[];
  founders: { intro: string; focus: string; bios: Record<string, string>; links: Record<string, string> };
  status: string[];
  channels: { intro: string; website: string; email: string; outro: string };
  references: { intro: string };
};

const en: ProfileText = {
  title: "Studio profile",
  description: `Reference profile of ${COMPANY_NAME}: who founded the studio, what it offers, how it works, its concept projects and the sources behind every statement.`,
  eyebrow: "Studio profile",
  h1em: "on the record.",
  heroLead: "A reference page about the studio: name, vision, history, services, working terms, projects and founders. Every statement points at a source you can open.",
  notice: {
    label: "About this page",
    text: `Written and maintained by ${COMPANY_NAME} about itself. It is the studio's own profile, not an entry in an independent encyclopedia. The numbered notes lead to the sources under References.`,
  },
  updated: "Last checked",
  accessed: "Accessed",
  toc: "Contents",
  noteLabel: "Reference",
  sections: {
    name: "Name and identity",
    vision: "Vision and mission",
    history: "History",
    services: "Services",
    process: "How it works",
    principles: "Principles",
    projects: "Concept projects",
    site: "Website and technology",
    founders: "Founders",
    status: "Current status",
    channels: "Official channels",
    references: "References",
  },
  lead: [
    `(short for ${COMPANY_EXPANSION}) is an independent digital services studio based in Bekasi, West Java, Indonesia. Its services are websites, AI chatbots, data analytics & dashboards and workflow optimization for every type of business and company, and it offers monthly care plans for what it builds.[^home]`,
    "The studio was officially founded on 22 December 2026 by Adam Mucoffa and Alfarez Prajantoro, and the two founders are its whole team.[^about][^records] It meets clients around Bekasi and Cirebon by appointment and works remotely with others, in English and Bahasa Indonesia.[^faq]",
    `${COMPANY_NAME} is a new studio and has not published client work yet. Its portfolio consists of {count} concept projects: working demos, open to anyone, built for fictional businesses.[^work][^faq]`,
  ],
  facts: {
    caption: "Key facts",
    standsFor: "Stands for",
    type: "Type",
    typeValue: "Independent digital services studio",
    founded: "Founded",
    foundedValue: "22 December 2026",
    founders: "Founders",
    base: "Based in",
    area: "Clients",
    areaValue: "Every type of business and company, in person around Bekasi and Cirebon, and remotely elsewhere",
    team: "Team",
    teamValue: "2 people",
    languages: "Languages",
    services: "Services",
    projects: "Portfolio",
    projectsValue: "{count} concept projects",
    website: "Website",
    email: "Email",
    social: "Social media",
  },
  name: [
    `ADFA is an abbreviation of ${COMPANY_EXPANSION}. The name is written in capitals: ${COMPANY_NAME}.[^home]`,
    "The logo is a keystone, the wedge-shaped stone at the top of an arch that locks the other stones in place, with a serif letter A cut into it. It is drawn in gold on dark navy, the two colours used throughout the website.[^home]",
  ],
  vision: {
    intro: "The studio states its vision in one sentence:[^about]",
    missionIntro: "Its mission has four parts:[^about]",
  },
  history: {
    intro: "The website and the first concept projects were built in the days before the official founding date, 22 December 2026. Dates follow Western Indonesia Time (WIB).[^records]",
    events: [
      {
        date: "19 December 2026",
        iso: "2026-12-19",
        text: `The studio takes the name ${COMPANY_NAME} and the keystone logo. Its website, first published the day before, becomes bilingual, and the first eight concept projects are added, starting with Sela Coffee & Roastery, Laris Board, Ops Autopilot and Tepi Kala.`,
      },
      { date: "20 December 2026", iso: "2026-12-20", text: "Six more concept projects follow, and the portfolio is narrowed to concept projects only." },
      { date: "21 December 2026", iso: "2026-12-21", text: "The studio opens its Instagram account, @adfastones." },
      {
        date: "22 December 2026",
        iso: "2026-12-22",
        text: `Official founding date of ${COMPANY_NAME}. The TikTok account @adfastones is opened, and Dulang Laras Catering joins the portfolio.`,
      },
      {
        date: "23 December 2026",
        iso: "2026-12-23",
        text: "A privacy policy is published. Sangga Wastu, a contractor's website with a scroll-driven opening scene, becomes the main project, and five more concept projects are added.",
      },
      {
        date: "24 December 2026",
        iso: "2026-12-24",
        text: "Sekar Janji, a wedding organizer's website, is added. The website moves to its own domain, adfastones.com, and the earlier addresses redirect to it.",
      },
      {
        date: "26 December 2026",
        iso: "2026-12-26",
        text: "The price list is published: three packages named Foundation, Pillar and Keystone, a start-from price for every single service, and AI Content, the videos and feed posts for a business's social media, as a fifth service. A package builder shows the total of any combination, and care after launch becomes optional with a free first month.",
      },
      {
        date: "2 January 2027",
        iso: "2027-01-02",
        text: "Social media handling is added as a sixth service: a Reel or a post every day for Instagram and TikTok, for a period of seven to ninety days chosen on a slider and paid once.",
      },
    ],
  },
  services: {
    intro: "The studio offers six project services and care after launch. The four digital services each have a published start-from price for a base scope, with upgrades priced per project; AI Content has published prices for its videos and for one, five or ten feed posts; social media handling is priced by the length of the period, from seven to ninety days. Three packages combine them: Foundation (website plus data analytics & dashboard), Pillar (adds an AI chatbot) and Keystone (adds workflow optimization). Care after launch comes as pay as you go, a monthly plan or a yearly plan.[^pricing]",
    columns: { service: "Service", covers: "What it covers", packages: "Packages", delivery: "Delivery time", projects: "Concept projects" },
    covers: {
      websites: "Company profiles, landing pages and catalogues, designed from scratch and tested on phones.",
      "ai-chatbots": "Assistants for WhatsApp or a website that answer from the client's own price list, catalogue and policies, and hand over to a person when needed.",
      "data-dashboards": "Dashboards for sales, stock and cash flow, fed by the spreadsheets and exports a business already has.",
      automation: "Scripts that run routine jobs on a schedule, such as reports, invoices, order recaps and stock alerts.",
      "promo-videos": "Videos and feed posts, made with AI from the client's own material: short vertical videos for Instagram Reels and TikTok, one at a time or three a month, and regular posts, a single image or a carousel, quoted by the number of posts.",
      "social-media": "A Reel or a post every day for Instagram and TikTok, planned in a weekly calendar the client approves, for a period of seven to ninety days; published by the studio through official access or delivered for the client to post. Direct messages are not included.",
      "care-plans": "Hosting, updates, backups and small changes after launch, paid per change, monthly or yearly.",
    },
    none: "Not applicable",
    outro: "The website lists every price. The published figures are launch prices for the studio's first ten clients, shown next to the regular price, and the price a client approves in the blueprint is the one that applies.[^pricing]",
  },
  process: {
    intro: "The studio describes its process in four steps.[^process]",
    steps: [
      { title: "Brief", when: "Day 0", text: "The client describes what is needed in a short call or a written brief." },
      { title: "Blueprint", when: "Day 1–2", text: "The studio sends one page stating what will be built, what it costs and when it ships. Work starts once the client approves it, and the price does not change after that." },
      { title: "Build", when: "From day 3", text: "A private preview link goes up early and is updated as the work lands. Feedback rounds are part of the schedule." },
      { title: "Launch and care", when: "Launch", text: "The studio deploys, connects the client's domain and hands over every account with a short guide. Errors are fixed free for sixty days after launch." },
    ],
    termsIntro: "The published terms are the same for every project.",
    terms: [
      { term: "Payment", text: "50% to start and 50% on launch, in rupiah by bank transfer for clients in Indonesia, in US dollars for clients abroad.[^faq]" },
      { term: "Third-party costs", text: "A domain, paid hosting, WhatsApp Business Platform charges and the AI usage of chatbots are billed at cost, with no markup.[^faq]" },
      { term: "Ownership", text: "Domain, hosting and data are opened in the client's name from the first day. The source code and design pass to the client with the final payment.[^faq][^terms]" },
      { term: "After launch", text: "Two revision rounds are guaranteed in every website, AI chatbot, data analytics & dashboard and workflow optimization project, and one in every AI Content video or post. Errors in the studio's work are fixed free for sixty days.[^pricing]" },
      { term: "Care plans", text: "Never required. The first month is free; after that a client pays per change, per month with no notice period, or once a year.[^faq]" },
    ],
  },
  principles: {
    intro: "The website lists six working principles.[^home]",
    items: [
      "The price is agreed first, in writing, together with the scope and the date.",
      "Clients talk directly to the two founders who do the work, with no account managers in between.",
      "The domain, hosting and data sit in the client's own accounts from day one, and the source code becomes the client's once the project is paid.",
      "Limits are stated openly: a chatbot that does not know says so, and a deadline at risk is reported early.",
      "Every build is checked for speed on a phone before the client sees a preview.",
      "The studio works, writes and builds in English and Bahasa Indonesia.",
    ],
  },
  projects: {
    paragraphs: [
      "Because the studio is new, its portfolio shows concept projects in place of client work: complete, working products built for fictional businesses. Each one carries a “Concept project” label on the website and can be opened and tried by anyone.[^work][^faq]",
      "The portfolio currently holds {count} projects. The main project is Sangga Wastu, a website for a design and build contractor whose opening scene turns a working drawing into a finished house as the visitor scrolls.[^work]",
    ],
    columns: { project: "Project", type: "Type", stack: "Built with", demo: "Demo" },
    main: "Main project",
    caption: "Concept projects, in the order shown on the website",
    outro: "The business names, people and figures inside these demos are invented for the demonstration.",
  },
  site: [
    "The concept projects are written in TypeScript, most of them with Next.js and the rest with React. Scroll-driven scenes use three.js or WebGL, and the AI features use language, vision and speech models served by Groq.[^work]",
    "The studio's own website was designed and built in-house and is hosted on Vercel. It is available in English and Indonesian. It sets no advertising pixels and no tracking cookies; visits are counted by the site itself, without cookies, and those figures are deleted after 400 days.[^home][^privacy]",
    "The website has a built-in assistant, the Quartermaster, which answers questions about the services using an AI model run by Groq. Conversations are kept for 90 days and then deleted. Project briefs are sent from the visitor's browser through Web3Forms to the studio's inboxes, and a copy is kept in the studio's own database so that a brief is not lost when an email fails.[^privacy]",
    "The privacy policy refers to Indonesia's Personal Data Protection Law (Law No. 27 of 2022), under which visitors can ask to see, correct or delete their data.[^privacy][^pdp]",
  ],
  founders: {
    intro: "The studio has two founders.[^about]",
    focus: "Focus",
    bios: {
      adam: "Builds the studio's websites, dashboards, chatbots and automations, from the first screen to the server behind it. Background in computer science and computer engineering.",
      alfarez: "Background in industrial engineering, and a data analyst by trade. Finds the businesses the studio works with, shapes each offer around their numbers and looks after the launch.",
    },
    links: { adam: "Personal website", alfarez: "Personal website" },
  },
  status: [
    "As of {date} the website lists no client projects, testimonials, awards or press coverage. The studio says so itself: its FAQ explains that it shows concept projects in place of client references because it is new.[^faq]",
    "This page is updated when that changes.",
  ],
  channels: {
    intro: "The studio's official channels are listed below.[^home][^instagram][^tiktok]",
    website: "Website",
    email: "Email",
    outro: "New projects start with a brief sent through the form on the website.",
  },
  references: { intro: "All sources are first-party unless stated otherwise: pages of the studio website, its social profiles and its own records." },
};

const id: ProfileText = {
  title: "Profil studio",
  description: `Profil rujukan ${COMPANY_NAME}: siapa pendirinya, apa layanannya, bagaimana cara kerjanya, proyek konsepnya, dan sumber di balik setiap pernyataan.`,
  eyebrow: "Profil studio",
  h1em: "sesuai catatan.",
  heroLead: "Halaman rujukan tentang studio ini: nama, visi, sejarah, layanan, ketentuan kerja, proyek, dan pendiri. Setiap pernyataan menunjuk ke sumber yang bisa Anda buka.",
  notice: {
    label: "Tentang halaman ini",
    text: `Ditulis dan dikelola oleh ${COMPANY_NAME} tentang dirinya sendiri. Ini profil milik studio, bukan entri di ensiklopedia independen. Catatan bernomor mengarah ke sumber di bagian Referensi.`,
  },
  updated: "Terakhir dicek",
  accessed: "Diakses",
  toc: "Daftar isi",
  noteLabel: "Referensi",
  sections: {
    name: "Nama dan identitas",
    vision: "Visi dan misi",
    history: "Sejarah",
    services: "Layanan",
    process: "Cara kerja",
    principles: "Prinsip",
    projects: "Proyek konsep",
    site: "Situs dan teknologi",
    founders: "Pendiri",
    status: "Status saat ini",
    channels: "Kanal resmi",
    references: "Referensi",
  },
  lead: [
    `(singkatan dari ${COMPANY_EXPANSION}) adalah studio layanan digital independen yang berbasis di Bekasi, Jawa Barat, Indonesia. Studio ini mengerjakan website, chatbot AI, data analytics & dashboard, dan workflow optimization untuk semua jenis bisnis dan perusahaan, serta menyediakan paket perawatan bulanan untuk hasil kerjanya.[^home]`,
    "Studio ini resmi didirikan pada 22 Desember 2026 oleh Adam Mucoffa dan Alfarez Prajantoro, dan kedua pendiri itu adalah seluruh timnya.[^about][^records] Klien di sekitar Bekasi dan Cirebon dapat ditemui dengan janji, sedangkan klien lain dilayani secara remote, dalam Bahasa Indonesia dan Inggris.[^faq]",
    `${COMPANY_NAME} adalah studio baru dan belum memublikasikan karya klien. Portofolionya berisi {count} proyek konsep: demo yang benar-benar berjalan, bisa dibuka siapa saja, dan dibuat untuk bisnis fiktif.[^work][^faq]`,
  ],
  facts: {
    caption: "Fakta singkat",
    standsFor: "Kepanjangan",
    type: "Jenis",
    typeValue: "Studio layanan digital independen",
    founded: "Didirikan",
    foundedValue: "22 Desember 2026",
    founders: "Pendiri",
    base: "Berbasis di",
    area: "Klien",
    areaValue: "Semua jenis bisnis dan perusahaan, langsung di sekitar Bekasi dan Cirebon, dan remote di tempat lain",
    team: "Tim",
    teamValue: "2 orang",
    languages: "Bahasa",
    services: "Layanan",
    projects: "Portofolio",
    projectsValue: "{count} proyek konsep",
    website: "Situs",
    email: "Email",
    social: "Media sosial",
  },
  name: [
    `ADFA adalah singkatan dari ${COMPANY_EXPANSION}. Namanya ditulis dengan huruf kapital: ${COMPANY_NAME}.[^home]`,
    "Logonya berupa keystone, yaitu batu kunci berbentuk baji di puncak lengkungan yang mengunci batu-batu lain, dengan huruf A bergaya serif yang dipotong di dalamnya. Logo ini digambar dengan warna emas di atas biru navy gelap, dua warna yang dipakai di seluruh situs.[^home]",
  ],
  vision: {
    intro: "Studio ini merumuskan visinya dalam satu kalimat:[^about]",
    missionIntro: "Misinya terdiri dari empat bagian:[^about]",
  },
  history: {
    intro: "Situs dan proyek konsep pertama dibangun pada hari-hari sebelum tanggal resmi pendirian, 22 Desember 2026. Tanggal mengikuti Waktu Indonesia Barat (WIB).[^records]",
    events: [
      {
        date: "19 Desember 2026",
        iso: "2026-12-19",
        text: `Studio memakai nama ${COMPANY_NAME} dan logo keystone. Situsnya, yang pertama tayang sehari sebelumnya, menjadi dua bahasa, dan delapan proyek konsep pertama ditambahkan, dimulai dari Sela Coffee & Roastery, Laris Board, Ops Autopilot, dan Tepi Kala.`,
      },
      { date: "20 Desember 2026", iso: "2026-12-20", text: "Enam proyek konsep berikutnya menyusul, dan portofolio dikhususkan untuk proyek konsep." },
      { date: "21 Desember 2026", iso: "2026-12-21", text: "Studio membuka akun Instagram, @adfastones." },
      {
        date: "22 Desember 2026",
        iso: "2026-12-22",
        text: `Tanggal resmi pendirian ${COMPANY_NAME}. Akun TikTok @adfastones dibuka, dan Dulang Laras Catering masuk ke portofolio.`,
      },
      {
        date: "23 Desember 2026",
        iso: "2026-12-23",
        text: "Kebijakan privasi diterbitkan. Sangga Wastu, website kontraktor dengan adegan pembuka yang bergerak mengikuti scroll, menjadi proyek utama, dan lima proyek konsep lain ditambahkan.",
      },
      {
        date: "24 Desember 2026",
        iso: "2026-12-24",
        text: "Sekar Janji, website wedding organizer, ditambahkan. Situs pindah ke domain sendiri, adfastones.com, dan alamat-alamat sebelumnya dialihkan ke sana.",
      },
      {
        date: "26 Desember 2026",
        iso: "2026-12-26",
        text: "Daftar harga diterbitkan: tiga paket bernama Foundation, Pillar, dan Keystone, harga mulai dari untuk setiap layanan satuan, dan AI Content, yaitu video dan postingan feed untuk bisnis, sebagai layanan kelima. Penyusun paket menampilkan total dari kombinasi apa pun, dan perawatan setelah launch menjadi opsional dengan bulan pertama gratis.",
      },
      {
        date: "2 Januari 2027",
        iso: "2027-01-02",
        text: "Social media handling ditambahkan sebagai layanan keenam: satu Reels atau postingan setiap hari untuk Instagram dan TikTok, untuk periode tujuh sampai sembilan puluh hari yang dipilih lewat slider dan dibayar sekali.",
      },
    ],
  },
  services: {
    intro: "Studio ini menawarkan enam layanan proyek dan perawatan setelah launch. Empat layanan digital masing-masing punya harga mulai dari yang tertera untuk scope dasar, dengan upgrade yang dihitung per proyek; AI Content punya harga tertera untuk videonya dan untuk satu, lima, atau sepuluh postingan feed; social media handling dihitung dari lamanya periode, tujuh sampai sembilan puluh hari. Tiga paket menggabungkannya: Foundation (website plus data analytics & dashboard), Pillar (ditambah chatbot AI), dan Keystone (ditambah workflow optimization). Perawatan setelah launch tersedia tanpa langganan, bulanan, atau tahunan.[^pricing]",
    columns: { service: "Layanan", covers: "Cakupan", packages: "Paket", delivery: "Waktu pengerjaan", projects: "Proyek konsep" },
    covers: {
      websites: "Company profile, landing page, dan katalog yang didesain dari nol dan diuji di HP.",
      "ai-chatbots": "Asisten untuk WhatsApp atau website yang menjawab dari daftar harga, katalog, dan kebijakan milik klien, lalu mengalihkan ke manusia saat diperlukan.",
      "data-dashboards": "Dashboard penjualan, stok, dan arus kas yang diisi dari spreadsheet dan ekspor data yang sudah dimiliki bisnis.",
      automation: "Skrip yang menjalankan pekerjaan rutin sesuai jadwal, seperti laporan, invoice, rekap order, dan peringatan stok.",
      "promo-videos": "Video dan postingan feed, dibuat dengan AI dari bahan milik klien: video vertikal pendek untuk Instagram Reels dan TikTok, satu per satu atau tiga per bulan, dan postingan biasa, satu gambar atau carousel, yang dihitung dari jumlah postingannya.",
      "social-media": "Satu Reels atau postingan setiap hari untuk Instagram dan TikTok, direncanakan dalam kalender mingguan yang disetujui klien, untuk periode tujuh sampai sembilan puluh hari; diunggah studio lewat akses resmi atau diserahkan untuk diunggah klien sendiri. Pesan langsung (DM) tidak termasuk.",
      "care-plans": "Hosting, update, backup, dan perubahan kecil setelah launch, dibayar per perubahan, bulanan, atau tahunan.",
    },
    none: "Tidak berlaku",
    outro: "Situs mencantumkan semua harganya. Angka yang dipublikasikan adalah harga launching untuk sepuluh klien pertama studio, ditampilkan di samping harga normalnya, dan harga yang disetujui klien di blueprint adalah yang berlaku.[^pricing]",
  },
  process: {
    intro: "Studio menjelaskan prosesnya dalam empat langkah.[^process]",
    steps: [
      { title: "Brief", when: "Hari 0", text: "Klien menceritakan kebutuhannya lewat telepon singkat atau brief tertulis." },
      { title: "Blueprint", when: "Hari 1–2", text: "Studio mengirim satu halaman berisi apa yang dibangun, berapa biayanya, dan kapan selesai. Pekerjaan dimulai setelah klien setuju, dan sejak itu harganya tidak berubah." },
      { title: "Build", when: "Mulai hari 3", text: "Link preview pribadi tersedia sejak awal dan terus diperbarui seiring pekerjaan. Putaran feedback sudah masuk jadwal." },
      { title: "Launch dan perawatan", when: "Launch", text: "Studio melakukan deploy, menyambungkan domain klien, dan menyerahkan semua akun beserta panduan singkat. Kesalahan diperbaiki gratis selama enam puluh hari setelah launch." },
    ],
    termsIntro: "Ketentuan yang dipublikasikan berlaku sama untuk semua proyek.",
    terms: [
      { term: "Pembayaran", text: "50% di awal dan 50% saat launch, dalam rupiah lewat transfer bank untuk klien di Indonesia, dalam dolar AS untuk klien di luar negeri.[^faq]" },
      { term: "Biaya pihak ketiga", text: "Domain, hosting berbayar, biaya WhatsApp Business Platform, dan pemakaian AI untuk chatbot ditagih sesuai biaya asli, tanpa markup.[^faq]" },
      { term: "Kepemilikan", text: "Domain, hosting, dan data dibuka atas nama klien sejak hari pertama. Source code dan desain beralih ke klien saat pelunasan.[^faq][^terms]" },
      { term: "Setelah launch", text: "Dua putaran revisi dijamin di setiap proyek website, chatbot AI, data analytics & dashboard, dan workflow optimization, dan satu putaran di setiap video dan postingan AI Content. Kesalahan dari pekerjaan studio diperbaiki gratis selama enam puluh hari.[^pricing]" },
      { term: "Paket perawatan", text: "Tidak pernah wajib. Bulan pertama gratis; setelah itu klien membayar per perubahan, per bulan tanpa masa pemberitahuan, atau sekali setahun.[^faq]" },
    ],
  },
  principles: {
    intro: "Situs mencantumkan enam prinsip kerja.[^home]",
    items: [
      "Harga disepakati lebih dulu secara tertulis, bersama scope dan tanggalnya.",
      "Klien berbicara langsung dengan dua pendiri yang mengerjakannya, tanpa account manager di tengah.",
      "Domain, hosting, dan data ada di akun klien sendiri sejak hari pertama, dan source code menjadi milik klien begitu proyek lunas.",
      "Batasan disampaikan terbuka: chatbot yang tidak tahu akan bilang tidak tahu, dan deadline yang terancam dikabarkan lebih awal.",
      "Setiap build dicek kecepatannya di HP sebelum klien melihat preview.",
      "Studio bekerja, menulis, dan membangun dalam Bahasa Indonesia dan Inggris.",
    ],
  },
  projects: {
    paragraphs: [
      "Karena studio ini baru, portofolionya menampilkan proyek konsep sebagai pengganti karya klien: produk utuh yang benar-benar berjalan, dibuat untuk bisnis fiktif. Di situs, setiap proyek diberi label “Proyek konsep” dan bisa dibuka serta dicoba siapa saja.[^work][^faq]",
      "Saat ini jumlahnya {count} proyek. Proyek utamanya adalah Sangga Wastu, website kontraktor design & build yang adegan pembukanya mengubah gambar kerja menjadi rumah jadi selama pengunjung melakukan scroll.[^work]",
    ],
    columns: { project: "Proyek", type: "Jenis", stack: "Dibuat dengan", demo: "Demo" },
    main: "Proyek utama",
    caption: "Proyek konsep, sesuai urutan di situs",
    outro: "Nama bisnis, orang, dan angka di dalam demo-demo ini dibuat khusus untuk keperluan demonstrasi.",
  },
  site: [
    "Proyek-proyek konsep ditulis dengan TypeScript, sebagian besar memakai Next.js dan sisanya React. Adegan yang bergerak mengikuti scroll memakai three.js atau WebGL, sedangkan fitur AI memakai model bahasa, visual, dan suara yang dijalankan Groq.[^work]",
    "Situs studio sendiri didesain dan dibangun secara mandiri, dengan hosting di Vercel. Situs ini tersedia dalam Bahasa Indonesia dan Inggris, tanpa pixel iklan dan tanpa cookie pelacak; kunjungan dihitung oleh situs ini sendiri tanpa cookie, dan angkanya dihapus setelah 400 hari.[^home][^privacy]",
    "Situs memiliki asisten bawaan bernama Quartermaster yang menjawab pertanyaan seputar layanan dengan model AI yang dijalankan Groq. Percakapannya disimpan 90 hari lalu dihapus. Brief proyek dikirim dari browser pengunjung lewat Web3Forms ke inbox studio, dan salinannya disimpan di database studio sendiri supaya brief tidak hilang saat email gagal.[^privacy]",
    "Kebijakan privasinya merujuk pada Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022), yang memberi pengunjung hak untuk melihat, memperbaiki, atau menghapus datanya.[^privacy][^pdp]",
  ],
  founders: {
    intro: "Studio ini memiliki dua pendiri.[^about]",
    focus: "Fokus",
    bios: {
      adam: "Membangun website, dashboard, chatbot, dan otomasi studio, dari layar pertama sampai server di belakangnya. Berlatar belakang Computer Science dan Computer Engineering.",
      alfarez: "Berlatar belakang Teknik Industri dan berpengalaman sebagai data analyst. Mencari bisnis yang akan dilayani studio, menyusun setiap penawaran dari angka mereka, dan mengawal launch.",
    },
    links: { adam: "Situs pribadi", alfarez: "Situs pribadi" },
  },
  status: [
    "Per {date}, situs tidak mencantumkan proyek klien, testimoni, penghargaan, maupun liputan media. Studio menyatakannya sendiri: FAQ menjelaskan bahwa yang ditampilkan adalah proyek konsep, bukan referensi klien, karena studio ini masih baru.[^faq]",
    "Halaman ini diperbarui saat hal itu berubah.",
  ],
  channels: {
    intro: "Kanal resmi studio tercantum di bawah ini.[^home][^instagram][^tiktok]",
    website: "Situs",
    email: "Email",
    outro: "Proyek baru dimulai dari brief yang dikirim lewat formulir di situs.",
  },
  references: { intro: "Semua sumber berasal dari pihak studio sendiri kecuali disebut lain: halaman situs studio, profil media sosialnya, dan catatannya sendiri." },
};

const text: Record<Lang, ProfileText> = { en, id };

export function profileFor(lang: Lang): ProfileText {
  return text[lang];
}

/** Every `[^key]` used in a profile text, for checking them against the reference list. */
export function citedKeys(lang: Lang): string[] {
  return [...JSON.stringify(text[lang]).matchAll(/\[\^([a-z0-9-]+)\]/g)].map((match) => match[1]!);
}
