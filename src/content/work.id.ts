/** Indonesian copy for content/work.ts, keyed by slug. Links, stack and images come from the English file. */
import type { CaseStudy } from "./work.ts";

export const workId: Record<string, { kind: string; hook: string; summary: string; proves: string; imageAlt?: string; caseStudy?: CaseStudy }> = {
  "eye-of-garuda": {
    kind: "Aplikasi web",
    hook: "Nusantara tidak pernah tidur. Begitu juga matanya.",
    summary:
      "Konsol pertahanan Indonesia yang sinematik di atas globe WebGL: 200 pangkalan militer, kapal dan pesawat militer secara live, 900 satelit yang dilacak langsung di browser, plus asisten bawaan yang menjawab dari data peta itu sendiri.",
    proves: "Front-end yang berat dan interaktif, tapi tetap mulus di HP.",
    imageAlt: "Eye of Garuda: konsol gelap yang menampilkan Indonesia di globe 3D lengkap dengan pangkalan, kapal, dan jalur impor senjata",
  },
  "talk-to-the-data": {
    kind: "Asisten AI",
    hook: "Akhirnya datanya bisa diajak ngobrol.",
    summary:
      "Satu chatbot untuk 25 proyek data terbuka. Bertanya dalam Bahasa Inggris atau Indonesia; ia menulis query, menghitung jawabannya, menggambar grafik, dan menunjukkan baris data yang dipakai. Kalau datanya tidak bisa menjawab, ia bilang terus terang.",
    proves: "Asisten yang menjawab dari data asli dan tidak pernah mengarang angka.",
    imageAlt: "Talk to the Data: antarmuka chat yang menjawab pertanyaan soal belanja daerah dengan grafik batang",
  },
  "cyber-attack-map-id": {
    kind: "Aplikasi web · Pipeline data",
    hook: "Siapa yang mengetuk pintu digital Indonesia?",
    summary:
      "Peta ancaman yang jujur soal apa yang ditampilkannya. Asal serangan melengkung ke Indonesia di atas globe gelap, dibobot dengan Cloudflare Radar, sementara pipeline terjadwal membangun ulang seluruh snapshot setiap dua jam tanpa disentuh siapa pun.",
    proves: "Otomasi yang berjalan 24 jam dan menjaga produk live tetap segar.",
    imageAlt: "Cyber Attack Map ID: jalur serangan menuju Indonesia di globe gelap, di samping feed indikator live",
  },
  "garuda-ledger": {
    kind: "Produk data",
    hook: "Rahasia punya anggaran. Anggaran meninggalkan jejak.",
    summary:
      "Konsol link analysis untuk pengadaan pertahanan dan keamanan Indonesia: 44.092 tender yang dimenangkan dan 11.593 vendor di graf interaktif, dengan pola statistik yang dihitung dari data dan pipeline harian yang menjaganya tetap terbaru.",
    proves: "Mengubah puluhan ribu catatan berantakan jadi sesuatu yang bisa dijelajahi.",
    imageAlt: "Garuda Ledger: graf jaringan instansi dan vendor dengan angka ringkasan di panel samping",
  },
  "disaster-ops": {
    kind: "Aplikasi web",
    hook: "Ruangan yang tetap terjaga.",
    summary:
      "Konsol bencana live untuk Indonesia. Titik panas dari tiga satelit, gempa yang digabung dari dua lembaga, status gunung api, laporan banjir, dan peringatan cuaca dari belasan sumber publik dalam satu layar yang memperbarui dirinya sendiri.",
    proves: "Banyak sumber data live, satu antarmuka yang tenang, tanpa update manual.",
    imageAlt: "Disaster Ops: peta gelap Indonesia dengan titik panas, gempa, dan panel layer",
  },
  "dc-impact-dashboard": {
    kind: "Dashboard",
    hook: "Mesin-mesinnya haus.",
    summary:
      "Memetakan 27 data center di Indonesia dan memperkirakan listrik serta air pendingin yang dipakai masing-masing, lalu menerjemahkan totalnya ke jumlah rumah tangga dan lingkungan. Dilengkapi SQL explorer, model prediksi, dan API.",
    proves: "Dashboard yang mengubah angka mentah jadi angka yang terasa.",
    imageAlt: "DC Impact Dashboard: kotak KPI fasilitas, kapasitas, listrik, dan air di atas peta Indonesia",
  },
  "strait-watch": {
    kind: "Dashboard live",
    hook: "Selat tersibuk di dunia, live.",
    summary:
      "Peta live lalu lintas kapal di Selat Malaka dari sinyal AIS publik lewat WebSocket, dengan jumlah transit harian sejak 2019 sebagai pembanding. Sampel offline otomatis mengambil alih saat stream terputus.",
    proves: "Data real-time yang ditangani dengan baik, termasuk saat sumbernya diam.",
    imageAlt: "Strait Watch: peta gelap Selat Singapura dengan kapal yang diwarnai berdasarkan jenisnya",
  },
  adammucoffa: {
    kind: "Website · Asisten AI",
    hook: "Pintu depan.",
    summary:
      "Situs portofolio yang dibuat tangan: tanpa framework, tanpa tracker, dengan security policy ketat dan dua bahasa. Chatbot Concierge-nya mengenal setiap repositori publik di akun dan memperbarui pengetahuannya sendiri tiap minggu.",
    proves: "Situs kecil yang dikerjakan dengan benar: cepat, privat, dua bahasa, dan ada asisten di pintunya.",
    imageAlt: "adammucoffa.com: hero gelap dengan judul serif dan aksen emas",
  },
  "discord-ai-partner": {
    kind: "Chatbot",
    hook: "Co-founder yang selalu online.",
    summary:
      "Bot Discord yang menjadi partner brainstorming untuk tim pendiri. Mention untuk membahas ide; ia mengingat percakapan terakhir di tiap channel dan bisa ganti model bahasa tanpa mengubah kode.",
    proves: "Asisten yang tinggal di aplikasi chat yang sudah dipakai tim.",
  },
};
