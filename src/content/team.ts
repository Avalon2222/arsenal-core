export type Founder = {
  id: string;
  name: string;
  role: string;
  focus: string;
  bio: string;
  links: { label: string; href: string }[];
};

export const founders: Founder[] = [
  {
    id: "adam",
    name: "Adam Mucoffa",
    role: "Co-founder",
    focus: "Engineering, data and AI",
    bio: "Builds the maps, dashboards and assistants in our portfolio: more than 25 products shipped and still live, plus patches merged into open-source libraries that other developers rely on. Background in Computer Science and Computer Engineering.",
    links: [
      { label: "adammucoffa.com", href: "https://adammucoffa.com" },
      { label: "GitHub", href: "https://github.com/Avalon2222" },
    ],
  },

  /*
   * Second founder. Fill this in and remove the comment markers; the About page,
   * the home page and the assistant pick it up automatically.
   *
   * {
   *   id: "partner",
   *   name: "Full name",
   *   role: "Co-founder",
   *   focus: "Design and client success",
   *   bio: "Two or three sentences: what they build, what they have shipped, what they look after.",
   *   links: [{ label: "Portfolio", href: "https://" }],
   * },
   */
];
