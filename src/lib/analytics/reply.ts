import type { Brief } from "./queries.ts";

type Client = Pick<Brief, "name" | "business" | "services" | "status" | "stage" | "lang" | "origin">;

/**
 * A first version of the message a founder is about to write, in the client's own language and for
 * the moment the client is in. Fixed sentences, no guesses: nothing is promised that is not on the
 * site, and no price is named.
 */
export function replyDraft(client: Client, founder: string): string {
  const first = client.name.trim().split(/\s+/)[0] ?? "";
  const from = founder.trim().split(/\s+/)[0] ?? "";
  const what = client.business.trim();
  if (client.lang !== "id") {
    const about = what ? ` for ${what}` : "";
    const body = {
      new: `Thank you for your brief${about}. I have read it and would like to ask a few things, so that the blueprint fits right away.\n\nWould a short call suit you this week? If you prefer writing, we can also do it here.`,
      contacted: `I wanted to come back to our conversation${about}. Is there anything you would like to know before we start on the blueprint?`,
      quoted: `Did you have a chance to look at our proposal${about}? If something should be different, tell me and we will adjust it.`,
      won: { blueprint: `We are working on the blueprint${about}. You will hear from me as soon as it is ready for you to look at.`, build: `A short update${about}: we are building it now. Is there any text or photo you still want to send us?`, review: `The project${about} is ready for you to check. Please send me everything you would like to change, in one message if you can.`, live: `The project${about} is live. How is it going so far? If anything does not work as it should, tell me and we will fix it.` }[client.stage],
      lost: `Thank you for considering us${about}. If you want to pick it up again later, you are welcome to write to me here.`,
    }[client.status];
    return `Hello ${first},\n\nThis is ${from} from ADFA STONES. ${body}\n\n${from}`;
  }
  const about = what ? ` untuk ${what}` : "";
  const body = {
    new: `Terima kasih sudah mengirim brief${about}. Sudah saya baca, dan ada beberapa hal yang ingin saya tanyakan supaya blueprint-nya langsung pas.\n\nApakah ada waktu untuk telepon singkat minggu ini? Kalau lebih nyaman lewat chat, di sini juga bisa.`,
    contacted: `Saya ingin melanjutkan obrolan kita${about}. Apakah ada yang masih ingin ditanyakan sebelum kami mulai menyusun blueprint?`,
    quoted: `Apakah penawaran kami${about} sudah sempat dilihat? Kalau ada yang ingin diubah, kabari saja, nanti kami sesuaikan.`,
    won: { blueprint: `Blueprint${about} sedang kami susun. Begitu siap dilihat, saya kabari.`, build: `Kabar singkat${about}: sekarang sedang kami bangun. Apakah masih ada teks atau foto yang ingin dikirim?`, review: `Proyek${about} sudah siap dicek. Silakan kirim semua yang ingin diubah, kalau bisa dalam satu pesan.`, live: `Proyek${about} sudah live. Bagaimana sejauh ini? Kalau ada yang tidak berjalan semestinya, kabari saya, nanti kami perbaiki.` }[client.stage],
    lost: `Terima kasih sudah mempertimbangkan kami${about}. Kalau suatu saat ingin dilanjutkan, silakan kabari saya di sini.`,
  }[client.status];
  return `Halo ${first},\n\nSaya ${from} dari ADFA STONES. ${body}\n\n${from}`;
}
