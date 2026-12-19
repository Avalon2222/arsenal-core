import { foundersFor } from "@/content/team";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export async function Team() {
  const founders = foundersFor(await getLang());
  return (
    <div className={`team reveal${founders.length > 1 ? " pair" : ""}`}>
      {founders.map((founder) => (
        <article key={founder.id} className="founder">
          <span className="founder-mark" aria-hidden="true">
            <span>{initials(founder.name)}</span>
          </span>
          <div>
            <h3>{founder.name}</h3>
            <p className="founder-role">
              {founder.role} · {founder.focus}
            </p>
            <p className="bio">{founder.bio}</p>
            <div className="work-links">
              {founder.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener">
                  {link.label}
                  <Icon name="arrow-up" />
                </a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
