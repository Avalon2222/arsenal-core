import type { Metadata } from "next";
import { Suspense } from "react";
import { BuilderFromLink } from "@/components/builder/BuilderFromLink";
import { PackageBuilder } from "@/components/builder/PackageBuilder";
import { PageHero } from "@/components/PageHero";
import { EMPTY_SELECTION, LAUNCH_CLIENTS } from "@/content/pricing";
import { servicesFor } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { builderData } from "@/lib/builder";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import "@/components/builder/builder.css";

const text = {
  en: {
    title: "Build your package",
    seo: "Website Cost Calculator: Build Your Package",
    description: `Pick a package or single services, add AI Content and care after launch, and see the total at once. Launch prices for the first ${LAUNCH_CLIENTS} clients.`,
    crumb: "Packages",
    h1: "Build your package.",
    h1em: "The total updates as you choose.",
    lead: "Start from one of the three packages or from a single service, add AI Content and care after launch, and send the brief with your choices attached. Nothing is charged here: a founder confirms the price in writing before any work begins.",
  },
  id: {
    title: "Susun paket Anda",
    seo: "Kalkulator Biaya Website: Susun Paket Anda",
    description: `Pilih paket atau layanan satuan, tambahkan AI Content dan perawatan setelah launch, dan lihat totalnya langsung. Harga launching untuk ${LAUNCH_CLIENTS} klien pertama.`,
    crumb: "Paket",
    h1: "Susun paket Anda.",
    h1em: "Totalnya berubah sambil Anda memilih.",
    lead: "Mulai dari salah satu dari tiga paket atau dari satu layanan, tambahkan AI Content dan perawatan setelah launch, lalu kirim brief bersama pilihan Anda. Tidak ada yang ditagih di sini: founder memastikan harganya secara tertulis sebelum pekerjaan dimulai.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta({ title: text[lang].seo, description: text[lang].description, path: "/build", lang });
}

export default async function BuildPage() {
  const lang = await getLang();
  const t = text[lang];
  const builder = {
    data: builderData(lang),
    companyName: site.name,
    services: servicesFor(lang).map((service) => ({ slug: service.slug, name: service.name, icon: service.icon })),
    channels: contactChannels(lang),
  };
  return (
    <>
      <PageHero
        crumbs={[{ href: "/pricing", label: t.crumb }, { label: t.title }]}
        eyebrow={t.title}
        title={
          <>
            {t.h1} <em>{t.h1em}</em>
          </>
        }
        lead={t.lead}
      />
      {/* Until the address is read, the page shows the builder with nothing chosen. */}
      <Suspense fallback={<PackageBuilder initial={EMPTY_SELECTION} {...builder} />}>
        <BuilderFromLink {...builder} />
      </Suspense>
    </>
  );
}
