import Link from "next/link";
import { services } from "@/content/services";
import { contactChannels, site } from "@/content/site";
import { Monogram } from "./Monogram";

export function Footer() {
  const channels = contactChannels();
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="brand" href="/" aria-label={`${site.name}, home`}>
              <Monogram />
              <span className="brand-name">{site.name}</span>
            </Link>
            <p className="foot-expansion">{site.expansion}</p>
            <p>
              Websites, AI chatbots, dashboards and automations for small businesses. Fixed scope, fixed price, delivered in days.
            </p>
          </div>
          <nav aria-labelledby="foot-services">
            <h2 id="foot-services">Services</h2>
            <ul>
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={`/services/${service.slug}`}>{service.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="foot-studio">
            <h2 id="foot-studio">Studio</h2>
            <ul>
              <li>
                <Link href="/work">Work</Link>
              </li>
              <li>
                <Link href="/pricing">Pricing</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </nav>
          <div>
            <h2>Get in touch</h2>
            <ul>
              <li>
                <Link href="/contact">Send a project brief</Link>
              </li>
              {channels.map((channel) => (
                <li key={channel.kind}>
                  <a href={channel.href} {...(channel.kind === "email" ? {} : { target: "_blank", rel: "noopener" })}>
                    {channel.kind === "fallback" ? channel.label : channel.value}
                  </a>
                </li>
              ))}
              <li>Based in {site.base}</li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>Designed and built in-house. No trackers, no cookies.</p>
        </div>
      </div>
    </footer>
  );
}
