import type { ConceptCase } from "../work.ts";

const sahutReview: ConceptCase = {
  en: {
    slug: "sahut-review",
    title: "Sahut review replies",
    kind: "AI automation · Maps review replies",
    hook: "Every review answered. Every complaint counted.",
    summary:
      "A review assistant for a two-outlet noodle restaurant in Yogyakarta. Each new Maps review is read, tagged by topic and risk, and answered in the owner's voice. Happy reviews go out on autopilot, complaints wait for one tap of approval, and anything risky like food safety is held back and sent to the owner's WhatsApp. Every Monday morning a summary of what customers complained about lands on WhatsApp, with three things to fix.",
    proves: "AI that writes replies in the owner's voice, knows when to stay quiet, and turns reviews into a weekly to-do list.",
    stack: ["Next.js", "TypeScript", "Groq", "Structured outputs"],
    services: ["automation", "ai-chatbots", "data-dashboards"],
    live: "https://sahut.adfastones.com",
    image: "sahut-review",
    imageAlt: "Sahut: a review inbox on cream paper where a 2-star review has its praise and complaints highlighted in the text, next to a drafted reply in the owner's voice and a preview of the Maps listing with a photo of the restaurant",
    by: "adam",
    caseStudy: {
      problem:
        "Busy restaurant owners rarely answer their Maps reviews. Six in ten go unanswered, the rest get a reply days later, and the same complaint (a 50-minute wait on weekends, no parking) shows up again and again without anyone noticing the pattern. Future customers read all of it.",
      solution:
        "Every review is analysed first: topics praised or criticised, wait times, dishes named, and risks such as food safety, billing or a threat to go viral. What was read is highlighted right in the review text, so the owner sees at a glance why a review took the route it did. A language model then writes a reply using the restaurant's real facts (opening hours, parking, what was fixed this week) and never promises anything the owner did not allow. Code checks every draft for links, phone numbers and invented promises. Simple rules decide what is published on autopilot, what waits for approval and what is escalated. Without an API key, a template engine writes the replies instead.",
      result:
        "Reply rate goes from about 38% to 100% and reply time from days to minutes, while the owner only touches the few reviews that need them. The weekly report shows which complaints are rising per outlet, so the fix happens in the kitchen, not just in the reply.",
    },
  },
  id: {
    kind: "Otomasi AI · Balas ulasan Maps",
    hook: "Setiap ulasan dibalas. Setiap keluhan dihitung.",
    summary:
      "Asisten ulasan untuk rumah makan bakmi dengan dua cabang di Yogyakarta. Setiap ulasan Maps yang masuk dibaca, ditandai topik dan risikonya, lalu dibalas dengan gaya bahasa pemilik. Ulasan puas terbit otomatis, keluhan menunggu persetujuan sekali tap, dan yang berisiko seperti keamanan makanan ditahan lalu dikirim ke WhatsApp pemilik. Tiap Senin pagi, ringkasan keluhan pelanggan masuk ke WhatsApp lengkap dengan tiga hal yang perlu dibereskan.",
    proves: "AI yang membalas dengan suara pemilik, tahu kapan harus menahan diri, dan mengubah ulasan jadi daftar kerja mingguan.",
    imageAlt: "Sahut: inbox ulasan di atas kertas krem, ulasan bintang 2 dengan pujian dan keluhan yang ditandai langsung di teksnya, draf balasan dengan gaya pemilik, dan pratinjau halaman Maps lengkap dengan foto rumah makannya",
    caseStudy: {
      problem:
        "Pemilik rumah makan yang sibuk jarang membalas ulasan Maps. Enam dari sepuluh ulasan tidak terbalas, sisanya dibalas berhari-hari kemudian, dan keluhan yang sama (antre 50 menit di akhir pekan, susah parkir) muncul berulang tanpa ada yang sadar polanya. Calon pelanggan membaca semuanya.",
      solution:
        "Setiap ulasan dianalisis dulu: topik yang dipuji atau dikeluhkan, lama menunggu, menu yang disebut, dan risiko seperti keamanan makanan, tagihan, atau ancaman viral. Bagian yang dibaca ditandai langsung di teks ulasannya, jadi pemilik langsung paham kenapa sebuah ulasan masuk jalur itu. Model bahasa lalu menulis balasan memakai fakta asli rumah makan (jam buka, parkir, apa yang sudah diperbaiki minggu ini) dan tidak pernah menjanjikan hal yang tidak diizinkan pemilik. Setiap draf dicek ulang oleh kode: tidak boleh ada tautan, nomor telepon, atau janji karangan. Aturan sederhana menentukan mana yang terbit otomatis, mana yang menunggu persetujuan, dan mana yang dieskalasi. Tanpa API key, mesin templat yang menulis balasannya.",
      result:
        "Ulasan terbalas naik dari sekitar 38% ke 100%, waktu balas turun dari hitungan hari ke menit, dan pemilik hanya menangani sedikit ulasan yang memang butuh dia. Laporan mingguan menunjukkan keluhan mana yang naik di tiap cabang, jadi perbaikannya terjadi di dapur, bukan cuma di balasan.",
    },
  },
};

export default sahutReview;
