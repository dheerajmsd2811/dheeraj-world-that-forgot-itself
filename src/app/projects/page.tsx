import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { PROJECTS } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects — Dheeraj Kumar",
  description:
    "12 verified live web development, Shopify, WordPress, and UI/UX projects across UAE, India, and Australia.",
};

export default function ProjectsPage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 02 · World of Creation"
      title="Selected Live Projects"
      subtitle="All 12 verified live client websites delivered across UAE, India, and Australia."
    >
      <div className="info-grid">
        {PROJECTS.map((p) => (
          <article key={p.id} className="info-card" style={{ borderTop: `2px solid ${p.accentHex}` }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "rgba(244,241,234,0.58)" }}>
              <span>{p.index} · {p.category}</span>
              <span>{p.market}</span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 500 }}>
              <Link href={`/projects/${p.id}`} style={{ textDecoration: "none", color: "#fff" }}>
                {p.title}
              </Link>
            </h2>
            <p>{p.shortDescription}</p>
            <div className="chip-row">
              {p.tags.map((t) => (
                <span key={t} className="chip" style={{ fontSize: 11 }}>{t}</span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
              <Link href={`/projects/${p.id}`} className="link-btn mono">Details →</Link>
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="link-btn mono" style={{ color: "#ffab58" }}>
                Live Site <ExternalLink size={11} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </PortfolioSubpageShell>
  );
}
