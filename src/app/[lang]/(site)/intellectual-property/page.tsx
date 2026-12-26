import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("ip");

export default function IntellectualPropertyPage() {
  return <LegalPage doc="ip" />;
}
