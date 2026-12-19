# ADFA STONES

*Accelerating Digital Frontiers & Advancement*

The website of ADFA STONES, a two-person digital studio that builds websites, AI chatbots, data dashboards and workflow automations for small businesses, and looks after them every month.

Dark navy, gold accents, serif headlines. Fast, private (no trackers, no cookies) and written so that every price is on the page.

## What is on the site

The home page is one long scroll. The menu in the top right scrolls smoothly to each section and lights up the one you are reading. English lives at `/`, Bahasa Indonesia at `/id`.

| Section | What it holds |
| --- | --- |
| `/#services` | The five services, each linking to its own detail page |
| `/#work` | Concept demos and the founders' own projects |
| `/#process` | Four steps from first message to launch |
| `/#pricing` | Price overview for every service |
| `/#about` | Why the studio exists and the founders |
| `/#why` | Six working principles, plus client testimonials once there are any |
| `/#faq` | Common questions |
| `/#contact` | Brief builder that sends the brief straight to the studio inbox |

Deeper pages for when a visitor wants more detail:

| Page | What it does |
| --- | --- |
| `/services/[slug]` | One page per service: deliverables, who it fits, three packages, process, related work, FAQ |
| `/work` | Full portfolio with filters per service |
| `/pricing` | Full price matrix and package details for every service |

The old `/about`, `/contact` and `/services` addresses redirect to their sections.

The **Quartermaster** in the corner is a live example of the assistants the studio sells. It answers from the same content files that render the pages, in English and Bahasa Indonesia, and says so when a question is outside what it knows.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Plain CSS with design tokens, self-hosted fonts, no UI framework
- Static pages; one small API route for the assistant
- Deployed on Vercel

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # assistant and content tests
npm run typecheck
npm run build
```

Requires Node.js 22 or newer.

## Editing the content

Everything visitors read lives in `src/content/`. Pages, the price tables, the sitemap and the assistant all read from these files, so one edit updates every place.

| To change | Edit |
| --- | --- |
| Company name, tagline, contact channels, payment terms | `src/content/site.ts` |
| Services, packages, prices, delivery times, service FAQs | `src/content/services.ts` |
| Portfolio projects | `src/content/work.ts` (screenshots in `src/images/work/`, registered in `src/lib/workImages.ts`) |
| Founders | `src/content/team.ts` |
| Process steps and principles | `src/content/process.ts` |
| General FAQ | `src/content/faq.ts` |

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

`src/content/team.ts` and `src/content/work.ts` each end with a commented template. Copy it, fill it in, and the About page, the portfolio and the assistant pick it up. For a project screenshot, add a 1440 × 900 `.webp` to `src/images/work/` and register it in `src/lib/workImages.ts`; a project without a screenshot gets a typographic cover.

## The assistant

`POST /api/chat` answers in one of two modes:

- **AI mode** when `GROQ_API_KEY` is set. The model receives the site content as its only source and falls back down a short model chain if one is unavailable.
- **Quick answers mode** otherwise, or whenever the model call fails. A small rule-based engine in `src/lib/chat/answer.ts` answers questions about services, prices, timelines, payment and past work directly from the content files.

The route only accepts requests from the site's own origin and limits each visitor to 20 messages per 10 minutes.

## Environment variables

All optional. See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Turns on AI mode for the assistant |
| `CHAT_MODEL` | Puts one model at the front of the fallback chain |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, for example `https://example.com`. On Vercel it falls back to the production domain |

## To do

- [ ] Add the studio's email and WhatsApp number in `src/content/site.ts`
- [ ] Add the second founder in `src/content/team.ts` and their projects in `src/content/work.ts`
- [ ] Review the prices and terms in `src/content/services.ts` and `src/content/site.ts`
- [ ] Set `GROQ_API_KEY` in the hosting dashboard to switch the assistant to AI mode
- [ ] Connect a custom domain and set `NEXT_PUBLIC_SITE_URL`

## License

Code is released under the [MIT License](LICENSE). The ADFA STONES name, keystone logo, copy and project screenshots are not covered by it.
