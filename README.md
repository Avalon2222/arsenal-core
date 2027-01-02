# ADFA STONES

*Accelerating Digital Frontiers & Advancement*

The website of ADFA STONES, a two-person digital studio for websites, AI chatbots, data analytics & dashboards and workflow optimization. It works with every type of business and company, and looks after what it builds every month.

Dark navy, gold accents, serif headlines. Fast, private (no third-party trackers, no advertising cookies) and bilingual. Every price is published: three packages, a start-from price per service, AI Content (videos and posts) and optional care after launch. English pages open in US dollars and Indonesian ones in rupiah, with a USD | IDR switch next to the prices; both lists are fixed in `src/content/pricing.ts` and neither follows the exchange rate.

## What is on the site

The home page is one long scroll. The menu in the top right scrolls smoothly to each section and lights up the one you are reading. English lives at `/`, Bahasa Indonesia at `/id`.

| Section | What it holds |
| --- | --- |
| `/#services` | The six services, each linking to its own detail page |
| `/#work` | The main project as a full-screen scroll scene, then concept demos built for fictional businesses |
| `/#process` | Four steps from first message to launch |
| `/#pricing` | The three packages (Foundation, Pillar, Keystone) with their prices |
| `/#about` | Why the studio exists and the founders |
| `/#why` | Six working principles, plus client testimonials once there are any |
| `/#faq` | Common questions |
| `/#contact` | Brief builder that sends the brief straight to the studio inbox |

Deeper pages for when a visitor wants more detail:

| Page | What it does |
| --- | --- |
| `/services/[slug]` | One page per service: deliverables, who it fits, the base package and its price, upgrades, process, related work, FAQ |
| `/bekasi`, `/bekasi/[page]` | Pages for businesses in and around Bekasi, where the studio is based (`src/content/bekasi.ts`) |
| `/cirebon`, `/cirebon/[page]` | Pages for businesses in and around Cirebon (`src/content/local.ts`) |
| `/website`, `/website/[page]` | A page per kind of business, plus what a website costs (`src/content/niche.ts`) |
| `/area-layanan` | Index of the city and business pages above; the footer links here instead of listing them all (`src/content/areas.ts`) |
| `/artikel`, `/artikel/[slug]` | Practical answers to questions business owners search for (`src/content/articles/`, one file per article) |
| `/unduh/*.xlsx` | Free Excel templates that the articles link to (`public/unduh/`) |
| `/work` | Full portfolio with filters per service |
| `/pricing` | Every price: packages, single services, AI Content, care after launch |
| `/build` | Package builder: pick a package or single services, AI Content and care, see the total, send it as a brief |
| `/privacy` | Privacy policy: every kind of data the site receives, why, who processes it and how long it is kept |
| `/terms` | Terms of service: use of the site and the default terms of a project |
| `/intellectual-property` | What belongs to the studio, when something is too close to it, and how copies are handled |
| `/profile` | Encyclopedia-style profile of the studio |
| `/login`, `/register`, `/account` | Client accounts: sign in, create an account, follow your briefs, delete the account |
| `/admin` | The studio dashboard, for admins only (see below) |

The old `/about`, `/contact` and `/services` addresses redirect to their sections.

**Search** sits in the header (or `⌘K` / `Ctrl K`, or `/` on a keyboard). It knows every page, section, service, package, project, question and founder of the site, in the language of the page, and forgives typos, slang and half sentences: "kosan", "umroh" or "dashbord" land where they should. Choosing a result glides to the right spot on the right page and lights it up for a moment; a project also offers its live demo. When the browser is unsure what a visitor means, the AI reads the search and suggests the entries that fit.

The **Quartermaster** in the corner is a live example of the assistants the studio sells. It answers from the same content files that render the pages, in English and Bahasa Indonesia, and says so when a question is outside what it knows.

## Caching and cookies

- Public pages are prerendered and served from Vercel's edge; files under `/_next` never change and are kept for a year. Files with a fixed address (`/video`, `/brands`, `/unduh`, the icons) are kept for 1 to 7 days (`next.config.ts`), so give a replaced video a new name if it has to show at once.
- `public/sw.js` keeps copies of opened public pages on the visitor's device. The network goes first; a copy only appears when the connection fails or takes longer than three seconds. Accounts, the dashboard and `/api` are never copied. Raise `VERSION` in that file to throw every copy away.
- **Cookie settings** (footer, privacy policy) switch off remembered choices, saved pages and visit statistics. Anything new that is stored in the browser goes through `src/lib/keep.ts` and into the privacy policy; a test checks the policy.
- The language a visitor picks is kept in `adfa_lang`, and `src/proxy.ts` opens the bare home page in it.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Plain CSS with design tokens, self-hosted fonts, no UI framework
- Plain WebGL (`src/scene`) for the main project's scroll scene only, loaded when the visitor gets close to it
- The search palette and other pages load only when they are about to be used
- Static public pages; small API routes for the assistant, the search, the brief copy and the visit statistics
- Postgres on [Neon](https://neon.tech) for accounts, statistics, briefs and chat logs; an in-process [PGlite](https://pglite.dev) stands in for it on a laptop
- Deployed on Vercel (Singapore region)

## Run it locally

```bash
npm install
npm run seed       # optional: a month of made-up visits, briefs and two admin accounts
npm run dev        # http://localhost:3000
npm test           # assistant, content, statistics and account tests
npm run typecheck
npm run build
```

Requires Node.js 22 or newer. Without `DATABASE_URL` the development server keeps its data in `.pglite/` (ignored by git), so accounts and the dashboard work offline. After `npm run seed`, sign in at `/login` as `adam@example.com` or `alfarez@example.com` with the password `dev-password-1` to see the dashboard with data in it.

## Editing the content

Everything visitors read lives in `src/content/`. Pages, the package cards, the sitemap and the assistant all read from these files, so one edit updates every place.

| To change | Edit |
| --- | --- |
| Company name, site address, tagline, contact channels, social profiles, payment terms | `src/content/site.ts` |
| Services, packages, delivery times, service FAQs | `src/content/services.ts` |
| Portfolio projects | `src/content/cases/*.ts`, one file per concept project (screenshots in `src/images/work/`, registered in `src/lib/workImages.ts`) |
| Founders | `src/content/team.ts` (portraits in `src/images/team/`, registered in `src/lib/teamImages.ts`) |
| Process steps and principles | `src/content/process.ts` |
| General FAQ | `src/content/faq.ts` |
| Privacy policy, terms, intellectual property | `src/content/legal/*.ts` (raise `LEGAL_VERSION` in `index.ts` when the meaning changes; members are then asked to accept again) |

### Renaming the company

Change `COMPANY_NAME` at the top of `src/content/site.ts`. The header, footer, favicon, share image, page titles, structured data and the assistant all follow.

### Contact channels

`site.contact` in `src/content/site.ts` holds `email` and `whatsapp`. While both are empty, the site sends enquiries to `fallbackUrl`. Fill one or both in and the contact section, the footer and the brief builder switch to them automatically:

```ts
contact: {
  email: "hello@example.com",
  whatsapp: "6281234567890", // international format, digits only
  ...
}
```

### Adding a founder or a project

Founders live in `src/content/team.ts`. A concept project is one file in `src/content/cases/` (copy an existing one and add it to `cases/index.ts`); the portfolio and the assistant pick it up. For a project screenshot, add a 1440 × 900 `.webp` to `src/images/work/` and register it in `src/lib/workImages.ts`; a project without a screenshot gets a typographic cover.

### The main project

The case with `featured: true` (now Sangga Wastu) opens the work section as a full-screen scene in `src/components/Flagship.tsx`: a drawing becomes a finished house as you scroll, the door opens, and the features of the site wait inside. A lens under the pointer shows the other state of the house. The engine is in `src/scene/`; pictures, line drawings and depth maps are in `src/images/flagship/`. With reduced motion, without WebGL or without JavaScript, the same content shows as a still picture and text. The scene belongs to this one project, so a new main project needs its own pictures.

Interior photo by Aalo Lens on [Unsplash](https://unsplash.com), colours adjusted.

## The assistant

`POST /api/chat` answers in one of two modes:

- **AI mode** when `GROQ_API_KEY` is set. The model receives the site content as its only source and falls back down a short model chain if one is unavailable.
- **Quick answers mode** otherwise, or whenever the model call fails. A small rule-based engine in `src/lib/chat/answer.ts` answers questions about services, packages, timelines, payment and past work directly from the content files.

The route only accepts requests from the site's own origin and limits each visitor to 20 messages per 10 minutes.

`POST /api/concierge/arka` lends the same model chain to the concierge of the [Arka Motor Gallery](https://arka.adfastones.com) demo, which is a static site without a server of its own. That demo answers most questions in the browser and only sends the ones its own data cannot answer. The model's only source is the fact sheet the demo publishes at `/concierge.txt`, the route accepts requests from that origin alone, and the same per-visitor limit applies. Without a key or a model it returns 503 and the demo shows its own answer.

## The search

Everything the search knows is built from `src/content/` in `src/lib/search/index.ts`: one entry per page, section, service, package, project, question and founder, each with hidden keywords in both languages. `src/lib/search/match.ts` ranks entries in the browser: whole words, starts of words, parts of words and words with a typo or two, with filler words ("buat", "for") ignored.

`POST /api/search` is the AI half. The browser calls it only when its own results are weak or the visitor typed a sentence, after a short pause in typing. The model receives the catalogue of entries and returns the ids that fit plus one sentence; ids it invents are dropped, and an answer that mentions a price is discarded. Same origin check as the chat, 40 searches per visitor per 10 minutes, repeated queries answered from a short-lived memory. Without a key the route returns 503 and the browser simply keeps its own results.

## Accounts and the dashboard

Anyone can create an account at `/register`. A plain account only shows, at `/account`, the briefs sent while signed in (or earlier the same day from the same browser with the same email), and lets the person edit their profile (photo, name, business, WhatsApp number, city, a short note) and password. A profile photo is shrunk to a 320 px square in the browser before it is sent, checked on the server (WebP, JPEG or PNG, under 160 kB) and served from `/api/avatar/<id>` to that person and the admins only; the two founders' accounts show their portraits from the team section until they upload one. The photo and first name appear in the header once signed in and open a menu, on hover or tap, with the pages for that role and a sign-out button. The Quartermaster assistant greets a signed-in person by name, knows the status of their briefs (admins: how many new briefs are waiting), and the brief form is pre-filled from the account; conversations in the dashboard show which account asked. Signing up needs two ticks, one for the terms and one for the use of personal data, and the accepted version is stored with the account. Members can delete their own account. Passwords are stored as scrypt hashes; a session is an opaque token in an `httpOnly` cookie that lasts 30 days. Login and registration are limited per IP, and every form checks the request origin.

Admins see the dashboard at `/admin`. Registration never grants that role. The first admins come from the `ADMIN_BOOTSTRAP` environment variable, a JSON array of `{ "email", "name", "hash" }` entries applied when the tables are created (make a hash with `hashPassword` in `src/lib/auth/password.ts`; an address that already has an account is left alone). After that, admins promote, demote, reset or remove other accounts from `/admin/users`. The last admin cannot be demoted, and an admin cannot demote themselves.

The dashboard has nine pages, in English and Bahasa Indonesia, grouped in a sidebar (a bottom bar and a menu sheet on phones). `⌘K` or `Ctrl K` searches clients, chats and pages from anywhere.

| Page | What it shows |
| --- | --- |
| Overview | The day in one sentence, the month as an arch that gains a stone for every deal (the target is set right there), what needs a founder now, the latest from the site and the inboxes, then the headline numbers, traffic, the funnel, the board in short, sources and demos |
| Clients | Every brief, and every client added by hand, on a board from new to won or closed. Drag a card or open it to set who handles it, the price, what is paid, the follow-up date, the deadline and the notes, to start a reply from a draft, and to read its history. Also as a list, and as CSV |
| Projects | Every deal from blueprint to live, with its deadline and what is still unpaid |
| WhatsApp, Instagram | Every chat on the business number and every direct message and comment on Instagram: who answered, which ones wait for a founder, a reply box, a switch for the assistant, per chat or for all, and a button that turns a chat into a client |
| Site chat | Conversations with the assistant, turn by turn, and the topics it hears most |
| Visitors | The traffic in depth, each visit step by step, and a map of the places. Visits that opened one page for under ten seconds and pressed nothing are left out unless "Everything" is chosen, because most of them are crawlers |
| Users | Account management |
| Settings | Profile, password, two-step sign-in and signed-in devices of the admin |

Each range (today, 7, 30, 90 days, 12 months) is a day in Jakarta time. Charts have a hover crosshair and a table view, and are compared with the period before only when that period was counted too. The code is in `src/components/admin` and `src/lib/analytics`; `board.ts` there holds the rules of the board (stages, tasks, sums) without touching the database, so the browser uses them as well.

## Visit statistics

The site counts its own visits without cookies, local storage or fingerprinting, in the spirit of Plausible. A visitor is a hash of the day's secret salt, the IP address and the user agent; the salt changes every day, so a person cannot be followed from one day to the next, and the raw address is never stored. Country and city come from the request headers that Vercel adds. Bots, browsers that send Do Not Track or Global Privacy Control, and signed-in admins are not counted.

The browser sends three kinds of beacon to `/api/track`: a page view, a leave (time on page and scroll depth) and a named event such as `brief_sent`, `chat_message`, `search`, `demo_click`, `cta` or `outbound`. The brief builder also sends a copy of each brief to `/api/brief`, so the dashboard has it even when the email provider does not. Chat questions are kept for 90 days, statistics for 400 days and briefs that did not become a project for 24 months; `src/lib/analytics/retention.ts` removes them, triggered by ordinary visits. All of this is described in the privacy policy, `src/content/legal/privacy.ts`.

## Environment variables

All optional. See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Turns on AI mode for the assistant and the AI half of the search |
| `CHAT_MODEL` | Puts one model at the front of the fallback chain |
| `DATABASE_URL` | Postgres connection string (Neon). Without it, development uses PGlite and production shows the dashboard as unavailable |
| `ADMIN_BOOTSTRAP` | The first admin accounts, created with the tables (see above) |
| `WHATSAPP_API_KEY`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_WEBHOOK_SECRET` | Connect the business number to the assistant and to `/admin/whatsapp`. All three are needed |
| `INSTAGRAM_TOKEN`, `INSTAGRAM_APP_SECRET` | Connect the Instagram account to the assistant and to `/admin/instagram`. Opening that page makes the connection, or shows why it fails |

### Connecting Instagram again

Needed when the token is revoked, the app secret is reset, or the account moves to another business portfolio. `/admin/instagram` then shows Meta's own reason.

1. In the Meta app, open **Use cases > Instagram > API setup with Unified login** and generate a token for the account. Log in with Instagram, not Facebook, so that **Allow access to messages** can be switched on right there.
2. Put the token in `INSTAGRAM_TOKEN`. If the app secret was reset as well (**App settings > Basic**), put the new one in `INSTAGRAM_APP_SECRET`.
3. Deploy, then open `/admin/instagram` once. That subscribes the account to new messages and comments, and puts the opening questions on it.

The app's login configuration asks for `instagram_basic`, `instagram_manage_messages` and `instagram_manage_comments` (only for the answers to comments), and the app has to stay published or no messages arrive.

## To do

- [ ] Add the studio's WhatsApp number in `src/content/site.ts`
- [ ] Add the first client testimonials in `src/content/testimonials.ts`

## License

All rights reserved, see [LICENSE](LICENSE). The repository is public to read, not to reuse. Third-party packages, fonts and photos keep their own licences.
