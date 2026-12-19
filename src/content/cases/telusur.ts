import type { ConceptCase } from "../work.ts";

const telusur: ConceptCase = {
  en: {
    slug: "telusur",
    title: "Telusur",
    kind: "AI document assistant · Clinic",
    hook: "Every answer, traced back to the page.",
    summary:
      "An assistant that answers staff questions from a clinic's SOPs and policies, with a numbered source on every claim. Click a number and the original clause opens beside the answer, highlighted. Staff can also drop in their own PDF.",
    proves: "AI that shows its work, and says \"not in the documents\" instead of guessing.",
    stack: ["Next.js", "TypeScript", "BM25 search", "PDF.js", "Groq"],
    services: ["ai-chatbots"],
    live: "https://telusur-ai.vercel.app",
    code: "https://github.com/Avalon2222/telusur",
    image: "telusur",
    imageAlt: "Telusur: an answer with numbered sources in the middle, the cited SOP clause highlighted on the right",
    by: "adam",
    caseStudy: {
      problem:
        "The SOPs exist, neatly filed, but nobody opens them mid-shift. Staff ask whoever is nearby and get different answers. A plain AI chatbot is faster but riskier: it sounds sure even when it is making things up.",
      solution:
        "Search first, then answer. Every question is matched against each clause of seven documents in Indonesian and English; the model may only use the clauses found and must cite them, and uncited answers are thrown away. When nothing matches, it says so and names who to ask. Uploaded PDFs are read in the browser and never stored.",
      result:
        "Answers in seconds that anyone can check against the source, a quick mode that keeps working when the AI quota runs out, and a \"how this answer was made\" panel that shows the search scores behind every reply.",
    },
  },
  id: {
    kind: "Asisten dokumen AI · Klinik",
    hook: "Setiap jawaban, lengkap dengan halamannya.",
    summary:
      "Asisten yang menjawab pertanyaan staf dari SOP dan kebijakan klinik, dengan nomor sumber di setiap klaim. Klik nomornya, pasal aslinya terbuka di samping jawaban dan tersorot. Staf juga bisa memasukkan PDF sendiri.",
    proves: "AI yang menunjukkan sumbernya, dan berani bilang \"tidak ada di dokumen\" alih-alih menebak.",
    imageAlt: "Telusur: jawaban dengan nomor sumber di tengah, pasal SOP yang dikutip tersorot di kanan",
    caseStudy: {
      problem:
        "SOP-nya ada dan tersimpan rapi, tapi jarang dibuka di tengah shift. Staf bertanya ke siapa pun yang ada di dekatnya, dan jawabannya bisa berbeda-beda. Chatbot AI biasa memang lebih cepat, tapi berisiko: tetap terdengar yakin walau sedang mengarang.",
      solution:
        "Cari dulu, baru jawab. Setiap pertanyaan dicocokkan ke tiap pasal dari tujuh dokumen berbahasa Indonesia dan Inggris. Model hanya boleh memakai pasal yang ditemukan dan wajib mengutipnya, dan jawaban tanpa kutipan dibuang. Kalau tidak ada yang cocok, ia bilang terus terang dan menyebut siapa yang bisa ditanya. PDF yang diunggah dibaca di browser dan tidak disimpan.",
      result:
        "Jawaban dalam hitungan detik yang bisa dicek siapa pun ke sumbernya, mode cepat yang tetap jalan saat kuota AI habis, dan panel \"cara jawaban ini dibuat\" yang memperlihatkan skor pencarian di balik setiap jawaban.",
    },
  },
};

export default telusur;
