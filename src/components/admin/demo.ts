import { services } from "@/content/services";
import { work } from "@/content/work";

const names = new Map(work.flatMap((item) => (item.live ? [[new URL(item.live).host.split(".")[0]!, item.title] as const] : [])));

/** A demo click is stored under the first part of its address ("kos"); people know it by name ("ADFA Kos"). */
export const demoName = (label: string) => names.get(label) ?? label;

const offers = new Map(services.map((service) => [service.slug, service.shortName] as const));

/** What a contact button or a service link was called: "package:keystone" is Keystone, "service:websites" is Websites. */
export function offerName(label: string): string {
  const name = label.replace(/^(package|service):/, "");
  return offers.get(name) ?? (/^[a-z]+$/.test(name) ? (name === "whatsapp" ? "WhatsApp" : name[0]!.toUpperCase() + name.slice(1)) : name);
}

/** The label of an event in words a founder knows. */
export const eventName = (kind: string, label: string) => (kind === "demo" || kind === "demo_click" ? demoName(label) : ["cta", "package_click", "service_click"].includes(kind) ? offerName(label) : label);
