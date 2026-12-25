/**
 * Brings a visitor to one spot on the page after a search: scrolls there, opens a closed
 * question, and lights the target up for a moment so the eye finds it.
 */
export const REVEAL_EVENT = "adfa:reveal";

const FOUND_CLASS = "is-found";
const FOUND_MS = 2600;

/** The search landing kept across a page change, in sessionStorage. */
const PENDING_KEY = "adfa.search.land";

export function rememberLanding(id: string) {
  try {
    sessionStorage.setItem(PENDING_KEY, id);
  } catch {
    /* private mode */
  }
}

export function takeLanding(): string {
  try {
    const id = sessionStorage.getItem(PENDING_KEY) || "";
    if (id) sessionStorage.removeItem(PENDING_KEY);
    return id;
  } catch {
    return "";
  }
}

/** Scrolls to the element with this id and highlights it. False when there is no such element. */
export function landOn(id: string): boolean {
  if (!id) {
    window.scrollTo({ top: 0, behavior: motion() });
    return true;
  }
  const target = document.getElementById(id);
  if (!target) return false;

  // A closed question opens; a card hidden by a filter is shown again (WorkGrid listens).
  let details = target.closest("details");
  while (details) {
    details.open = true;
    details = details.parentElement?.closest("details") ?? null;
  }
  window.dispatchEvent(new CustomEvent(REVEAL_EVENT, { detail: { id } }));

  // Two frames later the card is visible again and the scroll lands where it should.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const section = target.tagName === "SECTION" || target.tagName === "MAIN";
      // A small card sits in the middle of the screen; a section or a tall card starts at the top.
      const tall = target.getBoundingClientRect().height > window.innerHeight * 0.6;
      target.scrollIntoView({ behavior: motion(), block: section || tall ? "start" : "center" });
      // A whole section cannot glow; its heading can.
      const glow = section ? target.querySelector<HTMLElement>("h1, h2") || target : target;
      glow.classList.remove(FOUND_CLASS);
      void glow.offsetWidth;
      glow.classList.add(FOUND_CLASS);
      window.setTimeout(() => glow.classList.remove(FOUND_CLASS), FOUND_MS);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }),
  );
  return true;
}

function motion(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}
