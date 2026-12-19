import { processStepsFor } from "@/content/process";
import { getLang } from "@/lib/lang";

export async function Steps() {
  const processSteps = processStepsFor(await getLang());
  return (
    <ol className="steps reveal">
      {processSteps.map((step) => (
        <li key={step.step} className="step">
          <div className="step-top">
            <span className="step-num" aria-hidden="true">
              {step.step}
            </span>
            <span className="step-when">{step.when}</span>
          </div>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
