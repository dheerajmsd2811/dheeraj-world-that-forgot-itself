export interface ArticleSection {
  id: string;
  heading: string;
  body: string[];
  code?: { lang: string; snippet: string };
}

export interface ArticleItem {
  slug: string;
  title: string;
  excerpt: string;
  category: "Architecture" | "Shopify" | "WordPress" | "UI/UX";
  tags: string[];
  date: string;
  readingTime: string;
  featured: boolean;
  isDraftTemplate: boolean;
  accentHex: string;
  sections: ArticleSection[];
}

/**
 * NOTE: No published blog articles existed on https://dheeraj-the-developer.vercel.app/.
 * These entries are clearly labelled DRAFT ARCHITECTURE TEMPLATES so the complete
 * blog, search, category, TOC, reading progress, syntax highlight, and RSS systems
 * are ready for Dheeraj's real published writing without inventing fake authored claims.
 */
export const ARTICLES: ArticleItem[] = [
  {
    slug: "template-structured-shopify-themes",
    title: "[Draft Template] Structuring Multi-Language Shopify Storefronts",
    excerpt:
      "Placeholder technical note template demonstrating article layout, table of contents, reading progress, and syntax-highlighted Liquid patterns. Replace with a published post.",
    category: "Shopify",
    tags: ["Shopify", "Multi-Language", "Architecture"],
    date: "Draft Template",
    readingTime: "3 min template",
    featured: true,
    isDraftTemplate: true,
    accentHex: "#ff8c5a",
    sections: [
      {
        id: "overview",
        heading: "Template Overview",
        body: [
          "This entry is a clearly labelled draft template built to demonstrate the Memory Vault blog architecture, SEO Article schema, RSS feed generation, and syntax-highlighted code blocks.",
          "Replace this copy in src/data/articles.ts with your own published write-up before launch.",
        ],
      },
      {
        id: "structure",
        heading: "Sample Code Block Formatting",
        body: [
          "Below is an illustrative template snippet showing how code blocks render inside article pages:",
        ],
        code: {
          lang: "liquid",
          snippet: `{%- assign dir = 'ltr' -%}\n{%- if request.locale.iso_code == 'ar' -%}\n  {%- assign dir = 'rtl' -%}\n{%- endif -%}\n<html lang="{{ request.locale.iso_code }}" dir="{{ dir }}">`,
        },
      },
    ],
  },
  {
    slug: "template-responsive-css-hierarchy",
    title: "[Draft Template] Fluid Layout Systems & Visual Hierarchy",
    excerpt:
      "Placeholder article template showcasing tag filtering, related articles, and clean editorial typography. Ready to swap with real writing.",
    category: "UI/UX",
    tags: ["CSS3", "Responsive", "UI/UX"],
    date: "Draft Template",
    readingTime: "3 min template",
    featured: false,
    isDraftTemplate: true,
    accentHex: "#22c55e",
    sections: [
      {
        id: "principles",
        heading: "Placeholder Section",
        body: [
          "This draft template exists purely to verify blog navigation, search, pagination, and Memory Vault 3D article discovery. No fictional writing is attributed to Dheeraj Kumar as a published post.",
        ],
      },
      {
        id: "clamp-sample",
        heading: "Sample Typography Token",
        body: [
          "Fluid CSS scale helper demonstrating styled code display:",
        ],
        code: {
          lang: "css",
          snippet: `:root {\n  --type-display: clamp(2rem, 4.4vw, 3.8rem);\n  --type-body: clamp(0.95rem, 1.05vw, 1.06rem);\n}`,
        },
      },
    ],
  },
  {
    slug: "template-wordpress-handover-checklist",
    title: "[Draft Template] Clean WordPress & Elementor CMS Handover",
    excerpt:
      "Placeholder template covering CMS maintainability, on-page SEO checks, and speed optimization workflows.",
    category: "WordPress",
    tags: ["WordPress", "Elementor", "SEO"],
    date: "Draft Template",
    readingTime: "2 min template",
    featured: false,
    isDraftTemplate: true,
    accentHex: "#38bdf8",
    sections: [
      {
        id: "checklist",
        heading: "Placeholder Handover Checklist",
        body: [
          "Replace with your real agency workflow notes, backup policy, and Elementor editor guide once ready to publish.",
        ],
      },
    ],
  },
];
