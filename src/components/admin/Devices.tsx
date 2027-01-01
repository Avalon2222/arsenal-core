import { Icon } from "@/components/Icon";
import { browserOf, deviceOf, osOf } from "@/lib/analytics/visitor";
import { sessionEndAction, sessionsEndAction } from "@/lib/auth/admin-actions";
import type { Device } from "@/lib/auth/store";
import { formatDateTime } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { adminText } from "./text";

/** Every browser that is signed in to this account, with a way to sign it out. */
export function Devices({ devices, lang }: { devices: Device[]; lang: Lang }) {
  const t = adminText[lang].settings.devices;
  return (
    <>
      <ul className="devices">
        {devices.map((device) => (
          <li key={device.key}>
            <Icon name={device.userAgent && deviceOf(device.userAgent) === "desktop" ? "browser" : "user"} />
            <span>
              <b>{device.userAgent ? `${browserOf(device.userAgent)} · ${osOf(device.userAgent)}` : t.unknown}</b>
              <small>
                {t.since} {formatDateTime(device.at, lang)}
              </small>
            </span>
            {device.current ? (
              <span className="pill pill-won">{t.here}</span>
            ) : (
              <form action={sessionEndAction}>
                <input type="hidden" name="key" value={device.key} />
                <button type="submit" className="text-btn">
                  {t.end}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      {devices.length > 1 ? (
        <form action={sessionsEndAction}>
          <button type="submit" className="btn btn-sm btn-danger">
            {t.endAll}
          </button>
        </form>
      ) : null}
    </>
  );
}
