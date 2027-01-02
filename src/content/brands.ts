import type { Faq } from "./faq.ts";
import { COMPANY_EXPANSION, COMPANY_NAME } from "./site.ts";

/**
 * The other brands of the ADFA group. Each gets one page here that says what it is and links its official
 * accounts, which is also how search engines find those. A brand with a website of its own has it in `site`,
 * and the page then leads there first.
 */
type Lang = "en" | "id";

export type BrandSlug = "adfa-letters" | "adfa-main-capital";

export type BrandAccount = { kind: "x" | "instagram"; label: string; handle: string; href: string };

type BrandText = {
  /** The page title, shown in search results. At most 62 characters. */
  title: string;
  /** At most 158 characters. */
  description: string;
  /** What the brand is, in a few words. Used in the footer, the search and next to the name. */
  short: string;
  h1em: string;
  lead: string;
  aboutTitle: string;
  about: string[];
  faqs: Faq[];
};

export type Brand = { slug: BrandSlug; name: string; accounts: BrandAccount[]; site?: Record<Lang, string>; en: BrandText; id: BrandText };

const accounts = (handle: string): BrandAccount[] => [
  { kind: "instagram", label: "Instagram", handle: `@${handle}`, href: `https://www.instagram.com/${handle}/` },
  { kind: "x", label: "X", handle: `@${handle}`, href: `https://x.com/${handle}` },
];

export const brands: Brand[] = [
  {
    slug: "adfa-main-capital",
    name: "ADFA Main Capital",
    accounts: accounts("adfamaincapital"),
    en: {
      title: "ADFA Main Capital, the parent brand of the ADFA group",
      description: `ADFA Main Capital is the pillar behind every ADFA brand, including ${COMPANY_NAME} and ADFA Letters. Meet the founders and find the official Instagram and X.`,
      short: "Parent brand of the ADFA group",
      h1em: "the pillar behind every ADFA brand.",
      lead: "We build and grow our own brands from the ground up, and give each of them the same foundation.",
      aboutTitle: "One foundation, several brands",
      about: [
        "ADFA Main Capital is the parent brand of the ADFA group. It gives each brand the same start: clear direction, careful design and technology that does real work.",
        `The first is ${COMPANY_NAME}, a digital studio for websites, AI chatbots, data analytics & dashboards, workflow optimization and AI content. The second is ADFA Letters, an ebook house.`,
        "Adam Mucoffa and Alfarez Prajantoro founded the group and run it together.",
      ],
      faqs: [
        { q: "What is ADFA Main Capital?", a: `The parent brand of the ADFA group, founded by Adam Mucoffa and Alfarez Prajantoro. Its brands are ${COMPANY_NAME} and ADFA Letters.` },
        { q: "Is ADFA Main Capital an investment company?", a: "No. We work only on our own brands. We do not raise or manage outside funds, and we never ask anyone to invest or send money." },
        { q: "Which accounts are official?", a: "Only @adfamaincapital on Instagram and X, both linked on this page." },
      ],
    },
    id: {
      title: "ADFA Main Capital, brand induk grup ADFA",
      description: `ADFA Main Capital adalah pilar di balik semua brand ADFA, termasuk ${COMPANY_NAME} dan ADFA Letters. Kenali pendirinya, serta akun Instagram dan X resminya.`,
      short: "Brand induk grup ADFA",
      h1em: "pilar di balik semua brand ADFA.",
      lead: "Kami membangun dan membesarkan brand kami sendiri dari nol, dengan fondasi yang sama untuk semuanya.",
      aboutTitle: "Satu fondasi, beberapa brand",
      about: [
        "ADFA Main Capital adalah brand induk grup ADFA. Setiap brand mendapat bekal yang sama: arah yang jelas, desain yang rapi, dan teknologi yang benar-benar bekerja.",
        `Yang pertama ${COMPANY_NAME}, studio digital untuk website, chatbot AI, data analytics & dashboard, workflow optimization, dan AI Content. Yang kedua ADFA Letters, rumah ebook.`,
        "Grup ini didirikan dan dijalankan bersama oleh Adam Mucoffa dan Alfarez Prajantoro.",
      ],
      faqs: [
        { q: "Apa itu ADFA Main Capital?", a: `Brand induk grup ADFA, didirikan oleh Adam Mucoffa dan Alfarez Prajantoro. Brand di dalamnya adalah ${COMPANY_NAME} dan ADFA Letters.` },
        { q: "Apakah ADFA Main Capital perusahaan investasi?", a: "Bukan. Kami hanya mengerjakan brand milik sendiri. Kami tidak menghimpun atau mengelola dana dari luar, dan tidak pernah meminta siapa pun berinvestasi atau mengirim uang." },
        { q: "Akun mana yang resmi?", a: "Hanya @adfamaincapital di Instagram dan X, keduanya tertaut di halaman ini." },
      ],
    },
  },
  {
    slug: "adfa-letters",
    name: "ADFA Letters",
    accounts: accounts("adfaletters"),
    site: { en: "https://letters.adfastones.com", id: "https://letters.adfastones.com/id" },
    en: {
      title: "ADFA Letters, the ebook house of the ADFA group",
      description: "ADFA Letters is the ebook house of the ADFA group. Read thirteen classics for free, or our own short books: Afloat and Zigzag.",
      short: "Ebook house of the ADFA group",
      h1em: "ideas worth keeping, put into words.",
      lead: "The ebook house of the ADFA group. Thirteen classics are free to read on its site, next to our own first books, Afloat and Zigzag.",
      aboutTitle: "Written down properly",
      about: [
        "We believe a good idea deserves to be written down properly: clear words, careful design and pages people want to finish.",
        "The library opened with thirteen classics whose copyright has ended, from Marcus Aurelius to Kartini. Read them in the browser or take the EPUB and PDF, all free. Three of them are in Indonesian too.",
        "Our own books are short and illustrated, 33 pages each. Afloat is about money, Zigzag is about staying consistent, and one purchase includes both English and Indonesian.",
        `ADFA Letters is part of ADFA Main Capital, alongside the digital studio ${COMPANY_NAME}. All three are founded by Adam Mucoffa and Alfarez Prajantoro.`,
      ],
      faqs: [
        { q: "What is ADFA Letters?", a: "An ebook house from Indonesia, founded by Adam Mucoffa and Alfarez Prajantoro as part of the ADFA group." },
        { q: "Where can I read the ebooks?", a: "At letters.adfastones.com. Thirteen classics are free there. Our own books, Afloat and Zigzag, are sold there too. For now you pay with an Indonesian bank or e-wallet app, and you can leave your email on the site to hear when card payment opens." },
        { q: "Is it related to the Australian Defence Force Academy?", a: `No. Our ADFA stands for ${COMPANY_EXPANSION}. We have no connection with the academy or its letters of offer.` },
      ],
    },
    id: {
      title: "ADFA Letters, rumah ebook dari grup ADFA",
      description: "ADFA Letters adalah rumah ebook dari grup ADFA. Baca tiga belas buku klasik gratis, atau buku pendek tulisan kami: Arus dan Zigzag.",
      short: "Rumah ebook grup ADFA",
      h1em: "ide yang layak disimpan, jadi tulisan.",
      lead: "Rumah ebook dari grup ADFA. Tiga belas buku klasik bisa dibaca gratis di situsnya, bersama buku pertama tulisan kami, Arus dan Zigzag.",
      aboutTitle: "Ditulis dengan sungguh-sungguh",
      about: [
        "Ide yang bagus layak ditulis dengan baik: kata yang jelas, desain yang rapi, dan halaman yang ingin dibaca sampai selesai.",
        "Perpustakaannya dibuka dengan tiga belas buku klasik yang hak ciptanya sudah habis, dari Marcus Aurelius sampai Kartini. Bisa dibaca di browser atau diunduh sebagai EPUB dan PDF, semuanya gratis. Tiga di antaranya juga dalam bahasa Indonesia.",
        "Buku tulisan kami pendek dan bergambar, masing-masing 33 halaman. Arus tentang uang, Zigzag tentang konsisten, dan sekali beli dapat bahasa Indonesia dan Inggris.",
        `ADFA Letters adalah bagian dari ADFA Main Capital, bersama studio digital ${COMPANY_NAME}. Ketiganya didirikan oleh Adam Mucoffa dan Alfarez Prajantoro.`,
      ],
      faqs: [
        { q: "Apa itu ADFA Letters?", a: "Rumah ebook dari Indonesia, didirikan oleh Adam Mucoffa dan Alfarez Prajantoro sebagai bagian dari grup ADFA." },
        { q: "Di mana ebooknya bisa dibaca?", a: "Di letters.adfastones.com. Ada tiga belas buku klasik gratis di sana. Buku tulisan kami, Arus dan Zigzag, dijual di situs yang sama dan bisa dibayar pakai QRIS." },
        { q: "Apakah ada hubungannya dengan Australian Defence Force Academy?", a: `Tidak ada. ADFA kami singkatan dari ${COMPANY_EXPANSION}, dan tidak terkait dengan akademi tersebut.` },
      ],
    },
  },
];

/** The last time the texts above were checked, as an ISO date. */
export const BRANDS_UPDATED = "2026-12-29";

export const brandPath = (slug: BrandSlug) => `/${slug}`;

export function getBrand(slug: BrandSlug): Brand {
  return brands.find((brand) => brand.slug === slug)!;
}
