import type { ToolSlug } from "@/content/tools";
import { Discount } from "./Discount";
import { Hpp } from "./Hpp";
import { Invoice } from "./Invoice";
import { KeepTyped } from "./KeepTyped";
import { Kwitansi } from "./Kwitansi";
import { LinkWa } from "./LinkWa";
import { QrCode } from "./QrCode";
import "./tools.css";

const forms: Record<ToolSlug, () => React.ReactNode> = {
  "buat-link-wa": LinkWa,
  "buat-qr-code": QrCode,
  "kalkulator-hpp": Hpp,
  "invoice-online": Invoice,
  "kwitansi-online": Kwitansi,
  "kalkulator-diskon": Discount,
};

export function ToolForm({ slug }: { slug: ToolSlug }) {
  const Form = forms[slug];
  return (
    <KeepTyped>
      <Form />
    </KeepTyped>
  );
}
