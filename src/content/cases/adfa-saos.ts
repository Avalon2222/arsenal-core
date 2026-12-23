import type { ConceptCase } from "../work.ts";

const adfaSaos: ConceptCase = {
  en: {
    slug: "adfa-saos",
    title: "ADFA Saos",
    kind: "Website · Food manufacturer",
    hook: "One bottle of sauce, followed from the farm to a table in Jeddah.",
    summary:
      "A bilingual website for a tomato sauce and sambal maker that exports to Arabia. Realistic scenes open into one another as you scroll: harvest, truck, steaming kettles, container ship, and finally a restaurant table in Jeddah. Behind it: a catalog of 20 products, a daily stock board, a container load calculator, batch tracking, an export map and an assistant that answers buyers.",
    proves: "Product websites that tell the story to shoppers and give importers the numbers they need.",
    stack: ["Next.js", "TypeScript", "WebGL", "Scroll story", "AI chat"],
    services: ["websites", "ai-chatbots"],
    live: "https://adfa-saos.vercel.app",
    image: "adfa-saos",
    imageAlt: "ADFA Saos: a factory cook in a white coat stirs a large steaming kettle of tomato sauce, with a caption about how the sauce is made",
    by: "adam",
    caseStudy: {
      problem:
        "Food makers usually send buyers a PDF catalog. An importer then writes back to ask what is in stock, how many cartons fit in a container and where the last shipment is, and each answer takes someone in the office half a day. Meanwhile nothing on the website shows why this sauce is worth importing.",
      solution:
        "The story comes first: one day, one bottle, from sunrise at the farm to dinner in Jeddah, told in nineteen realistic scenes that follow the scroll. Then the working part. Buyers find the right sauce by dish and heat, see today's stock in the factory and in Jeddah, and build a mixed order that shows its volume, weight, pallets and container size. A batch code opens the full trail from the farm to the restaurant, and the assistant answers questions like \"600 cartons of T01, which container?\".",
      result:
        "A buyer sends a request that already lists products, cartons, container and port, and the sales team starts from a quotation instead of a week of questions.",
    },
  },
  id: {
    kind: "Website · Produsen makanan",
    hook: "Satu botol saus, diikuti dari kebun sampai meja makan di Jeddah.",
    summary:
      "Website dua bahasa untuk produsen saus tomat dan sambal yang ekspor ke Arab. Adegan yang realistis berganti mengikuti scroll: panen, truk, ketel yang mengepul, kapal peti kemas, sampai meja rumah makan di Jeddah. Di baliknya ada katalog 20 produk, papan stok harian, kalkulator muatan kontainer, lacak batch, peta ekspor, serta asisten yang menjawab pembeli.",
    proves: "Website produk yang bercerita ke pelanggan sekaligus memberi importir angka yang mereka butuhkan.",
    imageAlt: "ADFA Saos: juru masak pabrik berjas putih mengaduk ketel besar berisi saus tomat yang mengepul, dengan keterangan cara saus dibuat",
    caseStudy: {
      problem:
        "Produsen makanan biasanya mengirim katalog PDF ke calon pembeli. Importir lalu bertanya balik: stoknya berapa, satu kontainer muat berapa karton, kiriman terakhir sudah sampai mana, dan tiap jawaban menyita setengah hari orang kantor. Sementara itu, website-nya tidak memperlihatkan kenapa saus ini layak diimpor.",
      solution:
        "Ceritanya dulu: satu hari, satu botol, dari matahari terbit di kebun sampai makan malam di Jeddah, lewat sembilan belas adegan realistis yang mengikuti scroll. Lalu bagian kerjanya. Pembeli mencari saus yang pas dari hidangan dan tingkat pedas, melihat stok hari ini di pabrik dan di Jeddah, lalu menyusun pesanan campuran yang langsung menampilkan volume, berat, palet, dan ukuran kontainernya. Kode batch membuka jejak lengkap dari kebun sampai rumah makan, dan asistennya menjawab pertanyaan seperti \"600 karton T01 muat di kontainer apa?\".",
      result:
        "Pembeli mengirim permintaan yang sudah berisi produk, jumlah karton, kontainer, dan pelabuhan, jadi tim penjualan langsung menyusun penawaran, bukan menjawab pertanyaan selama seminggu.",
    },
  },
};

export default adfaSaos;
