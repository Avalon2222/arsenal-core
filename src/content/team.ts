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
    bio: "Builds the websites, dashboards, chatbots and automations in our portfolio, from the first screen to the server behind it. Background in Computer Science and Computer Engineering.",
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
    bio: "Background in Industrial Engineering, and a data analyst by trade. Reads a business the way an engineer reads a production line: where time, cost and quality leak, and what fixing them is worth. Finds the companies that need us, shapes every offer around their real numbers and makes sure each launch reaches the people it was built for.",
    links: [
      { label: "alfarezprajantoro.com", href: "https://alfarez-prajantoro.vercel.app/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-alfarez-prajantoro-a62a3820b/" },
      { label: "GitHub", href: "https://github.com/alfarezprajantoro" },
    ],
  },
];

const foundersIdText: Record<string, Pick<Founder, "focus" | "bio">> = {
  adam: {
    focus: "Engineering, Data, AI, Alchemist",
    bio: "Membangun website, dashboard, chatbot, dan otomasi di portofolio kami, dari layar pertama sampai server di belakangnya. Berlatar belakang Computer Science dan Computer Engineering.",
  },
  alfarez: {
    focus: "Industry, Networking, AI, Marketing",
    bio: "Berlatar belakang Teknik Industri dan berpengalaman sebagai data analyst. Membaca bisnis seperti insinyur membaca lini produksi: di mana waktu, biaya, dan kualitas terbuang, dan berapa nilai perbaikannya. Menemukan perusahaan yang membutuhkan kami, menyusun setiap penawaran dari angka nyata mereka, dan memastikan setiap launch sampai ke orang yang tepat.",
  },
};

export function foundersFor(lang: "en" | "id"): Founder[] {
  if (lang === "en") return founders;
  return founders.map((founder) => ({ ...founder, ...(foundersIdText[founder.id] ?? {}) }));
}
