import { conceptWorkFor } from "@/content/work";
import { getLang } from "@/lib/lang";
import { WorkCard } from "./WorkCard";

const text = {
  en: {
    label: "Concept projects",
    title: "Built for businesses like yours.",
    note: "Each demo below was made for a fictional small business, so you can try the real thing before asking for a quote. The businesses are invented. The products are live.",
  },
  id: {
    label: "Proyek konsep",
    title: "Dibuat untuk bisnis seperti milik Anda.",
    note: "Setiap demo di bawah ini dibuat untuk satu bisnis kecil fiktif, supaya Anda bisa mencoba hasil nyatanya sebelum meminta penawaran. Bisnisnya rekaan. Produknya benar-benar live.",
  },
};

/**
 * The concept projects as short cards, or only the picked slugs; the full case studies are
 * on /work. With `lead`,
 * the first card lies across the top row: screenshot above the left column, text above
 * the right one. Renders nothing while there are none.
 */
export async function ConceptWork({ headingId, picks, lead = false }: { headingId: string; picks?: string[]; lead?: boolean }) {
  const lang = await getLang();
  const all = conceptWorkFor(lang);
  const items = picks ? picks.map((slug) => all.find((item) => item.slug === slug)).filter((item) => item !== undefined) : all;
  if (!items.length) return null;
  const t = text[lang];
  return (
    <div className="concepts">
      <header className="concepts-head reveal">
        <p className="label">
          <span>{t.label}</span>
        </p>
        <h3 id={headingId}>{t.title}</h3>
        <p className="sub">{t.note}</p>
      </header>
      <div className="work-grid two reveal">
        {items.map((item, index) => (
          <WorkCard key={item.slug} item={item} hook lead={lead && index === 0} sizes="(min-width: 720px) 50vw, 100vw" />
        ))}
      </div>
    </div>
  );
}
