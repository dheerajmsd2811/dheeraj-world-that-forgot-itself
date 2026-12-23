export type FragmentId =
  | "identity"
  | "creation"
  | "time"
  | "knowledge"
  | "connection"
  | "memory"
  | "final";

export interface FragmentMeta {
  id: FragmentId;
  chapter: number;
  name: string;
  meaning: string;
  color: string;
  worldName: string;
  implementedInMilestone: boolean;
}

export interface ChapterMeta {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  timelineRange: string;
  fragmentId: FragmentId | null;
  portfolioFocus: string;
  accentHex: string;
  implemented: boolean;
  mapPos: [number, number, number];
}

export const FRAGMENTS: FragmentMeta[] = [
  {
    id: "identity",
    chapter: 1,
    name: "Identity Core",
    meaning: "Identity",
    color: "#9d72ff",
    worldName: "The Reflection World",
    implementedInMilestone: true,
  },
  {
    id: "creation",
    chapter: 2,
    name: "Creation Core",
    meaning: "Creation",
    color: "#38a8ff",
    worldName: "The World of Creation",
    implementedInMilestone: true,
  },
  {
    id: "time",
    chapter: 3,
    name: "Time Core",
    meaning: "Experience",
    color: "#f5a524",
    worldName: "The Collapsed Timeline",
    implementedInMilestone: true,
  },
  {
    id: "knowledge",
    chapter: 4,
    name: "Knowledge Core",
    meaning: "Learning",
    color: "#22d3ee",
    worldName: "The World Without Gravity",
    implementedInMilestone: true,
  },
  {
    id: "connection",
    chapter: 5,
    name: "Connection Core",
    meaning: "Collaboration",
    color: "#ec4899",
    worldName: "The Silent World",
    implementedInMilestone: true,
  },
  {
    id: "memory",
    chapter: 6,
    name: "Memory Core",
    meaning: "Ideas",
    color: "#22c55e",
    worldName: "The Memory Vault",
    implementedInMilestone: true,
  },
  {
    id: "final",
    chapter: 7,
    name: "Final Reality Core",
    meaning: "Possibility",
    color: "#fff1c9",
    worldName: "The Observer",
    implementedInMilestone: true,
  },
];

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 0,
    code: "CH.00",
    title: "Reality Zero",
    subtitle: "The Awakening",
    timelineRange: "00%–09%",
    fragmentId: null,
    portfolioFocus: "Introduction & Opening Mystery",
    accentHex: "#ffab58",
    implemented: true,
    mapPos: [0, 0, 0],
  },
  {
    id: 1,
    code: "CH.01",
    title: "The Reflection World",
    subtitle: "Mirror Glass Horizon",
    timelineRange: "09%–20%",
    fragmentId: "identity",
    portfolioFocus: "About & Technical Capabilities",
    accentHex: "#9d72ff",
    implemented: true,
    mapPos: [1, 0.3, -1],
  },
  {
    id: 2,
    code: "CH.02",
    title: "The World of Creation",
    subtitle: "Suspended Ocean",
    timelineRange: "20%–35%",
    fragmentId: "creation",
    portfolioFocus: "12 Verified Projects & Case Studies",
    accentHex: "#38a8ff",
    implemented: true,
    mapPos: [2.2, 0.9, -0.4],
  },
  {
    id: 3,
    code: "CH.03",
    title: "The Collapsed Timeline",
    subtitle: "Clockwork Station",
    timelineRange: "35%–49%",
    fragmentId: "time",
    portfolioFocus: "Career Progression (4 Verified Roles)",
    accentHex: "#f5a524",
    implemented: true,
    mapPos: [3.1, -0.2, 0.9],
  },
  {
    id: 4,
    code: "CH.04",
    title: "The World Without Gravity",
    subtitle: "Impossible Archive",
    timelineRange: "49%–61%",
    fragmentId: "knowledge",
    portfolioFocus: "Education (BSc UX Design & Dev)",
    accentHex: "#22d3ee",
    implemented: true,
    mapPos: [2.1, 1.4, 1.6],
  },
  {
    id: 5,
    code: "CH.05",
    title: "The Silent World",
    subtitle: "Amphitheatre of Light",
    timelineRange: "61%–72%",
    fragmentId: "connection",
    portfolioFocus: "Testimonials & Collaboration",
    accentHex: "#ec4899",
    implemented: true,
    mapPos: [0.5, 0.8, 2.1],
  },
  {
    id: 6,
    code: "CH.06",
    title: "The Memory Vault",
    subtitle: "Digital Mind",
    timelineRange: "72%–83%",
    fragmentId: "memory",
    portfolioFocus: "Blog Architecture & Notes",
    accentHex: "#22c55e",
    implemented: true,
    mapPos: [-1.1, -0.1, 1.4],
  },
  {
    id: 7,
    code: "CH.07",
    title: "The Observer",
    subtitle: "The Monolith",
    timelineRange: "83%–93%",
    fragmentId: "final",
    portfolioFocus: "The Central Revelation",
    accentHex: "#fff1c9",
    implemented: true,
    mapPos: [-1.8, 0.6, -0.2],
  },
  {
    id: 8,
    code: "CH.08",
    title: "The Reconstruction",
    subtitle: "Sunrise Over All Worlds",
    timelineRange: "93%–100%",
    fragmentId: null,
    portfolioFocus: "Final Contact Experience",
    accentHex: "#ff9052",
    implemented: true,
    mapPos: [-0.8, 1.3, -1.5],
  },
];

export type RealityZeroScene =
  | "blackout"
  | "awakening"
  | "anomaly"
  | "observer"
  | "doorway"
  | "transitioning";

export type ReflectionScene =
  | "arrival"
  | "broken"
  | "exploring"
  | "assembled";
