/**
 * Client proof for the home page. Both lists start empty and the section stays hidden
 * until at least one entry exists, so nothing placeholder-looking ever goes live.
 *
 * Testimonial: the client's own words, with their permission.
 *   { quote: "...", quoteId: "...(optional Indonesian version)", name: "Budi", role: "Owner", company: "Kopi Senja" }
 * Client logo: put the file in /public/clients/ (SVG or PNG on a transparent background).
 *   { name: "Kopi Senja", logo: "/clients/kopi-senja.svg", url: "https://..." }
 */
export type Testimonial = {
  quote: string;
  /** Indonesian version of the quote. Falls back to `quote`. */
  quoteId?: string;
  name: string;
  role?: string;
  company?: string;
};

export type ClientLogo = {
  name: string;
  logo: string;
  url?: string;
};

export const testimonials: Testimonial[] = [];

export const clientLogos: ClientLogo[] = [];
