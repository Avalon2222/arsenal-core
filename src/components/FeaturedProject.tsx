import type { WorkItem } from "@/content/work";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

export const workText = {
  en: { proves: "Proves", builtWith: "Built with", live: "Live demo", code: "Code", source: "source code" },
  id: { proves: "Bukti", builtWith: "Dibuat dengan", live: "Demo live", code: "Kode", source: "source code" },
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
        <p className="hook">{item.hook}</p>
        <p className="desc">{item.summary}</p>
        <p className="proves">
          <b>{t.proves}</b>
          <span>{item.proves}</span>
        </p>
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
