import { site } from "../site.ts";
import type { LegalDoc, LegalLang } from "./types.ts";

/**
 * The privacy policy. It describes what the site really does, so change it together with the
 * brief form (lib/brief.ts), the assistant (app/api/chat), the statistics (lib/analytics),
 * the accounts (lib/auth) and the hosting. The retention periods below are enforced by
 * lib/analytics/retention.ts.
 *
 * It follows Law No. 27 of 2022 and Government Regulation No. 33 of 2026. Article 65 of that
 * regulation forbids disclaimers in a privacy notice, so limits of liability never go here.
 */
const email = site.contact.email;

const en: LegalDoc = {
  title: "Privacy policy",
  tab: "Privacy",
  description: `What ${site.name} does with personal data: what we receive, why, on what legal basis, who processes it, how long we keep it and how to have it deleted.`,
  h1: "Your data,",
  h1em: "in plain words.",
  lead: `Every kind of data ${site.name} receives, what it is for, who helps us process it, how long we keep it, and how you stay in control of it.`,
  summary: {
    title: "The short version",
    items: [
      "We use your data to answer you, to do the work you hire us for, and to keep the site running. We never sell it.",
      "No advertising pixels, no third-party analytics and no tracking cookies.",
      "Chat messages are deleted after 90 days and visit statistics after 400 days, automatically.",
      `You can see, correct, copy or delete your data at any time, free of charge. Write to ${email}.`,
    ],
  },
  sections: [
    {
      id: "who",
      title: "Who is responsible",
      blocks: [
        `This policy is published by ${site.name} (“we”, “us”), the digital studio founded and run by Adam Mucoffa and Alfarez Prajantoro, based in ${site.country}. We decide why and how the personal data described here is used, which makes us its **controller** under Law No. 27 of 2022 on Personal Data Protection (the “PDP Law”).`,
        `It covers adfastones.com, our email, our WhatsApp, Instagram and TikTok accounts, and the contact we have with prospective clients, clients and partners.`,
        `For anything about personal data, write to ${email} with the subject “Personal data”. One of the founders reads and answers it.`,
      ],
    },
    {
      id: "collect",
      title: "What we collect, and why",
      gist: "Nine situations in which we receive data. Each card says what, what for, on what legal basis and for how long.",
      blocks: [
        "The legal bases below are those of Article 20 of the PDP Law. We ask only for what each purpose needs; fields marked optional really are.",
        {
          cards: [
            {
              title: "A project brief",
              rows: [
                { term: "Data", text: "Your name, your email address or WhatsApp number, the services, package, options and timeline you pick, the estimate shown for them, and what you write about the project. Depending on the services you choose, the form also asks about your business (name, city, line of business, buyers and goals), about the product itself (for example the pages you need, products and prices, the questions your customers ask, the data and apps you work with), about your brand (colours, font, examples you like), which accounts you already have, your role, a budget range and a target date and, if you wish, the name and address for the contract and invoice. Only your name, one way to reach you and a short description are required. We also store the language, the country, the page you sent it from, the site that led you here, and, if you were signed in, a link to your account. Nothing you type leaves your browser until you press Send." },
                { term: "Files", text: "You may attach up to eight files: a logo, photos, and price lists, sample data or chat screenshots. They are stored with the brief in our database and are not sent by email. Only the two founders can open them, and you can from your own account if you were signed in when you sent them. Please cover your customers' names and phone numbers in sample data first." },
                { term: "Never asked", text: "Passwords. Where we need access to one of your accounts for a project, you invite us as an admin or sign in yourself, and that access is removed at handover." },
                { term: "Purpose", text: "To reply, to understand what you need, and to prepare a proposal." },
                { term: "Legal basis", text: "Steps taken at your request before a contract, and your consent on the form." },
                { term: "Kept", text: "Until 24 months after the last change, if it does not become a project. If it does, it becomes part of the project records below. Attached files are deleted together with the brief." },
              ],
            },
            {
              title: "The Quartermaster, our chat assistant",
              rows: [
                { term: "Data", text: "What you type and what it answers. If you are signed in, the conversation is linked to your account, and the assistant is also given your name, company, city and the status of your briefs so it can answer you personally. Please leave out anything private." },
                { term: "Purpose", text: "To answer you, to see what visitors ask, and to improve the assistant and prevent abuse." },
                { term: "Legal basis", text: "Our legitimate interest in answering visitors, and performing the service you ask for when you are signed in." },
                { term: "Kept", text: "90 days, then deleted automatically. If you delete your account, the conversations linked to it are deleted at once." },
              ],
            },
            {
              title: "Site search",
              rows: [
                { term: "Data", text: "What you type is matched in your own browser. A search the browser cannot place is also sent to the AI model, which only points to pages of this site. When you pick a result we keep the words of that search in the visit statistics." },
                { term: "Purpose", text: "To find the right page and to learn what people look for." },
                { term: "Legal basis", text: "Our legitimate interest in a site that works." },
                { term: "Kept", text: "Up to 15 minutes in the server's memory; 400 days as part of the statistics." },
              ],
            },
            {
              title: "Your account",
              rows: [
                { term: "Data", text: "Name, email address, and a password that we store only as an irreversible hash. Optional: profile photo, WhatsApp number, company, city and a short note about yourself. We also store when you signed up, when you last signed in, the browser of each active session, and which version of these documents you accepted and when." },
                { term: "Purpose", text: "To let you sign in, follow your briefs and manage your profile, and to show that your consent was given." },
                { term: "Legal basis", text: "Performing the account agreement, and your consent for the optional details. Your profile and photo are visible only to you and to the two founders." },
                { term: "Kept", text: "For as long as the account exists. You can delete it yourself on your account page, together with your profile, photo, sessions and linked conversations. Briefs you sent keep their own period above, or are deleted sooner if you ask. Sessions end after 30 days." },
              ],
            },
            {
              title: "Email and direct messages",
              rows: [
                { term: "Data", text: "What you send us by email, WhatsApp, Instagram, TikTok or another channel, with your address, phone number or account name." },
                { term: "Purpose", text: "To reply and to remember what we agreed." },
                { term: "Legal basis", text: "Steps at your request, a contract, or our legitimate interest in handling correspondence." },
                { term: "Kept", text: "24 months after the last message, or as part of the project records." },
              ],
            },
            {
              title: "Our WhatsApp number, our Instagram messages and comments, and their assistant",
              rows: [
                { term: "Data", text: "Your WhatsApp number or account id, or your Instagram username and account id, your profile name, what you write to our business number or our Instagram account, comments under our posts, earlier messages in the same chat, and the replies. An automatic assistant may answer first. It cannot open photos, voice notes or files; a founder does that. Please never send passwords, codes or card numbers." },
                { term: "Purpose", text: "To answer you quickly, to let a founder take over, and to see in our dashboard which questions are still open." },
                { term: "Legal basis", text: "Steps at your request, and our legitimate interest in answering the people who write to us. You can ask for a human in the chat at any time, and the assistant hands over." },
                { term: "Kept", text: "90 days in our dashboard, then deleted automatically. The chat in the WhatsApp or Instagram app follows the period for direct messages above." },
              ],
            },
            {
              title: "Clients and their projects",
              rows: [
                { term: "Data", text: "Contact and billing details, the approved blueprint, invoices and proof of payment, project correspondence, and the access you give us to your accounts." },
                { term: "Purpose", text: "To deliver and maintain the project, to invoice, and to establish, exercise or defend legal claims." },
                { term: "Legal basis", text: "The contract, our legal obligations on bookkeeping and tax, and our legitimate interest in protecting our rights." },
                { term: "Kept", text: "During the project and up to 10 years afterwards for financial records and the documents that support them. Access to your accounts is removed at handover or when the care plan ends." },
              ],
            },
            {
              title: "Business contacts we find ourselves",
              rows: [
                { term: "Data", text: "The name of a business, its public email address or social account, and what its public website or profile says. We take these only from places where the business published them itself." },
                { term: "Purpose", text: "To introduce our services to a business that may have use for them." },
                { term: "Legal basis", text: "Our legitimate interest in offering our work to other businesses. You can object at any time, without giving a reason: say so in one line and we will not write again. Ask us where we found your address and we will tell you." },
                { term: "Kept", text: "12 months after the last contact. If you object, we keep only the note not to contact you." },
              ],
            },
            {
              title: "Visit statistics",
              rows: [
                { term: "Data", text: "Pages opened, time on page and scroll depth, the site or campaign that led you here, country and city (derived from the connection, never from GPS), device type, browser, operating system, screen width, and which buttons and demos are used." },
                { term: "Purpose", text: "To see which pages help visitors and which do not." },
                { term: "Legal basis", text: "Our legitimate interest in improving the site, balanced by the safeguards in the next row." },
                { term: "Safeguards", text: "No cookies. Your IP address and browser type are mixed with a random code that changes every day and turned into a hash; the code is destroyed within three days, and the IP address itself is never stored in the statistics. Browsers that send Do Not Track or Global Privacy Control are not counted, and you can switch the counting off yourself in the [cookie settings](/privacy#cookies)." },
                { term: "Kept", text: "400 days, then deleted automatically." },
              ],
            },
            {
              title: "Technical and security data",
              rows: [
                { term: "Data", text: "Your IP address, browser type and the time of a request, as with any website." },
                { term: "Purpose", text: "To deliver pages, limit how often forms and the assistant can be used, and stop attacks." },
                { term: "Legal basis", text: "Our legitimate interest in, and legal duty of, keeping the service secure." },
                { term: "Kept", text: "In our own application we only count attempts, under a hash made with a code that changes every day, and delete the count within two days. The address itself is not stored. Our hosting provider keeps its own short-lived logs." },
              ],
            },
          ],
        },
        "If you do not give us the data a form needs, only that function stops working: without a way to reach you we cannot reply to a brief. The rest of the site stays open to you.",
      ],
    },
    {
      id: "never",
      title: "What we do not do",
      blocks: [
        {
          list: [
            "We do not sell or rent personal data, or trade it for anything.",
            "We do not build advertising profiles or follow you across other websites.",
            "We do not add you to a mailing list because you sent a brief or opened an account.",
            "We do not use your brief, your files or your account to train AI models.",
            "We do not ask for specific (sensitive) personal data such as health, biometric, genetic, criminal, children's or personal financial data. Please do not send it. If a project really needs it, we agree on separate safeguards in writing first.",
          ],
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies and browser storage",
      gist: "Only what the site needs to work and to remember your choices. No banner, because there is nothing to track you with.",
      blocks: [
        {
          cards: [
            { title: "adfa_session", rows: [{ term: "Type", text: "Cookie, set only when you sign in" }, { term: "Used for", text: "Keeps you signed in. Scripts on the page cannot read it." }, { term: "Lasts", text: "30 days, or until you sign out" }] },
            { title: "adfa_role", rows: [{ term: "Type", text: "Cookie, set only when you sign in" }, { term: "Used for", text: "Lets the menu show the right links. It gives no access by itself." }, { term: "Lasts", text: "30 days, or until you sign out" }] },
            { title: "adfa.language, adfa.languageAsked", rows: [{ term: "Type", text: "Local storage in your browser" }, { term: "Used for", text: "Remembers the language you chose and that you were asked." }, { term: "Lasts", text: "Until you clear your browser" }] },
            { title: "adfa_lang", rows: [{ term: "Type", text: "Cookie, set only when you choose a language" }, { term: "Used for", text: "Opens the home page in that language on your next visit. It holds two letters, the same for everyone who chose that language." }, { term: "Lasts", text: "180 days after your last visit" }] },
            { title: "adfa.currency", rows: [{ term: "Type", text: "Local storage in your browser" }, { term: "Used for", text: "Remembers whether you want to see prices in US dollars or rupiah." }, { term: "Lasts", text: "Until you clear your browser" }] },
            { title: "adfa.brief.draft", rows: [{ term: "Type", text: "Local storage in your browser" }, { term: "Used for", text: "Keeps the brief you are writing, so a closed tab does not cost you your answers. Files are not kept, and it is not sent to us." }, { term: "Lasts", text: "Until you send the brief. A draft left untouched for 30 days is deleted the next time the form opens" }] },
            { title: "adfa.search.recent, adfa.search.land", rows: [{ term: "Type", text: "Storage in your browser" }, { term: "Used for", text: "Shows your recent search results and scrolls to the one you picked. It is not sent to us." }, { term: "Lasts", text: "Until you clear your browser; the second only until the tab closes" }] },
            { title: "adfa-pages, adfa-files", rows: [{ term: "Type", text: "Copies of pages on your device (cache storage)" }, { term: "Used for", text: "Keeps the public pages you opened, with their images, so they still open on a weak signal or offline. Account pages and the dashboard are never copied. It is not sent to us." }, { term: "Lasts", text: "The 40 most recent pages, until you clear your browser" }] },
            { title: "adfa_privacy", rows: [{ term: "Type", text: "Cookie, set only when you switch something off in the cookie settings" }, { term: "Used for", text: "Remembers what you switched off, so we keep to it." }, { term: "Lasts", text: "180 days after your last visit, or until you switch everything back on" }] },
          ],
        },
        "In the cookie settings, here and at the bottom of every page, you can switch off what is not needed for signing in and delete what is kept. You can also delete or block all of it in your browser. The public pages keep working; signing in does not work without the session cookie.",
      ],
    },
    {
      id: "providers",
      title: "Who helps us process it",
      gist: "Seven services do technical work for us. They receive only what their task needs.",
      blocks: [
        {
          cards: [
            { title: "Vercel", rows: [{ term: "Task", text: "Hosts the site and runs its server functions" }, { term: "Receives", text: "Requests, IP addresses and everything that passes through the site" }, { term: "Where", text: "Our functions run in Singapore; pages are delivered from its worldwide network. United States company" }] },
            { title: "Neon", rows: [{ term: "Task", text: "Hosts the database" }, { term: "Receives", text: "Accounts, briefs and the files attached to them, chat messages and visit statistics, encrypted in transit and at rest" }, { term: "Where", text: "Singapore. United States company" }] },
            { title: "Web3Forms", rows: [{ term: "Task", text: "Delivers your brief to our inboxes" }, { term: "Receives", text: "The text of the brief, without the attached files. If it is unavailable, the brief still reaches us through our own database" }, { term: "Where", text: "Servers outside Indonesia" }] },
            { title: "Google (Gmail and Drive)", rows: [{ term: "Task", text: "Holds our email and working files" }, { term: "Receives", text: "Emails, briefs and project documents" }, { term: "Where", text: "Google's data centres worldwide" }] },
            { title: "Groq", rows: [{ term: "Task", text: "Runs the AI model behind the assistant and part of the search" }, { term: "Receives", text: "Your question, the recent messages of that conversation, your WhatsApp or Instagram profile name when you write to us there and, when you are signed in on the site, the account details named above. By its own documentation it does not keep this content by default, apart from short periods needed for reliability and abuse prevention" }, { term: "Where", text: "United States and its other data centres" }] },
            { title: "Kapso", rows: [{ term: "Task", text: "Connects our WhatsApp number to the assistant and our dashboard" }, { term: "Receives", text: "The messages to and from that number, with the phone number or account id and the profile name" }, { term: "Where", text: "Servers outside Indonesia. United States company" }] },
            { title: "Meta (WhatsApp and Instagram) and TikTok", rows: [{ term: "Task", text: "Carry the messages you send us there" }, { term: "Receives", text: "Your message and your account or phone number, under their own policies and as controllers in their own right" }, { term: "Where", text: "Worldwide" }] },
          ],
        },
        "When we replace or add a provider that handles your data, we update this list first.",
      ],
    },
    {
      id: "transfer",
      title: "Data outside Indonesia",
      blocks: [
        "The services above are run by companies abroad, so using the forms, the assistant or an account means your data is transferred to and processed in other countries, mainly Singapore and the United States. Under Article 56 of the PDP Law we tell you the following before you send anything.",
        {
          terms: [
            { term: "Purpose", text: "Hosting, storage, delivery of messages and AI answers, as listed per provider. Nothing else." },
            { term: "Instrument", text: "The service terms and data processing terms each provider offers, which set out how it must handle the data." },
            { term: "Protection", text: "Encryption in transit, restricted access, and sending as little as possible. Where a provider's terms or its country do not give protection equal to the PDP Law, we rely on the consent you give when you send a brief or open an account." },
            { term: "Risk", text: "Another country's authorities may have access rights that differ from Indonesia's, and enforcing your rights there can take longer. We reduce this by keeping the database in Singapore, by keeping data for a limited time, and by handling your request ourselves so that you do not have to approach a provider." },
          ],
        },
        "Would you rather not have your data transferred? Then do not use the form or the assistant, and write to us first so we can look for another way.",
      ],
    },
    {
      id: "share",
      title: "When we share it with others",
      blocks: [
        "Apart from the providers above, we disclose personal data only:",
        {
          list: [
            "when you ask us to or agree to it;",
            "to a specialist who works on your project, under a duty of confidentiality and only as far as the task needs;",
            "to legal, tax or accounting advisers bound by professional secrecy;",
            "to an authority or court, when the law requires it and the request is valid, limited to what is required;",
            "where needed to establish, exercise or defend a legal claim, including against someone who copies, impersonates or defrauds us or our clients;",
            "to the legal entity that takes over the studio's activities, for example when the studio is incorporated, merged or transferred. The same commitments continue to apply and you will be told beforehand.",
          ],
        },
      ],
    },
    {
      id: "keep",
      title: "How long we keep it",
      blocks: [
        "Each card above states a period. When it ends, or when the purpose falls away sooner, we delete the data or make it anonymous. Chat messages, statistics, expired sessions and old briefs are removed from the database by an automatic process; email is cleared by hand.",
        "We may keep specific data longer only while the law requires it, or while a dispute or an investigation that involves it is running, and then only for that purpose.",
        "Deleted data can remain briefly in the recovery copies of our providers, which expire by themselves.",
      ],
    },
    {
      id: "security",
      title: "How we protect it",
      blocks: [
        {
          list: [
            "All traffic to the site is encrypted (HTTPS).",
            "Passwords are stored as salted scrypt hashes. Nobody can read them, us included.",
            "Session codes are stored as hashes, in a cookie that scripts cannot read.",
            "Only the two founders have access to the dashboard with briefs, accounts and chats.",
            "Files attached to a brief are checked for their type before they are stored, and are served only to the two founders and to the account that sent them.",
            "Forms, sign-in and the assistant are limited in how often they can be used, to slow down abuse.",
            "We collect little and delete on schedule, because data that is not there cannot leak.",
          ],
        },
        `Did you find a weakness? Tell us at ${email} before you make it public and give us reasonable time to fix it. We will not take action against someone who reports in good faith, does not open or keep other people's data, and does not disrupt the service.`,
      ],
    },
    {
      id: "breach",
      title: "If something goes wrong",
      blocks: [
        "If a failure to protect personal data occurs, we notify the people affected and the competent authority in writing within 3 × 24 hours, as Article 46 of the PDP Law requires. The notice says which data is involved, when and how it happened, and what we have done and will do about it.",
        "If the failure seriously disrupts public services or has a serious impact on the public, we also announce it publicly.",
      ],
    },
    {
      id: "rights",
      title: "Your rights",
      gist: "They belong to you by law. Using them costs nothing and never counts against you.",
      blocks: [
        "Under Articles 5 to 13 of the PDP Law you may:",
        {
          list: [
            "know who we are, why we need your data and on what basis;",
            "complete, update or correct data that is wrong or out of date;",
            "see your data and receive a copy;",
            "have the processing stopped, and your data deleted or destroyed;",
            "withdraw consent you gave earlier. This does not affect what was done before you withdrew it;",
            "object to a decision based solely on automated processing;",
            "have processing delayed or restricted in proportion to its purpose;",
            "receive your data in a commonly used, machine-readable format, or have it sent to another controller where the systems allow;",
            "object to processing based on our legitimate interest, including any message in which we offer our services;",
            "sue and receive compensation for violations in the processing of your data, as the law provides.",
          ],
        },
      ],
    },
    {
      id: "request",
      title: "How to use your rights",
      blocks: [
        "The quickest way is your [account page](/account): correct your profile, remove your photo or delete the whole account there, without asking anyone.",
        `For everything else, write to ${email} with the subject “Personal data” and say what you want. Send it from the address the data belongs to, so we can recognise you. We may ask one or two questions to confirm it is you, and never for more documents than needed.`,
        "We act on a request to see, correct or copy data, to withdraw consent, or to delay or restrict processing within **3 × 24 hours** after we receive it complete and confirmed. If a request takes longer by its nature, we tell you within the same time what we have done and when the rest will be ready.",
        "It is free. We refuse only where the law allows it, for example when an answer would reveal someone else's data or endanger safety, and we always explain why.",
        "Someone else may ask on your behalf with a written authorisation from you. For a child, a parent or guardian may do so.",
      ],
    },
    {
      id: "automated",
      title: "AI and automated decisions",
      blocks: [
        "The Quartermaster, the assistant on our WhatsApp number and in our Instagram messages, and part of the search use an AI model. It gives information. It does not decide whether we take a project, what it costs or who you are; people do that.",
        "No decision with legal or similarly significant effect on you is made by a machine alone.",
      ],
    },
    {
      id: "children",
      title: "Children",
      blocks: [
        "Our services are meant for businesses and adults. An account or a brief requires you to be at least 18, or to have the consent of a parent or guardian.",
        "If we learn that we hold a child's data without that consent, we delete it. A parent or guardian who suspects this can write to us.",
      ],
    },
    {
      id: "clients",
      title: "Data inside projects we build for clients",
      blocks: [
        "A website, chatbot or dashboard we build may hold the data of our client's own customers. In that case the client is the controller and we are the **processor**: we handle that data only on the client's written instructions, for the project, and under a data processing agreement.",
        "Are you a customer of one of our clients? Please contact that business first. If you write to us, we pass your request on.",
      ],
    },
    {
      id: "links",
      title: "Demos and other websites",
      blocks: [
        "Our concept projects open on their own addresses. The businesses and people in them are fictional; please do not enter real personal data there.",
        "Links to social media and other websites lead to places with their own policies, which we do not control.",
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      blocks: [
        "When the site or the law changes, we update this page and its date. If a change matters to you, such as a new purpose, a new category of data or a new kind of recipient, we announce it here and email account holders **before** it takes effect, and we ask for fresh consent where the law requires it.",
        `Earlier versions are available on request at ${email}.`,
      ],
    },
    {
      id: "complaints",
      title: "Questions and complaints",
      blocks: [
        `Not happy with how we handle your data? Write to ${email}. We would like the chance to put it right first.`,
        "You can also complain to the authority responsible for personal data protection in Indonesia, or go to court. Nothing in this policy limits that right or any other right the law gives you.",
        "This policy exists in Indonesian and English. If the two differ, the Indonesian version applies.",
      ],
    },
  ],
};

const id: LegalDoc = {
  title: "Kebijakan privasi",
  tab: "Privasi",
  description: `Apa yang ${site.name} lakukan dengan data pribadi: data apa yang kami terima, untuk apa, dasar hukumnya, siapa yang memprosesnya, berapa lama disimpan, dan cara menghapusnya.`,
  h1: "Data Anda,",
  h1em: "dijelaskan apa adanya.",
  lead: `Setiap jenis data yang diterima ${site.name}, untuk apa, siapa yang membantu memprosesnya, berapa lama disimpan, dan bagaimana Anda tetap memegang kendali.`,
  summary: {
    title: "Singkatnya",
    items: [
      "Data Anda kami pakai untuk membalas Anda, mengerjakan proyek yang Anda percayakan, dan menjalankan situs ini. Tidak pernah kami jual.",
      "Tanpa pixel iklan, tanpa analytics pihak ketiga, dan tanpa cookie pelacak.",
      "Pesan chat dihapus otomatis setelah 90 hari, statistik kunjungan setelah 400 hari.",
      `Anda bisa melihat, memperbaiki, menyalin, atau menghapus data Anda kapan saja, gratis. Kirim email ke ${email}.`,
    ],
  },
  sections: [
    {
      id: "who",
      title: "Siapa yang bertanggung jawab",
      blocks: [
        `Kebijakan ini diterbitkan oleh ${site.name} (“kami”), studio digital yang didirikan dan dijalankan oleh Adam Mucoffa dan Alfarez Prajantoro, berbasis di ${site.country}. Kami yang menentukan tujuan dan cara data pribadi di halaman ini digunakan, sehingga kami bertindak sebagai **Pengendali Data Pribadi** menurut Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (“UU PDP”).`,
        "Kebijakan ini berlaku untuk adfastones.com, email kami, akun WhatsApp, Instagram, dan TikTok kami, serta hubungan kami dengan calon klien, klien, dan mitra.",
        `Untuk segala hal tentang data pribadi, kirim email ke ${email} dengan subjek “Data pribadi”. Salah satu founder akan membaca dan menjawabnya.`,
      ],
    },
    {
      id: "collect",
      title: "Data yang kami terima, dan untuk apa",
      gist: "Ada sembilan situasi di mana kami menerima data. Setiap kartu menyebut datanya, tujuannya, dasar hukumnya, dan lama penyimpanannya.",
      blocks: [
        "Dasar hukum di bawah ini mengikuti Pasal 20 UU PDP. Kami hanya meminta data yang diperlukan untuk tujuannya; kolom bertanda opsional memang boleh dikosongkan.",
        {
          cards: [
            {
              title: "Brief proyek",
              rows: [
                { term: "Data", text: "Nama, alamat email atau nomor WhatsApp, layanan, paket, pilihan, dan waktu yang Anda pilih, perkiraan harga yang ditampilkan untuk pilihan itu, dan cerita tentang proyeknya. Sesuai layanan yang dipilih, formulir juga menanyakan bisnis Anda (nama, kota, bidang usaha, pembeli, dan tujuan), produknya sendiri (misalnya halaman yang dibutuhkan, produk dan harga, pertanyaan yang sering masuk dari pelanggan, data dan aplikasi yang dipakai), brand Anda (warna, font, contoh yang disukai), akun apa saja yang sudah Anda punya, peran Anda, kisaran budget dan tanggal yang dikejar, serta, kalau Anda mau, nama dan alamat untuk kontrak dan invoice. Yang wajib hanya nama, satu cara menghubungi Anda, dan cerita singkat. Kami juga menyimpan bahasa, negara, halaman tempat brief dikirim, situs yang membawa Anda ke sini, dan kaitan ke akun Anda kalau Anda sedang masuk. Tidak ada yang Anda ketik keluar dari browser sebelum Anda menekan Kirim." },
                { term: "File", text: "Anda boleh melampirkan sampai delapan file: logo, foto, serta daftar harga, contoh data, atau screenshot chat. File disimpan bersama brief di database kami dan tidak dikirim lewat email. Hanya kedua founder yang bisa membukanya, dan Anda sendiri dari akun Anda kalau saat mengirim Anda sedang masuk. Mohon tutup dulu nama dan nomor HP pelanggan Anda di contoh data." },
                { term: "Tidak pernah diminta", text: "Kata sandi. Kalau proyek memerlukan akses ke salah satu akun Anda, Anda mengundang kami sebagai admin atau masuk sendiri, dan akses itu dicabut saat serah terima." },
                { term: "Tujuan", text: "Membalas Anda, memahami kebutuhannya, dan menyiapkan penawaran." },
                { term: "Dasar hukum", text: "Langkah sebelum perjanjian atas permintaan Anda, dan persetujuan Anda di formulir." },
                { term: "Disimpan", text: "Sampai 24 bulan setelah perubahan terakhir, kalau tidak menjadi proyek. Kalau menjadi proyek, brief masuk ke catatan proyek di bawah. File lampiran ikut terhapus bersama brief." },
              ],
            },
            {
              title: "Quartermaster, asisten chat kami",
              rows: [
                { term: "Data", text: "Yang Anda ketik dan yang ia jawab. Kalau Anda sedang masuk ke akun, percakapan terhubung ke akun Anda, dan asisten juga menerima nama, perusahaan, kota, serta status brief Anda supaya bisa menjawab secara personal. Mohon jangan menulis hal yang bersifat rahasia." },
                { term: "Tujuan", text: "Menjawab Anda, melihat apa yang ditanyakan pengunjung, memperbaiki asisten, dan mencegah penyalahgunaan." },
                { term: "Dasar hukum", text: "Kepentingan yang sah untuk menjawab pengunjung, dan pelaksanaan layanan yang Anda minta saat Anda masuk ke akun." },
                { term: "Disimpan", text: "90 hari, lalu dihapus otomatis. Kalau Anda menghapus akun, percakapan yang terhubung dengannya langsung ikut dihapus." },
              ],
            },
            {
              title: "Pencarian di situs",
              rows: [
                { term: "Data", text: "Yang Anda ketik dicocokkan di browser Anda sendiri. Pencarian yang tidak bisa ditebak browser juga dikirim ke model AI, yang hanya menunjuk ke halaman situs ini. Saat Anda memilih hasil, kata pencariannya kami simpan di statistik kunjungan." },
                { term: "Tujuan", text: "Menemukan halaman yang tepat dan memahami apa yang dicari orang." },
                { term: "Dasar hukum", text: "Kepentingan yang sah agar situs berfungsi dengan baik." },
                { term: "Disimpan", text: "Paling lama 15 menit di memori server; 400 hari sebagai bagian dari statistik." },
              ],
            },
            {
              title: "Akun Anda",
              rows: [
                { term: "Data", text: "Nama, alamat email, dan kata sandi yang hanya kami simpan sebagai hash yang tidak bisa dibalik. Opsional: foto profil, nomor WhatsApp, perusahaan, kota, dan catatan singkat tentang Anda. Kami juga menyimpan kapan Anda mendaftar, kapan terakhir masuk, browser dari setiap sesi aktif, serta versi dokumen ini yang Anda setujui dan waktunya." },
                { term: "Tujuan", text: "Agar Anda bisa masuk, mengikuti status brief, dan mengatur profil, serta sebagai bukti bahwa persetujuan Anda memang diberikan." },
                { term: "Dasar hukum", text: "Pelaksanaan perjanjian akun, dan persetujuan Anda untuk data opsional. Profil dan foto hanya terlihat oleh Anda dan kedua founder." },
                { term: "Disimpan", text: "Selama akunnya ada. Anda bisa menghapusnya sendiri di halaman akun, lengkap dengan profil, foto, sesi, dan percakapan yang terhubung. Brief yang pernah dikirim mengikuti jangka waktunya sendiri di atas, atau dihapus lebih cepat kalau Anda memintanya. Sesi berakhir setelah 30 hari." },
              ],
            },
            {
              title: "Email dan pesan langsung",
              rows: [
                { term: "Data", text: "Yang Anda kirim lewat email, WhatsApp, Instagram, TikTok, atau saluran lain, beserta alamat, nomor telepon, atau nama akun Anda." },
                { term: "Tujuan", text: "Membalas dan mengingat apa yang sudah disepakati." },
                { term: "Dasar hukum", text: "Langkah atas permintaan Anda, perjanjian, atau kepentingan yang sah dalam mengelola korespondensi." },
                { term: "Disimpan", text: "24 bulan setelah pesan terakhir, atau sebagai bagian dari catatan proyek." },
              ],
            },
            {
              title: "Nomor WhatsApp, pesan dan komentar Instagram, dan asistennya",
              rows: [
                { term: "Data", text: "Nomor WhatsApp atau id akun Anda, atau nama pengguna dan id akun Instagram Anda, nama profil, yang Anda tulis ke nomor bisnis atau akun Instagram kami, komentar di postingan kami, pesan sebelumnya di chat yang sama, dan balasannya. Asisten otomatis bisa menjawab lebih dulu. Asisten tidak bisa membuka foto, pesan suara, atau file; founder yang membukanya. Mohon jangan pernah mengirim kata sandi, kode, atau nomor kartu." },
                { term: "Tujuan", text: "Menjawab Anda dengan cepat, memungkinkan founder mengambil alih, dan melihat di dashboard kami pertanyaan mana yang belum selesai." },
                { term: "Dasar hukum", text: "Langkah atas permintaan Anda, dan kepentingan yang sah untuk menjawab orang yang menghubungi kami. Anda bisa meminta bicara dengan manusia kapan saja di chat itu, dan asisten akan menyerahkannya." },
                { term: "Disimpan", text: "90 hari di dashboard kami, lalu dihapus otomatis. Chat di aplikasi WhatsApp atau Instagram mengikuti jangka waktu pesan langsung di atas." },
              ],
            },
            {
              title: "Klien dan proyeknya",
              rows: [
                { term: "Data", text: "Data kontak dan penagihan, blueprint yang disetujui, invoice dan bukti pembayaran, korespondensi proyek, dan akses yang Anda berikan ke akun-akun Anda." },
                { term: "Tujuan", text: "Mengerjakan dan merawat proyek, menagih, serta menegakkan atau membela hak secara hukum." },
                { term: "Dasar hukum", text: "Perjanjian, kewajiban hukum tentang pembukuan dan pajak, serta kepentingan yang sah untuk melindungi hak kami." },
                { term: "Disimpan", text: "Selama proyek dan paling lama 10 tahun sesudahnya untuk catatan keuangan dan dokumen pendukungnya. Akses ke akun Anda dicabut saat serah terima atau saat paket perawatan berakhir." },
              ],
            },
            {
              title: "Kontak bisnis yang kami temukan sendiri",
              rows: [
                { term: "Data", text: "Nama usaha, alamat email atau akun media sosialnya yang terbuka untuk umum, dan isi website atau profil publiknya. Kami hanya mengambilnya dari tempat yang dipublikasikan oleh usaha itu sendiri." },
                { term: "Tujuan", text: "Memperkenalkan layanan kami kepada usaha yang mungkin membutuhkannya." },
                { term: "Dasar hukum", text: "Kepentingan yang sah untuk menawarkan karya kami kepada usaha lain. Anda boleh menolak kapan saja tanpa alasan: cukup satu kalimat dan kami tidak akan menghubungi lagi. Kalau Anda bertanya dari mana alamatnya, kami jawab." },
                { term: "Disimpan", text: "12 bulan setelah kontak terakhir. Kalau Anda menolak, yang kami simpan hanya catatan untuk tidak menghubungi Anda." },
              ],
            },
            {
              title: "Statistik kunjungan",
              rows: [
                { term: "Data", text: "Halaman yang dibuka, lama membaca dan kedalaman scroll, situs atau kampanye yang membawa Anda ke sini, negara dan kota (diperkirakan dari koneksi, bukan GPS), jenis perangkat, browser, sistem operasi, lebar layar, serta tombol dan demo yang dipakai." },
                { term: "Tujuan", text: "Mengetahui halaman mana yang membantu pengunjung dan mana yang tidak." },
                { term: "Dasar hukum", text: "Kepentingan yang sah untuk memperbaiki situs, diimbangi pengaman di baris berikut." },
                { term: "Pengaman", text: "Tanpa cookie. Alamat IP dan jenis browser dicampur dengan kode acak yang berganti setiap hari lalu diubah menjadi hash; kodenya dimusnahkan dalam tiga hari, dan alamat IP-nya tidak pernah disimpan di statistik. Browser yang mengirim Do Not Track atau Global Privacy Control tidak dihitung, dan Anda bisa mematikan penghitungannya sendiri di [pengaturan cookie](/privacy#cookies)." },
                { term: "Disimpan", text: "400 hari, lalu dihapus otomatis." },
              ],
            },
            {
              title: "Data teknis dan keamanan",
              rows: [
                { term: "Data", text: "Alamat IP, jenis browser, dan waktu permintaan, seperti pada website mana pun." },
                { term: "Tujuan", text: "Menampilkan halaman, membatasi frekuensi pemakaian formulir dan asisten, dan menghentikan serangan." },
                { term: "Dasar hukum", text: "Kepentingan yang sah dan kewajiban hukum untuk menjaga keamanan layanan." },
                { term: "Disimpan", text: "Di aplikasi kami yang dicatat hanya jumlah percobaan, di bawah hash dengan kode yang berganti setiap hari, dan hitungannya dihapus paling lambat dua hari. Alamatnya sendiri tidak disimpan. Penyedia hosting menyimpan log-nya sendiri dalam jangka pendek." },
              ],
            },
          ],
        },
        "Kalau Anda tidak memberikan data yang diperlukan sebuah formulir, hanya fungsi itu yang tidak berjalan: tanpa kontak, kami tidak bisa membalas brief. Bagian lain situs tetap terbuka untuk Anda.",
      ],
    },
    {
      id: "never",
      title: "Yang tidak kami lakukan",
      blocks: [
        {
          list: [
            "Kami tidak menjual, menyewakan, atau menukar data pribadi dengan apa pun.",
            "Kami tidak membuat profil iklan atau mengikuti Anda di website lain.",
            "Kami tidak memasukkan Anda ke mailing list hanya karena Anda mengirim brief atau membuat akun.",
            "Kami tidak memakai brief, file, atau akun Anda untuk melatih model AI.",
            "Kami tidak meminta data pribadi yang bersifat spesifik seperti data kesehatan, biometrik, genetika, catatan kejahatan, data anak, atau data keuangan pribadi. Mohon tidak mengirimkannya. Kalau sebuah proyek benar-benar memerlukannya, pengaman khusus disepakati tertulis lebih dulu.",
          ],
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookie dan penyimpanan browser",
      gist: "Hanya yang diperlukan agar situs berfungsi dan mengingat pilihan Anda. Tidak ada banner, karena memang tidak ada alat untuk melacak Anda.",
      blocks: [
        {
          cards: [
            { title: "adfa_session", rows: [{ term: "Jenis", text: "Cookie, hanya dipasang saat Anda masuk ke akun" }, { term: "Kegunaan", text: "Menjaga Anda tetap masuk. Tidak bisa dibaca oleh skrip di halaman." }, { term: "Berlaku", text: "30 hari, atau sampai Anda keluar" }] },
            { title: "adfa_role", rows: [{ term: "Jenis", text: "Cookie, hanya dipasang saat Anda masuk ke akun" }, { term: "Kegunaan", text: "Membantu menu menampilkan tautan yang sesuai. Cookie ini tidak memberi akses apa pun." }, { term: "Berlaku", text: "30 hari, atau sampai Anda keluar" }] },
            { title: "adfa.language, adfa.languageAsked", rows: [{ term: "Jenis", text: "Penyimpanan lokal di browser Anda" }, { term: "Kegunaan", text: "Mengingat bahasa yang Anda pilih dan bahwa pertanyaannya sudah pernah tampil." }, { term: "Berlaku", text: "Sampai Anda membersihkan browser" }] },
            { title: "adfa_lang", rows: [{ term: "Jenis", text: "Cookie, hanya dipasang saat Anda memilih bahasa" }, { term: "Kegunaan", text: "Membuka beranda dalam bahasa itu di kunjungan berikutnya. Isinya dua huruf, sama untuk semua orang yang memilih bahasa itu." }, { term: "Berlaku", text: "180 hari sejak kunjungan terakhir Anda" }] },
            { title: "adfa.currency", rows: [{ term: "Jenis", text: "Penyimpanan lokal di browser Anda" }, { term: "Kegunaan", text: "Mengingat apakah Anda ingin melihat harga dalam rupiah atau dolar AS." }, { term: "Berlaku", text: "Sampai Anda membersihkan browser" }] },
            { title: "adfa.brief.draft", rows: [{ term: "Jenis", text: "Penyimpanan lokal di browser Anda" }, { term: "Kegunaan", text: "Menyimpan brief yang sedang Anda tulis, supaya jawaban Anda tidak hilang kalau tab tertutup. File tidak ikut disimpan, dan tidak dikirim ke kami." }, { term: "Berlaku", text: "Sampai brief dikirim. Draf yang tidak disentuh selama 30 hari dihapus saat formulir dibuka lagi" }] },
            { title: "adfa.search.recent, adfa.search.land", rows: [{ term: "Jenis", text: "Penyimpanan di browser Anda" }, { term: "Kegunaan", text: "Menampilkan hasil pencarian terakhir dan menggulir ke hasil yang Anda pilih. Tidak dikirim ke kami." }, { term: "Berlaku", text: "Sampai Anda membersihkan browser; yang kedua hanya sampai tab ditutup" }] },
            { title: "adfa-pages, adfa-files", rows: [{ term: "Jenis", text: "Salinan halaman di perangkat Anda (cache storage)" }, { term: "Kegunaan", text: "Menyimpan halaman publik yang Anda buka beserta gambarnya, supaya tetap terbuka saat sinyal lemah atau offline. Halaman akun dan dashboard tidak pernah disalin. Tidak dikirim ke kami." }, { term: "Berlaku", text: "40 halaman terbaru, sampai Anda membersihkan browser" }] },
            { title: "adfa_privacy", rows: [{ term: "Jenis", text: "Cookie, hanya dipasang saat Anda mematikan sesuatu di pengaturan cookie" }, { term: "Kegunaan", text: "Mengingat apa yang Anda matikan, supaya kami mematuhinya." }, { term: "Berlaku", text: "180 hari sejak kunjungan terakhir Anda, atau sampai semuanya Anda nyalakan lagi" }] },
          ],
        },
        "Di pengaturan cookie, di sini dan di bagian bawah setiap halaman, Anda bisa mematikan yang tidak diperlukan untuk masuk ke akun dan menghapus yang tersimpan. Semuanya juga bisa Anda hapus atau blokir lewat browser. Halaman publik tetap berfungsi; masuk ke akun tidak bisa tanpa cookie sesi.",
      ],
    },
    {
      id: "providers",
      title: "Siapa yang membantu memprosesnya",
      gist: "Tujuh layanan mengerjakan urusan teknis untuk kami. Mereka hanya menerima data yang diperlukan untuk tugasnya.",
      blocks: [
        {
          cards: [
            { title: "Vercel", rows: [{ term: "Tugas", text: "Hosting situs dan menjalankan fungsi servernya" }, { term: "Menerima", text: "Permintaan, alamat IP, dan semua yang melewati situs" }, { term: "Lokasi", text: "Fungsi kami berjalan di Singapura; halaman dikirim dari jaringannya di seluruh dunia. Perusahaan Amerika Serikat" }] },
            { title: "Neon", rows: [{ term: "Tugas", text: "Hosting database" }, { term: "Menerima", text: "Akun, brief beserta file lampirannya, pesan chat, dan statistik kunjungan, terenkripsi saat dikirim dan saat disimpan" }, { term: "Lokasi", text: "Singapura. Perusahaan Amerika Serikat" }] },
            { title: "Web3Forms", rows: [{ term: "Tugas", text: "Mengantar brief Anda ke inbox kami" }, { term: "Menerima", text: "Teks brief, tanpa file lampirannya. Kalau sedang tidak tersedia, brief tetap sampai ke kami lewat database kami sendiri" }, { term: "Lokasi", text: "Server di luar Indonesia" }] },
            { title: "Google (Gmail dan Drive)", rows: [{ term: "Tugas", text: "Menyimpan email dan file kerja kami" }, { term: "Menerima", text: "Email, brief, dan dokumen proyek" }, { term: "Lokasi", text: "Pusat data Google di seluruh dunia" }] },
            { title: "Groq", rows: [{ term: "Tugas", text: "Menjalankan model AI di balik asisten dan sebagian pencarian" }, { term: "Menerima", text: "Pertanyaan Anda, pesan-pesan terakhir di percakapan itu, nama profil WhatsApp atau Instagram Anda kalau Anda menulis ke kami di sana, dan data akun yang disebut di atas kalau Anda sedang masuk di situs. Menurut dokumentasinya, isi ini secara bawaan tidak disimpan, kecuali dalam jangka pendek untuk keandalan layanan dan pencegahan penyalahgunaan" }, { term: "Lokasi", text: "Amerika Serikat dan pusat datanya yang lain" }] },
            { title: "Kapso", rows: [{ term: "Tugas", text: "Menghubungkan nomor WhatsApp kami dengan asisten dan dashboard kami" }, { term: "Menerima", text: "Pesan ke dan dari nomor itu, beserta nomor telepon atau id akun dan nama profilnya" }, { term: "Lokasi", text: "Server di luar Indonesia. Perusahaan Amerika Serikat" }] },
            { title: "Meta (WhatsApp dan Instagram) dan TikTok", rows: [{ term: "Tugas", text: "Membawa pesan yang Anda kirim ke kami di sana" }, { term: "Menerima", text: "Pesan serta akun atau nomor telepon Anda, menurut kebijakan mereka sendiri dan sebagai pengendali data yang berdiri sendiri" }, { term: "Lokasi", text: "Seluruh dunia" }] },
          ],
        },
        "Kalau kami mengganti atau menambah penyedia yang memproses data Anda, daftar ini kami perbarui lebih dulu.",
      ],
    },
    {
      id: "transfer",
      title: "Data di luar Indonesia",
      blocks: [
        "Layanan di atas dijalankan oleh perusahaan di luar negeri. Artinya, saat Anda memakai formulir, asisten, atau akun, data Anda ditransfer ke dan diproses di negara lain, terutama Singapura dan Amerika Serikat. Sesuai Pasal 56 UU PDP, hal berikut kami sampaikan sebelum Anda mengirim apa pun.",
        {
          terms: [
            { term: "Tujuan", text: "Hosting, penyimpanan, pengantaran pesan, dan jawaban AI, sesuai daftar per penyedia. Tidak untuk hal lain." },
            { term: "Instrumen", text: "Ketentuan layanan dan ketentuan pemrosesan data dari masing-masing penyedia, yang mengatur bagaimana data harus diperlakukan." },
            { term: "Pelindungan", text: "Enkripsi saat pengiriman, akses terbatas, dan mengirim data sesedikit mungkin. Kalau ketentuan penyedia atau hukum negaranya tidak memberi pelindungan yang setara dengan UU PDP, kami mendasarkannya pada persetujuan yang Anda berikan saat mengirim brief atau membuat akun." },
            { term: "Risiko", text: "Otoritas negara lain bisa punya hak akses yang berbeda dari Indonesia, dan menegakkan hak Anda di sana bisa lebih lama. Risiko ini kami kurangi dengan menempatkan database di Singapura, membatasi masa simpan, dan menangani permintaan Anda sendiri sehingga Anda tidak perlu menghubungi penyedianya." },
          ],
        },
        "Tidak ingin data Anda ditransfer? Jangan pakai formulir atau asistennya, dan hubungi kami dulu supaya kita cari cara lain.",
      ],
    },
    {
      id: "share",
      title: "Kapan data dibagikan ke pihak lain",
      blocks: [
        "Di luar penyedia di atas, kami hanya mengungkapkan data pribadi:",
        {
          list: [
            "kalau Anda memintanya atau menyetujuinya;",
            "kepada tenaga ahli yang ikut mengerjakan proyek Anda, dengan kewajiban menjaga kerahasiaan dan sebatas yang diperlukan tugasnya;",
            "kepada penasihat hukum, pajak, atau akuntansi yang terikat kerahasiaan profesi;",
            "kepada otoritas atau pengadilan, kalau hukum mewajibkannya dan permintaannya sah, sebatas yang diwajibkan;",
            "kalau diperlukan untuk menegakkan atau membela hak secara hukum, termasuk terhadap pihak yang meniru, menyamar sebagai, atau menipu dengan nama kami atau klien kami;",
            "kepada badan hukum atau badan usaha yang meneruskan kegiatan studio, misalnya saat studio dibentuk menjadi badan usaha, digabung, atau dialihkan. Komitmen yang sama tetap berlaku dan Anda diberi tahu lebih dulu.",
          ],
        },
      ],
    },
    {
      id: "keep",
      title: "Berapa lama disimpan",
      blocks: [
        "Setiap kartu di atas menyebut jangka waktunya. Setelah berakhir, atau kalau tujuannya sudah tidak ada sebelum itu, data kami hapus atau kami jadikan anonim. Pesan chat, statistik, sesi yang kedaluwarsa, dan brief lama dihapus dari database oleh proses otomatis; email dibersihkan secara manual.",
        "Data tertentu kami simpan lebih lama hanya selama hukum mewajibkannya, atau selama ada sengketa atau pemeriksaan yang berkaitan dengannya, dan hanya untuk keperluan itu.",
        "Data yang sudah dihapus bisa bertahan sebentar di salinan pemulihan milik penyedia kami, yang kedaluwarsa dengan sendirinya.",
      ],
    },
    {
      id: "security",
      title: "Bagaimana kami melindunginya",
      blocks: [
        {
          list: [
            "Semua lalu lintas ke situs ini terenkripsi (HTTPS).",
            "Kata sandi disimpan sebagai hash scrypt dengan salt. Tidak ada yang bisa membacanya, termasuk kami.",
            "Kode sesi disimpan sebagai hash, dengan cookie yang tidak bisa dibaca skrip.",
            "Hanya kedua founder yang bisa membuka dashboard berisi brief, akun, dan chat.",
            "File yang dilampirkan ke brief diperiksa jenisnya sebelum disimpan, dan hanya bisa dibuka oleh kedua founder serta akun yang mengirimnya.",
            "Formulir, halaman masuk, dan asisten dibatasi frekuensi pemakaiannya untuk menahan penyalahgunaan.",
            "Kami mengumpulkan sedikit dan menghapus sesuai jadwal, karena data yang tidak ada tidak bisa bocor.",
          ],
        },
        `Menemukan celah keamanan? Beri tahu kami di ${email} sebelum mempublikasikannya dan beri kami waktu yang wajar untuk memperbaikinya. Kami tidak akan menuntut orang yang melapor dengan iktikad baik, tidak membuka atau menyimpan data orang lain, dan tidak mengganggu layanan.`,
      ],
    },
    {
      id: "breach",
      title: "Kalau terjadi kegagalan pelindungan",
      blocks: [
        "Kalau terjadi kegagalan pelindungan data pribadi, kami memberi tahu secara tertulis orang yang terdampak dan lembaga yang berwenang paling lambat 3 × 24 jam, sesuai Pasal 46 UU PDP. Pemberitahuannya memuat data apa yang terungkap, kapan dan bagaimana terjadinya, serta apa yang sudah dan akan kami lakukan.",
        "Kalau kegagalan itu mengganggu pelayanan publik atau berdampak serius bagi masyarakat, kami juga mengumumkannya kepada publik.",
      ],
    },
    {
      id: "rights",
      title: "Hak Anda",
      gist: "Hak ini diberikan undang-undang. Memakainya gratis dan tidak akan merugikan Anda.",
      blocks: [
        "Menurut Pasal 5 sampai Pasal 13 UU PDP, Anda berhak:",
        {
          list: [
            "mengetahui siapa kami, untuk apa data Anda diminta, dan apa dasar hukumnya;",
            "melengkapi, memperbarui, atau memperbaiki data yang keliru atau sudah usang;",
            "melihat data Anda dan mendapat salinannya;",
            "meminta pemrosesan diakhiri dan data Anda dihapus atau dimusnahkan;",
            "menarik persetujuan yang pernah Anda berikan. Yang sudah dilakukan sebelum penarikan tetap sah;",
            "mengajukan keberatan atas keputusan yang hanya didasarkan pada pemrosesan otomatis;",
            "meminta pemrosesan ditunda atau dibatasi secara proporsional sesuai tujuannya;",
            "menerima data Anda dalam format yang lazim dan bisa dibaca sistem elektronik, atau meminta kami mengirimkannya ke pengendali lain kalau sistemnya memungkinkan;",
            "menolak pemrosesan yang didasarkan pada kepentingan yang sah, termasuk pesan penawaran layanan kami;",
            "menggugat dan menerima ganti rugi atas pelanggaran pemrosesan data Anda, sesuai peraturan yang berlaku.",
          ],
        },
      ],
    },
    {
      id: "request",
      title: "Cara memakai hak Anda",
      blocks: [
        "Cara tercepat adalah lewat [halaman akun](/account): perbaiki profil, hapus foto, atau hapus seluruh akun di sana, tanpa perlu meminta ke siapa pun.",
        `Untuk hal lain, kirim email ke ${email} dengan subjek “Data pribadi” dan sebutkan apa yang Anda minta. Kirim dari alamat yang datanya ingin diurus supaya kami bisa mengenali Anda. Kami mungkin bertanya satu atau dua hal untuk memastikan itu memang Anda, dan tidak meminta dokumen lebih dari yang diperlukan.`,
        "Permintaan untuk melihat, memperbaiki, atau menyalin data, menarik persetujuan, serta menunda atau membatasi pemrosesan kami jalankan paling lambat **3 × 24 jam** setelah permintaannya lengkap dan terverifikasi. Kalau sifat permintaannya butuh waktu lebih lama, dalam waktu yang sama kami sampaikan apa yang sudah dikerjakan dan kapan sisanya selesai.",
        "Semuanya gratis. Kami hanya menolak kalau hukum memperbolehkannya, misalnya karena jawabannya akan mengungkap data orang lain atau membahayakan keamanan, dan alasannya selalu kami jelaskan.",
        "Orang lain boleh mengajukan permintaan untuk Anda dengan surat kuasa. Untuk anak, orang tua atau wali yang mengajukannya.",
      ],
    },
    {
      id: "automated",
      title: "AI dan keputusan otomatis",
      blocks: [
        "Quartermaster, asisten di nomor WhatsApp dan pesan Instagram kami, dan sebagian pencarian memakai model AI. Tugasnya memberi informasi. Ia tidak memutuskan apakah sebuah proyek kami terima, berapa harganya, atau siapa Anda; manusia yang memutuskan.",
        "Tidak ada keputusan yang berakibat hukum atau berdampak signifikan bagi Anda yang dibuat oleh mesin saja.",
      ],
    },
    {
      id: "children",
      title: "Anak-anak",
      blocks: [
        "Layanan kami ditujukan untuk usaha dan orang dewasa. Untuk membuat akun atau mengirim brief, Anda harus berusia minimal 18 tahun atau memiliki persetujuan orang tua atau wali.",
        "Kalau kami mengetahui ada data anak tanpa persetujuan itu, datanya kami hapus. Orang tua atau wali yang menduga hal ini terjadi bisa menghubungi kami.",
      ],
    },
    {
      id: "clients",
      title: "Data di dalam proyek klien",
      blocks: [
        "Website, chatbot, atau dashboard yang kami bangun bisa berisi data pelanggan milik klien. Dalam hal itu klien adalah pengendali dan kami adalah **Prosesor Data Pribadi**: data tersebut hanya kami proses atas perintah tertulis klien, untuk proyeknya, dan berdasarkan perjanjian pemrosesan data.",
        "Anda pelanggan dari klien kami? Hubungi usaha itu lebih dulu. Kalau Anda menulis ke kami, permintaannya kami teruskan.",
      ],
    },
    {
      id: "links",
      title: "Demo dan situs lain",
      blocks: [
        "Proyek konsep kami dibuka di alamatnya sendiri. Usaha dan orang di dalamnya fiktif; mohon jangan memasukkan data pribadi sungguhan di sana.",
        "Tautan ke media sosial dan situs lain menuju tempat dengan kebijakannya masing-masing, di luar kendali kami.",
      ],
    },
    {
      id: "changes",
      title: "Perubahan kebijakan",
      blocks: [
        "Kalau situs atau aturannya berubah, halaman ini dan tanggalnya kami perbarui. Kalau perubahannya penting bagi Anda, misalnya tujuan baru, jenis data baru, atau jenis penerima baru, kami umumkan di sini dan lewat email ke pemilik akun **sebelum** berlaku, dan kami meminta persetujuan baru kalau hukum mewajibkannya.",
        `Versi sebelumnya bisa diminta lewat ${email}.`,
      ],
    },
    {
      id: "complaints",
      title: "Pertanyaan dan keluhan",
      blocks: [
        `Tidak puas dengan cara kami memperlakukan data Anda? Kirim email ke ${email}. Kami ingin diberi kesempatan memperbaikinya lebih dulu.`,
        "Anda juga bisa mengadu ke lembaga yang berwenang di bidang pelindungan data pribadi di Indonesia, atau menempuh jalur pengadilan. Tidak ada bagian dari kebijakan ini yang membatasi hak itu maupun hak lain yang diberikan undang-undang.",
        "Kebijakan ini tersedia dalam Bahasa Indonesia dan Inggris. Kalau ada perbedaan, versi Bahasa Indonesia yang berlaku.",
      ],
    },
  ],
};

export function privacyFor(lang: LegalLang): LegalDoc {
  return lang === "id" ? id : en;
}
