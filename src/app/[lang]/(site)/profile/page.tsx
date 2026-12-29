import type { Metadata } from "next";
import { Link } from "@/components/Link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { KeystoneMark } from "@/components/Monogram";
import { PageHero } from "@/components/PageHero";
import { ProfileToc } from "@/components/ProfileToc";
import { PROJECT_COUNT } from "@/content/count";
import { PROFILE_SECTIONS, PROFILE_UPDATED, profileFor, profileRefs } from "@/content/profile";
import type { ProfileSectionId } from "@/content/profile";
import { servicesFor } from "@/content/services";
import { site, siteFor, whatsappDisplay, whatsappLink } from "@/content/site";
import { foundersFor } from "@/content/team";
import { visionFor } from "@/content/vision";
import { demoLink, workList } from "@/content/work";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = profileFor(lang);
  return pageMeta({ title: t.title, description: t.description, path: "/profile", lang });
}

/** "https://www.instagram.com/adfastones/" becomes "instagram.com/adfastones". A #section is kept. */
function shortUrl(href: string) {
  const url = new URL(href);
  return `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}${url.hash}`;
}

function pageSchema(lang: Lang, title: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${site.url}${localize(lang, "/profile")}#page`,
    url: `${site.url}${localize(lang, "/profile")}`,
    name: `${title} · ${site.name}`,
    description,
    inLanguage: lang,
    dateModified: PROFILE_UPDATED,
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#organization` },
    mainEntity: { "@id": `${site.url}/#organization` },
  };
}

export default async function ProfilePage() {
  const lang = await getLang();
  const t = profileFor(lang);
  const to = (path: string) => localize(lang, path);
  const refs = profileRefs(lang);
  const services = servicesFor(lang);
  const founders = foundersFor(lang);
  const projects = workList(lang);
  const siteText = siteFor(lang);
  const vision = visionFor(lang);
  const whatsapp = whatsappLink(lang);

  const longDate = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(PROFILE_UPDATED));
  const fill = (value: string) => value.replaceAll("{count}", PROJECT_COUNT).replaceAll("{date}", longDate);

  /** Text with its `[^key]` marks turned into numbered links to the reference list. */
  const cited = (value: string): ReactNode =>
    fill(value)
      .split(/(\[\^[a-z0-9-]+\])/g)
      .map((part, index) => {
        const key = part.match(/^\[\^([a-z0-9-]+)\]$/)?.[1];
        if (!key) return part;
        const number = refs.findIndex((ref) => ref.key === key) + 1;
        if (number === 0) return null;
        return (
          <sup key={`${key}-${index}`} className="pf-cite">
            {/* A word joiner, so a note never starts a line on its own. */}
            {"\u2060"}
            <a href={`#ref-${number}`} aria-label={`${t.noteLabel} ${number}`}>
              [{number}]
            </a>
          </sup>
        );
      });

  const refNumber = (key: string) => refs.findIndex((ref) => ref.key === key) + 1;
  const projectsIn = (slug: string) => projects.filter((item) => item.services.includes(slug)).length;
  const sectionId = (id: ProfileSectionId) => `pf-${id}`;
  const tocItems = PROFILE_SECTIONS.map((id) => ({ id: sectionId(id), label: t.sections[id] }));

  const Section = ({ id, children }: { id: ProfileSectionId; children: ReactNode }) => (
    <section className="pf-section" id={sectionId(id)} aria-labelledby={`${sectionId(id)}-title`}>
      <h2 id={`${sectionId(id)}-title`}>
        <span aria-hidden="true">{String(PROFILE_SECTIONS.indexOf(id) + 1).padStart(2, "0")}</span>
        {t.sections[id]}
      </h2>
      {children}
    </section>
  );

  const facts: { term: string; value: ReactNode }[] = [
    { term: t.facts.standsFor, value: site.expansion },
    { term: t.facts.type, value: t.facts.typeValue },
    { term: t.facts.founded, value: t.facts.foundedValue },
    {
      term: t.facts.founders,
      value: (
        <ul>
          {founders.map((founder) => (
            <li key={founder.id}>{founder.name}</li>
          ))}
        </ul>
      ),
    },
    { term: t.facts.base, value: siteText.base },
    { term: t.facts.area, value: t.facts.areaValue },
    { term: t.facts.team, value: t.facts.teamValue },
    { term: t.facts.languages, value: siteText.languages },
    {
      term: t.facts.services,
      value: (
        <ul>
          {services.map((service) => (
            <li key={service.slug}>
              <Link href={to(`/services/${service.slug}`)}>{service.name}</Link>
            </li>
          ))}
        </ul>
      ),
    },
    { term: t.facts.projects, value: <a href={`#${sectionId("projects")}`}>{fill(t.facts.projectsValue)}</a> },
    { term: t.facts.website, value: <Link href={to("/")}>{shortUrl(site.url)}</Link> },
    ...(whatsapp ? [{ term: "WhatsApp", value: <a href={whatsapp} target="_blank" rel="noopener">{whatsappDisplay()}</a> }] : []),
    { term: t.facts.email, value: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> },
    {
      term: t.facts.social,
      value: (
        <ul>
          {site.social.map((profile) => (
            <li key={profile.kind}>
              <a href={profile.href} target="_blank" rel="noopener">
                {profile.label} {profile.handle}
              </a>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema(lang, t.title, t.description)).replace(/</g, "\\u003c") }} />
      <PageHero
        crumbs={[{ label: t.title }]}
        eyebrow={t.eyebrow}
        title={
          <>
            {site.name}, <em>{t.h1em}</em>
          </>
        }
        lead={t.heroLead}
      />
      <section className="section pf">
        <div className="wrap pf-layout">
          <ProfileToc title={t.toc} items={tocItems} />
          <article className="pf-article">
            <p className="pf-notice">
              <strong>{t.notice.label}.</strong> {t.notice.text}{" "}
              <span>
                {t.updated}: <time dateTime={PROFILE_UPDATED}>{longDate}</time>.
              </span>
            </p>

            <div className="pf-intro">
              <aside className="pf-facts" aria-labelledby="pf-facts-title">
                <div className="pf-facts-head">
                  <span className="pf-mark" aria-hidden="true">
                    <KeystoneMark />
                  </span>
                  <p className="pf-facts-name">{site.name}</p>
                  <p className="pf-facts-sub" id="pf-facts-title">
                    {t.facts.caption}
                  </p>
                </div>
                <dl>
                  {facts.map((fact) => (
                    <div key={fact.term}>
                      <dt>{fact.term}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
              <div className="pf-lead">
                {t.lead.map((paragraph, index) => (
                  <p key={paragraph}>
                    {index === 0 ? (
                      <>
                        <strong>{site.name}</strong>{" "}
                      </>
                    ) : null}
                    {cited(paragraph)}
                  </p>
                ))}
              </div>
            </div>

            <Section id="name">
              {t.name.map((paragraph) => (
                <p key={paragraph}>{cited(paragraph)}</p>
              ))}
            </Section>

            <Section id="vision">
              <p>{cited(t.vision.intro)}</p>
              <blockquote className="pf-quote">{vision.vision}</blockquote>
              <p>{cited(t.vision.missionIntro)}</p>
              <ol className="pf-list">
                {vision.mission.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}.</strong> {item.text}
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="history">
              <p>{cited(t.history.intro)}</p>
              <ol className="pf-timeline">
                {t.history.events.map((event) => (
                  <li key={event.iso}>
                    <time dateTime={event.iso}>{event.date}</time>
                    <p>{event.text}</p>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="services">
              <p>{cited(t.services.intro)}</p>
              <div className="pf-table-wrap">
                <table className="pf-table">
                  <thead>
                    <tr>
                      <th scope="col">{t.services.columns.service}</th>
                      <th scope="col">{t.services.columns.covers}</th>
                      <th scope="col">{t.services.columns.packages}</th>
                      <th scope="col">{t.services.columns.delivery}</th>
                      <th scope="col">{t.services.columns.projects}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((service) => (
                      <tr key={service.slug}>
                        <th scope="row">
                          <Link href={to(`/services/${service.slug}`)}>{service.name}</Link>
                          {cited(`[^service-${service.slug}]`)}
                        </th>
                        <td data-label={t.services.columns.covers}>{t.services.covers[service.slug]}</td>
                        <td data-label={t.services.columns.packages}>{service.packages.map((pack) => pack.name).join(", ")}</td>
                        <td data-label={t.services.columns.delivery}>{service.timeline}</td>
                        <td data-label={t.services.columns.projects}>
                          {service.billing === "project" ? projectsIn(service.slug) : <span title={t.services.none}>–</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{cited(t.services.outro)}</p>
            </Section>

            <Section id="process">
              <p>{cited(t.process.intro)}</p>
              <ol className="pf-steps">
                {t.process.steps.map((step) => (
                  <li key={step.title}>
                    <p className="pf-step-title">
                      <strong>{step.title}</strong>
                      <span>{step.when}</span>
                    </p>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
              <p>{t.process.termsIntro}</p>
              <dl className="pf-terms">
                {t.process.terms.map((item) => (
                  <div key={item.term}>
                    <dt>{item.term}</dt>
                    <dd>{cited(item.text)}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section id="principles">
              <p>{cited(t.principles.intro)}</p>
              <ol className="pf-list">
                {t.principles.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </Section>

            <Section id="projects">
              {t.projects.paragraphs.map((paragraph) => (
                <p key={paragraph}>{cited(paragraph)}</p>
              ))}
              <div className="pf-table-wrap">
                <table className="pf-table pf-projects">
                  <caption>{t.projects.caption}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t.projects.columns.project}</th>
                      <th scope="col">{t.projects.columns.type}</th>
                      <th scope="col">{t.projects.columns.stack}</th>
                      <th scope="col">{t.projects.columns.demo}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((item) => (
                      <tr key={item.slug}>
                        <th scope="row">
                          {item.title}
                          {item.featured ? <span className="pf-tag">{t.projects.main}</span> : null}
                        </th>
                        <td data-label={t.projects.columns.type}>{item.kind}</td>
                        <td data-label={t.projects.columns.stack}>{item.stack.join(", ")}</td>
                        <td className="pf-nowrap" data-label={t.projects.columns.demo}>
                          <a href={demoLink(item.live, lang)} target="_blank" rel="noopener">
                            {shortUrl(item.live)}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{t.projects.outro}</p>
            </Section>

            <Section id="site">
              {t.site.map((paragraph) => (
                <p key={paragraph}>{cited(paragraph)}</p>
              ))}
            </Section>

            <Section id="founders">
              <p>{cited(t.founders.intro)}</p>
              <div className="pf-people">
                {founders.map((founder) => {
                  const link = founder.links[0];
                  return (
                    <article key={founder.id}>
                      <h3>{founder.name}</h3>
                      <p className="pf-role">
                        {founder.role} · {t.founders.focus}: {founder.focus}
                      </p>
                      <p>{t.founders.bios[founder.id] ?? founder.bio}</p>
                      {link ? (
                        <p>
                          <a href={link.href} target="_blank" rel="noopener">
                            {t.founders.links[founder.id] ?? link.label}
                            <Icon name="arrow-up" />
                          </a>
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </Section>

            <Section id="status">
              {t.status.map((paragraph) => (
                <p key={paragraph}>{cited(paragraph)}</p>
              ))}
            </Section>

            <Section id="channels">
              <p>{cited(t.channels.intro)}</p>
              <dl className="pf-terms">
                <div>
                  <dt>{t.channels.website}</dt>
                  <dd>
                    <Link href={to("/")}>{shortUrl(site.url)}</Link>
                  </dd>
                </div>
                {whatsapp ? (
                  <div>
                    <dt>WhatsApp</dt>
                    <dd>
                      <a href={whatsapp} target="_blank" rel="noopener">
                        {whatsappDisplay()}
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt>{t.channels.email}</dt>
                  <dd>
                    <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                  </dd>
                </div>
                {site.social.map((profile) => (
                  <div key={profile.kind}>
                    <dt>{profile.label}</dt>
                    <dd>
                      <a href={profile.href} target="_blank" rel="noopener">
                        {profile.handle}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
              <p>
                {t.channels.outro} <Link href={to("/#contact")}>{siteText.fallbackLabel}</Link>.
              </p>
            </Section>

            <Section id="references">
              <p>{t.references.intro}</p>
              <ol className="pf-refs">
                {refs.map((ref, index) => {
                  const internal = ref.href?.startsWith("/");
                  const address = ref.href ? (internal ? `${site.url}${to(ref.href) === "/" ? "" : to(ref.href)}` : ref.href) : undefined;
                  return (
                    <li key={ref.key} id={`ref-${index + 1}`}>
                      {ref.by}. “{ref.title}”. {ref.note ? `${ref.note} ` : null}
                      {address ? (
                        <>
                          {internal ? (
                            <Link href={to(ref.href!)}>{shortUrl(address)}</Link>
                          ) : (
                            <a href={address} target="_blank" rel="noopener">
                              {shortUrl(address)}
                            </a>
                          )}
                          . {t.accessed} <time dateTime={PROFILE_UPDATED}>{longDate}</time>.
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </Section>
          </article>
        </div>
      </section>
    </>
  );
}
