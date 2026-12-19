import type { WorkItem } from "@/content/work";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

export const workText = {
  en: {
    proves: "Proves",
    builtWith: "Built with",
    live: "Live demo",
    code: "Code",
    source: "source code",
    concept: "Concept project",
    conceptNote: "A fictional business, built to show what this service delivers.",
    problem: "Problem",
    solution: "Solution",
    result: "Result",
  },
  id: {
    proves: "Bukti",
    builtWith: "Dibuat dengan",
    live: "Demo live",
    code: "Kode",
    source: "source code",
    concept: "Proyek konsep",
    conceptNote: "Bisnis fiktif, dibuat untuk menunjukkan hasil dari layanan ini.",
    problem: "Masalah",
    solution: "Solusi",
    result: "Hasil",
  },
};

export async function FeaturedProject({ item, index }: { item: WorkItem; index: number }) {
  const t = workText[await getLang()];
  const href = item.live ?? item.code;
  return (
    <article className="project reveal">
      <a className="shot" href={href} target="_blank" rel="noopener" aria-label={`${item.title}, ${t.live.toLowerCase()}`}>
        <Shot item={item} sizes="(min-width: 900px) 660px, 100vw" priority={index === 0} />
      </a>
      <div className="project-body">
        <p className="kicker">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span>{item.kind}</span>
        </p>
        <h3>{item.title}</h3>
        {item.concept ? <ConceptBadge t={t} /> : null}
        <p className="hook">{item.hook}</p>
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
        <div className="links">
          {item.live ? (
            <a className="btn btn-primary" href={item.live} target="_blank" rel="noopener">
              {t.live}
              <Icon name="arrow-up" />
            </a>
          ) : null}
          {item.code ? (
            <a className="btn" href={item.code} target="_blank" rel="noopener">
              <Icon name="github" />
              {t.code}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

type WorkText = (typeof workText)["en"];

export function ConceptBadge({ t }: { t: WorkText }) {
  return (
    <p className="concept-badge" title={t.conceptNote}>
      <span aria-hidden="true">◇</span>
      {t.concept}
      <span className="sr">. {t.conceptNote}</span>
    </p>
  );
}

export function CaseStudyList({ study, t }: { study: NonNullable<WorkItem["caseStudy"]>; t: WorkText }) {
  return (
    <dl className="case-study">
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
  );
}
