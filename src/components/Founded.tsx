import { foundedDate, site } from "@/content/site";
import { foundersFor } from "@/content/team";
import { getLang } from "@/lib/lang";
import { KeystoneMark } from "./Monogram";

const text = {
  en: { label: "Founded", by: "by", and: "and" },
  id: { label: "Resmi berdiri", by: "oleh", and: "dan" },
};

/** The founding date as a small plaque, next to the About heading. */
export async function Founded() {
  const lang = await getLang();
  const t = text[lang];
  const names = foundersFor(lang).map((founder) => founder.name);
  return (
    <div className="founded">
      <span className="founded-mark">
        <KeystoneMark />
      </span>
      <p>
        <span className="founded-label">{t.label}</span>{" "}
        <time className="founded-date" dateTime={site.foundedOn}>
          {foundedDate(lang)}
        </time>{" "}
        <span className="founded-by">
          {t.by} {names.join(` ${t.and} `)}
        </span>
      </p>
    </div>
  );
}
