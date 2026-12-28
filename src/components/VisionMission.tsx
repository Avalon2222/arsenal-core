import { visionFor } from "@/content/vision";
import { getLang } from "@/lib/lang";

/** The vision as one large sentence, with the mission as four numbered promises under it. */
export async function VisionMission() {
  const t = visionFor(await getLang());
  return (
    <div className="vision" id="vision">
      <div className="vision-lead reveal">
        <h3 className="vision-label">{t.visionLabel}</h3>
        <p>{t.vision}</p>
      </div>
      <h3 className="vision-label reveal">{t.missionLabel}</h3>
      <ol className="features vision-mission reveal">
        {t.mission.map((item, index) => (
          <li key={item.title} className="feature">
            <span className="feature-num" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
