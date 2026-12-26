/** The demos on the stones of the home page arch, from the foot of the left leg up to the keystone and down the right leg. */
export const GATE_STONES = ["adfa-kos", "dwara-properti", "sangga-wastu", "sekar-janji", "arka-motor-gallery", "kafilah-zamrud", "adfa-saos", "dulang-laras"];

/** The demo behind the arch until the visitor chooses another stone. */
export const GATE_LEAD = "arka-motor-gallery";

/** Where the interesting part of a screenshot sits, left (0) to right (1), for the narrow cut of a stone. Leave a demo out for the middle. */
export const GATE_FOCUS: Record<string, number> = {
  "dwara-properti": 0.42,
  "arka-motor-gallery": 0.66,
  "kafilah-zamrud": 0.3,
  "adfa-saos": 0.6,
  "dulang-laras": 0.84,
};
