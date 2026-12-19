"use client";

import { Icon } from "./Icon";
import { openAssistant } from "./Chat";
import { useLang } from "./LangProvider";

/** Buttons that open the site assistant with a ready-made question. */
export function ChatLauncher({ questions }: { questions: string[] }) {
  const lang = useLang();
  return (
    <div className="demo-asks">
      {questions.map((question) => (
        <button key={question} type="button" className="demo-ask" onClick={() => openAssistant(question)}>
          <span>{question}</span>
          <Icon name="arrow" />
        </button>
      ))}
      <p className="demo-hint">
        {lang === "id"
          ? "Atau buka Quartermaster di pojok dan tanyakan apa saja, dalam Bahasa Indonesia atau Inggris."
          : "Or open the Quartermaster in the corner and ask anything, in English or Bahasa Indonesia."}
      </p>
    </div>
  );
}

export function ChatOpenButton({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => openAssistant()}>
      {children}
    </button>
  );
}
