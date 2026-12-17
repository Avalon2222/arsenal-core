import { processSteps } from "@/content/process";

export function Steps() {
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
