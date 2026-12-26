import { site, whatsappDisplay } from "../site.ts";
import type { LegalDoc, LegalLang } from "./types.ts";

/**
 * Intellectual property and brand protection: what belongs to the studio, when something is
 * too close to it, and what we do about it.
 *
 * Two rules for whoever edits this page. Never claim a registration that does not exist: no
 * ® and no "registered trademark" until there is a certificate. And keep the section on what
 * we do not claim: an honest limit is what makes the rest hold up in front of a judge.
 */
const email = site.contact.email;

const en: LegalDoc = {
  title: "Intellectual property",
  tab: "Intellectual property",
  description: `What belongs to ${site.name}, when a name, design or website comes too close to ours, what you may use freely, and how we act against copies and impersonation.`,
  h1: "Inspired is fine.",
  h1em: "Copied is not.",
  lead: "What belongs to us, when something resembles it too closely, what you may use without asking, and what we do when someone crosses the line.",
  summary: {
    title: "The short version",
    items: [
      "Our name, logo, design, texts, code and demos are ours. Seeing them online does not make them free to use.",
      "We judge by the overall impression. Changing a few colours, letters or words does not turn a copy into something new.",
      "Ideas, common techniques and ordinary business models are free to everyone. We do not claim those.",
      `Want to use something? Ask at ${email}. Did you see a copy or someone posing as us? Tell us there too.`,
    ],
  },
  sections: [
    {
      id: "scope",
      title: "Why this page exists",
      blocks: [
        `${site.name} (“we”, “us”) is the digital studio founded and run by Adam Mucoffa and Alfarez Prajantoro. People recognise us by our name and our work. This page protects that recognition, and it protects the public from being misled about who they are dealing with.`,
        "It applies to everyone: visitors, clients, former partners, competitors and anyone who acts for them, on this site and outside it, online and offline.",
        "It forms part of our [Terms of service](/terms). The rights described here also follow directly from the law, so they apply to people who never read or accepted these terms.",
      ],
    },
    {
      id: "protected",
      title: "What belongs to us",
      gist: "Separately, and in the combination by which people recognise us.",
      blocks: [
        "Unless this page says otherwise, the rights in the following belong to us or are licensed to us (together “our work”):",
        {
          terms: [
            { term: "Names", text: `${site.name}, ADFA, “${site.expansion}”, Quartermaster as the name of our assistant, our domain names and our account names.` },
            { term: "Signs", text: "The keystone logo, the wordmark, their proportions, gold colouring and all versions of them, and our taglines." },
            { term: "Look and feel", text: "The overall design of our site and materials: the selection, arrangement and combination of the dark navy and gold palette, typography, layout, illustrations, icons, movement and transitions." },
            { term: "Signature scenes", text: "The arch of stones with its keystone, the way it turns and opens onto a project, and the scroll-driven scenes we designed for our site and demos." },
            { term: "Texts", text: "All copy in every language, including headlines, service and package descriptions, the process, questions and answers, case studies, these legal documents, and the instructions behind our assistants." },
            { term: "Software", text: "Source code, compiled code, components, database structure, algorithms as written, and the design and behaviour of our interfaces." },
            { term: "Concept projects", text: "The demos we publish, each with its fictional brand, story, images, texts, design and code." },
            { term: "Business documents", text: "Proposals, blueprints, contracts, presentations, price calculations and reports." },
            { term: "Media", text: "Photos, renderings, videos, voice-overs, social media posts and their templates." },
            { term: "Portraits", text: "The names, photos and likenesses of our founders." },
            { term: "Non-public information", text: "Trade secrets and know-how, including client lists, methods, prompts and work in progress." },
          ],
        },
        "Copyright in our work arises by itself at the moment it is made and needs no registration. Where a right depends on registration, such as a trademark, we rely on it to the extent it has been applied for or registered. Not mentioning something here does not mean we give it up.",
        "We keep dated evidence of our work: version history, source files, drafts and publication records.",
      ],
    },
    {
      id: "similar",
      title: "When something is too close to ours",
      gist: "An exact copy is not required. The question is whether people could think that it is ours.",
      blocks: [
        "We look at the matter as an ordinary person would: someone who does not see both side by side, but remembers a general impression. What counts is **the whole and its dominant elements**, not the number of small differences.",
        "In our view something is too close when, because of its overall impression, one or more of these apply:",
        {
          list: [
            "it could be mistaken for ours, or seen as a branch, partner, successor, new version or cheaper edition of ours;",
            "it contains the same or similar dominant elements as our name, logo or design, in shape, placement, writing, combination or sound;",
            "it takes over a substantial part of a protected work. A small part can be substantial if it is the characteristic part;",
            "it is based on our work and keeps its recognisable expression, even though the wording, code, language or medium differs;",
            "it brings together several features that are each ordinary in themselves, in the same or almost the same selection and arrangement as ours;",
            "it benefits from our reputation, or damages it, without a good reason of its own.",
          ],
        },
        "This follows the standard for trademarks in Article 21 of Law No. 20 of 2016 and its elucidation, which speak of “similarity in essence”, and the protection of adaptations and of a substantial part of a work in Articles 9, 40 and 44 of Law No. 28 of 2014 on Copyright.",
        "When we weigh a case, we also consider how distinctive the element is, whether the audience and services overlap, whether the other party knew our work, the order in which things appeared, whether several similarities occur together, and whether anyone has actually been confused. No single factor decides it, and actual confusion is not a requirement.",
      ],
    },
    {
      id: "examples",
      title: "Examples of too close",
      blocks: [
        "These are examples, not a complete list.",
        {
          list: [
            "Names that look or sound like ours for digital, design, technology or marketing services, such as a changed letter, space, plural, hyphen, number, translation or word order, or our name with an addition like “official”, “group”, “studio” or a city.",
            "Domains, email addresses, usernames, hashtags, advertising keywords or business listings that suggest they are ours, including typing errors of our name.",
            "A keystone, arch or “A” mark in a similar form, proportion or gold on navy for similar services.",
            "A website with our structure, scenes, rhythm of texts and combination of style elements, even with other photos and another accent colour.",
            "Our texts rewritten, summarised or translated by a person or an AI tool, while the structure, order and characteristic phrases remain recognisable.",
            "A demo of ours offered, sold or shown in a portfolio under another name, or used as proof of someone's own work.",
            "A proposal or design of ours carried out by someone else.",
            "An AI-generated image, page or program made by using our work as the example to imitate.",
          ],
        },
      ],
    },
    {
      id: "no-excuse",
      title: "What does not make a copy acceptable",
      blocks: [
        "The following do not by themselves remove an infringement:",
        {
          list: [
            "a list of differences, while the overall impression stays the same;",
            "mentioning us as the source, or writing “no copyright infringement intended”;",
            "making no money from it, or taking it down after being caught;",
            "having had it made by a freelancer, an agency or an AI tool;",
            "finding it through a search engine, a template site, a cache or someone else's copy;",
            "the absence of a © or ™ sign, a watermark or technical protection;",
            "operating in another city or on another platform;",
            "our not having responded yet.",
          ],
        },
      ],
    },
    {
      id: "not-claimed",
      title: "What we do not claim",
      gist: "Fair competition is good for everyone, so we are clear about this too.",
      blocks: [
        "We claim no exclusive right to:",
        {
          list: [
            "ideas, methods, facts and general knowledge as such, or to offering websites, chatbots, dashboards or automation;",
            "ordinary interface patterns, common techniques, or navy, gold or an arch as such, apart from our specific expression and combination;",
            "open source software, fonts, photos and services of others, which stay under the licences of their owners;",
            "names and trademarks of others mentioned on our site, which we use only to identify them;",
            "similarities that arose independently, by coincidence, or because a function leaves no other choice.",
          ],
        },
        "Honest reviews, criticism, news, education, parody and comparison are welcome as far as the law allows them, also when they are not flattering. This page is not meant to silence anyone.",
      ],
    },
    {
      id: "allowed",
      title: "What you may do without asking",
      blocks: [
        {
          list: [
            "View the site, try the demos, and store or print a page for your own reference.",
            "Share a link, including the preview that a platform makes of it automatically.",
            "Quote a short passage or show a screenshot in a review, article, lesson or report, with our name and a link, as long as it does not suggest that we are involved.",
            "Use our name in plain text to refer to us truthfully.",
            "Let search engines index the public pages.",
            "If you are a client: use your deliverables as agreed in our [Terms of service](/terms#ownership).",
          ],
        },
      ],
    },
    {
      id: "permission",
      title: "What needs our permission",
      blocks: [
        "Everything not mentioned above, in particular copying, adapting, translating, publishing, selling or distributing our work, using our logo, presenting our demos as your own, and building something on them.",
        `Ask at ${email}. Tell us what you want to use, where, for how long and for what. We often say yes. Permission is valid only if a founder gives it in writing, covers only what it describes, cannot be passed on, and can be withdrawn if the conditions are not met.`,
        "No answer is not permission.",
      ],
    },
    {
      id: "code",
      title: "Code and open source",
      blocks: [
        "Some of our code has been published in public repositories. For each version, the licence file that came with that version applies, and we respect it. Without a licence file, all rights are reserved. Being able to read code does not mean being allowed to use it.",
        "An open source licence covers the code to which it is attached. It gives no right to our name, logo, trademarks, portraits or reputation, or to present the work as made by you or approved by us. The conditions of that licence, including keeping the copyright notice, must be followed. If they are not, the permission does not apply.",
        "Client work, private repositories and everything on this site outside a public repository are not open source.",
      ],
    },
    {
      id: "automated",
      title: "Scraping and AI training",
      blocks: [
        "Without our written permission, you may not use automated tools to collect our site or demos, in whole or in large part, for reuse, resale, a competing product or a dataset.",
        "We reserve all rights to use of our work for text and data mining and for training, fine-tuning or evaluating AI models, and for instructing an AI tool to imitate our work. The fact that our robots.txt allows visits by search engines is not permission for this.",
        "Normal search indexing, accessibility tools, archiving by public libraries, and AI assistants that read a page to answer a user's question and link to it are fine.",
        "Removing or bypassing copyright notices, metadata, watermarks, access limits or other protection is prohibited.",
      ],
    },
    {
      id: "impersonation",
      title: "Impersonation and fraud",
      blocks: [
        `Nobody may pose as ${site.name}, our founders, our assistant, our staff or our partners. We have no agents, branches or resellers unless they are named on this site.`,
        `These are our only channels: adfastones.com and its subdomains, the email address below, our WhatsApp number ${whatsappDisplay()}, and [@adfastones on Instagram](https://www.instagram.com/adfastones/) and [@adfastones on TikTok](https://www.tiktok.com/@adfastones). We never ask for passwords, one-time codes or payment to a personal account that is not on our invoice.`,
        "We report impersonation to the platform, the domain registrar, the bank and the police, and warn the people who may be affected.",
      ],
    },
    {
      id: "enforcement",
      title: "How we act",
      gist: "As a rule, first a letter. We may skip steps when speed matters.",
      blocks: [
        "We normally begin by recording the evidence and writing to the person involved with a description of the problem, what we ask and a reasonable period. Many cases end there, and we prefer that.",
        "What we may ask for includes: stopping the use, removing or handing over copies, changing or transferring a name, domain or account, stating who supplied and received the copies, an account of the income made, a correction, a written undertaking, and compensation.",
        "Depending on the case we may also, separately, at the same time or in any order:",
        {
          list: [
            "ask platforms, hosting providers, registrars, app stores and search engines to remove or block it;",
            "report the content to the ministries responsible for law and for digital affairs, for closure of access under Articles 55 and 56 of the Copyright Law;",
            "oppose, or seek cancellation of, a trademark application or registration that resembles ours or was filed in bad faith;",
            "start mediation or arbitration;",
            "sue for damages, for an end to the infringement and for provisional measures;",
            "file a complaint with the police or the civil service investigators for intellectual property.",
          ],
        },
        "We may act at once and without prior notice in case of impersonation, fraud, a leak, repeated infringement, or a risk that evidence disappears or the damage grows.",
        "These rules also apply to those who knowingly order, finance, host, sell or help spread an infringement, as far as the law makes them responsible.",
      ],
    },
    {
      id: "remedies",
      title: "The law we rely on",
      blocks: [
        "Which right applies differs per case. We reserve all of them, and choosing one does not exclude another:",
        {
          terms: [
            { term: "Copyright", text: "Law No. 28 of 2014, including moral and economic rights (Articles 5 and 9), portraits (Article 12), protection measures (Article 52), claims before the Commercial Court with damages, surrender of income and interim rulings (Articles 96 and 99), and criminal provisions (Articles 112 to 115)." },
            { term: "Trademarks", text: "Law No. 20 of 2016, including similarity in essence and bad faith (Article 21), cancellation (Articles 76 and 77), claims for damages and cessation (Article 83), provisional measures (Article 94) and criminal provisions (Articles 100 and 102), as soon as and as far as the conditions of that law are met." },
            { term: "Unlawful act", text: "Article 1365 of the Civil Code, for anyone who unlawfully causes us damage, including by riding on our name, appearance or efforts. This does not depend on registration." },
            { term: "Unfair competition", text: "Article 500 of the Criminal Code (Law No. 1 of 2023), on deceiving the public or a particular person to gain an advantage in trade." },
            { term: "Trade secrets", text: "Law No. 30 of 2000, and the confidentiality agreed with us." },
            { term: "Contract", text: "Our [Terms of service](/terms), blueprints and confidentiality agreements." },
          ],
        },
        "When we calculate our loss, we may include the licence fee and design fee that would have been due, lost assignments, the income gained through the infringement, damage to our reputation, and reasonable costs of investigation, evidence and legal assistance, as far as the law allows.",
        "Outside Indonesia we rely on the equivalent rights under local law and international treaties, including the Berne Convention.",
      ],
    },
    {
      id: "no-waiver",
      title: "Reservation of rights",
      blocks: [
        "All rights that are not expressly granted are reserved. Not acting, acting late, accepting a similar case, or settling with one person does not mean that we approve or that we give up a right against anyone.",
        "Nothing on this page is an admission that a right is limited, or that we knew about a particular use.",
      ],
    },
    {
      id: "report",
      title: "Seen a copy? Tell us",
      blocks: [
        `Write to ${email} with the subject “Copy report”. Helpful are: the link or name, a screenshot with the date, where you found it, and whether you or someone else was misled by it.`,
        "We treat your name confidentially unless the law requires otherwise or you agree. Please do not approach or publicly accuse the other party on our behalf.",
      ],
    },
    {
      id: "claims",
      title: "If you think we infringe your rights",
      gist: "The same respect applies the other way round.",
      blocks: [
        `Write to ${email} with the subject “Rights notice” and include:`,
        {
          list: [
            "who you are, and in what capacity you act for the owner;",
            "which work, name or design it concerns, with proof of your right;",
            "the exact address on our site or in our work, and what the similarity is;",
            "what you ask us to do, and how we can reach you;",
            "a statement that the information is correct and given in good faith.",
          ],
        },
        "We confirm receipt within 2 working days and give a substantive answer within 14 days. If the complaint is well founded, we change, credit, license or remove the material. While a serious complaint is being examined, we may take it offline without admitting anything.",
        "Please give us this chance before you take further steps. Anyone who knowingly sends a false notice is responsible for the damage it causes.",
      ],
    },
    {
      id: "final",
      title: "Law, language and changes",
      blocks: [
        "Indonesian law applies, without taking away protection that foreign law gives our work abroad. Claims about intellectual property go to the Commercial Court or another competent court. Before a criminal complaint for copyright infringement, mediation takes place where Article 95 of the Copyright Law requires it.",
        "We may extend or clarify this page. What happened earlier is judged by the law in force at that time. If a part is invalid, the rest remains in force.",
        "This page exists in Indonesian and English. If the two differ, the Indonesian version applies.",
      ],
    },
  ],
};

const id: LegalDoc = {
  title: "Kekayaan intelektual",
  tab: "Kekayaan intelektual",
  description: `Apa yang menjadi milik ${site.name}, kapan sebuah nama, desain, atau website terlalu mirip dengan milik kami, apa yang bebas dipakai, dan bagaimana kami menindak peniruan dan penyamaran.`,
  h1: "Terinspirasi boleh.",
  h1em: "Meniru tidak.",
  lead: "Apa yang menjadi milik kami, kapan sesuatu terlalu mirip dengannya, apa yang boleh dipakai tanpa izin, dan apa yang kami lakukan kalau ada yang melewati batas.",
  summary: {
    title: "Singkatnya",
    items: [
      "Nama, logo, desain, teks, kode, dan demo kami adalah milik kami. Tampil di internet tidak berarti bebas dipakai.",
      "Kami menilai dari kesan keseluruhan. Mengganti beberapa warna, huruf, atau kata tidak mengubah tiruan menjadi karya baru.",
      "Ide, teknik umum, dan model usaha yang lazim bebas untuk semua orang. Itu tidak kami klaim.",
      `Ingin memakai sesuatu? Tanyakan ke ${email}. Melihat tiruan atau orang yang mengaku sebagai kami? Laporkan ke alamat yang sama.`,
    ],
  },
  sections: [
    {
      id: "scope",
      title: "Kenapa halaman ini ada",
      blocks: [
        `${site.name} (“kami”) adalah studio digital yang didirikan dan dijalankan oleh Adam Mucoffa dan Alfarez Prajantoro. Orang mengenali kami dari nama dan karya kami. Halaman ini melindungi pengenalan itu, sekaligus melindungi masyarakat agar tidak disesatkan tentang siapa yang mereka hadapi.`,
        "Halaman ini berlaku untuk siapa pun: pengunjung, klien, mantan mitra, pesaing, dan siapa saja yang bertindak untuk mereka, di situs ini maupun di luarnya, online maupun offline.",
        "Halaman ini adalah bagian dari [Syarat layanan](/terms). Hak yang dijelaskan di sini juga timbul langsung dari undang-undang, sehingga berlaku pula terhadap orang yang tidak pernah membaca atau menyetujui syarat tersebut.",
      ],
    },
    {
      id: "protected",
      title: "Yang menjadi milik kami",
      gist: "Masing-masing secara terpisah, dan juga dalam kombinasi yang membuat orang mengenali kami.",
      blocks: [
        "Kecuali disebutkan lain di halaman ini, hak atas hal-hal berikut adalah milik kami atau dilisensikan kepada kami (bersama-sama disebut “karya kami”):",
        {
          terms: [
            { term: "Nama", text: `${site.name}, ADFA, “${site.expansion}”, Quartermaster sebagai nama asisten kami, nama domain, dan nama akun kami.` },
            { term: "Tanda", text: "Logo keystone, wordmark, proporsinya, warna emasnya, semua versinya, dan tagline kami." },
            { term: "Tampilan", text: "Desain situs dan materi kami secara keseluruhan: pemilihan, penyusunan, dan kombinasi palet navy gelap dan emas, tipografi, tata letak, ilustrasi, ikon, gerak, dan transisi." },
            { term: "Adegan khas", text: "Lengkungan batu dengan keystone-nya, cara ia berputar dan membuka ke sebuah proyek, serta adegan yang mengikuti scroll yang kami rancang untuk situs dan demo kami." },
            { term: "Teks", text: "Semua tulisan dalam bahasa apa pun, termasuk judul, deskripsi layanan dan paket, alur kerja, tanya jawab, studi kasus, dokumen legal ini, dan instruksi di balik asisten kami." },
            { term: "Perangkat lunak", text: "Source code, kode hasil kompilasi, komponen, struktur database, algoritma sebagaimana dituliskan, serta desain dan perilaku antarmuka kami." },
            { term: "Proyek konsep", text: "Demo yang kami terbitkan, masing-masing dengan merek fiktif, cerita, gambar, teks, desain, dan kodenya." },
            { term: "Dokumen usaha", text: "Proposal, blueprint, kontrak, presentasi, perhitungan harga, dan laporan." },
            { term: "Media", text: "Foto, render, video, pengisi suara, konten media sosial, dan template-nya." },
            { term: "Potret", text: "Nama, foto, dan rupa para founder kami." },
            { term: "Informasi nonpublik", text: "Rahasia dagang dan pengetahuan kami, termasuk daftar klien, metode, prompt, dan pekerjaan yang sedang berjalan." },
          ],
        },
        "Hak cipta atas karya kami timbul dengan sendirinya saat karya itu diwujudkan dan tidak memerlukan pendaftaran. Untuk hak yang bergantung pada pendaftaran, seperti merek, kami mendasarkan diri padanya sejauh sudah dimohonkan atau didaftarkan. Sesuatu yang tidak disebut di sini bukan berarti kami lepaskan.",
        "Kami menyimpan bukti bertanggal atas karya kami: riwayat versi, file sumber, draf, dan catatan publikasi.",
      ],
    },
    {
      id: "similar",
      title: "Kapan sesuatu terlalu mirip dengan milik kami",
      gist: "Tidak harus sama persis. Pertanyaannya: apakah orang bisa mengira itu milik kami?",
      blocks: [
        "Kami melihatnya seperti orang pada umumnya: seseorang yang tidak membandingkan keduanya berdampingan, tetapi mengingat kesan umumnya. Yang menentukan adalah **keseluruhan dan unsur yang dominan**, bukan banyaknya perbedaan kecil.",
        "Menurut kami sesuatu terlalu mirip kalau, karena kesan keseluruhannya, satu atau beberapa hal ini terjadi:",
        {
          list: [
            "bisa disangka milik kami, atau dilihat sebagai cabang, mitra, penerus, versi baru, atau versi murah dari kami;",
            "memuat unsur dominan yang sama atau serupa dengan nama, logo, atau desain kami, dalam bentuk, cara penempatan, cara penulisan, kombinasi, atau bunyi ucapannya;",
            "mengambil bagian yang substansial dari karya yang dilindungi. Bagian kecil pun bisa substansial kalau justru itulah yang paling khas;",
            "didasarkan pada karya kami dan mempertahankan ekspresinya yang mudah dikenali, meskipun kata, kode, bahasa, atau medianya berbeda;",
            "menggabungkan beberapa ciri yang masing-masing biasa saja, dengan pemilihan dan susunan yang sama atau hampir sama dengan milik kami;",
            "mengambil keuntungan dari reputasi kami, atau merusaknya, tanpa alasan sendiri yang wajar.",
          ],
        },
        "Ini sejalan dengan ukuran untuk merek dalam Pasal 21 Undang-Undang Nomor 20 Tahun 2016 beserta penjelasannya, yang berbicara tentang “persamaan pada pokoknya”, serta pelindungan atas adaptasi dan bagian yang substansial dari ciptaan dalam Pasal 9, Pasal 40, dan Pasal 44 Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta.",
        "Saat menimbang sebuah kasus, kami juga memperhatikan seberapa khas unsurnya, apakah audiens dan layanannya bersinggungan, apakah pihak lain mengenal karya kami, urutan waktu kemunculannya, apakah beberapa kemiripan muncul bersamaan, dan apakah sudah ada orang yang benar-benar keliru. Tidak ada satu faktor yang menentukan sendirian, dan kekeliruan yang sudah terjadi bukan syarat.",
      ],
    },
    {
      id: "examples",
      title: "Contoh yang terlalu mirip",
      blocks: [
        "Ini contoh, bukan daftar lengkap.",
        {
          list: [
            "Nama yang terlihat atau terdengar seperti nama kami untuk layanan digital, desain, teknologi, atau pemasaran, misalnya dengan mengubah huruf, spasi, bentuk jamak, tanda hubung, angka, terjemahan, atau urutan kata, atau nama kami dengan tambahan seperti “official”, “group”, “studio”, atau nama kota.",
            "Domain, alamat email, nama akun, tagar, kata kunci iklan, atau profil bisnis yang memberi kesan milik kami, termasuk salah ketik dari nama kami.",
            "Tanda berbentuk keystone, lengkungan, atau huruf “A” dengan bentuk, proporsi, atau warna emas di atas navy yang serupa untuk layanan sejenis.",
            "Website dengan struktur, adegan, irama teks, dan kombinasi unsur gaya seperti milik kami, meskipun foto dan warna aksennya berbeda.",
            "Teks kami yang ditulis ulang, diringkas, atau diterjemahkan oleh orang atau alat AI, sementara struktur, urutan, dan frasa khasnya masih bisa dikenali.",
            "Demo kami yang ditawarkan, dijual, atau dipajang di portofolio dengan nama lain, atau dipakai sebagai bukti karya sendiri.",
            "Proposal atau desain kami yang dikerjakan oleh pihak lain.",
            "Gambar, halaman, atau program buatan AI yang dihasilkan dengan menjadikan karya kami sebagai contoh untuk ditiru.",
          ],
        },
      ],
    },
    {
      id: "no-excuse",
      title: "Yang tidak membuat tiruan menjadi boleh",
      blocks: [
        "Hal-hal berikut dengan sendirinya tidak menghapus pelanggaran:",
        {
          list: [
            "daftar perbedaan, sementara kesan keseluruhannya tetap sama;",
            "mencantumkan kami sebagai sumber, atau menulis “no copyright infringement intended”;",
            "tidak mendapat uang darinya, atau menurunkannya setelah ketahuan;",
            "dikerjakan oleh freelancer, agensi, atau alat AI;",
            "ditemukan lewat mesin pencari, situs template, cache, atau salinan orang lain;",
            "tidak adanya tanda © atau ™, watermark, atau pengaman teknis;",
            "beroperasi di kota atau platform yang berbeda;",
            "kami belum menanggapinya.",
          ],
        },
      ],
    },
    {
      id: "not-claimed",
      title: "Yang tidak kami klaim",
      gist: "Persaingan yang sehat baik untuk semua orang, jadi soal ini pun kami jelas.",
      blocks: [
        "Kami tidak mengklaim hak eksklusif atas:",
        {
          list: [
            "ide, metode, fakta, dan pengetahuan umum itu sendiri, atau usaha menawarkan website, chatbot, dashboard, atau otomasi;",
            "pola antarmuka yang lazim, teknik umum, atau warna navy, emas, maupun bentuk lengkungan itu sendiri, terlepas dari ekspresi dan kombinasi khas kami;",
            "perangkat lunak open source, font, foto, dan layanan milik pihak lain, yang tetap mengikuti lisensi pemiliknya;",
            "nama dan merek pihak lain yang disebut di situs kami, yang kami pakai hanya untuk menyebut mereka;",
            "kemiripan yang muncul secara mandiri, kebetulan, atau karena fungsinya memang tidak menyisakan pilihan lain.",
          ],
        },
        "Ulasan jujur, kritik, berita, pendidikan, parodi, dan perbandingan kami persilakan sejauh diperbolehkan hukum, termasuk kalau isinya tidak memuji kami. Halaman ini tidak dimaksudkan untuk membungkam siapa pun.",
      ],
    },
    {
      id: "allowed",
      title: "Yang boleh dilakukan tanpa izin",
      blocks: [
        {
          list: [
            "Melihat situs, mencoba demo, dan menyimpan atau mencetak halaman untuk catatan sendiri.",
            "Membagikan tautan, termasuk pratinjau yang dibuat otomatis oleh platform.",
            "Mengutip bagian pendek atau menampilkan tangkapan layar dalam ulasan, artikel, pelajaran, atau laporan, dengan nama kami dan tautannya, selama tidak memberi kesan bahwa kami terlibat.",
            "Memakai nama kami dalam teks biasa untuk menyebut kami dengan benar.",
            "Mengindeks halaman publik untuk mesin pencari.",
            "Kalau Anda klien: memakai hasil kerja sesuai [Syarat layanan](/terms#ownership).",
          ],
        },
      ],
    },
    {
      id: "permission",
      title: "Yang memerlukan izin kami",
      blocks: [
        "Semua yang tidak disebut di atas, khususnya menyalin, mengadaptasi, menerjemahkan, menerbitkan, menjual, atau menyebarkan karya kami, memakai logo kami, menampilkan demo kami sebagai karya sendiri, dan membangun sesuatu di atasnya.",
        `Tanyakan ke ${email}. Sebutkan apa yang ingin dipakai, di mana, berapa lama, dan untuk apa. Kami sering menjawab ya. Izin hanya sah kalau diberikan founder secara tertulis, hanya mencakup yang disebutkan di dalamnya, tidak bisa dialihkan, dan bisa dicabut kalau syaratnya tidak dipenuhi.`,
        "Tidak ada jawaban bukan berarti diizinkan.",
      ],
    },
    {
      id: "code",
      title: "Kode dan open source",
      blocks: [
        "Sebagian kode kami pernah diterbitkan di repositori publik. Untuk setiap versi berlaku file lisensi yang menyertai versi itu, dan kami menghormatinya. Tanpa file lisensi, semua hak dilindungi. Bisa membaca kodenya tidak berarti boleh memakainya.",
        "Lisensi open source mencakup kode yang dilekatinya. Lisensi itu tidak memberi hak atas nama, logo, merek, potret, atau reputasi kami, maupun hak untuk menampilkan karya itu sebagai buatan Anda atau seolah disetujui oleh kami. Syarat lisensinya, termasuk mempertahankan pemberitahuan hak cipta, harus dipenuhi. Kalau tidak, izinnya tidak berlaku.",
        "Pekerjaan klien, repositori privat, dan segala sesuatu di situs ini yang berada di luar repositori publik bukan open source.",
      ],
    },
    {
      id: "automated",
      title: "Scraping dan pelatihan AI",
      blocks: [
        "Tanpa izin tertulis dari kami, alat otomatis tidak boleh dipakai untuk mengumpulkan situs atau demo kami, seluruhnya atau sebagian besar, guna dipakai ulang, dijual kembali, dijadikan produk pesaing, atau dijadikan dataset.",
        "Kami mencadangkan semua hak atas pemakaian karya kami untuk penambangan teks dan data, untuk melatih, menyetel, atau mengevaluasi model AI, dan untuk memerintahkan alat AI meniru karya kami. Kunjungan mesin pencari yang diizinkan di robots.txt kami bukan izin untuk hal-hal itu.",
        "Pengindeksan pencarian yang normal, alat bantu aksesibilitas, pengarsipan oleh perpustakaan publik, dan asisten AI yang membaca halaman untuk menjawab pertanyaan penggunanya sambil menautkan ke halaman itu tidak kami permasalahkan.",
        "Menghapus atau menembus pemberitahuan hak cipta, metadata, watermark, batasan akses, atau pengaman lain dilarang.",
      ],
    },
    {
      id: "impersonation",
      title: "Penyamaran dan penipuan",
      blocks: [
        `Tidak seorang pun boleh mengaku sebagai ${site.name}, founder kami, asisten kami, staf kami, atau mitra kami. Kami tidak punya agen, cabang, atau reseller kecuali disebutkan di situs ini.`,
        `Saluran kami hanya ini: adfastones.com dan subdomainnya, alamat email di bawah, nomor WhatsApp kami ${whatsappDisplay()}, serta [@adfastones di Instagram](https://www.instagram.com/adfastones/) dan [@adfastones di TikTok](https://www.tiktok.com/@adfastones). Kami tidak pernah meminta kata sandi, kode OTP, atau pembayaran ke rekening pribadi yang tidak tercantum di invoice kami.`,
        "Penyamaran kami laporkan ke platform, registrar domain, bank, dan kepolisian, dan kami memperingatkan orang yang mungkin terdampak.",
      ],
    },
    {
      id: "enforcement",
      title: "Bagaimana kami bertindak",
      gist: "Umumnya surat dulu. Kalau kecepatan penting, tahapnya bisa kami lewati.",
      blocks: [
        "Biasanya kami mulai dengan mencatat buktinya dan menyurati pihak yang bersangkutan: apa masalahnya, apa yang kami minta, dan jangka waktu yang wajar. Banyak kasus selesai di situ, dan itu yang kami harapkan.",
        "Yang dapat kami minta antara lain: menghentikan pemakaian, menghapus atau menyerahkan salinan, mengubah atau mengalihkan nama, domain, atau akun, menyebutkan siapa pemasok dan penerimanya, melaporkan pendapatan yang diperoleh, memuat koreksi, membuat pernyataan tertulis, dan membayar ganti rugi.",
        "Tergantung kasusnya kami juga dapat, sendiri-sendiri, bersamaan, atau dalam urutan mana pun:",
        {
          list: [
            "meminta platform, penyedia hosting, registrar, toko aplikasi, dan mesin pencari menghapus atau memblokirnya;",
            "melaporkan kontennya ke kementerian yang membidangi hukum dan urusan digital untuk penutupan akses menurut Pasal 55 dan Pasal 56 UU Hak Cipta;",
            "mengajukan keberatan atau pembatalan terhadap permohonan atau pendaftaran merek yang menyerupai milik kami atau diajukan dengan iktikad tidak baik;",
            "menempuh mediasi atau arbitrase;",
            "menggugat ganti rugi, penghentian pelanggaran, dan penetapan sementara;",
            "melapor ke kepolisian atau penyidik pegawai negeri sipil di bidang kekayaan intelektual.",
          ],
        },
        "Kami dapat langsung bertindak tanpa pemberitahuan lebih dulu kalau ada penyamaran, penipuan, kebocoran, pelanggaran berulang, atau risiko bukti hilang atau kerugian bertambah.",
        "Aturan ini juga berlaku bagi mereka yang dengan sengaja memesan, membiayai, menampung, menjual, atau membantu menyebarkan pelanggaran, sejauh hukum membebankan tanggung jawab kepada mereka.",
      ],
    },
    {
      id: "remedies",
      title: "Dasar hukum kami",
      blocks: [
        "Hak yang berlaku berbeda di setiap kasus. Kami mencadangkan semuanya, dan memilih salah satu tidak menutup yang lain:",
        {
          terms: [
            { term: "Hak cipta", text: "Undang-Undang Nomor 28 Tahun 2014, termasuk hak moral dan hak ekonomi (Pasal 5 dan 9), potret (Pasal 12), sarana kontrol teknologi (Pasal 52), gugatan ganti rugi ke Pengadilan Niaga beserta penyerahan penghasilan dan putusan sela (Pasal 96 dan 99), serta ketentuan pidananya (Pasal 112 sampai 115)." },
            { term: "Merek", text: "Undang-Undang Nomor 20 Tahun 2016, termasuk persamaan pada pokoknya dan iktikad tidak baik (Pasal 21), pembatalan (Pasal 76 dan 77), gugatan ganti rugi dan penghentian (Pasal 83), penetapan sementara (Pasal 94), dan ketentuan pidananya (Pasal 100 dan 102), begitu dan sejauh syarat undang-undang itu terpenuhi." },
            { term: "Perbuatan melawan hukum", text: "Pasal 1365 KUHPerdata, terhadap siapa pun yang secara melawan hukum merugikan kami, termasuk dengan membonceng nama, tampilan, atau jerih payah kami. Dasar ini tidak bergantung pada pendaftaran." },
            { term: "Persaingan curang", text: "Pasal 500 KUHP (Undang-Undang Nomor 1 Tahun 2023), tentang perbuatan curang yang menyesatkan publik atau orang tertentu untuk memperoleh keuntungan dalam usaha." },
            { term: "Rahasia dagang", text: "Undang-Undang Nomor 30 Tahun 2000, dan kerahasiaan yang disepakati dengan kami." },
            { term: "Perjanjian", text: "[Syarat layanan](/terms), blueprint, dan perjanjian kerahasiaan kami." },
          ],
        },
        "Dalam menghitung kerugian, kami dapat memasukkan biaya lisensi dan biaya desain yang seharusnya dibayar, pekerjaan yang hilang, pendapatan yang diperoleh dari pelanggaran, kerugian reputasi, serta biaya penyelidikan, pembuktian, dan bantuan hukum yang wajar, sejauh diperbolehkan hukum.",
        "Di luar Indonesia kami mendasarkan diri pada hak yang setara menurut hukum setempat dan perjanjian internasional, termasuk Konvensi Bern.",
      ],
    },
    {
      id: "no-waiver",
      title: "Pencadangan hak",
      blocks: [
        "Semua hak yang tidak secara tegas diberikan tetap kami cadangkan. Tidak bertindak, terlambat bertindak, membiarkan kasus serupa, atau berdamai dengan satu orang bukan berarti kami menyetujuinya atau melepaskan hak terhadap siapa pun.",
        "Tidak ada bagian dari halaman ini yang merupakan pengakuan bahwa suatu hak terbatas, atau bahwa kami mengetahui pemakaian tertentu.",
      ],
    },
    {
      id: "report",
      title: "Melihat tiruan? Beri tahu kami",
      blocks: [
        `Kirim email ke ${email} dengan subjek “Laporan tiruan”. Yang membantu: tautan atau namanya, tangkapan layar dengan tanggalnya, di mana Anda menemukannya, dan apakah Anda atau orang lain sempat tertipu olehnya.`,
        "Nama Anda kami rahasiakan kecuali hukum mewajibkan lain atau Anda menyetujuinya. Mohon jangan mendatangi atau menuduh pihak tersebut di muka umum atas nama kami.",
      ],
    },
    {
      id: "claims",
      title: "Kalau menurut Anda kami melanggar hak Anda",
      gist: "Rasa hormat yang sama berlaku ke arah sebaliknya.",
      blocks: [
        `Kirim email ke ${email} dengan subjek “Pemberitahuan hak” dan sertakan:`,
        {
          list: [
            "siapa Anda, dan dalam kapasitas apa Anda bertindak untuk pemilik haknya;",
            "karya, nama, atau desain mana yang dimaksud, beserta bukti hak Anda;",
            "alamat persisnya di situs atau karya kami, dan di mana letak kemiripannya;",
            "apa yang Anda minta, dan bagaimana kami bisa menghubungi Anda;",
            "pernyataan bahwa informasinya benar dan disampaikan dengan iktikad baik.",
          ],
        },
        "Kami mengonfirmasi penerimaannya dalam 2 hari kerja dan memberi jawaban atas isinya dalam 14 hari. Kalau keberatannya berdasar, materinya kami ubah, kami beri kredit, kami lisensikan, atau kami hapus. Selama keberatan yang serius diperiksa, kami dapat menurunkannya dulu tanpa mengakui apa pun.",
        "Mohon beri kami kesempatan ini sebelum mengambil langkah lebih jauh. Siapa pun yang dengan sengaja mengirim pemberitahuan palsu bertanggung jawab atas kerugian yang ditimbulkannya.",
      ],
    },
    {
      id: "final",
      title: "Hukum, bahasa, dan perubahan",
      blocks: [
        "Hukum Indonesia berlaku, tanpa mengurangi pelindungan yang diberikan hukum asing kepada karya kami di luar negeri. Perkara kekayaan intelektual dibawa ke Pengadilan Niaga atau pengadilan lain yang berwenang. Sebelum tuntutan pidana atas pelanggaran hak cipta, mediasi ditempuh sejauh diwajibkan Pasal 95 UU Hak Cipta.",
        "Halaman ini dapat kami lengkapi atau perjelas. Yang terjadi sebelumnya dinilai menurut hukum yang berlaku saat itu. Kalau ada bagian yang tidak sah, bagian lainnya tetap berlaku.",
        "Halaman ini tersedia dalam Bahasa Indonesia dan Inggris. Kalau ada perbedaan, versi Bahasa Indonesia yang berlaku.",
      ],
    },
  ],
};

export function ipFor(lang: LegalLang): LegalDoc {
  return lang === "id" ? id : en;
}
