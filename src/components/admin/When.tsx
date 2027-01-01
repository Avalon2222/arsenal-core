import { formatDateTime, timeAgo } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/** "5 minutes ago", with the exact moment on hover. The browser may draw it a minute later than the server did, and that is fine. */
export function When({ at, lang, className }: { at: string; lang: Lang; className?: string }) {
  return (
    <time className={className} dateTime={at} title={formatDateTime(at, lang, "long")} suppressHydrationWarning>
      {timeAgo(at, lang)}
    </time>
  );
}
