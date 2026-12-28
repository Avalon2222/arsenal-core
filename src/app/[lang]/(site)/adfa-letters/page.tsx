import { brandMeta, BrandPage } from "@/components/BrandPage";

export const generateMetadata = () => brandMeta("adfa-letters");

export default function AdfaLettersPage() {
  return <BrandPage slug="adfa-letters" />;
}
