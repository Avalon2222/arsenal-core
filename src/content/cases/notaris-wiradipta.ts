import type { ConceptCase } from "../work.ts";

const notarisWiradipta: ConceptCase = {
  en: {
    slug: "notaris-wiradipta",
    title: "Notaris Wiradipta",
    kind: "Website · Notary office",
    hook: "A notary website where one deed is typed, signed and sealed as you scroll.",
    summary:
      "A bilingual website for a notary and land deed office. Scrolling follows one sale deed across real photographs: documents are checked, the deed is typed line by line, four hands sign it, the seal comes down and the certificate changes name. Behind it: nineteen services searchable in plain words, a document checklist that adapts to each client, a tax and state-fee estimate with the legal basis of every line, file tracking, covernote verification, appointments and an assistant.",
    proves: "Websites for regulated professions: clear and useful, without a single line of advertising.",
    stack: ["Next.js", "TypeScript", "three.js", "Scroll film", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://notaris-wiradipta.vercel.app",
    image: "notaris-wiradipta",
    imageAlt: "Notaris Wiradipta: a signed sale deed on a desk with the red seal of office just pressed beside the signatures",
    by: "adam",
    caseStudy: {
      problem:
        "A notary's code of ethics forbids promotion, so most offices have no website at all, or a single page with an address. Meanwhile clients ask the same things by phone every day: which documents to bring, how much tax they will owe, and how far their file has gone. Banks call to check whether a covernote is real.",
      solution:
        "A site that informs instead of advertising. The opening shows what actually happens to a deed, step by step. After that, clients describe their need in plain words, get a document list for their own situation, and see the taxes and state fees with the formula and the regulation behind each line. A receipt number shows where a file is, a code on the corner of a covernote confirms it is genuine, and the assistant turns one sentence into a filled-in estimate. No testimonials, no superlatives, and legal opinions are left to the notary.",
      result:
        "Clients arrive once with complete documents and a realistic idea of the costs, staff stop repeating the same answers, and banks verify documents without picking up the phone.",
    },
  },
  id: {
    kind: "Website · Kantor notaris",
    hook: "Website notaris tempat satu akta diketik, ditandatangani, dan dicap seiring scroll.",
    summary:
      "Website dua bahasa untuk kantor Notaris & PPAT. Scroll-nya mengikuti satu akta jual beli di atas foto asli: berkas diperiksa, akta diketik baris demi baris, empat pihak menandatangani, cap jabatan turun, lalu sertipikat berganti nama. Di baliknya ada sembilan belas layanan yang bisa dicari dengan kalimat biasa, daftar dokumen yang menyesuaikan keadaan klien, simulasi pajak dan biaya negara lengkap dengan dasar hukumnya, lacak berkas, verifikasi covernote, janji temu, serta asisten tanya jawab.",
    proves: "Website untuk profesi yang terikat kode etik: jelas dan berguna, tanpa satu kalimat pun yang beriklan.",
    imageAlt: "Notaris Wiradipta: akta jual beli yang sudah ditandatangani di atas meja, dengan cap jabatan merah di samping tanda tangan",
    caseStudy: {
      problem:
        "Kode etik notaris melarang promosi, sehingga kebanyakan kantor tidak punya website, atau hanya satu halaman berisi alamat. Padahal tiap hari klien menelepon untuk hal yang sama: dokumen apa yang harus dibawa, berapa pajak yang harus disiapkan, dan berkasnya sudah sampai mana. Bank ikut menelepon untuk memastikan sebuah covernote asli.",
      solution:
        "Website yang memberi informasi, bukan beriklan. Pembukanya memperlihatkan apa yang sebenarnya terjadi pada sebuah akta, tahap demi tahap. Setelah itu, klien menulis keperluannya dengan kalimat biasa, mendapat daftar dokumen sesuai keadaannya, dan melihat pajak serta biaya negara berikut rumus dan peraturan di balik tiap barisnya. Nomor tanda terima menunjukkan posisi berkas, kode di sudut covernote memastikan keasliannya, dan asistennya mengubah satu kalimat jadi simulasi yang sudah terisi. Tanpa testimoni, tanpa klaim terbaik, dan pendapat hukum tetap diserahkan ke notaris.",
      result:
        "Klien datang sekali dengan berkas lengkap dan gambaran biaya yang masuk akal, staf tidak lagi mengulang jawaban yang sama, dan bank memeriksa dokumen tanpa harus menelepon.",
    },
  },
};

export default notarisWiradipta;
