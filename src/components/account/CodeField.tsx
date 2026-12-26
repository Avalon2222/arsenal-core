/** The six digits from an authenticator app. Phones show the number pad and offer the code. */
export function CodeField({ id, label, focus = false }: { id: string; label: string; focus?: boolean }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name="code" className="code-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} placeholder="000000" required autoFocus={focus} />
    </div>
  );
}
