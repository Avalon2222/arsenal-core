import { contactChannels } from "@/content/site";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";

const icons = { email: "mail", whatsapp: "whatsapp", fallback: "user" } as const;

/** The configured contact channels as tappable rows. */
export async function Channels() {
  const lang = await getLang();
  return (
    <div className="channels">
      {contactChannels(lang).map((channel) => (
        <a key={channel.kind} className="channel" href={channel.href} {...(channel.kind === "email" ? {} : { target: "_blank", rel: "noopener" })}>
          <Icon name={icons[channel.kind]} />
          <span>
            <small>{channel.kind === "fallback" ? (lang === "id" ? "Langsung" : "Direct") : channel.label}</small>
            <b>{channel.kind === "fallback" ? channel.label : channel.value}</b>
          </span>
          <Icon name="arrow-up" />
        </a>
      ))}
    </div>
  );
}
