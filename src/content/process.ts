export const processSteps = [
  {
    step: "01",
    when: "Day 0",
    title: "Brief",
    text: "Tell us what you need in a short call or a written brief. We ask the questions that prevent surprises three weeks later.",
  },
  {
    step: "02",
    when: "Day 1–2",
    title: "Blueprint",
    text: "You receive one page: what we will build, what it costs and when it ships. Work starts when you approve it, and the price does not move after that.",
  },
  {
    step: "03",
    when: "From day 3",
    title: "Build",
    text: "A private preview link goes up early and updates as work lands. Feedback rounds are part of the schedule, not an afterthought.",
  },
  {
    step: "04",
    when: "Launch",
    title: "Launch and care",
    text: "We deploy, connect your domain and hand over every account with a short guide. Fixes are free during the post-launch window.",
  },
] as const;

export const principles = [
  {
    title: "Price agreed first, in writing",
    text: "You approve a scope, a price and a date before anything starts. If we underestimated, that is our problem.",
  },
  {
    title: "You talk to the builders",
    text: "Two founders, no account managers. The person replying to your message is the person writing your code.",
  },
  {
    title: "You own everything",
    text: "Domain, hosting and data sit in your own accounts from day one, and the source code is yours in full once the project is paid. Leaving us is always easy.",
  },
  {
    title: "Honest about limits",
    text: "If a chatbot does not know, it says so. If a deadline is at risk, you hear it from us first.",
  },
  {
    title: "Fast by default",
    text: "Every build is checked for speed on a phone before you see a preview.",
  },
  {
    title: "Two languages",
    text: "We work, write and build in English and Bahasa Indonesia, and so do the products we ship.",
  },
] as const;

export const processStepsId = [
  {
    step: "01",
    when: "Hari 0",
    title: "Brief",
    text: "Ceritakan kebutuhan Anda lewat telepon singkat atau brief tertulis. Kami ajukan pertanyaan yang mencegah kejutan tiga minggu kemudian.",
  },
  {
    step: "02",
    when: "Hari 1–2",
    title: "Blueprint",
    text: "Anda menerima satu halaman: apa yang kami bangun, berapa biayanya, dan kapan selesai. Pekerjaan dimulai setelah Anda setuju, dan sejak itu harganya tidak berubah.",
  },
  {
    step: "03",
    when: "Mulai hari 3",
    title: "Build",
    text: "Link preview pribadi sudah bisa dibuka sejak awal dan terus diperbarui. Putaran feedback sudah masuk jadwal, bukan tambahan di akhir.",
  },
  {
    step: "04",
    when: "Launch",
    title: "Launch dan perawatan",
    text: "Kami deploy, sambungkan domain Anda, dan serahkan semua akun beserta panduan singkat. Perbaikan gratis selama masa setelah launch.",
  },
] as const;

export const principlesId = [
  { title: "Harga disepakati dulu, tertulis", text: "Anda menyetujui scope, harga, dan tanggal sebelum apa pun dimulai. Kalau kami salah hitung, itu urusan kami." },
  { title: "Langsung dengan pembuatnya", text: "Dua founder, tanpa account manager. Orang yang membalas pesan Anda adalah orang yang menulis kode Anda." },
  { title: "Semuanya milik Anda", text: "Domain, hosting, dan data ada di akun Anda sendiri sejak hari pertama, dan source code sepenuhnya milik Anda begitu proyek lunas. Pindah dari kami selalu mudah." },
  { title: "Jujur soal batasan", text: "Kalau chatbot tidak tahu, ia bilang tidak tahu. Kalau deadline terancam, Anda dengar dari kami lebih dulu." },
  { title: "Cepat secara default", text: "Setiap build dicek kecepatannya di HP sebelum Anda melihat preview." },
  { title: "Dua bahasa", text: "Kami bekerja, menulis, dan membangun dalam Bahasa Indonesia dan Inggris, begitu juga produk yang kami kirim." },
] as const;

export function processStepsFor(lang: "en" | "id") {
  return lang === "id" ? processStepsId : processSteps;
}

export function principlesFor(lang: "en" | "id") {
  return lang === "id" ? principlesId : principles;
}
