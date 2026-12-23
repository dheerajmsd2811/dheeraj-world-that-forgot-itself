export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: "Shopify" | "Development" | "UI/UX & Dev" | "Design";
  scope: string;
  market: "UAE" | "India" | "Australia";
  status: "Live Site";
  shortDescription: string;
  overview: string;
  tags: string[];
  liveUrl: string;
  accentHex: string;
}

/**
 * All 12 verified live projects audited from
 * https://dheeraj-the-developer.vercel.app/portfolio/
 * (No GitHub URLs exist on the live portfolio; omitted intentionally.)
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: "oud-alfaisal",
    index: "01",
    title: "Oud Alfaisal",
    category: "Shopify",
    scope: "Shopify Development",
    market: "UAE",
    status: "Live Site",
    shortDescription:
      "Bilingual Shopify storefront for an oud and fragrance house, with multi-currency checkout and a rich product catalogue.",
    overview:
      "Built the Oud Alfaisal Shopify store with English and Arabic versions, AED, QAR, SAR and USD pricing, and clearly organised collections for oud, perfumes, bakhoor, home fragrances, and gifting.",
    tags: ["Shopify", "E-commerce", "Multi-Language"],
    liveUrl: "https://oudalfaisalll.com/",
    accentHex: "#d4a359",
  },
  {
    id: "house-of-favola",
    index: "02",
    title: "House of Favola",
    category: "Shopify",
    scope: "Shopify Development",
    market: "UAE",
    status: "Live Site",
    shortDescription:
      "Story-led Shopify experience for a perfume house, pairing editorial brand pages with a smooth shopping flow.",
    overview:
      "Developed the House of Favola Shopify site around its brand narrative, with dedicated pages for the perfumery, discovery sets, and upcoming collections alongside a streamlined cart experience.",
    tags: ["Shopify", "E-commerce", "Brand Storytelling"],
    liveUrl: "https://houseofavola.com/",
    accentHex: "#e87a5f",
  },
  {
    id: "fifth-designs",
    index: "03",
    title: "Fifth Designs",
    category: "Development",
    scope: "Website Design & Development",
    market: "UAE",
    status: "Live Site",
    shortDescription:
      "Agency website for Fifth Designs' UAE presence, presenting services, featured case studies, and client enquiry paths.",
    overview:
      "Worked on the Fifth Designs UAE website, structuring its services, portfolio case studies, and contact flow into a clear, responsive experience for prospective clients.",
    tags: ["Web Development", "Agency", "Responsive"],
    liveUrl: "https://fifthdesigns.com/ae/",
    accentHex: "#4fb4ff",
  },
  {
    id: "sbl-corp",
    index: "04",
    title: "SBL Corp",
    category: "UI/UX & Dev",
    scope: "UI UX Design & Website Development",
    market: "India",
    status: "Live Site",
    shortDescription:
      "End-to-end UI/UX architecture and corporate website built for clarity, enterprise credibility, and cross-device reach.",
    overview:
      "Designed the complete visual structure and production website for SBL Corp, balancing clear corporate storytelling with an intuitive navigation flow across service divisions and inquiry touchpoints.",
    tags: ["UI/UX Design", "Website Development", "Responsive"],
    liveUrl: "https://sblcorp.com/",
    accentHex: "#8c6dff",
  },
  {
    id: "the-estates",
    index: "05",
    title: "The Estates",
    category: "Development",
    scope: "Website Development",
    market: "India",
    status: "Live Site",
    shortDescription:
      "Custom real estate website crafted for architectural property presentation and qualified buyer inquiries.",
    overview:
      "Created a structured, visually driven web experience for The Estates highlighting property listings, architectural atmosphere, and direct consultation forms.",
    tags: ["WordPress", "Elementor", "Web Design"],
    liveUrl: "https://theestates.in/",
    accentHex: "#31c9b5",
  },
  {
    id: "maharshi",
    index: "06",
    title: "Maharshi",
    category: "Development",
    scope: "Website Development",
    market: "India",
    status: "Live Site",
    shortDescription:
      "Responsive corporate platform structured for industrial product discovery and consistent global brand presentation.",
    overview:
      "Developed and launched the Maharshi corporate web presence with clear information architecture, clean typography, and reliable mobile performance.",
    tags: ["Website Development", "HTML / CSS", "Responsive"],
    liveUrl: "https://maharshi.com/",
    accentHex: "#6ea8fe",
  },
  {
    id: "firststage",
    index: "07",
    title: "Firststage",
    category: "UI/UX & Dev",
    scope: "UI UX Design & Website Development",
    market: "India",
    status: "Live Site",
    shortDescription:
      "Modern UI/UX design and full website build giving Firststage an expressive, conversion-ready digital presence.",
    overview:
      "Combined UX planning and front-end engineering to deliver an engaging, responsive web experience tailored to Firststage's audience.",
    tags: ["UI/UX Design", "Web Development", "JavaScript"],
    liveUrl: "https://firststage.in/",
    accentHex: "#f472b6",
  },
  {
    id: "rs-dental-group",
    index: "08",
    title: "RS Dental Group",
    category: "Development",
    scope: "Website Development",
    market: "Australia",
    status: "Live Site",
    shortDescription:
      "Patient-centered website for RS Dental Group in Australia with clear service and booking pathways.",
    overview:
      "Designed a welcoming, accessible dental practice website making treatments, clinic details, and appointment inquiries effortless for patients.",
    tags: ["WordPress", "Healthcare", "Web Design"],
    liveUrl: "https://rsdentalgroup.com.au/",
    accentHex: "#2dd4bf",
  },
  {
    id: "rolys-mobiles",
    index: "09",
    title: "Roly's Mobiles",
    category: "Development",
    scope: "Website Development",
    market: "Australia",
    status: "Live Site",
    shortDescription:
      "Conversion-oriented retail & mobile service website built for quick local browsing.",
    overview:
      "Crafted a sharp, easy-to-navigate retail website highlighting devices, repair offerings, and store contact details.",
    tags: ["WordPress", "Retail", "Elementor"],
    liveUrl: "https://rolysmobiles.com.au/",
    accentHex: "#f59e0b",
  },
  {
    id: "1-heart-care",
    index: "10",
    title: "1 Heart Care Services",
    category: "Development",
    scope: "Website Development",
    market: "Australia",
    status: "Live Site",
    shortDescription:
      "Compassionate care services website focused on trust, readability, and accessible contact.",
    overview:
      "Structured a warm, readable website helping families and clients explore support services and reach care coordinators.",
    tags: ["WordPress", "Accessibility", "Web Design"],
    liveUrl: "https://1heartcare.com.au/",
    accentHex: "#fb7185",
  },
  {
    id: "beginnings-early-learners",
    index: "11",
    title: "Beginnings Early Learners",
    category: "Design",
    scope: "Website Design",
    market: "Australia",
    status: "Live Site",
    shortDescription:
      "Warm, parent-friendly website design showcasing early learning programs and enrollment tours.",
    overview:
      "Created an inviting layout highlighting curriculum, learning spaces, and straightforward enrollment inquiries for parents.",
    tags: ["Website Design", "UI/UX", "Responsive"],
    liveUrl: "https://beginningsearlylearners.com.au/",
    accentHex: "#34d399",
  },
  {
    id: "complete-care-support",
    index: "12",
    title: "Complete Care Support Services",
    category: "Development",
    scope: "Website Development",
    market: "Australia",
    status: "Live Site",
    shortDescription:
      "Dedicated support services web platform built for clarity, accessibility, and fast mobile navigation.",
    overview:
      "Developed a clean, responsive service website enabling visitors to review support options and contact the team smoothly.",
    tags: ["Website Development", "Responsive", "Accessibility"],
    liveUrl: "https://completecaresupportservices.au/",
    accentHex: "#60a5fa",
  },
];
