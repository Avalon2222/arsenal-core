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

const foundersIdText: Record<string, Pick<Founder, "focus" | "bio">> = {
  adam: {
    focus: "Engineering, Data, AI, Alchemist",
    bio: "Membangun peta, dashboard, dan asisten di portofolio kami: lebih dari 25 produk yang sudah rilis dan masih live, plus patch yang di-merge ke library open source yang dipakai developer lain. Berlatar belakang Computer Science dan Computer Engineering.",
  },
  alfarez: {
    focus: "Industry, Networking, AI, Marketing",
    bio: "Data analyst yang paham bagaimana bisnis benar-benar berjalan. Menemukan perusahaan yang membutuhkan kami, menyusun penawaran dari angka mereka, dan memastikan setiap launch sampai ke orang yang tepat.",
  },
};

export function foundersFor(lang: "en" | "id"): Founder[] {
  if (lang === "en") return founders;
  return founders.map((founder) => ({ ...founder, ...(foundersIdText[founder.id] ?? {}) }));
}
