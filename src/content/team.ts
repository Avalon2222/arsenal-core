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
    role: "Founder",
    focus: "Engineering, Data, AI, Alchemist",
    bio: "Builds the maps, dashboards and assistants in our portfolio: more than 25 products shipped and still live, plus patches merged into open-source libraries that other developers rely on. Background in Computer Science and Computer Engineering.",
    links: [
      { label: "adammucoffa.com", href: "https://adammucoffa.com" },
      { label: "GitHub", href: "https://github.com/Avalon2222" },
    ],
  },
  {
    id: "alfarez",
    name: "Alfarez Prajantoro",
    role: "Founder",
    focus: "Industry, Networking, AI, Marketing",
    bio: "A data analyst by trade who knows how businesses actually run. Finds the companies that need us, shapes the offer around their numbers and makes sure every launch reaches the people it was built for.",
    links: [{ label: "alfarezprajantoro.com", href: "https://id.jobstreet.com/id/profiles/muhammad-alfarezprajantoro-yb2hyxx0xb" }],
  },
];
