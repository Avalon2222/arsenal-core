import { site } from "@/content/site";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

/** The studio's Instagram and TikTok as small buttons. */
export async function SocialLinks() {
  const lang = await getLang();
  return (
    <ul className="socials" aria-label={lang === "id" ? "Media sosial" : "Social media"}>
      {site.social.map((profile) => (
        <li key={profile.kind}>
          <a href={profile.href} target="_blank" rel="noopener" aria-label={`${profile.label} ${profile.handle}`}>
            <Icon name={profile.kind} />
            {profile.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
