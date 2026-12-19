import type { WorkItem } from "@/content/work";
import { getLang } from "@/lib/lang";
import { CaseStudyList, ConceptBadge, workText } from "./FeaturedProject";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

export async function WorkCard({ item, sizes = "(min-width: 1080px) 360px, (min-width: 720px) 50vw, 100vw" }: { item: WorkItem; sizes?: string }) {
  const t = workText[await getLang()];
  const href = item.live ?? item.code;
  return (
    <article className="work-card">
      <a className="shot" href={href} target="_blank" rel="noopener" aria-label={`${item.title}, ${item.live ? t.live.toLowerCase() : t.source}`} tabIndex={-1}>
        <Shot item={item} sizes={sizes} />
      </a>
      <p className="kicker">{item.kind}</p>
      <h3>{item.title}</h3>
      {item.concept ? <ConceptBadge t={t} /> : null}
      {item.caseStudy ? (
        <CaseStudyList study={item.caseStudy} t={t} />
      ) : (
        <>
          <p className="desc">{item.summary}</p>
          <p className="proves">
            <b>{t.proves}</b>
            <span>{item.proves}</span>
          </p>
        </>
      )}
      <ul className="tags" aria-label={t.builtWith}>
        {item.stack.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
      <div className="work-links">
        {item.live ? (
          <a href={item.live} target="_blank" rel="noopener">
            {t.live}
            <Icon name="arrow-up" />
          </a>
        ) : null}
        {item.code ? (
          <a href={item.code} target="_blank" rel="noopener">
            <Icon name="github" />
            {t.code}
          </a>
        ) : null}
      </div>
    </article>
  );
}
