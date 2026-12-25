import type { Faq } from "@/content/faq";
import { Icon } from "./Icon";

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="faq reveal">
      {items.map((item, index) => (
        <details key={item.q} id={`faq-${index + 1}`}>
          <summary>
            {item.q}
            <Icon name="plus" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/** FAQPage structured data for search engines. */
export function FaqSchema({ items }: { items: Faq[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
