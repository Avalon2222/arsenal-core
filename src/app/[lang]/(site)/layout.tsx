import type { ReactNode } from "react";
import { Chat } from "@/components/Chat";
import { CardLight } from "@/components/CardLight";
import { CookieRoot } from "@/components/CookieButton";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InPageLinks } from "@/components/InPageLinks";
import { LangPicker } from "@/components/LangPicker";
import { Reveal } from "@/components/Reveal";
import { SavedPages } from "@/components/SavedPages";
import { SearchRoot } from "@/components/Search";
import { getLang } from "@/lib/lang";

/** The public site: header, footer, assistant and search around every page. The dashboard has its own shell. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <>
      <a className="skip" href="#main">
        {lang === "id" ? "Langsung ke konten" : "Skip to content"}
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Chat />
      <SearchRoot />
      <Reveal />
      <CardLight />
      <InPageLinks />
      <LangPicker />
      <CookieRoot />
      <SavedPages />
    </>
  );
}
