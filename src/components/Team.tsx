import Image from "next/image";
import { foundersFor } from "@/content/team";
import { getLang } from "@/lib/lang";
import { teamImages } from "@/lib/teamImages";
import { Icon } from "./Icon";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export async function Team() {
  const lang = await getLang();
  const founders = foundersFor(lang);
  const photoAlt = (name: string) => (lang === "id" ? `Foto ${name}` : `Portrait of ${name}`);
  return (
    <div className={`team reveal${founders.length > 1 ? " pair" : ""}`}>
      {founders.map((founder) => (
        <article key={founder.id} id={`founder-${founder.id}`} className="founder">
          {teamImages[founder.id] ? (
            <Image className="founder-mark" src={teamImages[founder.id]!} alt={photoAlt(founder.name)} sizes="120px" placeholder="blur" />
          ) : (
            <span className="founder-mark" aria-hidden="true">
              <span>{initials(founder.name)}</span>
            </span>
          )}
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
