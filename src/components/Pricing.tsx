import { Link } from "./Link";
import type { Package, Service } from "@/content/services";
import { carePlansFor, projectServicesFor } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const text = {
  en: {
    tiers: [
      { name: "Get started", text: "One clear problem, solved fast. The quickest way to go live." },
      { name: "The full setup", text: "What most running businesses need, without the extras they don't." },
      { name: "Built around you", text: "Connected to the rest of your operation and ready to scale." },
    ],
    priceLabel: "Price",
    price: "Tailored to you",
    consult: "Free consultation first",
    note: "Every business needs something slightly different, so we do not put one number on every project. Tell us what you need and a founder replies, usually within one working day, with a price that fits. It is free, with no obligation.",
    flag: "Most chosen",
    monthly: "billed monthly",
    contact: "Contact us",
    about: "about",
  },
  id: {
    tiers: [
      { name: "Mulai dulu", text: "Satu masalah yang jelas, selesai cepat. Cara tercepat untuk live." },
      { name: "Paket lengkap", text: "Yang dibutuhkan kebanyakan bisnis yang sudah berjalan, tanpa tambahan yang tidak perlu." },
      { name: "Dibuat khusus", text: "Tersambung ke seluruh operasional Anda dan siap tumbuh." },
    ],
    priceLabel: "Harga",
    price: "Sesuai kebutuhan",
    consult: "Konsultasi gratis dulu",
    note: "Kebutuhan setiap bisnis berbeda, jadi kami tidak memasang satu angka untuk semua proyek. Ceritakan kebutuhan Anda, lalu founder akan membalas, biasanya dalam satu hari kerja, dengan harga yang pas. Gratis dan tanpa kewajiban.",
    flag: "Paling dipilih",
    monthly: "ditagih bulanan",
    contact: "Hubungi kami",
    about: "soal",
  },
};

/** Where the price used to be: prices are agreed in a conversation, never published. */
function QuoteSlot({ lang, meta }: { lang: "en" | "id"; meta?: string }) {
  const t = text[lang];
  return (
    <div className="pack-price pack-quote">
      <small>{t.priceLabel}</small>
      <b>{t.price}</b>
      <p className="pack-meta">
        <Icon name={meta ? "clock" : "chat"} />
        {meta ?? t.consult}
      </p>
    </div>
  );
}

function ContactButton({ lang, href, label, primary }: { lang: "en" | "id"; href: string; label: string; primary?: boolean }) {
  const t = text[lang];
  return (
    <Link className={`btn btn-block${primary ? " btn-primary" : ""}`} href={localize(lang, href)} aria-label={`${t.contact} ${t.about} ${label}`}>
      {t.contact}
      <Icon name="arrow" className="ic-move" />
    </Link>
  );
}

/** The three sizes as cards, each listing what that size gets in every service plus its care plan. */
export async function PricingTiers() {
  const lang = await getLang();
  const t = text[lang];
  const projectServices = projectServicesFor(lang);
  const carePlans = carePlansFor(lang);
  const tiers = projectServices[0]?.packages.map((pack) => ({ tier: pack.tier, label: pack.label })) ?? [];
  return (
    <div className="reveal">
      <div className="packs">
        {tiers.map(({ tier, label }, index) => {
          const intro = t.tiers[index];
          const care = carePlans.packages[index];
          const featured = index === 1;
          return (
            <article key={tier} className={`pack${featured ? " featured" : ""}`}>
              {featured ? <span className="pack-flag">{t.flag}</span> : null}
              <p className="pack-tier">{label}</p>
              <h3>{intro.name}</h3>
              <p className="pack-for">{intro.text}</p>
              <QuoteSlot lang={lang} />
              <ul className="checks tier-checks">
                {projectServices.map((service) => (
                  <li key={service.slug}>
                    <Icon name="check" />
                    <span>
                      <Link href={localize(lang, `/services/${service.slug}`)}>{service.shortName}</Link> {service.packages[index]?.name}
                    </span>
                  </li>
                ))}
                {care ? (
                  <li className="tier-care">
                    <Icon name="check" />
                    <span>
                      <Link href={localize(lang, `/services/${carePlans.slug}`)}>{care.name}</Link>, {t.monthly}
                    </span>
                  </li>
                ) : null}
              </ul>
              <ContactButton lang={lang} href={`/?package=${tier}#contact`} label={label} primary={featured} />
            </article>
          );
        })}
      </div>
      <p className="pack-note">{t.note}</p>
    </div>
  );
}

export async function PackageCard({ service, pack }: { service: Service; pack: Package }) {
  const lang = await getLang();
  const t = text[lang];
  return (
    <article className={`pack${pack.featured ? " featured" : ""}`}>
      {pack.featured ? <span className="pack-flag">{t.flag}</span> : null}
      <p className="pack-tier">{pack.label}</p>
      <h3>{pack.name}</h3>
      <p className="pack-for">{pack.bestFor}</p>
      <QuoteSlot lang={lang} meta={pack.meta} />
      <ul className="checks">
        {pack.features.map((feature) => (
          <li key={feature}>
            <Icon name="check" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <ContactButton lang={lang} href={`/?service=${service.slug}&package=${pack.tier}#contact`} label={`${pack.label}: ${pack.name}`} primary={pack.featured} />
    </article>
  );
}

export function PackageCards({ service }: { service: Service }) {
  return (
    <div className="packs">
      {service.packages.map((pack) => (
        <PackageCard key={pack.tier} service={service} pack={pack} />
      ))}
    </div>
  );
}
