import { site } from "../site.ts";
import type { LegalDoc, LegalLang } from "./types.ts";

/**
 * The terms of service: the rules for using the site, and the default terms of a project.
 * A signed or approved blueprint goes before these terms where the two differ.
 *
 * Keep the commercial facts equal to site.ts, faq.ts and process.ts. Article 18 of the
 * Consumer Protection Law voids clauses that shift all liability, refuse every refund or
 * bind a customer to later one-sided changes, so none of the clauses below may do that.
 */
const email = site.contact.email;

const en: LegalDoc = {
  title: "Terms of service",
  tab: "Terms",
  description: `The rules for using the ${site.name} website and the default terms of a project with us: agreement, payment, changes, ownership, refunds, liability and disputes.`,
  h1: "The rules,",
  h1em: "before the work starts.",
  lead: "How this site may be used, and what applies between you and us when we build something for you. Fair on both sides, and written to be read.",
  summary: {
    title: "The short version",
    items: [
      "Nothing is a contract until you approve a written blueprint with a scope, a price and a date.",
      "After you approve it, the price of that scope does not change.",
      "The result is yours after the final payment. Your accounts and your data are yours from day one.",
      "If a project stops early, you pay for the work done and get back the rest.",
      "You may not copy our site, name or work. See [Intellectual property](/intellectual-property).",
    ],
  },
  sections: [
    {
      id: "acceptance",
      title: "About these terms",
      blocks: [
        `These terms apply between you and ${site.name} (“we”, “us”), the digital studio founded and run by Adam Mucoffa and Alfarez Prajantoro in ${site.country}.`,
        "**Part A** (sections 3 to 7) applies to everyone who uses this site. By using it, you agree to Part A. **Part B** (sections 8 to 18) applies when we carry out a project or a care plan for you, and becomes binding when you approve a blueprint that refers to these terms. The remaining sections apply to both.",
        "If you act for a company, you confirm that you are allowed to bind it. You must be at least 18 and legally capable, or have the consent of a parent or guardian.",
        "The [Privacy policy](/privacy) explains how we handle personal data. The [Intellectual property](/intellectual-property) page forms part of these terms.",
        "If a blueprint or a signed agreement says something different from these terms, the blueprint or agreement goes first.",
      ],
    },
    {
      id: "definitions",
      title: "Words with a fixed meaning",
      blocks: [
        {
          terms: [
            { term: "Site", text: "adfastones.com, its subdomains and the tools on them, including the search, the accounts and the Quartermaster." },
            { term: "Blueprint", text: "The written document, on paper or electronic, that states what we will build, what it costs and when it ships." },
            { term: "Project", text: "The work described in an approved blueprint." },
            { term: "Deliverables", text: "What the blueprint says we will hand over, such as a website, a chatbot, a dashboard, texts, designs and source code made for you." },
            { term: "Your materials", text: "Everything you give us for the project: logos, texts, photos, data, accounts and instructions." },
            { term: "Our tools", text: "Code, components, templates, methods, prompts and know-how that we had before the project or that are useful in general, also when we improve them during your project." },
            { term: "Third-party services", text: "Products of others that a project uses, such as domains, hosting, messaging platforms, payment services, AI models, fonts and open source software." },
          ],
        },
      ],
    },
    {
      id: "use",
      title: "Using the site",
      gist: "Part A starts here. Look around freely, and do not harm the site or others.",
      blocks: [
        "You may visit the site, try the demos, share links and contact us. That is what it is for.",
        "You may not:",
        {
          list: [
            "break the law, deceive people or violate someone's rights through the site;",
            "try to get into accounts, systems or data that are not yours, or test the security without following the reporting rule in our [Privacy policy](/privacy#security);",
            "overload the site, bypass its limits, spread malware or send spam through its forms;",
            "copy the site or parts of it, or collect its content automatically, other than as allowed on the [Intellectual property](/intellectual-property) page;",
            "take apart our software, except where the law expressly allows it;",
            "pretend to be us, one of our founders, our client or our partner;",
            "make the assistant produce content that is illegal, harmful or misleading, or present its answers as a statement by us.",
          ],
        },
        "We may block access, limit a function or remove content when someone breaks these rules or when that is needed to protect the site or others. Where possible we explain why and give you a chance to respond.",
        "We keep the site available and correct as well as we reasonably can. Parts of it may change, be under maintenance or be unavailable for a while.",
      ],
    },
    {
      id: "demos",
      title: "Concept projects and demos",
      blocks: [
        "The projects we show are **concept projects**: working products made for fictional businesses to demonstrate what we can do. Names, people, prices, reviews and figures inside them are invented. A resemblance to an existing business or person is unintended.",
        "Nothing in a demo is a real offer. Orders, bookings and payments made there have no effect, and no one will deliver on them.",
        "A demo shows a direction, not a promise that your project will look, perform or sell the same way. What you get is described in your blueprint.",
      ],
    },
    {
      id: "accounts",
      title: "Your account",
      blocks: [
        "An account is optional and free. Give correct details, keep your password to yourself and tell us quickly if you suspect that someone else is using it.",
        "You can delete your account at any time on your [account page](/account). We may suspend or close an account that is used for abuse, contains false details or poses a security risk, and we tell you why unless the law or an investigation prevents that.",
        "What you upload, such as a profile photo, must be yours to use. You keep your rights in it and allow us to store and show it only as needed to run your account.",
      ],
    },
    {
      id: "assistant",
      title: "The Quartermaster and other AI features",
      blocks: [
        "The assistant answers automatically and can be wrong or incomplete. Its answers are information, not legal, financial or professional advice.",
        "**The assistant cannot make an offer, agree on a price, accept an assignment or change a contract on our behalf.** Only a founder can, in writing.",
        "Check anything important with us before you rely on it.",
      ],
    },
    {
      id: "ideas",
      title: "Briefs, ideas and proposals",
      gist: "Your idea stays yours. Our proposal stays ours until you hire us.",
      blocks: [
        "Sending a brief costs nothing and obliges neither side to anything. We may decline a project without giving a reason.",
        "You keep all rights in your brief. We use it only to answer you, and treat it as confidential.",
        "Many businesses have similar needs. We may already work on, or later build, something comparable for someone else, as long as we do not use your confidential information or your protected work to do so.",
        "Proposals, blueprints, designs, prototypes, previews and estimates that we send you remain ours and confidential until the project has been agreed and paid as section 13 describes. You may show them to people inside your organisation who help decide. You may not carry them out yourself, have someone else carry them out, or use them to get a cheaper copy made, without our written permission.",
      ],
    },
    {
      id: "contract",
      title: "How a project agreement is made",
      gist: "Part B starts here. No surprises: first in writing, then the work.",
      blocks: [
        "Packages, timelines and other information on the site describe what is usual. They are an invitation to talk, not a binding offer.",
        "An agreement exists when you approve the blueprint in writing. Approval by email, by a signature on paper or electronically, or by paying the first instalment after receiving the blueprint counts as written approval.",
        "The agreement consists of the blueprint and these terms, in the version that was in force when you approved. Purchase terms of your own apply only if we accepted them in writing.",
        "A blueprint is valid for 14 days unless it says otherwise.",
      ],
    },
    {
      id: "payment",
      title: "Price and payment",
      blocks: [
        "Unless the blueprint says otherwise, you pay **50% to start and 50% at launch**, to the account and by the method stated on our invoice. Clients in Indonesia pay in Indonesian rupiah, by bank transfer; clients abroad pay in US dollars. Work starts once the first payment has arrived.",
        "The prices on our website are start-from prices for the base scope described on each service page, and the launch prices shown there are held for the number of first clients stated on the site; after that the regular price applies. Prices are listed in rupiah for clients in Indonesia and in US dollars for clients abroad; the two lists are set separately, and neither is a conversion of the other. The package builder gives an estimate at those prices. The binding price is the one in your blueprint.",
        "After you approve a blueprint, the price for that scope does not change. If we underestimated the work, that is our problem. Additional wishes are covered by section 11.",
        "Third-party costs, such as a domain, paid hosting, message fees or AI usage, are charged at cost without a markup. You see and approve them before they are made. The price of an AI Content video or post already includes the AI cost of making it, for videos up to the length stated on the service page. A premium AI model costs extra, and we use one only after you have approved that price.",
        "Taxes that the law requires are added or withheld as the law provides, and are shown separately.",
        "If a payment is late, we remind you first. If it is still open 7 days after that reminder, we may pause the work and postpone the launch until it is paid. The delivery date moves accordingly.",
        `**Beware of fraud.** We change our bank details only through ${email} and confirm it in a second way. If you receive a different account number, contact us before you pay.`,
      ],
    },
    {
      id: "cooperation",
      title: "What we need from you",
      blocks: [
        "Give us the materials, access and answers listed in the blueprint on time, and appoint one person who can decide.",
        "Make sure you have the right to use your materials, that they are correct, and that your products, claims, prices and permits comply with the law. We do not check this for you unless the blueprint says so.",
        "Keep your own copy of your materials.",
        "For social media handling, you give us access to your accounts only through the official roles of the platforms, such as Meta Business Suite or a TikTok Business account, with the access you choose to give. Every piece of content is approved by you before it is published, and you remain responsible for the accounts, their rules and what you ask us to publish. We do not promise reach, followers or sales, only the agreed number of pieces, made and published on time. Access is removed when the period ends.",
        "If something we depend on is late, the schedule moves by at least the same time. If we hear nothing for 30 days in spite of two reminders, we may close the project under section 16.",
      ],
    },
    {
      id: "changes",
      title: "Feedback and extra wishes",
      blocks: [
        "Every project includes two feedback rounds, guaranteed, unless the blueprint grants more. Feedback adjusts what was agreed; it does not add to it. A further round is available at the price published on our website.",
        "A new function, a new page, a different direction after approval, or changes caused by third parties is extra work. We tell you what it costs and what it does to the schedule, and we begin only after you agree in writing.",
      ],
    },
    {
      id: "delivery",
      title: "Preview, launch and fixes",
      blocks: [
        "You can follow the work through a private preview link. When it is ready we ask you to check it.",
        "You have 7 days to accept the result or to list, in writing, where it differs from the blueprint. We correct those points and show it again. If you do not respond after a reminder that mentions this clause, or if you put the result into use for your business, it counts as accepted. Your rights concerning defects you could not have noticed remain.",
        "After launch, errors in what we built are fixed free of charge for 60 days. This covers deviations from the blueprint and does not use up your feedback rounds. It does not cover new wishes, changes made by others, wrong use, or faults and changes in third-party services.",
        "Dates are a serious target. If one is at risk, you hear it from us first, with a new date.",
      ],
    },
    {
      id: "ownership",
      title: "Who owns what",
      gist: "Your things are yours from the start. What we make for you becomes yours when it is paid.",
      blocks: [
        "**Yours from day one:** your materials, your data, and the domain, hosting and other accounts opened in your name for the project.",
        "**Yours after full payment:** the economic rights in the deliverables made specifically for you, including the source code and design. We transfer them to you at that moment, and confirm it in a signed statement on request. After that you do not need our permission to use, change or move them.",
        "Until full payment has been received, the deliverables remain ours and you may use them only to review them. Using them for your business, passing them on or having them copied before that is not allowed. Source code may already be in your account while we work; that gives you access, not yet the rights.",
        "**Still ours:** our tools. You receive a permanent, worldwide, free and non-exclusive licence to use them as part of the deliverables, and to have other developers work on them for you. You may not sell them separately or use them to offer a competing template or product.",
        "Third-party services and open source software remain under their own licences. We tell you about any that restrict your use.",
        "Under Indonesian law the moral rights of the makers always remain with them. We do not use those rights to hinder normal use of the deliverables.",
        "We may name you as a client and show the public part of the result in our portfolio. Tell us beforehand, or at any time later, if you would rather not, and we respect that. We never publish confidential information.",
        "The transfer concerns what we made for you. It gives no rights to the name, logo, site or other identity of our studio.",
      ],
    },
    {
      id: "third-parties",
      title: "Third-party services",
      blocks: [
        "Third-party services have their own terms, prices and policies. By approving a project that uses them, you accept that those terms apply to you as their customer.",
        "We choose them with care and set them up properly. We are not responsible for their outages, price changes, decisions about your account or for a service being discontinued. We do help you find a solution.",
        "AI features produce answers based on probability. We build in limits and test them, but a person at your company must keep supervising how they are used and check important output.",
        "We do not promise a particular position in search engines, a number of visitors or an amount of revenue.",
      ],
    },
    {
      id: "care",
      title: "Care after launch",
      blocks: [
        "Care is never required. Every project comes with one month of care at no charge; after that you choose between paying per change, a monthly plan or a yearly plan, or nothing at all. Without a plan the deliverables keep running in your accounts, and changes you ask for are charged per change at the published price.",
        "A monthly plan runs per month and covers what its description says. Unused time does not carry over. Nothing renews or is charged automatically: a month is billed only when you confirm it. Either side may stop at any time, with no notice period; a month that has started is paid in full. Everything stays in your accounts.",
        "A yearly plan is paid once for twelve months and includes a standard domain and hosting for that period. If you stop early, the unused whole months are refunded in proportion, less third-party costs already paid for you. We announce a new price at least 30 days before a renewal; if you do not agree, you simply do not renew.",
      ],
    },
    {
      id: "cancel",
      title: "Stopping early and refunds",
      gist: "The rule is simple: pay for what was done, get back what was not.",
      blocks: [
        "**You stop before we have started:** we refund your payment, less third-party costs you had approved and that cannot be recovered.",
        "**You stop during the work:** you pay for the work done up to that day, in proportion to the blueprint, and the approved third-party costs. If you paid more than that, we return the difference. If you paid less, you pay the difference. You receive the finished work that you have paid for.",
        "**We stop without fault on your side:** we refund everything you paid for work you have not received in usable form, and help you hand over the project.",
        "**One side seriously breaches the agreement:** the other side may end it in writing if the breach has not been put right within 14 days after a written notice, or at once if it cannot be put right. The settlement above applies, and the injured side keeps its right to compensation.",
        "We make refunds within 14 days after the amount has been agreed, to the account the payment came from.",
        "To the extent needed, both sides waive the second and third paragraphs of Article 1266 of the Indonesian Civil Code, so that ending the agreement under this section does not require a court decision.",
      ],
    },
    {
      id: "confidential",
      title: "Confidentiality and personal data",
      blocks: [
        "Each side keeps the other's non-public information confidential, uses it only for the project and shares it only with people who need it and are bound to the same duty. This lasts for 3 years after the project ends, and for trade secrets for as long as they remain secret.",
        "It does not apply to information that is or becomes public without a breach, that was already known or independently developed, or that the law requires someone to disclose.",
        "If we process personal data on your behalf, we do so only on your written instructions and under a data processing agreement, as described in the [Privacy policy](/privacy#clients).",
      ],
    },
    {
      id: "promise",
      title: "What we promise",
      blocks: [
        {
          list: [
            "We carry out the work with the skill and care that may be expected of a professional studio.",
            "The deliverables match the blueprint in all material respects.",
            "To the best of our knowledge, what we make ourselves does not infringe someone else's rights. If a third party claims it does, tell us at once and let us help with the defence. We will then change or replace the part in question, obtain permission for it, or refund what you paid for it.",
            "We tell you honestly when something is not possible, not sensible or not going to make the deadline.",
          ],
        },
        "Beyond this and beyond what the law guarantees you, we give no further warranties, in particular not that a digital product will always run without interruption or errors.",
      ],
    },
    {
      id: "liability",
      title: "Limits of liability",
      gist: "We answer for our mistakes, up to a limit that fits the size of the project.",
      blocks: [
        "If we fail to meet our obligations, we first get the chance to put it right within a reasonable time.",
        "If damage remains, our total liability for a project is limited to the amount you paid for that project. For a care plan it is limited to what you paid in the 6 months before the event. For use of the site, the demos and the assistant, all of which are free, we are liable only for direct damage caused by our fault.",
        "We are not liable for lost profit, lost revenue, lost opportunities, reputational damage or other indirect damage, nor for damage caused by your materials, your instructions, third-party services, or changes made by others.",
        "**These limits do not apply** to damage caused by our intent or gross negligence, to fraud, to death or injury, to the rights the law gives you concerning personal data, or to any other liability that the law does not allow to be limited or excluded.",
        "Each side takes reasonable steps to limit its damage, and reports a claim within 6 months after discovering it, unless the law gives a longer mandatory period.",
      ],
    },
    {
      id: "indemnity",
      title: "Claims from third parties",
      blocks: [
        "If someone makes a claim against us because of your materials, your products, your use of the deliverables contrary to the agreement or the law, or your breach of these terms, you compensate us for the reasonable and proven damage and costs, including legal costs.",
        "We tell you about such a claim promptly, do not settle it without consulting you, and cooperate in the defence. This does not apply to the extent that we caused the claim ourselves.",
        "A consumer owes this compensation only as far as the law holds them responsible for the damage.",
      ],
    },
    {
      id: "force-majeure",
      title: "Events beyond anyone's control",
      blocks: [
        "Neither side is liable for a delay or failure caused by something it could not reasonably prevent, such as a natural disaster, war, epidemic, government measure, large-scale power or internet failure, cyberattack in spite of reasonable security, or the failure of an essential third-party service.",
        "The affected side reports it as soon as possible and limits the consequences. If it lasts longer than 60 days, either side may end the project. The rule “pay for what was done, get back what was not” then applies.",
        "Obligations to pay for work already accepted remain.",
      ],
    },
    {
      id: "infringement",
      title: "Intellectual property and infringement",
      blocks: [
        "The [Intellectual property](/intellectual-property) page states what belongs to us, what counts as copying or too close a resemblance, and what we do about it. Breaking those rules is a breach of these terms as well as of the law.",
        "Do you believe that something on our site infringes your rights? Follow the [notice procedure](/intellectual-property#claims) there, and we will look into it.",
      ],
    },
    {
      id: "updates",
      title: "Changes to these terms",
      blocks: [
        "We may adjust these terms when our services or the law change. The new version appears here with a new date, and we announce important changes at least 14 days beforehand on this page and by email to account holders.",
        "**A change never affects a project that has already been agreed.** The version you approved continues to apply to it, unless we both agree otherwise in writing.",
        "If you do not agree with a new version, you can stop using the site and delete your account.",
      ],
    },
    {
      id: "disputes",
      title: "Law and disputes",
      blocks: [
        "Indonesian law applies to these terms and to every agreement with us.",
        "We solve disputes in steps. First, one side sends the other a written description of the problem. Then both sides try to settle it in good faith within 30 days, if desired with an independent mediator.",
        "If that does not work, the dispute goes to the competent court in Indonesia: the District Court where the defendant is domiciled, unless both sides agree in writing on another court or on arbitration.",
        "These steps do not prevent either side from asking a court for urgent measures at any time. They also do not apply to infringement of intellectual property, impersonation, misuse of confidential information or fraud: in those cases we may act immediately, before the Commercial Court or any other competent authority.",
      ],
    },
    {
      id: "consumers",
      title: "If you are a consumer",
      blocks: [
        "Do you hire us for your own use and not for a business? Then the Consumer Protection Law (Law No. 8 of 1999) protects you, and **nothing in these terms takes those rights away**. A clause that conflicts with them does not apply to you.",
        "You may also bring a dispute before the Consumer Dispute Settlement Agency (BPSK) or the court where you live.",
      ],
    },
    {
      id: "general",
      title: "Other provisions",
      blocks: [
        {
          list: [
            "If a clause turns out to be invalid, the others remain in force and the invalid clause is replaced by a valid one that comes closest to its purpose.",
            "If we do not enforce a right immediately, we do not give it up.",
            "We may transfer our agreements and rights to a legal entity that continues the activities of the studio, on the same terms for you. We tell you beforehand. You may transfer yours with our written consent, which we do not refuse without good reason.",
            "We may engage specialists for part of the work and remain responsible for it.",
            "Electronic documents, emails and signatures are valid as evidence between us.",
            "Nothing here creates a partnership, employment or agency between you and us.",
            "Sections that by their nature should continue, such as ownership, confidentiality, liability and disputes, remain in force after an agreement ends.",
            "These terms exist in Indonesian and English. If the two differ, the Indonesian version applies.",
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Contact and formal notices",
      blocks: [
        `Write to ${email}. Use the subject “Legal” for formal notices, so that they are seen immediately. A notice counts as received on the next working day after it was sent, unless the sender receives an error message.`,
      ],
    },
  ],
};

const id: LegalDoc = {
  title: "Syarat layanan",
  tab: "Syarat",
  description: `Aturan memakai situs ${site.name} dan ketentuan dasar sebuah proyek bersama kami: perjanjian, pembayaran, perubahan, kepemilikan, pengembalian dana, tanggung jawab, dan sengketa.`,
  h1: "Aturan mainnya,",
  h1em: "sebelum pekerjaan dimulai.",
  lead: "Bagaimana situs ini boleh dipakai, dan apa yang berlaku antara Anda dan kami saat kami membangun sesuatu untuk Anda. Adil bagi kedua pihak, dan ditulis untuk dibaca.",
  summary: {
    title: "Singkatnya",
    items: [
      "Belum ada kontrak sampai Anda menyetujui blueprint tertulis berisi scope, harga, dan tanggal.",
      "Setelah Anda setuju, harga untuk scope itu tidak berubah.",
      "Hasilnya jadi milik Anda setelah pelunasan. Akun dan data Anda milik Anda sejak hari pertama.",
      "Kalau proyek berhenti di tengah jalan, Anda membayar yang sudah dikerjakan dan menerima kembali sisanya.",
      "Situs, nama, dan karya kami tidak boleh ditiru. Lihat [Kekayaan intelektual](/intellectual-property).",
    ],
  },
  sections: [
    {
      id: "acceptance",
      title: "Tentang syarat ini",
      blocks: [
        `Syarat ini berlaku antara Anda dan ${site.name} (“kami”), studio digital yang didirikan dan dijalankan oleh Adam Mucoffa dan Alfarez Prajantoro di ${site.country}.`,
        "**Bagian A** (pasal 3 sampai 7) berlaku untuk setiap orang yang memakai situs ini. Dengan memakainya, Anda menyetujui Bagian A. **Bagian B** (pasal 8 sampai 18) berlaku saat kami mengerjakan proyek atau paket perawatan untuk Anda, dan mengikat sejak Anda menyetujui blueprint yang merujuk ke syarat ini. Pasal-pasal lainnya berlaku untuk keduanya.",
        "Kalau Anda bertindak untuk perusahaan, Anda menyatakan berwenang mengikat perusahaan itu. Anda harus berusia minimal 18 tahun dan cakap hukum, atau memiliki persetujuan orang tua atau wali.",
        "[Kebijakan privasi](/privacy) menjelaskan cara kami memperlakukan data pribadi. Halaman [Kekayaan intelektual](/intellectual-property) adalah bagian dari syarat ini.",
        "Kalau isi blueprint atau perjanjian yang ditandatangani berbeda dari syarat ini, blueprint atau perjanjian itu yang didahulukan.",
      ],
    },
    {
      id: "definitions",
      title: "Istilah yang dipakai",
      blocks: [
        {
          terms: [
            { term: "Situs", text: "adfastones.com, subdomainnya, dan semua alat di dalamnya, termasuk pencarian, akun, dan Quartermaster." },
            { term: "Blueprint", text: "Dokumen tertulis, cetak atau elektronik, yang memuat apa yang kami bangun, berapa biayanya, dan kapan selesai." },
            { term: "Proyek", text: "Pekerjaan yang diuraikan dalam blueprint yang sudah disetujui." },
            { term: "Hasil kerja", text: "Yang menurut blueprint akan kami serahkan, misalnya website, chatbot, dashboard, teks, desain, dan source code yang dibuat untuk Anda." },
            { term: "Materi Anda", text: "Semua yang Anda berikan untuk proyek: logo, teks, foto, data, akun, dan arahan." },
            { term: "Perangkat kami", text: "Kode, komponen, template, metode, prompt, dan pengetahuan yang sudah kami miliki sebelum proyek atau yang berguna secara umum, termasuk saat kami menyempurnakannya selama proyek Anda." },
            { term: "Layanan pihak ketiga", text: "Produk pihak lain yang dipakai sebuah proyek, misalnya domain, hosting, platform pesan, layanan pembayaran, model AI, font, dan perangkat lunak open source." },
          ],
        },
      ],
    },
    {
      id: "use",
      title: "Memakai situs ini",
      gist: "Bagian A dimulai di sini. Silakan melihat-lihat dengan bebas, dan jangan merugikan situs ini maupun orang lain.",
      blocks: [
        "Anda boleh mengunjungi situs, mencoba demo, membagikan tautan, dan menghubungi kami. Memang untuk itulah situs ini dibuat.",
        "Anda tidak boleh:",
        {
          list: [
            "melanggar hukum, menipu orang, atau melanggar hak orang lain melalui situs ini;",
            "mencoba masuk ke akun, sistem, atau data yang bukan milik Anda, atau menguji keamanannya tanpa mengikuti aturan pelaporan di [Kebijakan privasi](/privacy#security);",
            "membebani situs secara berlebihan, menembus batasannya, menyebarkan malware, atau mengirim spam lewat formulirnya;",
            "menyalin situs atau bagiannya, atau mengumpulkan isinya secara otomatis, selain yang diizinkan di halaman [Kekayaan intelektual](/intellectual-property);",
            "membongkar perangkat lunak kami, kecuali kalau hukum secara tegas memperbolehkannya;",
            "mengaku sebagai kami, salah satu founder kami, klien kami, atau mitra kami;",
            "membuat asisten menghasilkan konten yang melanggar hukum, berbahaya, atau menyesatkan, atau menampilkan jawabannya sebagai pernyataan resmi kami.",
          ],
        },
        "Kami dapat memblokir akses, membatasi fungsi, atau menghapus konten kalau aturan ini dilanggar atau kalau diperlukan untuk melindungi situs dan orang lain. Selama memungkinkan, alasannya kami jelaskan dan Anda diberi kesempatan menanggapi.",
        "Kami menjaga situs tetap tersedia dan benar sebaik yang wajar bisa kami lakukan. Sebagian isinya bisa berubah, dalam perawatan, atau tidak tersedia untuk sementara.",
      ],
    },
    {
      id: "demos",
      title: "Proyek konsep dan demo",
      blocks: [
        "Proyek yang kami tampilkan adalah **proyek konsep**: produk yang benar-benar berfungsi, dibuat untuk bisnis fiktif guna menunjukkan kemampuan kami. Nama, orang, harga, ulasan, dan angka di dalamnya adalah rekaan. Kemiripan dengan usaha atau orang yang nyata tidak disengaja.",
        "Tidak ada penawaran sungguhan di dalam demo. Pesanan, booking, dan pembayaran di sana tidak berakibat apa pun, dan tidak ada yang akan memenuhinya.",
        "Demo menunjukkan arah, bukan janji bahwa proyek Anda akan tampak, bekerja, atau laku dengan cara yang sama. Yang Anda terima adalah yang tertulis di blueprint.",
      ],
    },
    {
      id: "accounts",
      title: "Akun Anda",
      blocks: [
        "Akun bersifat opsional dan gratis. Isi data dengan benar, jaga kerahasiaan kata sandi, dan segera beri tahu kami kalau Anda menduga ada orang lain yang memakainya.",
        "Anda bisa menghapus akun kapan saja di [halaman akun](/account). Kami dapat menangguhkan atau menutup akun yang disalahgunakan, berisi data palsu, atau menimbulkan risiko keamanan, dan kami menyampaikan alasannya kecuali hukum atau proses pemeriksaan tidak mengizinkannya.",
        "Yang Anda unggah, misalnya foto profil, harus memang berhak Anda pakai. Hak atasnya tetap milik Anda, dan Anda mengizinkan kami menyimpan serta menampilkannya hanya untuk menjalankan akun Anda.",
      ],
    },
    {
      id: "assistant",
      title: "Quartermaster dan fitur AI lainnya",
      blocks: [
        "Asisten menjawab secara otomatis dan bisa keliru atau tidak lengkap. Jawabannya adalah informasi, bukan nasihat hukum, keuangan, atau nasihat profesional.",
        "**Asisten tidak bisa membuat penawaran, menyepakati harga, menerima pekerjaan, atau mengubah perjanjian atas nama kami.** Hanya founder yang bisa, secara tertulis.",
        "Untuk hal penting, pastikan dulu ke kami sebelum Anda mengandalkannya.",
      ],
    },
    {
      id: "ideas",
      title: "Brief, ide, dan proposal",
      gist: "Ide Anda tetap milik Anda. Proposal kami tetap milik kami sampai Anda memakai jasa kami.",
      blocks: [
        "Mengirim brief tidak dipungut biaya dan tidak mewajibkan pihak mana pun. Kami boleh menolak sebuah proyek tanpa menyebutkan alasan.",
        "Semua hak atas brief tetap milik Anda. Kami memakainya hanya untuk menjawab Anda, dan memperlakukannya sebagai rahasia.",
        "Banyak usaha punya kebutuhan yang serupa. Kami mungkin sedang mengerjakan, atau kelak membangun, sesuatu yang sebanding untuk pihak lain, selama kami tidak memakai informasi rahasia atau karya Anda yang dilindungi untuk itu.",
        "Proposal, blueprint, desain, prototipe, preview, dan estimasi yang kami kirim tetap milik kami dan bersifat rahasia sampai proyeknya disepakati dan dibayar sebagaimana diatur di pasal 13. Anda boleh menunjukkannya kepada orang di organisasi Anda yang ikut memutuskan. Anda tidak boleh mengerjakannya sendiri, menyuruh pihak lain mengerjakannya, atau memakainya untuk mendapatkan tiruan yang lebih murah, tanpa izin tertulis dari kami.",
      ],
    },
    {
      id: "contract",
      title: "Bagaimana perjanjian proyek terjadi",
      gist: "Bagian B dimulai di sini. Tanpa kejutan: tertulis dulu, baru dikerjakan.",
      blocks: [
        "Paket, perkiraan waktu, dan informasi lain di situs menggambarkan yang biasa kami kerjakan. Semuanya adalah undangan untuk berbicara, bukan penawaran yang mengikat.",
        "Perjanjian terjadi saat Anda menyetujui blueprint secara tertulis. Persetujuan lewat email, tanda tangan di atas kertas atau elektronik, atau pembayaran pertama setelah menerima blueprint dihitung sebagai persetujuan tertulis.",
        "Perjanjian terdiri dari blueprint dan syarat ini, dalam versi yang berlaku saat Anda menyetujuinya. Syarat pembelian dari pihak Anda hanya berlaku kalau kami menerimanya secara tertulis.",
        "Blueprint berlaku selama 14 hari, kecuali disebutkan lain di dalamnya.",
      ],
    },
    {
      id: "payment",
      title: "Harga dan pembayaran",
      blocks: [
        "Kecuali blueprint menyebutkan lain, pembayaran dilakukan **50% di awal dan 50% saat launch**, ke rekening dan dengan cara yang tercantum di invoice kami. Klien di Indonesia membayar dalam rupiah lewat transfer bank; klien di luar negeri membayar dalam dolar AS. Pekerjaan dimulai setelah pembayaran pertama diterima.",
        "Harga di situs kami adalah harga mulai dari untuk scope dasar yang dijelaskan di setiap halaman layanan, dan harga launching yang tertera di sana berlaku untuk sejumlah klien pertama seperti disebutkan di situs; setelah itu harga normal yang berlaku. Harga dicantumkan dalam rupiah untuk klien di Indonesia dan dalam dolar AS untuk klien di luar negeri; keduanya ditetapkan sendiri-sendiri dan bukan hasil konversi satu sama lain. Penyusun paket memberi perkiraan menurut harga itu. Harga yang mengikat adalah yang tercantum di blueprint Anda.",
        "Setelah Anda menyetujui blueprint, harga untuk scope itu tidak berubah. Kalau kami salah memperkirakan pekerjaannya, itu urusan kami. Permintaan tambahan diatur di pasal 11.",
        "Biaya pihak ketiga, misalnya domain, hosting berbayar, biaya pesan, atau pemakaian AI, ditagih sesuai biaya aslinya tanpa markup. Anda melihat dan menyetujuinya sebelum dikeluarkan. Harga video dan postingan AI Content sudah termasuk biaya AI untuk membuatnya, untuk video sampai durasi yang tertulis di halaman layanannya. Model AI premium ada biaya tambahannya, dan baru kami pakai setelah Anda menyetujui harganya.",
        "Pajak yang diwajibkan hukum ditambahkan atau dipotong sesuai peraturan, dan ditampilkan terpisah.",
        "Kalau pembayaran terlambat, kami mengingatkan lebih dulu. Kalau 7 hari setelah pengingat itu masih belum dibayar, kami dapat menghentikan sementara pekerjaan dan menunda launch sampai lunas. Tanggal selesainya ikut bergeser.",
        `**Waspada penipuan.** Kami hanya mengubah data rekening lewat ${email} dan mengonfirmasinya lewat cara kedua. Kalau Anda menerima nomor rekening yang berbeda, hubungi kami sebelum membayar.`,
      ],
    },
    {
      id: "cooperation",
      title: "Yang kami perlukan dari Anda",
      blocks: [
        "Berikan materi, akses, dan jawaban yang tercantum di blueprint tepat waktu, dan tunjuk satu orang yang bisa mengambil keputusan.",
        "Pastikan Anda berhak memakai materi Anda, isinya benar, serta produk, klaim, harga, dan izin usaha Anda sesuai hukum. Kami tidak memeriksanya untuk Anda, kecuali disebutkan di blueprint.",
        "Simpan salinan materi Anda sendiri.",
        "Untuk social media handling, akses ke akun Anda hanya diberikan lewat peran resmi dari platformnya, seperti Meta Business Suite atau akun TikTok Business, dengan akses yang Anda berikan. Setiap konten Anda setujui sebelum tayang, dan Anda tetap bertanggung jawab atas akun, aturannya, dan apa yang Anda minta kami tayangkan. Kami tidak menjanjikan jangkauan, followers, atau penjualan, hanya jumlah konten yang disepakati, dibuat dan tayang tepat waktu. Akses dicabut saat periode berakhir.",
        "Kalau sesuatu yang kami tunggu terlambat, jadwal bergeser paling sedikit selama keterlambatan itu. Kalau tidak ada kabar selama 30 hari meskipun sudah dua kali diingatkan, kami dapat menutup proyek menurut pasal 16.",
      ],
    },
    {
      id: "changes",
      title: "Masukan dan permintaan tambahan",
      blocks: [
        "Setiap proyek mencakup dua putaran feedback, dijamin, kecuali blueprint memberi lebih. Feedback menyesuaikan yang sudah disepakati, bukan menambahnya. Putaran tambahan tersedia dengan harga yang tertera di situs kami.",
        "Fungsi baru, halaman baru, arah yang berbeda setelah persetujuan, atau perubahan akibat pihak ketiga adalah pekerjaan tambahan. Kami sampaikan biayanya dan pengaruhnya ke jadwal, dan baru mulai setelah Anda setuju secara tertulis.",
      ],
    },
    {
      id: "delivery",
      title: "Preview, launch, dan perbaikan",
      blocks: [
        "Anda bisa mengikuti pekerjaan lewat link preview pribadi. Setelah siap, kami meminta Anda memeriksanya.",
        "Anda punya waktu 7 hari untuk menerima hasilnya atau menuliskan bagian mana yang berbeda dari blueprint. Bagian itu kami perbaiki lalu kami tunjukkan lagi. Kalau tidak ada tanggapan setelah kami kirim pengingat yang menyebut ketentuan ini, atau kalau hasilnya sudah Anda pakai untuk usaha Anda, hasilnya dianggap diterima. Hak Anda atas cacat yang tidak mungkin Anda ketahui saat itu tetap ada.",
        "Setelah launch, kesalahan pada yang kami bangun diperbaiki gratis selama 60 hari. Ini mencakup ketidaksesuaian dengan blueprint dan tidak mengurangi jatah putaran feedback Anda. Ini tidak mencakup permintaan baru, perubahan oleh pihak lain, pemakaian yang keliru, atau gangguan dan perubahan di layanan pihak ketiga.",
        "Tanggal selesai adalah target yang kami pegang serius. Kalau terancam meleset, Anda mendengarnya dari kami lebih dulu, lengkap dengan tanggal barunya.",
      ],
    },
    {
      id: "ownership",
      title: "Siapa memiliki apa",
      gist: "Milik Anda tetap milik Anda sejak awal. Yang kami buat untuk Anda menjadi milik Anda setelah dibayar.",
      blocks: [
        "**Milik Anda sejak hari pertama:** materi Anda, data Anda, serta domain, hosting, dan akun lain yang dibuka atas nama Anda untuk proyek ini.",
        "**Milik Anda setelah lunas:** hak ekonomi atas hasil kerja yang dibuat khusus untuk Anda, termasuk source code dan desainnya. Hak itu kami alihkan kepada Anda pada saat pelunasan, dan kami tegaskan dalam surat pernyataan yang ditandatangani kalau diminta. Setelah itu Anda tidak perlu izin kami untuk memakai, mengubah, atau memindahkannya.",
        "Sebelum lunas, hasil kerja tetap milik kami dan hanya boleh Anda pakai untuk memeriksanya. Memakainya untuk usaha, meneruskannya ke pihak lain, atau menyuruh orang menirunya sebelum itu tidak diperbolehkan. Source code bisa saja sudah ada di akun Anda selama pengerjaan; itu memberi Anda akses, belum haknya.",
        "**Tetap milik kami:** perangkat kami. Anda menerima lisensi permanen, berlaku di seluruh dunia, gratis, dan non-eksklusif untuk memakainya sebagai bagian dari hasil kerja, dan untuk menyuruh developer lain mengerjakannya bagi Anda. Anda tidak boleh menjualnya secara terpisah atau memakainya untuk menawarkan template atau produk pesaing.",
        "Layanan pihak ketiga dan perangkat lunak open source tetap mengikuti lisensinya masing-masing. Kalau ada yang membatasi pemakaian Anda, kami beri tahu.",
        "Menurut hukum Indonesia, hak moral selalu melekat pada penciptanya. Hak itu tidak kami pakai untuk menghalangi pemakaian hasil kerja secara wajar.",
        "Kami boleh menyebut Anda sebagai klien dan menampilkan bagian publik dari hasilnya di portofolio kami. Kalau Anda keberatan, sampaikan sebelumnya atau kapan saja sesudahnya, dan kami menghormatinya. Informasi rahasia tidak pernah kami publikasikan.",
        "Pengalihan ini hanya menyangkut yang kami buat untuk Anda. Pengalihan tidak memberi hak apa pun atas nama, logo, situs, atau identitas lain dari studio kami.",
      ],
    },
    {
      id: "third-parties",
      title: "Layanan pihak ketiga",
      blocks: [
        "Layanan pihak ketiga punya ketentuan, harga, dan kebijakannya sendiri. Dengan menyetujui proyek yang memakainya, Anda menerima bahwa ketentuan itu berlaku bagi Anda sebagai pelanggannya.",
        "Kami memilihnya dengan cermat dan memasangnya dengan benar. Kami tidak bertanggung jawab atas gangguan, perubahan harga, atau keputusan mereka tentang akun Anda, maupun kalau layanannya dihentikan. Kami tetap membantu mencari jalan keluarnya.",
        "Fitur AI menghasilkan jawaban berdasarkan probabilitas. Kami memasang batasan dan mengujinya, tetapi tetap harus ada orang di pihak Anda yang mengawasi pemakaiannya dan memeriksa hasil yang penting.",
        "Kami tidak menjanjikan posisi tertentu di mesin pencari, jumlah pengunjung, atau besarnya pendapatan.",
      ],
    },
    {
      id: "care",
      title: "Perawatan setelah launch",
      blocks: [
        "Perawatan tidak pernah wajib. Setiap proyek disertai satu bulan perawatan tanpa biaya; setelah itu Anda memilih antara bayar per perubahan, paket bulanan, paket tahunan, atau tidak sama sekali. Tanpa paket, hasil kerja tetap berjalan di akun Anda, dan perubahan yang Anda minta ditagih per perubahan sesuai harga yang tertera.",
        "Paket bulanan berjalan per bulan dan mencakup yang tertulis di deskripsinya. Jatah yang tidak terpakai tidak dibawa ke bulan berikutnya. Tidak ada perpanjangan atau tagihan otomatis: satu bulan hanya ditagih setelah Anda mengonfirmasinya. Kedua pihak boleh berhenti kapan saja tanpa masa pemberitahuan; bulan yang sudah berjalan dibayar penuh. Semuanya tetap ada di akun Anda.",
        "Paket tahunan dibayar sekali untuk dua belas bulan dan sudah termasuk domain dan hosting standar selama masa itu. Kalau Anda berhenti lebih awal, bulan penuh yang belum terpakai dikembalikan secara proporsional, dikurangi biaya pihak ketiga yang sudah kami bayarkan untuk Anda. Harga baru kami umumkan paling lambat 30 hari sebelum perpanjangan; kalau tidak setuju, Anda cukup tidak memperpanjang.",
      ],
    },
    {
      id: "cancel",
      title: "Berhenti di tengah jalan dan pengembalian dana",
      gist: "Aturannya sederhana: bayar yang sudah dikerjakan, terima kembali yang belum.",
      blocks: [
        "**Anda berhenti sebelum kami mulai:** pembayaran kami kembalikan, dikurangi biaya pihak ketiga yang sudah Anda setujui dan tidak bisa ditarik lagi.",
        "**Anda berhenti saat pekerjaan berjalan:** Anda membayar pekerjaan yang sudah selesai sampai hari itu, sebanding dengan blueprint, dan biaya pihak ketiga yang sudah disetujui. Kalau yang Anda bayar lebih dari itu, selisihnya kami kembalikan. Kalau kurang, Anda membayar selisihnya. Anda menerima hasil yang sudah selesai dan sudah dibayar.",
        "**Kami berhenti bukan karena kesalahan Anda:** kami mengembalikan semua pembayaran untuk pekerjaan yang belum Anda terima dalam bentuk yang bisa dipakai, dan membantu serah terima proyeknya.",
        "**Salah satu pihak melanggar perjanjian secara serius:** pihak lain boleh mengakhirinya secara tertulis kalau pelanggaran itu tidak diperbaiki dalam 14 hari setelah teguran tertulis, atau seketika kalau memang tidak bisa diperbaiki. Perhitungan di atas tetap berlaku, dan pihak yang dirugikan tetap berhak atas ganti rugi.",
        "Pengembalian dana kami lakukan paling lambat 14 hari setelah jumlahnya disepakati, ke rekening asal pembayaran.",
        "Sejauh diperlukan, kedua pihak mengesampingkan ketentuan Pasal 1266 ayat (2) dan ayat (3) KUHPerdata, sehingga pengakhiran perjanjian menurut pasal ini tidak memerlukan putusan pengadilan.",
      ],
    },
    {
      id: "confidential",
      title: "Kerahasiaan dan data pribadi",
      blocks: [
        "Setiap pihak merahasiakan informasi nonpublik milik pihak lain, memakainya hanya untuk proyek, dan membagikannya hanya kepada orang yang memerlukannya dan terikat kewajiban yang sama. Kewajiban ini berlaku sampai 3 tahun setelah proyek berakhir, dan untuk rahasia dagang selama masih bersifat rahasia.",
        "Kewajiban ini tidak berlaku untuk informasi yang sudah atau menjadi publik tanpa pelanggaran, yang sudah diketahui atau dikembangkan secara mandiri, atau yang wajib dibuka menurut hukum.",
        "Kalau kami memproses data pribadi atas nama Anda, kami melakukannya hanya atas perintah tertulis Anda dan berdasarkan perjanjian pemrosesan data, seperti dijelaskan di [Kebijakan privasi](/privacy#clients).",
      ],
    },
    {
      id: "promise",
      title: "Yang kami janjikan",
      blocks: [
        {
          list: [
            "Kami mengerjakan proyek dengan keahlian dan ketelitian yang layak diharapkan dari studio profesional.",
            "Hasil kerja sesuai dengan blueprint dalam segala hal yang penting.",
            "Sepanjang pengetahuan kami, yang kami buat sendiri tidak melanggar hak orang lain. Kalau ada pihak ketiga yang menyatakan sebaliknya, segera beri tahu kami dan beri kami kesempatan ikut membela. Bagian itu akan kami ubah, kami ganti, kami mintakan izinnya, atau kami kembalikan pembayarannya.",
            "Kami jujur kalau sesuatu tidak mungkin, tidak bijak, atau tidak akan selesai tepat waktu.",
          ],
        },
        "Di luar ini dan di luar yang dijamin hukum bagi Anda, kami tidak memberi jaminan lain, khususnya bahwa sebuah produk digital akan selalu berjalan tanpa gangguan atau kesalahan.",
      ],
    },
    {
      id: "liability",
      title: "Batas tanggung jawab",
      gist: "Kami bertanggung jawab atas kesalahan kami, sampai batas yang sepadan dengan nilai proyeknya.",
      blocks: [
        "Kalau kami tidak memenuhi kewajiban, kami lebih dulu diberi kesempatan memperbaikinya dalam waktu yang wajar.",
        "Kalau masih ada kerugian, tanggung jawab kami secara keseluruhan untuk sebuah proyek dibatasi sampai jumlah yang Anda bayar untuk proyek itu. Untuk paket perawatan, batasnya adalah jumlah yang Anda bayar dalam 6 bulan sebelum kejadian. Untuk pemakaian situs, demo, dan asisten, yang semuanya gratis, kami hanya bertanggung jawab atas kerugian langsung akibat kesalahan kami.",
        "Kami tidak bertanggung jawab atas kehilangan keuntungan, pendapatan, atau peluang, kerugian reputasi, atau kerugian tidak langsung lainnya, maupun atas kerugian akibat materi Anda, arahan Anda, layanan pihak ketiga, atau perubahan yang dilakukan pihak lain.",
        "**Batasan ini tidak berlaku** untuk kerugian akibat kesengajaan atau kelalaian berat kami, penipuan, kematian atau cedera, hak yang diberikan hukum kepada Anda mengenai data pribadi, atau tanggung jawab lain yang menurut hukum tidak boleh dibatasi atau dikecualikan.",
        "Setiap pihak melakukan langkah yang wajar untuk membatasi kerugiannya, dan menyampaikan klaim paling lambat 6 bulan setelah mengetahuinya, kecuali hukum memberi jangka waktu lebih panjang yang bersifat wajib.",
      ],
    },
    {
      id: "indemnity",
      title: "Tuntutan dari pihak ketiga",
      blocks: [
        "Kalau ada pihak yang menuntut kami karena materi Anda, produk Anda, pemakaian hasil kerja yang bertentangan dengan perjanjian atau hukum, atau pelanggaran Anda atas syarat ini, Anda mengganti kerugian dan biaya kami yang wajar dan terbukti, termasuk biaya hukum.",
        "Kami segera memberi tahu Anda tentang tuntutan itu, tidak berdamai tanpa membicarakannya dengan Anda, dan bekerja sama dalam pembelaannya. Ketentuan ini tidak berlaku sejauh tuntutan itu disebabkan oleh kami sendiri.",
        "Konsumen hanya menanggung penggantian ini sejauh hukum memang membebankan tanggung jawabnya kepada mereka.",
      ],
    },
    {
      id: "force-majeure",
      title: "Keadaan di luar kendali",
      blocks: [
        "Tidak ada pihak yang bertanggung jawab atas keterlambatan atau kegagalan akibat sesuatu yang secara wajar tidak bisa dicegahnya, misalnya bencana alam, perang, wabah, tindakan pemerintah, gangguan listrik atau internet berskala besar, serangan siber meskipun pengamanannya sudah wajar, atau kegagalan layanan pihak ketiga yang esensial.",
        "Pihak yang terdampak memberi tahu secepatnya dan membatasi akibatnya. Kalau berlangsung lebih dari 60 hari, masing-masing pihak boleh mengakhiri proyek. Berlaku aturan “bayar yang sudah dikerjakan, terima kembali yang belum”.",
        "Kewajiban membayar pekerjaan yang sudah diterima tetap ada.",
      ],
    },
    {
      id: "infringement",
      title: "Kekayaan intelektual dan pelanggaran",
      blocks: [
        "Halaman [Kekayaan intelektual](/intellectual-property) menjelaskan apa yang menjadi milik kami, apa yang termasuk meniru atau terlalu mirip, dan apa yang kami lakukan terhadapnya. Melanggar aturan itu berarti melanggar syarat ini sekaligus melanggar hukum.",
        "Menurut Anda ada sesuatu di situs kami yang melanggar hak Anda? Ikuti [prosedur pemberitahuan](/intellectual-property#claims) di sana, dan kami akan memeriksanya.",
      ],
    },
    {
      id: "updates",
      title: "Perubahan syarat",
      blocks: [
        "Kami dapat menyesuaikan syarat ini kalau layanan kami atau hukumnya berubah. Versi baru tampil di sini dengan tanggal baru, dan perubahan penting kami umumkan paling lambat 14 hari sebelumnya di halaman ini dan lewat email ke pemilik akun.",
        "**Perubahan tidak pernah memengaruhi proyek yang sudah disepakati.** Versi yang Anda setujui tetap berlaku untuk proyek itu, kecuali kedua pihak menyepakati lain secara tertulis.",
        "Kalau tidak setuju dengan versi baru, Anda bisa berhenti memakai situs dan menghapus akun Anda.",
      ],
    },
    {
      id: "disputes",
      title: "Hukum dan sengketa",
      blocks: [
        "Hukum Indonesia berlaku untuk syarat ini dan untuk setiap perjanjian dengan kami.",
        "Sengketa kami selesaikan bertahap. Pertama, satu pihak mengirim uraian masalahnya secara tertulis kepada pihak lain. Lalu kedua pihak berusaha menyelesaikannya dengan iktikad baik dalam 30 hari, kalau perlu dengan mediator independen.",
        "Kalau tidak berhasil, sengketa dibawa ke pengadilan yang berwenang di Indonesia: Pengadilan Negeri di tempat kedudukan tergugat, kecuali kedua pihak menyepakati pengadilan lain atau arbitrase secara tertulis.",
        "Tahapan ini tidak menghalangi pihak mana pun untuk meminta tindakan mendesak kepada pengadilan kapan saja. Tahapan ini juga tidak berlaku untuk pelanggaran kekayaan intelektual, penyamaran, penyalahgunaan informasi rahasia, atau penipuan: untuk hal-hal itu kami dapat langsung bertindak, melalui Pengadilan Niaga atau otoritas lain yang berwenang.",
      ],
    },
    {
      id: "consumers",
      title: "Kalau Anda konsumen",
      blocks: [
        "Anda memakai jasa kami untuk keperluan sendiri dan bukan untuk usaha? Undang-Undang Nomor 8 Tahun 1999 tentang Perlindungan Konsumen melindungi Anda, dan **tidak ada bagian dari syarat ini yang menghapus hak itu**. Ketentuan yang bertentangan dengannya tidak berlaku bagi Anda.",
        "Anda juga bisa membawa sengketa ke Badan Penyelesaian Sengketa Konsumen (BPSK) atau ke pengadilan di tempat tinggal Anda.",
      ],
    },
    {
      id: "general",
      title: "Ketentuan lain",
      blocks: [
        {
          list: [
            "Kalau satu ketentuan ternyata tidak sah, ketentuan lainnya tetap berlaku, dan yang tidak sah diganti dengan ketentuan sah yang paling mendekati maksudnya.",
            "Kalau kami tidak langsung menegakkan suatu hak, bukan berarti hak itu kami lepaskan.",
            "Kami dapat mengalihkan perjanjian dan hak kami kepada badan usaha yang meneruskan kegiatan studio, dengan ketentuan yang sama bagi Anda. Anda diberi tahu lebih dulu. Anda boleh mengalihkan milik Anda dengan persetujuan tertulis dari kami, yang tidak akan kami tolak tanpa alasan yang wajar.",
            "Kami boleh melibatkan tenaga ahli untuk sebagian pekerjaan dan tetap bertanggung jawab atasnya.",
            "Dokumen elektronik, email, dan tanda tangan elektronik sah sebagai alat bukti di antara kita.",
            "Tidak ada hubungan kemitraan, kerja, atau keagenan yang timbul dari syarat ini.",
            "Ketentuan yang menurut sifatnya harus terus berlaku, misalnya kepemilikan, kerahasiaan, tanggung jawab, dan sengketa, tetap berlaku setelah perjanjian berakhir.",
            "Syarat ini tersedia dalam Bahasa Indonesia dan Inggris. Kalau ada perbedaan, versi Bahasa Indonesia yang berlaku.",
          ],
        },
      ],
    },
    {
      id: "contact",
      title: "Kontak dan pemberitahuan resmi",
      blocks: [
        `Kirim email ke ${email}. Pakai subjek “Legal” untuk pemberitahuan resmi supaya langsung terlihat. Pemberitahuan dianggap diterima pada hari kerja berikutnya setelah dikirim, kecuali pengirim menerima pesan gagal kirim.`,
      ],
    },
  ],
};

export function termsFor(lang: LegalLang): LegalDoc {
  return lang === "id" ? id : en;
}
