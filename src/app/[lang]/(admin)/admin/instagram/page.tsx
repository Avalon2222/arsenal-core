import { adminTitle } from "@/components/admin/title";
import { Inbox } from "@/components/admin/Inbox";
import { isAdmin } from "@/lib/auth/current";

export const generateMetadata = adminTitle("instagram");

export default async function InstagramPage({ searchParams }: PageProps<"/[lang]/admin/instagram">) {
  if (!(await isAdmin())) return null;
  return <Inbox channel="instagram" picked={Number((await searchParams).chat) || 0} />;
}
