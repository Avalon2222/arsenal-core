import { initialsOf } from "@/lib/auth/profile";
import { Icon } from "./Icon";

/**
 * A round profile picture. With a `src` it shows the photo; without one it draws the
 * person's initials in the studio's gold, the same look as the founder cards.
 */
export function Avatar({ name, src, size = 32, className = "" }: { name: string; src?: string | null; size?: number; className?: string }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (src) {
    return <img className={`avatar ${className}`.trim()} src={src} alt="" width={size} height={size} style={style} decoding="async" />;
  }
  return (
    <span className={`avatar avatar-initials ${className}`.trim()} style={style} aria-hidden="true">
      {name.trim() ? initialsOf(name) : <Icon name="user" />}
    </span>
  );
}
