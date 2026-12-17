import type { WorkItem } from "@/content/work";
import { Icon } from "./Icon";
import { Shot } from "./Shot";

export function WorkCard({ item, sizes = "(min-width: 1080px) 360px, (min-width: 720px) 50vw, 100vw" }: { item: WorkItem; sizes?: string }) {
  const href = item.live ?? item.code;
  return (
    <article className="work-card">
      <a className="shot" href={href} target="_blank" rel="noopener" aria-label={`${item.title}, ${item.live ? "live demo" : "source code"}`} tabIndex={-1}>
        <Shot item={item} sizes={sizes} />
      </a>
      <p className="kicker">{item.kind}</p>
      <h3>{item.title}</h3>
      <p className="desc">{item.summary}</p>
      <p className="proves">
        <b>Proves</b>
        <span>{item.proves}</span>
      </p>
      <ul className="tags" aria-label="Built with">
        {item.stack.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
      <div className="work-links">
        {item.live ? (
          <a href={item.live} target="_blank" rel="noopener">
            Live demo
            <Icon name="arrow-up" />
          </a>
        ) : null}
        {item.code ? (
          <a href={item.code} target="_blank" rel="noopener">
            <Icon name="github" />
            Code
          </a>
        ) : null}
      </div>
    </article>
  );
}
