import type { Metadata } from "next";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { EDUCATION } from "@/data/experience";

export const metadata: Metadata = {
  title: "Education — Dheeraj Kumar",
  description: "BSc UX Design & Development qualification.",
};

export default function EducationPage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 04 · World Without Gravity"
      title="Education & Learning"
      subtitle="Verified qualification details without invented dates, grades, or institutions."
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 740 }}>
        {EDUCATION.map((ed) => (
          <div key={ed.id} className="info-card" style={{ borderLeft: "3px solid #22d3ee" }}>
            <span className="mono" style={{ fontSize: 10, color: "#22d3ee" }}>VERIFIED DEGREE</span>
            <h2 style={{ fontSize: 22 }}>{ed.title}</h2>
            <p style={{ fontSize: 15, lineHeight: 1.7 }}>{ed.summary}</p>
            <p style={{ fontSize: 12.5, color: "rgba(244,241,234,0.48)" }}>Note: {ed.institution}.</p>
          </div>
        ))}
        <div className="info-card">
          <span className="mono" style={{ fontSize: 10, color: "#ffab58" }}>CERTIFICATIONS PLACEHOLDER</span>
          <p>
            No certifications or online courses are listed on the live portfolio yet. Verified entries can be appended in `src/data/experience.ts` at any time.
          </p>
        </div>
      </div>
    </PortfolioSubpageShell>
  );
}
