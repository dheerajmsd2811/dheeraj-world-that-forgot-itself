export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  dates: string;
  summary: string;
}

/**
 * Verified from https://dheeraj-the-developer.vercel.app/about/
 */
export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "bova",
    company: "Bova Technologies (KlipIt)",
    role: "Web Developer",
    dates: "2026 – Present",
    summary:
      "Building and shipping web experiences for KlipIt, with a focus on clean, responsive interfaces and reliable performance.",
  },
  {
    id: "shopamarketing",
    company: "Shopamarketing",
    role: "WordPress Developer",
    dates: "2023 – 2025",
    summary:
      "Built and maintained conversion-focused WordPress websites, custom Elementor layouts, and responsive client experiences.",
  },
  {
    id: "buzzzcraft",
    company: "Buzzzcraft",
    role: "Web Developer",
    dates: "2022 – 2023",
    summary:
      "Designed and developed user-friendly, visually engaging brand platforms aligned with client business goals.",
  },
  {
    id: "brandshark",
    company: "Brandshark",
    role: "Web Developer",
    dates: "2021 – 2022",
    summary:
      "Delivered front-end web interfaces, UI/UX enhancements, and responsive layouts across client projects.",
  },
];

export const EDUCATION = [
  {
    id: "bsc-ux",
    title: "Bachelor of Science (BSc UX Design & Development)",
    institution: "University & dates not listed on live portfolio",
    summary:
      "Formal foundation in user experience design, visual systems, interface prototyping, and web engineering.",
    verified: true,
  },
] as const;

export const TESTIMONIALS = [
  {
    id: "chaital",
    quote:
      "Working with Dheeraj was a game-changer for our online presence. His expertise and creativity transformed our website into a user-friendly, visually stunning platform that perfectly aligns with our brand. Exceptional work and timely delivery.",
    author: "Chaital Shah",
    role: "CEO, Buzzzcraft",
    initials: "CS",
  },
  {
    id: "ashok",
    quote:
      "Working alongside Dheeraj has been an absolute pleasure. His dedication and work ethic are truly commendable. Not only is Dheeraj a hard worker, but his creativity shines through in every task he undertakes—swiftly grasping new concepts and elevating our collective work.",
    author: "Ashok S",
    role: "WordPress Designer, Shopamarketing",
    initials: "AS",
  },
  {
    id: "bhargav",
    quote:
      "Dheeraj surpassed our expectations in web development. His attention to detail, problem-solving skills, and commitment to excellence resulted in a sleek, responsive website that truly represents the quality of our products.",
    author: "Bhargav",
    role: "Designer, ABC Tech Solutions",
    initials: "B",
  },
] as const;
