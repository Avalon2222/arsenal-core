import { toolPath } from "@/content/tools";
import type { Tool } from "@/content/tools";
import { localize } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { Icon } from "../Icon";
import { Link } from "../Link";
import "./tools.css";

export function ToolCard({ tool, lang, heading: Heading = "h3" }: { tool: Tool; lang: Lang; heading?: "h2" | "h3" }) {
  return (
    <div className="tl-card">
      <span className="tl-card-icon">
        <Icon name={tool.icon} />
      </span>
      <Heading>
        <Link href={localize(lang, toolPath(tool.slug))}>{tool[lang].name}</Link>
      </Heading>
      <p>{tool[lang].card}</p>
    </div>
  );
}
