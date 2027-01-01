import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHero } from "@/components/PageHero";
import { SectionHead } from "@/components/SectionHead";
import { areaGroups, AREAS_ROOT, areasText } from "@/content/areas";
import { site } from "@/content/site";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const band = {
  en: { lead: "Your city is not listed?", em: "We work there too.", sub: "Tell us what you need and where you are. A founder answers within one working day.", cta: "Send a brief" },
  id: { lead: "Kota Anda tidak ada di sini?", em: "Tetap bisa kami kerjakan.", sub: "Ceritakan kebutuhan dan lokasi Anda. Founder membalas dalam satu hari kerja.", cta: "Kirim brief" },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = areasText(lang);
  return pageMeta({ title: t.title, description: t.description, path: AREAS_ROOT, lang });
}

export default async function AreasPage() {
  const lang = await getLang();
  const t = areasText(lang);
  const groups = areaGroups(lang);
  const to = (path: string) => localize(lang, path);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.title,
    description: t.description,
    url: `${site.url}${to(AREAS_ROOT)}`,
    inLanguage: lang,
    publisher: { "@id": `${site.url}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: groups.flatMap((group) => group.links).map((link, index) => ({ "@type": "ListItem", position: index + 1, name: link.name, url: `${site.url}${to(link.path)}` })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <PageHero
        crumbs={[{ label: t.crumb }]}
        eyebrow={t.crumb}
        title={
          <>
            {t.headline.lead} <em>{t.headline.em}</em>
          </>
        }
        lead={t.intro}
      >
        <div className="cta-row reveal" data-delay="3">
          {groups.map((group) => (
            <a key={group.id} className="btn" href={`#${group.id}`}>
              {group.label}
            </a>
          ))}
        </div>
      </PageHero>

      {groups.map((group, index) => (
        <section key={group.id} className={`section${index % 2 ? " section-alt" : ""}`} id={group.id} aria-labelledby={`${group.id}-title`}>
          <div className="wrap">
            <SectionHead label={group.label} id={`${group.id}-title`} title={group.title}>
              {group.sub}
            </SectionHead>
            <div className="features reveal">
              {group.links.map((link) => (
                <div key={link.path} className="feature">
                  <h3>
                    <Link className="text-link" href={to(link.path)}>
                      {link.name}
                      <Icon name="arrow" />
                    </Link>
                  </h3>
                  <p>{link.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <CtaBand
        href="/brief"
        cta={band[lang].cta}
        title={
          <>
            {band[lang].lead} <em>{band[lang].em}</em>
          </>
        }
      >
        {band[lang].sub}
      </CtaBand>
    </>
  );
}
