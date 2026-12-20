import type { ConceptCase } from "../work.ts";

const concept: ConceptCase = {
  en: {
    slug: "takar",
    title: "Takar",
    kind: "Stock forecasting",
    hook: "Buy exactly enough. Waste nothing.",
    summary:
      "Daily stock forecasting for Dapur Sanggar, a fictional café and kitchen in Yogyakarta. Every night it forecasts how many of each dish will sell tomorrow, turns that into a shopping list per supplier, and flags ingredients that are about to spoil, with a dish idea to use them up.",
    proves: "Forecasting that turns a year of sales into tonight's shopping list, and explains every number.",
    stack: ["React", "TypeScript", "Vite", "Regression model", "SVG charts"],
    services: ["data-dashboards", "automation"],
    live: "https://takar-stok.vercel.app",
    code: "https://github.com/Avalon2222/takar",
    image: "takar",
    imageAlt: "Takar: tomorrow's shopping plan with the total to spend and the dishes expected, beside food-waste, accuracy and monthly-savings tiles",
    by: "adam",
    caseStudy: {
      problem:
        "The owner buys \"the usual\": roughly what was used last week plus a buffer to be safe. Chicken and greens spoil on quiet days, while dishes sell out on rainy afternoons and long weekends. Nobody can say how much money ends up in the bin.",
      solution:
        "A model per dish learns weekday, payday, holiday and weather patterns from a year of sales and forecasts tomorrow with a likely range. Recipes turn dishes into kilos and bunches, fresh stock is subtracted, and each ingredient gets its own safety target: tight for cheap greens that spoil in two days, looser for rice and coffee. Orders go to each supplier on WhatsApp at 9 pm, and the owner can test rain, a quiet day or a group booking before they do.",
      result:
        "In a 28-day simulation with exactly the same sales, food waste drops by more than 90% against the old way of shopping and the forecast beats \"same as last week\" by a clear margin. Every dish shows why its number moved, from the school holiday to the chance of rain.",
    },
  },
  id: {
    kind: "Prediksi stok",
    hook: "Belanja pas, nggak ada yang kebuang.",
    summary:
      "Prediksi stok harian untuk Dapur Sanggar, kafe dan dapur fiktif di Yogyakarta. Setiap malam Takar memprediksi berapa porsi tiap menu yang terjual besok, mengubahnya jadi daftar belanja per supplier, dan menandai bahan yang hampir basi lengkap dengan ide menu untuk menghabiskannya.",
    proves: "Prediksi yang mengubah setahun data penjualan jadi daftar belanja malam ini, dan setiap angkanya bisa dijelaskan.",
    imageAlt: "Takar: rencana belanja besok dengan total belanja dan perkiraan porsi, di samping kotak bahan terbuang, akurasi, dan penghematan per bulan",
    caseStudy: {
      problem:
        "Pemilik kafe belanja \"seperti biasanya\": kira-kira pemakaian minggu lalu ditambah cadangan biar aman. Ayam dan sayur basi di hari sepi, tapi menu malah habis saat sore hujan atau libur panjang. Tidak ada yang tahu berapa rupiah yang akhirnya dibuang.",
      solution:
        "Tiap menu punya model yang belajar pola hari, gajian, libur, dan cuaca dari setahun penjualan, lalu memprediksi besok lengkap dengan rentang wajarnya. Resep mengubah porsi jadi kilo dan ikat, stok yang masih segar dikurangi, dan tiap bahan punya target aman sendiri: ketat untuk sayur murah yang basi dalam dua hari, lebih longgar untuk beras dan kopi. Pesanan terkirim ke WhatsApp tiap supplier jam 21.00, dan pemilik bisa mencoba skenario hujan, hari sepi, atau rombongan sebelum itu.",
      result:
        "Dalam simulasi 28 hari dengan penjualan yang sama persis, bahan terbuang turun lebih dari 90% dibanding cara belanja lama, dan prediksinya jauh lebih tepat daripada \"sama seperti minggu lalu\". Setiap menu menunjukkan kenapa angkanya naik atau turun, dari libur sekolah sampai peluang hujan.",
    },
  },
};

export default concept;
