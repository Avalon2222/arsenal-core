import { CARE, FIX_DAYS, flat, POSTS, REVISIONS, SINGLE, SOCIAL, SOCIAL_DAYS, SOCIAL_TERMS, VIDEO, VIDEO_SECONDS } from "./pricing.ts";
import type { Price } from "./pricing.ts";
import { alwaysIncludedId, servicesId } from "./services.id.ts";

export type Package = {
  /** Stable id, the same in both languages: "base" for a project service, "one"/"monthly" for videos, "posts-1"/"posts-5"/"posts-10" for feed posts, "payg"/"monthly"/"yearly" for care. */
  id: string;
  /** Small label above the name: "Start from", "Per video", "No subscription"... */
  label: string;
  name: string;
  /** Delivery time for projects, response time for care plans. */
  meta: string;
  bestFor: string;
  features: string[];
  featured?: boolean;
  /** The published price. Left out when the package is free (pay as you go). */
  price?: Price;
  /** How often the price is paid. */
  period: "once" | "month" | "year";
  /** A short line under the price: "first month free", "from {perChange} per change" (see fillAmounts). */
  priceNote?: string;
};

export type Service = {
  slug: string;
  number: string;
  name: string;
  shortName: string;
  icon: "browser" | "chat" | "chart" | "flow" | "shield" | "play" | "calendar";
  headline: { lead: string; em: string };
  tagline: string;
  summary: string;
  /** One-line Indonesian summary used by the assistant when a visitor writes in Indonesian. */
  summaryId: string;
  /** project: paid once per project; unit: paid per video; plan: paid once for a chosen number of days; monthly: care after launch. */
  billing: "project" | "unit" | "plan" | "monthly";
  timeline: string;
  deliverables: { title: string; text: string }[];
  fit: string[];
  /** One base package for a project service; the options for videos and care. */
  packages: Package[];
  /** Things often added on top of the base package, each priced in the blueprint. */
  upgrades: string[];
  faqs: { q: string; a: string }[];
  /** Slugs from content/work.ts that show this service in practice. */
  work: string[];
};

export const services: Service[] = [
  {
    slug: "websites",
    number: "01",
    name: "Websites & landing pages",
    shortName: "Websites",
    icon: "browser",
    headline: { lead: "A website that works", em: "as hard as you do." },
    tagline: "Fast, clear and built to turn visitors into enquiries.",
    summary:
      "Company profiles, landing pages and catalogues designed from scratch, tested on real phones and live in days. No page builders, and no template you will spot on ten competitors.",
    summaryId: "Website company profile, landing page, dan katalog yang cepat, rapi di HP, dan tayang dalam hitungan hari.",
    billing: "project",
    timeline: "3 days to 3 weeks",
    deliverables: [
      {
        title: "Design made for you",
        text: "A layout, type and colour system built around your brand, not a theme with your logo dropped in.",
      },
      {
        title: "Mobile first",
        text: "Most of your visitors arrive on a phone. Every page is checked from 360 px wide up to a desktop monitor.",
      },
      {
        title: "Speed you can measure",
        text: "Optimised images, self-hosted fonts and lean code. We aim for a Lighthouse score above 90 on mobile and show you the report.",
      },
      {
        title: "Found on Google",
        text: "Clean titles and descriptions, a sitemap, social preview images and Search Console set up in your name.",
      },
      {
        title: "Enquiries that reach you",
        text: "WhatsApp buttons and contact forms wired to the channel you actually check.",
      },
      {
        title: "Yours to keep",
        text: "Domain, hosting and code sit in your accounts. You get a short guide and a walkthrough call at handover.",
      },
    ],
    fit: [
      "You send customers to an Instagram bio or a marketplace page and want a home of your own.",
      "Your current site is slow, dated or impossible to update.",
      "You are launching a product, a branch or a campaign and need a page live this week.",
    ],
    packages: [
      {
        id: "base",
        label: "Start from",
        name: "Landing page",
        meta: "3–5 working days",
        bestFor: "One page that sells one thing well, live this week.",
        price: SINGLE.websites,
        period: "once",
        features: [
          "One page with up to 6 sections",
          "Custom design and copy polish",
          "WhatsApp button and contact form",
          "SEO basics and social preview image",
          "Domain and hosting set up in your name",
          `${REVISIONS.included} revision rounds, guaranteed`,
          `${FIX_DAYS} days of free fixes after launch`,
        ],
      },
    ],
    upgrades: ["More pages: a full company profile of up to 6 pages", "Blog or catalogue with up to 20 items", "English and Bahasa Indonesia", "Content you can edit yourself", "Booking, payment links or maps", "Search Console and Business Profile set up"],
    faqs: [
      {
        q: "Do you use WordPress or a page builder?",
        a: "No. We write the site with a modern web framework, so it stays fast and has no plugins to patch every month. If you want to edit content yourself, a simple editor is one of the upgrades.",
      },
      {
        q: "Can you write the text for us?",
        a: "We polish and structure whatever you give us in every package. If you are starting from nothing, we interview you for half an hour and draft it. You approve every word before it goes live.",
      },
      {
        q: "What about the domain and hosting?",
        a: "We register or connect the domain in your name and deploy to hosting that suits the site and whose terms allow business use. Hosting a small site costs little, and you see the figure before you commit: it is billed at cost, with no markup.",
      },
      {
        q: "Can you rebuild our existing site?",
        a: "Yes. We move the content worth keeping, set up redirects so Google does not lose your pages, and retire the old one.",
      },
    ],
    work: ["sangga-wastu", "adfa-kos", "dwara-properti"],
  },
  {
    slug: "ai-chatbots",
    number: "02",
    name: "AI chatbots",
    shortName: "Chatbots",
    icon: "chat",
    headline: { lead: "An assistant that answers", em: "while you sleep." },
    tagline: "On WhatsApp or your website, in your voice, from your own information.",
    summary:
      "A chatbot trained on your price list, catalogue and policies. It answers the questions you get forty times a day, collects orders and leads, and hands the conversation to you when a human is needed.",
    summaryId:
      "Chatbot AI untuk WhatsApp atau website yang menjawab dari daftar harga, katalog, dan FAQ bisnis Anda, lalu mencatat order dan lead.",
    billing: "project",
    timeline: "4 days to 4 weeks",
    deliverables: [
      {
        title: "Grounded in your content",
        text: "It answers from your FAQ, price list and documents. When the answer is not there, it says so and offers a human. No invented prices.",
      },
      {
        title: "WhatsApp and web",
        text: "A widget on your website, a WhatsApp Business number, or both, sharing one brain.",
      },
      {
        title: "Orders and leads captured",
        text: "Names, needs and order details land in a Google Sheet or your inbox, ready to follow up.",
      },
      {
        title: "Human handoff",
        text: "Complaints, negotiations and anything sensitive are passed to you along with the conversation so far.",
      },
      {
        title: "Two languages",
        text: "Replies in Bahasa Indonesia or English, matching whoever is asking.",
      },
      {
        title: "Tuned after launch",
        text: "We read real transcripts during the tuning period and fix the answers that missed.",
      },
    ],
    fit: [
      "Your team answers the same questions about price, stock and opening hours all day.",
      "Enquiries arrive at night and are cold by morning.",
      "You want to take orders or bookings without hiring another admin.",
    ],
    packages: [
      {
        id: "base",
        label: "Start from",
        name: "Website assistant",
        meta: "4–6 working days",
        bestFor: "Your FAQ answered on your site, day and night.",
        price: SINGLE["ai-chatbots"],
        period: "once",
        features: [
          "Chat widget for your website",
          "Trained on up to 50 questions or pages",
          "Your tone of voice and brand colours",
          "Fallback to your contact channel",
          "Bahasa Indonesia and English",
          `${REVISIONS.included} revision rounds, guaranteed`,
          `${FIX_DAYS} days of tuning and free fixes`,
        ],
      },
    ],
    upgrades: ["WhatsApp Business number sharing the same brain", "Lead and order capture to Google Sheets", "Human handoff with notifications", "Live data: stock, order status, bookings", "Multi-step flows: quotes, bookings, reorders", "Extra channel: Telegram or Discord"],
    faqs: [
      {
        q: "Will it make things up?",
        a: "It is built not to. Answers come from content you approve, and the assistant is instructed to say it does not know rather than guess. The one on this site works the same way: ask it something we never wrote down.",
      },
      {
        q: "What does it cost to run each month?",
        a: "Two usage costs sit outside our fee: the AI model and, for WhatsApp, Meta's message charges. We estimate both in your blueprint before you commit, and both are billed at cost with no markup.",
      },
      {
        q: "Do I need a new WhatsApp number?",
        a: "WhatsApp automation runs on Meta's WhatsApp Business Platform. Depending on your setup that means a dedicated number or connecting the one you already use. We check which applies and handle the registration with you.",
      },
      {
        q: "What happens when it cannot answer?",
        a: "It tells the customer plainly and offers your contact channel. With the WhatsApp upgrade it also notifies you with the transcript so you can step in.",
      },
    ],
    work: ["tepi-kala", "sigap-wa", "telusur"],
  },
  {
    slug: "data-dashboards",
    number: "03",
    name: "Data analytics & dashboard",
    shortName: "Data analytics & dashboard",
    icon: "chart",
    headline: { lead: "Your numbers on one screen,", em: "always current." },
    tagline: "Sales, stock and cash flow, without anyone opening Excel.",
    summary:
      "We connect the spreadsheets and exports you already have, clean them up, and turn them into a dashboard you can read on your phone before the shop opens.",
    summaryId: "Analisis dan dashboard penjualan, stok, dan keuangan dari Excel atau Google Sheets yang ter-update otomatis.",
    billing: "project",
    timeline: "4 days to 4 weeks",
    deliverables: [
      {
        title: "Works with what you have",
        text: "Excel, Google Sheets, POS and marketplace exports, or a database. Your team keeps recording things the way they do now.",
      },
      {
        title: "Clean data in, clear charts out",
        text: "A clean-up step catches typos, duplicates and missing dates before they bend a chart.",
      },
      {
        title: "The numbers that matter",
        text: "Revenue, margin, best sellers, slow stock and trends, chosen with you rather than every chart we could draw.",
      },
      {
        title: "Refreshes itself",
        text: "Updates on a schedule, so Monday's meeting starts with Monday's numbers.",
      },
      {
        title: "Built for the phone",
        text: "The owner's view fits one thumb. The detail is one tap deeper.",
      },
      {
        title: "Every number explained",
        text: "A short glossary says how each figure is calculated, so nobody argues about definitions.",
      },
    ],
    fit: [
      "Month-end means a day of copy-paste between spreadsheets.",
      "You find out a product ran out after your customers do.",
      "You have years of sales data and no easy way to see the pattern.",
    ],
    packages: [
      {
        id: "base",
        label: "Start from",
        name: "Single view",
        meta: "4–6 working days",
        bestFor: "One source, one page, the essentials.",
        price: SINGLE["data-dashboards"],
        period: "once",
        features: [
          "1 data source",
          "1 page with up to 6 charts and KPIs",
          "Date and category filters",
          "Daily refresh",
          "Phone-friendly layout",
          `${REVISIONS.included} revision rounds, guaranteed`,
          `${FIX_DAYS} days of free fixes after launch`,
        ],
      },
    ],
    upgrades: ["More sources: POS, marketplace exports, a database", "Extra pages and a login for your team", "Weekly summary by email", "Alerts when a number crosses a line", "Sales or stock forecasts", "Ask-your-data assistant"],
    faqs: [
      {
        q: "Our data is a mess. Is that a problem?",
        a: "It is the normal starting point. Cleaning is part of the job, and we show you what we fixed so the source can improve over time.",
      },
      {
        q: "Where does our data live?",
        a: "In accounts you own. For small setups that can be the Google Sheet you already use; for larger ones, a database we set up in your name. We keep no copy after handover unless you are on a care plan.",
      },
      {
        q: "Can we ask questions in plain language?",
        a: "Yes, as an upgrade. You type a question in plain language and get the answer as a number or a chart, with the rows behind it so you can check.",
      },
      {
        q: "Do we need Power BI or Tableau licences?",
        a: "No. Dashboards are built with open-source tools, so there is no per-user licence fee.",
      },
    ],
    work: ["laris-board", "takar", "ketuk-pos"],
  },
  {
    slug: "automation",
    number: "04",
    name: "Workflow optimization",
    shortName: "Workflow optimization",
    icon: "flow",
    headline: { lead: "The copy-paste work,", em: "done before you wake up." },
    tagline: "Reports, invoices and recaps that run themselves.",
    summary:
      "Every business has jobs that are the same every day: a report, a recap, an invoice, a stock check. We tidy up the steps, then automate them: scripts that run on schedule, log what they did and tell you when something looks wrong.",
    summaryId: "Alur kerja dirapikan, kerjaan rutin diotomasi: laporan harian, invoice, rekap order ke Google Sheets, dan peringatan stok.",
    billing: "project",
    timeline: "3 days to 4 weeks",
    deliverables: [
      {
        title: "Reports on autopilot",
        text: "Daily or weekly numbers compiled and sent to your inbox or team chat at the hour you choose.",
      },
      {
        title: "Documents generated",
        text: "Invoices, receipts and quotes produced from a form or a sheet, numbered and saved as PDF.",
      },
      {
        title: "Orders recapped",
        text: "Orders from chat, forms or marketplaces collected into one Google Sheet instead of five tabs and a notebook.",
      },
      {
        title: "Alerts that matter",
        text: "Low stock, a late payment or an unusual day flagged while there is still time to act.",
      },
      {
        title: "Logged and monitored",
        text: "Every run is recorded. If a step fails, you get a notification instead of a silent gap.",
      },
      {
        title: "Documented",
        text: "A plain-language note on what each automation does, where it runs and how to pause it.",
      },
    ],
    fit: [
      "Someone on your team spends an hour a day moving data between apps.",
      "Reports are late or skipped whenever that person is away.",
      "Mistakes in manual invoices or recaps cost you money or face.",
    ],
    packages: [
      {
        id: "base",
        label: "Start from",
        name: "One workflow",
        meta: "3–5 working days",
        bestFor: "Fix the single most annoying task.",
        price: SINGLE.automation,
        period: "once",
        features: [
          "1 automated workflow",
          "Up to 2 connected apps",
          "Runs on a schedule or a trigger",
          "Failure notifications",
          "Plain-language documentation",
          `${REVISIONS.included} revision rounds, guaranteed`,
          `${FIX_DAYS} days of free fixes after launch`,
        ],
      },
    ],
    upgrades: ["More workflows and connected apps", "PDF invoices, receipts and quotes", "Run log in Google Sheets", "Custom integrations through APIs", "Central status dashboard", "Staff walkthrough"],
    faqs: [
      {
        q: "What can be automated?",
        a: "A good rule: if you can write the steps on paper and they are the same each time, it can probably be automated. Tell us the task and we will say honestly whether it is worth it.",
      },
      {
        q: "Does this replace my staff?",
        a: "It replaces the dullest hour of their day. The judgement calls stay with people.",
      },
      {
        q: "What if an app changes and the automation breaks?",
        a: `Failures trigger a notification instead of passing silently. Fixes are free for ${FIX_DAYS} days after launch and covered afterwards by a care plan, or paid per change.`,
      },
      {
        q: "Where do the automations run?",
        a: "On cloud services registered to you. A small workflow often fits inside the free allowance of a service that permits business use. Paid usage is billed at cost and estimated upfront.",
      },
    ],
    work: ["ops-autopilot", "tilik-transfer", "tutur"],
  },
  {
    slug: "promo-videos",
    number: "05",
    name: "AI Content",
    shortName: "AI Content",
    icon: "play",
    headline: { lead: "AI videos and posts that stop", em: "the scroll." },
    tagline: "Videos and posts for Instagram and TikTok, made with AI from your own product and place.",
    summary:
      "Content for your feed, made with AI and directed by us: short videos for Instagram Reels and TikTok, and regular feed posts that are not videos, as a single image or a carousel. Videos come one at a time or three a month, posts as one, five or ten, each at a published price.",
    summaryId: "Video pendek untuk Reels dan TikTok plus postingan feed (gambar atau carousel), dibuat dengan AI dari produk dan tempat Anda sendiri, siap posting lengkap dengan caption.",
    billing: "unit",
    timeline: "3–5 working days per video",
    deliverables: [
      { title: "A hook that lands", text: "The first second decides whether anyone keeps watching. Each piece opens with a question, a number or a picture that makes people stay." },
      { title: "Your material, made new by AI", text: "AI turns your photos, clips and products into moving scenes and fresh images for your posts. We direct each one in your brand colours and check it before you see it, so the product stays the one your customers receive." },
      { title: "Videos for Reels and TikTok", text: `Vertical 9:16, up to ${VIDEO_SECONDS} seconds, cut to the beat and readable without sound, with a cover image and a caption.` },
      { title: "Posts for your Instagram and TikTok feed", text: `Regular posts that are not videos: a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides, such as a product shot, a promo or a few tips. Sized for the Instagram feed and TikTok photo mode, each with its caption.` },
      { title: "A clear next step", text: "Every piece points to your website, your WhatsApp or your offer, so attention turns into enquiries." },
      { title: "Yours to reuse", text: "You receive the finished files. Post them, boost them or use them again in your catalogue and ads." },
    ],
    fit: [
      "Your feed has gone quiet, or your product photos do not do the product justice.",
      "You have a new website, product or promo and want people to actually see it.",
      "You want videos and posts that look professional without hiring a crew or learning an editor.",
    ],
    packages: [
      {
        id: "one",
        label: "Per video",
        name: "One AI video",
        meta: "3–5 working days",
        bestFor: "A launch, a promo or a product that deserves its own video.",
        price: VIDEO.one.price,
        period: "once",
        features: [`One vertical video, up to ${VIDEO_SECONDS} seconds`, "AI cost included", "Script, AI visuals, edit, captions and music", "Cover image and caption text", "1 revision round", "Exported for Reels and TikTok"],
      },
      {
        id: "monthly",
        label: "Monthly",
        name: `${VIDEO.monthly.videos} AI videos a month`,
        meta: "One video every ten days or so",
        bestFor: "Keep the feed alive without thinking about it.",
        featured: true,
        price: VIDEO.monthly.price,
        period: "month",
        priceNote: "Cancel any time",
        features: [`${VIDEO.monthly.videos} vertical videos every month, up to ${VIDEO_SECONDS} seconds each`, "AI cost included", "A monthly content plan agreed with you", "Script, AI visuals, edit, captions and music for each", "Cover images and caption text", "1 revision round per video"],
      },
      {
        id: "posts-1",
        label: "One post",
        name: "One AI post",
        meta: `A single image or up to ${SOCIAL_TERMS.carouselSlides} slides`,
        bestFor: "One promo, product or announcement that has to look right.",
        price: POSTS[1],
        period: "once",
        features: [`One post: a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides`, "AI cost included", "Design in your brand colours", "Caption text", "1 revision round", "Sized for the Instagram feed and TikTok photo mode"],
      },
      {
        id: "posts-5",
        label: "Five posts",
        name: "5 AI posts",
        meta: `A single image or up to ${SOCIAL_TERMS.carouselSlides} slides each`,
        bestFor: "Fill a quiet feed, for less per post than ordering one.",
        price: POSTS[5],
        period: "once",
        features: [`5 posts, each a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides`, "AI cost included", "Topics agreed with you before we design", "Caption text for each post", "1 revision round per post", "Sized for the Instagram feed and TikTok photo mode"],
      },
      {
        id: "posts-10",
        label: "Ten posts",
        name: "10 AI posts",
        meta: `A single image or up to ${SOCIAL_TERMS.carouselSlides} slides each`,
        bestFor: "A launch or a full month of posts, at the lowest price per post.",
        price: POSTS[10],
        period: "once",
        features: [`10 posts, each a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides`, "AI cost included", "Topics agreed with you before we design", "Caption text for each post", "1 revision round per post", "Sized for the Instagram feed and TikTok photo mode"],
      },
    ],
    upgrades: ["A premium AI video model", "Filming on location in your city", "Voice-over in Bahasa Indonesia or English", "A landing page to send viewers to"],
    faqs: [
      {
        q: "Do you make regular posts too, not just videos, and what do they cost?",
        a: `Yes, for the Instagram and TikTok feed: each post is a single image or a carousel of up to ${SOCIAL_TERMS.carouselSlides} slides, with its caption. Order one, five or ten: the more at once, the lower the price per post. The prices are on this page, with one revision round per post. Need another number? Tell us in the brief and the price is written in your blueprint.`,
      },
      {
        q: "How is this different from Social media handling?",
        a: "AI Content is made per piece: you order the videos or posts you need and post them yourself. Social media handling runs your account for a period of 7 to 90 days, with a calendar, something new every day and, if you like, publishing by us.",
      },
      {
        q: "Is everything made with AI?",
        a: "AI creates the scenes and images from your own photos and products; we write, direct, edit and check them. Instagram and TikTok ask for an AI label on realistic AI content, and we tell you when yours needs one.",
      },
      {
        q: "Who posts it?",
        a: "You do, from your own account, so the reach and followers stay yours. You get the finished files and a ready caption. Want us to post as well, every day? That is Social media handling.",
      },
      {
        q: "Do you film at our place?",
        a: "The base price works from material you already have: photos, phone clips, screen recordings. Filming on location is an upgrade, priced in the blueprint.",
      },
      {
        q: "Can I add it to a website package?",
        a: "Yes. Videos and posts can both be added to Foundation, Pillar or Keystone: one video or three a month, and one, five or ten posts. The package builder shows the total straight away.",
      },
      {
        q: "What about music rights?",
        a: "We use music that is licensed for business use, or the libraries inside Instagram and TikTok at upload. We never use a track your account could be muted for.",
      },
    ],
    work: [],
  },
  {
    slug: "care-plans",
    number: "06",
    name: "Care after launch",
    shortName: "Care",
    icon: "shield",
    headline: { lead: "Launch day is not", em: "the last day." },
    tagline: "No subscription required. Pay per change, monthly, or once a year.",
    summary:
      "Websites, chatbots and automations need looking after: updates, backups, a price that changed, a new product. Every project comes with its first month of care free. After that you choose: pay only when you need something, a monthly plan, or one payment for the whole year. Nothing is charged automatically, and the work stays yours whatever you pick.",
    summaryId: "Perawatan setelah launch tanpa langganan wajib: bayar per perubahan, bulanan, atau sekali setahun. Bulan pertama gratis.",
    billing: "monthly",
    timeline: "First month free",
    deliverables: [
      {
        title: "Kept online",
        text: "Uptime monitoring, SSL renewals and hosting looked after. If the site goes down, we hear before you do.",
      },
      {
        title: "Kept safe",
        text: "Security and dependency updates applied, and backups taken on schedule.",
      },
      {
        title: "Kept current",
        text: "Monthly hours for the small changes: new prices, photos, a page, an extra chatbot answer.",
      },
      {
        title: "Kept honest",
        text: "A short note with every change and, on the yearly plan, a quarterly check-in: what we did, how things performed, what we would do next.",
      },
      {
        title: "A known response time",
        text: "You know how fast we reply before you ever need us.",
      },
      {
        title: "No lock-in",
        text: "No subscription is required. Stop a monthly plan any time, and everything stays in your accounts either way.",
      },
    ],
    fit: [
      "Nobody on your team is technical, and you would like to keep it that way.",
      "You want changes done in days, not whenever a freelancer resurfaces.",
      "The site or chatbot matters to your sales and cannot quietly break.",
    ],
    packages: [
      {
        id: "payg",
        label: "No subscription",
        name: "Pay as you go",
        meta: "Reply within 2 working days",
        bestFor: "For owners who would rather pay only when something changes.",
        period: "once",
        priceNote: "From {perChange} per change",
        features: [
          "Your site stays online and stays yours",
          `Errors in our work fixed free for ${FIX_DAYS} days`,
          "Changes on request, priced per change",
          "Security updates when you ask",
          "No monthly bill, ever",
        ],
      },
      {
        id: "monthly",
        label: "Monthly",
        name: "Monthly care",
        meta: "Reply within 1 working day",
        bestFor: "For sites, chatbots and dashboards that change often.",
        price: flat(CARE.monthly.price),
        period: "month",
        priceNote: "First month free, cancel any time",
        features: [
          "Hosting, SSL and uptime looked after",
          "Security and dependency updates",
          "Monthly backup",
          "Small changes every month: prices, photos, a new answer",
          "Chatbot knowledge updates",
          "Cancel any time, nothing charged automatically",
        ],
      },
      {
        id: "yearly",
        label: "Yearly",
        name: "Done for a year",
        meta: "Same-day reply on working days",
        bestFor: "Think about it once a year and let us handle the rest.",
        featured: true,
        price: flat(CARE.yearly.price),
        period: "year",
        priceNote: "Domain and hosting included",
        features: [
          "Everything in Monthly care",
          "A standard domain and hosting, paid by us",
          "Weekly backups",
          "Priority bug fixes",
          "Quarterly check-in call",
          "About 30% cheaper than paying monthly",
        ],
      },
    ],
    upgrades: [],
    faqs: [
      {
        q: "Is a care plan mandatory?",
        a: "No. Every project is handed over complete, with the accounts in your name, and the first month of care is free for everyone. After that you only pay if you choose a plan or ask for a change. Your website keeps running either way.",
      },
      {
        q: "What does pay as you go mean?",
        a: `No monthly bill. When you need something changed, you ask, we quote it per change, from {perChange}, and do it. Errors in our own work are fixed free for ${FIX_DAYS} days after launch regardless, and that never counts against your revision rounds.`,
      },
      {
        q: "What is in the yearly plan?",
        a: "One payment covers twelve months of care, a standard domain and hosting, weekly backups and priority fixes. It works out about 30% cheaper than paying monthly, and you think about it once a year.",
      },
      {
        q: "Can I stop the monthly plan?",
        a: "Yes, any time, and nothing is charged automatically: a plan only continues because you chose to continue. Everything stays in your accounts.",
      },
      {
        q: "Can you look after something you did not build?",
        a: "Usually, after a short review of how it was made. If it is too fragile to maintain responsibly, we will say so.",
      },
    ],
    work: ["sela-coffee", "sigap-wa", "laris-board"],
  },
  {
    slug: "social-media",
    number: "07",
    name: "Social media handling",
    shortName: "Social media",
    icon: "calendar",
    headline: { lead: "Your feed, alive every day,", em: "for as long as you choose." },
    tagline: "Daily Reels and posts for Instagram and TikTok, planned, made and published for you, from one week to ninety days.",
    summary:
      "An account that posts every day looks alive, and an account that looks alive gets trusted. We plan, make and, if you like, publish a Reel or a post every single day of the period you pick, all from your own material. Slide the length from 7 to 90 days, choose one or two pieces of content a day, and the price is on the screen before you write to us.",
    summaryId: "Konten harian untuk Instagram dan TikTok, Reels dan postingan, direncanakan, dibuat, dan kalau mau diunggah oleh kami, untuk 7 sampai 90 hari sesuai pilihan Anda.",
    billing: "plan",
    timeline: `First post within ${SOCIAL_TERMS.startDays} working days`,
    deliverables: [
      { title: "A calendar you approve first", text: "Every week starts with a content calendar: what goes out on which day, why, and what it sells. You approve it before anything is made, so there are no surprises on your feed." },
      { title: "A piece of content every day", text: `Reels, single posts and carousels of up to ${SOCIAL_TERMS.carouselSlides} slides, each with a caption, hashtags and a cover image, in your colours and voice. One a day, or a Reel and a post every day.` },
      { title: "Made for both apps", text: "Each video is cut for Instagram Reels and TikTok, readable without sound. Posts are exported for the Instagram feed and TikTok photo mode, so one idea lands on both." },
      { title: "We publish, or you do", text: "Pick 'we post for you' and we schedule and publish through official access to your accounts. Pick 'you post it yourself' and every piece arrives a day early, ready to upload." },
      { title: "A profile that matches", text: `From ${SOCIAL_TERMS.profileFreeFrom} days, a new profile photo, bio and highlight covers are included, so the first impression matches the feed. For shorter periods they are a small add-on.` },
      { title: "A report at the end", text: "When the period ends you get a short report: what went out, what people watched most, and what we would do next. Then you decide whether to go again." },
    ],
    fit: [
      "Your last post is from months ago, and you know customers check before they buy.",
      "You want to be on TikTok and Instagram every day but have no time to make content.",
      "You have a launch, a season or a promo ahead and want a feed that is loud for exactly that long.",
    ],
    packages: [
      {
        id: "7",
        label: `${SOCIAL_DAYS[0]} days`,
        name: "One week",
        meta: `${SOCIAL_DAYS[0]} pieces of content, 1 every day`,
        bestFor: "A launch week, a promo or a first try.",
        price: SOCIAL[1][7],
        period: "once",
        features: [`${SOCIAL_DAYS[0]} pieces of content, one every day`, `Up to ${SOCIAL_TERMS.reelsPerWeek} Reels, the rest posts or carousels`, "Captions, hashtags and cover images", "Published by us or delivered ready to post", `${SOCIAL_TERMS.revisions} revision per piece`],
      },
      {
        id: "30",
        label: "30 days",
        name: "One month",
        meta: "30 pieces of content, 1 every day",
        bestFor: "A full month on the feed, profile included.",
        featured: true,
        price: SOCIAL[1][30],
        period: "once",
        features: ["30 pieces of content, one every day", "A weekly calendar you approve", "New profile photo, bio and highlight covers included", "Captions, hashtags and cover images", "Published by us or delivered ready to post", "A short report at the end"],
      },
      {
        id: "90",
        label: "90 days",
        name: "One quarter",
        meta: "90 pieces of content, 1 every day",
        bestFor: "A whole season, at the lowest price per day.",
        price: SOCIAL[1][90],
        period: "once",
        features: ["90 pieces of content, one every day", "A weekly calendar you approve", "New profile photo, bio and highlight covers included", "Captions, hashtags and cover images", "Published by us or delivered ready to post", "A monthly report and a plan for the next month"],
      },
    ],
    upgrades: ["Filming on location in your city", "Replying to comments during the period", "An AI chatbot that answers your DMs", "A landing page to send followers to"],
    faqs: [
      {
        q: "How do you get access to my accounts?",
        a: "If we post for you, you add us through the official tools, Meta Business Suite for Instagram and a TikTok Business account, and remove us again when the period ends. If you prefer to post yourself, you receive every piece a day early and we never touch your account.",
      },
      {
        q: "How many Reels and how many posts?",
        a: `With one piece a day, up to ${SOCIAL_TERMS.reelsPerWeek} of each week's pieces are Reels and the rest are posts or carousels. With two pieces a day, every day has a Reel and a post. The calendar you approve each week shows exactly which is which.`,
      },
      {
        q: "I only need a few videos or posts. Is this the right service?",
        a: "Then AI Content fits better: you order the videos or posts you need, one by one, and post them yourself. This service is for an account that has to stay alive every day.",
      },
      {
        q: "Will I grow followers?",
        a: "We promise what we control: a piece of content every day, approved by you, made properly and published on time. Reach and followers depend on the apps and on your offer, so nobody can honestly promise a number. The report at the end shows you what worked.",
      },
      {
        q: "Do you answer DMs and comments?",
        a: "Not in this service: you stay in the conversation with your customers. Replying to comments during the period is an upgrade, and an AI chatbot for your DMs is a service of its own.",
      },
      {
        q: "What if I am late approving the calendar?",
        a: "The schedule moves with you. Nothing goes out without your approval, so a late week shifts the remaining days; the period is never lost. You can pause once for up to two weeks.",
      },
    ],
    work: [],
  },
];

export const projectServices = services.filter((service) => service.billing === "project");
export const videoService = services.find((service) => service.billing === "unit")!;
export const carePlans = services.find((service) => service.billing === "monthly")!;
export const socialService = services.find((service) => service.billing === "plan")!;

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

/** Things every project package includes, whatever the tier. */
export const alwaysIncluded = [
  { title: "A published price, fixed in writing", text: "You see the price before you write to us. The blueprint repeats it with the scope and the date, and it does not move after that." },
  { title: "A private preview link", text: "You watch the work take shape from the first days instead of waiting for a big reveal." },
  { title: "Accounts in your name", text: "Domain, hosting and data are opened in your name from day one, and the code is yours in full once the project is paid. Nothing is held hostage." },
  { title: "Handover you can follow", text: "A short written guide and a walkthrough call, in plain language." },
  { title: `${REVISIONS.included} revision rounds, guaranteed`, text: "Two rounds of changes are part of every website, AI chatbot, data analytics & dashboard and workflow optimization project; an AI Content video or post has one. Need more? Each extra round has a published price, so there is no surprise." },
  { title: `${FIX_DAYS} days of free fixes`, text: "Anything we got wrong is fixed for free for two months after launch, and it never counts against your revisions." },
  { title: "Direct line to the builders", text: "You talk to the two people doing the work. Nobody relays messages." },
];

/* ---------- Indonesian ---------- */


type Lang = "en" | "id";

function translate(service: Service): Service {
  const text = servicesId[service.slug];
  if (!text) return service;
  return {
    ...service,
    ...text,
    packages: service.packages.map((pack, index) => ({ ...pack, ...text.packages[index]! })),
    upgrades: text.upgrades,
  };
}

const servicesIdList: Service[] = services.map(translate);

export function servicesFor(lang: Lang): Service[] {
  return lang === "id" ? servicesIdList : services;
}

export function getServiceFor(lang: Lang, slug: string): Service | undefined {
  return servicesFor(lang).find((service) => service.slug === slug);
}

export function projectServicesFor(lang: Lang): Service[] {
  return servicesFor(lang).filter((service) => service.billing === "project");
}

export function carePlansFor(lang: Lang): Service {
  return servicesFor(lang).find((service) => service.billing === "monthly")!;
}

/** Whether an option of AI Content is a set of feed posts; the others are videos. */
export const isPostPack = (pack: Package): boolean => pack.id.startsWith("posts-");

export function videoServiceFor(lang: Lang): Service {
  return servicesFor(lang).find((service) => service.billing === "unit")!;
}

export function socialServiceFor(lang: Lang): Service {
  return servicesFor(lang).find((service) => service.billing === "plan")!;
}

export function alwaysIncludedFor(lang: Lang) {
  return lang === "id" ? alwaysIncludedId : alwaysIncluded;
}
