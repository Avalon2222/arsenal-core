import type { ConceptCase } from "../work.ts";

const concept: ConceptCase = {
  en: {
    slug: "adfa-call",
    title: "ADFA Call",
    kind: "AI phone receptionist",
    hook: "The business phone that always gets picked up.",
    summary:
      "An AI receptionist for Seruni Dental, a fictional family dental clinic. Visitors call it from the browser and talk to Nada out loud, in Indonesian or English. Nada answers questions, checks four dentists' schedules, books, moves and cancels appointments, and hands urgent cases to staff. Next to the phone, the clinic dashboard fills in by itself while the call is still running.",
    proves: "A voice AI that does real front-desk work, with every booking made by code that cannot invent a slot.",
    stack: ["Next.js", "TypeScript", "Gemini Live API", "Web Audio", "Rule engine"],
    services: ["ai-chatbots", "automation", "data-dashboards"],
    live: "https://call.adfastones.com",
    image: "adfa-call",
    imageAlt: "ADFA Call: a dark phone screen mid-call with the conversation as captions on the left, and the clinic dashboard with live transcript and the AI's steps on the right",
    by: "adam",
    caseStudy: {
      problem:
        "A clinic's phone rings while the receptionist is with a patient, during lunch, and after closing. Every missed call is a patient who books somewhere else, and the ones that do get through are mostly the same five questions: price, opening hours, which dentist, is tomorrow free, can I move my slot.",
      solution:
        "The AI picks up in two rings and says it is an AI. It speaks in short sentences, lets the caller interrupt, and uses tools instead of guessing: checking a slot, booking, finding, moving or cancelling an appointment, taking a message, handing over to staff. Those tools run in a clinic engine that knows each dentist's hours and refuses clashes, so the AI cannot promise a time that does not exist. The owner sees every call as it happens: transcript, the steps taken, what was captured, then the calendar, follow-ups with the WhatsApp message staff would receive, and analytics on busy hours and after-hours calls. The owner can change the speaking style, the voice and a note for the day, and read the exact instructions the AI follows. Three recorded sample calls show the flow without a microphone, and callers can type instead of speaking.",
      result:
        "On the live demo a caller books a scaling in under a minute and the appointment is on the calendar before they hang up. A caller with a swollen gum at night is not diagnosed: they get the first emergency slot and the on-call dentist is alerted with a summary. It runs in the browser for now. Connecting it to a real phone or WhatsApp business number is the next step for a client.",
    },
  },
  id: {
    kind: "Resepsionis telepon AI",
    hook: "Telepon bisnis yang selalu diangkat.",
    summary:
      "Resepsionis AI untuk Seruni Dental, klinik gigi keluarga fiktif. Pengunjung meneleponnya dari browser dan berbicara langsung dengan Nada, dalam bahasa Indonesia atau Inggris. Nada menjawab pertanyaan, mengecek jadwal empat dokter, membuat, memindah, dan membatalkan janji, serta mengoper kasus mendesak ke staf. Di sebelahnya, dashboard klinik terisi sendiri selagi telepon masih berlangsung.",
    proves: "AI suara yang mengerjakan pekerjaan meja depan sungguhan, dengan setiap janji dicatat oleh kode yang tidak bisa mengarang jadwal.",
    imageAlt: "ADFA Call: layar telepon gelap di tengah panggilan dengan teks percakapan di kiri, dan dashboard klinik dengan transkrip langsung serta langkah AI di kanan",
    caseStudy: {
      problem:
        "Telepon klinik berdering saat resepsionis sedang melayani pasien, saat istirahat, dan setelah tutup. Tiap panggilan yang tidak terangkat adalah pasien yang akhirnya membuat janji di tempat lain, dan yang terangkat pun kebanyakan lima pertanyaan yang sama: harga, jam buka, dokter siapa, besok kosong atau tidak, bisa pindah jadwal atau tidak.",
      solution:
        "AI mengangkat dalam dua dering dan menyebut dirinya AI. Ia berbicara dengan kalimat pendek, boleh disela, dan memakai alat, bukan menebak: mengecek jam kosong, membuat, mencari, memindah, atau membatalkan janji, mencatat pesan, dan mengoper ke staf. Alat itu dijalankan mesin klinik yang tahu jam praktik tiap dokter dan menolak jadwal bentrok, jadi AI tidak bisa menjanjikan jam yang tidak ada. Pemilik melihat tiap panggilan saat itu juga: transkrip, langkah yang dikerjakan, data yang dicatat, lalu kalender, tindak lanjut beserta pesan WhatsApp yang diterima staf, dan analitik jam sibuk serta panggilan di luar jam buka. Gaya bicara, suara, dan catatan hari ini bisa diubah pemilik, dan petunjuk yang dibaca AI bisa dilihat apa adanya. Tiga contoh panggilan bersuara memperlihatkan alurnya tanpa mikrofon, dan penelepon bisa mengetik kalau tidak bisa bicara.",
      result:
        "Di demo yang live, penelepon membuat janji scaling dalam kurang dari satu menit dan janjinya sudah ada di kalender sebelum telepon ditutup. Penelepon dengan gusi bengkak di malam hari tidak didiagnosis: ia diberi jam darurat paling awal dan dokter jaga dikabari beserta ringkasannya. Saat ini semuanya berjalan di browser. Menyambungkannya ke nomor telepon atau WhatsApp bisnis sungguhan adalah langkah berikutnya untuk klien.",
    },
  },
};

export default concept;
