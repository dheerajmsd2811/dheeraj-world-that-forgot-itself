export type SkillChamberId =
  | "uiux"
  | "shopify"
  | "cms"
  | "frontend"
  | "management";

export interface SkillCategory {
  id: SkillChamberId;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  accentHex: string;
  relatedIds: SkillChamberId[];
  skills: string[];
  deliverables: string[];
  microSceneLabel: string;
}

/**
 * Strictly verified from https://dheeraj-the-developer.vercel.app/
 * (home services cards, service subpages, and JSON-LD knowsAbout).
 */
export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "uiux",
    index: "01",
    title: "UI/UX & Visual Systems",
    shortTitle: "UI/UX Systems",
    summary:
      "Information architecture, user flows, wireframes, and visual hierarchy crafted in Adobe XD and Photoshop before code begins.",
    accentHex: "#c084fc",
    relatedIds: ["frontend", "shopify"],
    skills: [
      "User Flows",
      "Wireframes",
      "Adobe XD Prototypes",
      "Adobe Photoshop",
      "Visual Hierarchy",
      "Responsive Grids",
    ],
    deliverables: [
      "Site structure & user flows",
      "Page wireframes & design handoff",
      "Multi-breakpoint layout systems",
    ],
    microSceneLabel: "Floating wireframes & golden-ratio planes",
  },
  {
    id: "shopify",
    index: "02",
    title: "Shopify & E-Commerce",
    shortTitle: "Shopify",
    summary:
      "End-to-end Shopify storefronts and custom themes built to showcase products clearly and convert across languages and currencies.",
    accentHex: "#ff8c5a",
    relatedIds: ["uiux", "cms", "frontend"],
    skills: [
      "Custom Theme Development",
      "Product & Collection Pages",
      "Multi-Language Setup",
      "Multi-Currency Pricing",
      "Store Setup & Launch",
      "Mobile-First Storefronts",
    ],
    deliverables: [
      "Bilingual English/Arabic catalogs",
      "Streamlined cart & launch flows",
      "Search-friendly collection architecture",
    ],
    microSceneLabel: "Modular commerce plinths & currency arcs",
  },
  {
    id: "cms",
    index: "03",
    title: "CMS & WordPress Development",
    shortTitle: "WordPress / CMS",
    summary:
      "Tailored WordPress and Elementor websites engineered for speed, on-page SEO readiness, and effortless team editing.",
    accentHex: "#2dd4bf",
    relatedIds: ["frontend", "management", "shopify"],
    skills: [
      "WordPress",
      "Elementor",
      "Custom Theme Builds",
      "Theme Customization",
      "On-Page SEO Setup",
      "CMS Handover",
    ],
    deliverables: [
      "Easy-to-edit content blocks",
      "On-page metadata & speed hygiene",
      "Clean handover & guidance",
    ],
    microSceneLabel: "Dynamic stacked content architecture",
  },
  {
    id: "frontend",
    index: "04",
    title: "Frontend Engineering",
    shortTitle: "Frontend",
    summary:
      "Semantic HTML5, fluid CSS3, JavaScript, and Bootstrap interfaces built for tactile responsiveness and cross-device precision.",
    accentHex: "#38bdf8",
    relatedIds: ["uiux", "cms", "shopify"],
    skills: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "Bootstrap",
      "Interactive Components",
      "Responsive Design",
      "Form Workflows",
      "Cross-Device QA",
    ],
    deliverables: [
      "Fluid typography & touch ergonomics",
      "Interactive navigation & enquiry flows",
      "Cross-browser & performance checks",
    ],
    microSceneLabel: "Kinetic responsive matrix & pulsing nodes",
  },
  {
    id: "management",
    index: "05",
    title: "Website Management & Ops",
    shortTitle: "Site Ops",
    summary:
      "Ongoing updates, plugin maintenance, backups, security hardening, and performance checks that keep live sites dependable.",
    accentHex: "#fbbf24",
    relatedIds: ["cms", "frontend"],
    skills: [
      "Content Updates",
      "Plugin Maintenance",
      "Uptime & Backups",
      "Security Hardening",
      "Speed Checks",
      "Layout & Form Fixes",
    ],
    deliverables: [
      "Scheduled updates & reliability audits",
      "Backup verification & hardening",
      "Rapid bug & responsive regression fixes",
    ],
    microSceneLabel: "Concentric orbital shield rings",
  },
];
