import { contactChannels } from "@/content/site";
import { Icon } from "./Icon";

const icons = { email: "mail", whatsapp: "phone", fallback: "user" } as const;

/** The configured contact channels as tappable rows. */
export function Channels() {
  return (
    <div className="channels">
      {contactChannels().map((channel) => (
        <a key={channel.kind} className="channel" href={channel.href} {...(channel.kind === "email" ? {} : { target: "_blank", rel: "noopener" })}>
          <Icon name={icons[channel.kind]} />
          <span>
            <small>{channel.kind === "fallback" ? "Direct" : channel.label}</small>
            <b>{channel.kind === "fallback" ? channel.label : channel.value}</b>
          </span>
          <Icon name="arrow-up" />
        </a>
      ))}
    </div>
  );
}
