import type { Faq } from "@/content/faq";
import { currencyOf, fillAmounts } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";
import { PriceText } from "./Currency";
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
          <p>
            <PriceText>{item.a}</PriceText>
          </p>
        </details>
      ))}
    </div>
  );
}

/** FAQPage structured data for search engines, in the currency the page opens with. */
export function FaqSchema({ items, lang }: { items: Faq[]; lang: Lang }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: fillAmounts(item.a, currencyOf(lang), lang) },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
