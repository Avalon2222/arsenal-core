import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { adminText } from "./text";
import type { NavKey } from "./Shell";

/** The title of a dashboard page in the browser tab, in the language of the page. */
export const adminTitle = (key: NavKey) => async (): Promise<Metadata> => ({ title: adminText[await getLang()].nav[key] });
