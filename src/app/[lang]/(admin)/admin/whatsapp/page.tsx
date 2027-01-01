import type { Metadata } from "next";
import { Inbox } from "@/components/admin/Inbox";
import { isAdmin } from "@/lib/auth/current";

export const metadata: Metadata = { title: "WhatsApp" };

export default async function WhatsappPage({ searchParams }: PageProps<"/[lang]/admin/whatsapp">) {
  if (!(await isAdmin())) return null;
  return <Inbox channel="whatsapp" picked={Number((await searchParams).chat) || 0} />;
}
