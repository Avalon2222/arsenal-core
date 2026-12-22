import type { WorkItem } from "@/content/work";
import { getLang } from "@/lib/lang";
import { workText } from "./FeaturedProject";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

/**
 * One project in a grid. With `detailed`, a concept project also shows its case study
 * (problem, solution, result); without it the card only carries the "Concept project" label.
 * With `lead`, the card lies across two columns: screenshot on the left, a short text
 * (hook, summary and what it proves) on the right.
 */
export async function WorkCard({
  item,
  sizes = "(min-width: 1080px) 360px, (min-width: 720px) 50vw, 100vw",
  detailed = false,
  lead = false,
}: {
  item: WorkItem;
  sizes?: string;
  detailed?: boolean;
  lead?: boolean;
}) {
  const t = workText[await getLang()];
  const href = item.live ?? item.code;
  const study = detailed && !lead ? item.caseStudy : undefined;
  const body = (
    <>
      <p className="kicker">
        {item.concept ? (
          <span className="concept-tag" title={t.conceptHint}>
            {t.concept}
          </span>
        ) : null}
        {item.kind}
      </p>
      <h3>{item.title}</h3>
      {study || lead ? <p className="hook">{item.hook}</p> : null}
      <p className="desc">{item.summary}</p>
      {study ? (
        <dl className="case">
          <div>
            <dt>{t.problem}</dt>
            <dd>{study.problem}</dd>
          </div>
          <div>
            <dt>{t.solution}</dt>
            <dd>{study.solution}</dd>
          </div>
          <div>
            <dt>{t.result}</dt>
            <dd>{study.result}</dd>
          </div>
        </dl>
      ) : (
        <p className="proves">
          <b>{t.proves}</b>
          <span>{item.proves}</span>
        </p>
      )}
      <ul className="tags" aria-label={t.builtWith}>
        {item.stack.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
      <div className="work-links">
        {item.live ? (
          <a href={item.live} target="_blank" rel="noopener">
            {item.concept ? t.tryIt : t.live}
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
    </>
  );
  return (
    <article className={["work-card", item.concept ? "is-concept" : "", lead ? "is-lead" : ""].filter(Boolean).join(" ")}>
      <a className="shot" href={href} target="_blank" rel="noopener" aria-label={`${item.title}, ${item.live ? t.live.toLowerCase() : t.source}`} tabIndex={-1}>
        <Shot item={item} sizes={sizes} />
      </a>
      {lead ? <div className="lead-body">{body}</div> : body}
    </article>
  );
}
