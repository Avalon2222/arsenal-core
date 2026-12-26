import type { Metadata } from "next";
import { Link } from "@/components/Link";
import { Icon } from "@/components/Icon";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "404", robots: { index: false } };

const text = {
  en: {
    eyebrow: "Error 404",
    h1: "Nothing stored",
    h1em: "at this address.",
    lead: "The page may have moved, or the link was mistyped. Everything we do is one click from the home page.",
    home: "Back to home",
    services: "See services",
  },
  id: {
    eyebrow: "Error 404",
    h1: "Tidak ada apa-apa",
    h1em: "di alamat ini.",
    lead: "Halamannya mungkin sudah pindah, atau link-nya salah ketik. Semua yang kami kerjakan bisa dicapai satu klik dari beranda.",
    home: "Kembali ke beranda",
    services: "Lihat layanan",
  },
};

export default async function NotFound() {
  const lang = await getLang();
  const t = text[lang];
  return (
    <section className="lost">
      <div>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>
          {t.h1} <em>{t.h1em}</em>
        </h1>
        <p className="lead">{t.lead}</p>
        <div className="cta-row">
          <Link className="btn btn-primary" href={localize(lang, "/")}>
            {t.home}
            <Icon name="arrow" className="ic-move" />
          </Link>
          <Link className="btn" href={localize(lang, "/#services")}>
            {t.services}
          </Link>
        </div>
      </div>
    </section>
  );
}
