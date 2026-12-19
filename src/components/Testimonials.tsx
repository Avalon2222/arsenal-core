import { clientLogos, testimonials } from "@/content/testimonials";
import type { ClientLogo, Testimonial } from "@/content/testimonials";
import { getLang } from "@/lib/lang";

const text = {
  en: { label: "Clients", title: "In their words", logos: "Trusted by" },
  id: { label: "Klien", title: "Kata mereka", logos: "Dipercaya oleh" },
};

/**
 * Quotes and logos from real clients. Renders nothing while both lists in
 * content/testimonials.ts are empty.
 */
export async function Testimonials({ items = testimonials, logos = clientLogos }: { items?: Testimonial[]; logos?: ClientLogo[] }) {
  if (items.length === 0 && logos.length === 0) return null;
  const lang = await getLang();
  const t = text[lang];
  return (
    <div className="proof reveal" aria-label={t.label}>
      {items.length ? (
        <>
          <h3 className="proof-title">{t.title}</h3>
          <div className="quotes">
            {items.map((item) => (
              <figure key={`${item.name}-${item.company || ""}`} className="quote">
                <blockquote>
                  <p>{lang === "id" && item.quoteId ? item.quoteId : item.quote}</p>
                </blockquote>
                <figcaption>
                  <b>{item.name}</b>
                  {item.role || item.company ? <span>{[item.role, item.company].filter(Boolean).join(", ")}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      ) : null}
      {logos.length ? (
        <div className="logos">
          <p className="logos-label">{t.logos}</p>
          <ul>
            {logos.map((client) => {
              const image = <img src={client.logo} alt={client.name} loading="lazy" decoding="async" />;
              return <li key={client.name}>{client.url ? <a href={client.url} target="_blank" rel="noopener">{image}</a> : image}</li>;
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
