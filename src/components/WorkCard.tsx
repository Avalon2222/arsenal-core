import { demoLink } from "@/content/work";
import type { WorkItem } from "@/content/work";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

const workText = {
  en: {
    proves: "Proves",
    builtWith: "Built with",
    live: "Live demo",
    concept: "Concept project",
    conceptHint: "A demo built for a fictional business",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
    tryIt: "Try the demo",
  },
  id: {
    proves: "Bukti",
    builtWith: "Dibuat dengan",
    live: "Demo live",
    concept: "Proyek konsep",
    conceptHint: "Demo yang dibuat untuk bisnis fiktif",
    problem: "Masalah",
    solution: "Solusi",
    result: "Hasil",
    tryIt: "Coba demonya",
  },
};

/**
 * One project in a grid. With `detailed`, a concept project also shows its case study
 * (problem, solution, result); without it the card stays short and shows what the demo proves.
 * With `hook`, the one-line pitch sits under the title.
 * With `lead`, the card lies across two columns: screenshot on the left, a short text
 * (hook, summary and what it proves) on the right. `flip` swaps the two sides.
 * With `brief`, the summary and the tool list are left out.
 */
export async function WorkCard({
  item,
  sizes = "(min-width: 1080px) 360px, (min-width: 720px) 50vw, 100vw",
  detailed = false,
  hook = false,
  lead = false,
  flip = false,
  brief = false,
}: {
  item: WorkItem;
  sizes?: string;
  detailed?: boolean;
  hook?: boolean;
  lead?: boolean;
  flip?: boolean;
  brief?: boolean;
}) {
  const lang = await getLang();
  const t = workText[lang];
  const open = demoLink(item.live, lang);
  const study = detailed ? item.caseStudy : undefined;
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
      {study || hook || lead ? <p className="hook">{item.hook}</p> : null}
      {brief ? null : <p className="desc">{item.summary}</p>}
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
      {brief ? null : (
        <ul className="tags" aria-label={t.builtWith}>
          {item.stack.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      )}
      <div className="work-links">
        <a href={open} target="_blank" rel="noopener">
          {item.concept ? t.tryIt : t.live}
          <Icon name="arrow-up" />
        </a>
      </div>
    </>
  );
  return (
    <article id={`work-${item.slug}`} className={["work-card", item.concept ? "is-concept" : "", lead ? "is-lead" : "", lead && flip ? "is-flipped" : ""].filter(Boolean).join(" ")}>
      <a className="shot" href={open} target="_blank" rel="noopener" aria-label={`${item.title}, ${t.live.toLowerCase()}`} tabIndex={-1}>
        <Shot item={item} sizes={sizes} />
      </a>
      {lead ? <div className="lead-body">{body}</div> : body}
    </article>
  );
}
