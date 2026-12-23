import type { Metadata } from "next";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { EXPERIENCE, TESTIMONIALS } from "@/data/experience";

export const metadata: Metadata = {
  title: "Experience — Dheeraj Kumar",
  description:
    "Verified career timeline across Bova Technologies (KlipIt), Shopamarketing, Buzzzcraft, and Brandshark.",
};

export default function ExperiencePage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 03 · The Collapsed Timeline"
      title="Work Experience"
      subtitle="Verified roles audited directly from https://dheeraj-the-developer.vercel.app/."
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 780 }}>
        {EXPERIENCE.map((exp) => (
          <div key={exp.id} className="info-card" style={{ borderLeft: "3px solid #f5a524" }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <h2 style={{ fontSize: 22, fontWeight: 500 }}>{exp.company}</h2>
              <span className="mono" style={{ fontSize: 12, color: "#f5a524" }}>{exp.dates}</span>
            </div>
            <span style={{ fontSize: 14, color: "#4cd9ec" }}>{exp.role}</span>
            <p style={{ fontSize: 15, lineHeight: 1.7 }}>{exp.summary}</p>
          </div>
        ))}
      </div>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 className="serif" style={{ fontSize: 32 }}>Voices &amp; Collaboration</h2>
        <div className="info-grid">
          {TESTIMONIALS.map((t) => (
            <blockquote key={t.id} className="info-card">
              <p className="serif" style={{ fontSize: 19, fontStyle: "italic", color: "#fff", lineHeight: 1.48 }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <footer style={{ fontSize: 12.5, color: "#ec4899" }}>
                — {t.author}, {t.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </PortfolioSubpageShell>
  );
}
