import type { Metadata } from "next";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { PROFILE } from "@/data/profile";
import { SKILL_CATEGORIES } from "@/data/skills";

export const metadata: Metadata = {
  title: "About — Dheeraj Kumar",
  description: PROFILE.tagline,
};

export default function AboutPage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 01 · Identity & Capabilities"
      title={`About ${PROFILE.name}`}
      subtitle={PROFILE.tagline}
    >
      <blockquote
        className="serif"
        style={{
          fontSize: 28,
          fontStyle: "italic",
          color: "#e2d4ff",
          borderLeft: "2px solid #9d72ff",
          paddingLeft: 20,
        }}
      >
        &ldquo;{PROFILE.philosophy}&rdquo;
      </blockquote>

      <div className="info-grid">
        {PROFILE.metrics.map((m) => (
          <div key={m.label} className="info-card">
            <span style={{ fontSize: 32, fontWeight: 600 }}>{m.value}</span>
            <span style={{ fontSize: 13, color: "rgba(244,241,234,0.65)" }}>{m.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 740 }}>
        {PROFILE.bioParagraphs.map((p, i) => (
          <p key={i} style={{ fontSize: 15.5, lineHeight: 1.75, color: "rgba(244,241,234,0.84)" }}>
            {p}
          </p>
        ))}
      </div>

      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 className="serif" style={{ fontSize: 32 }}>Verified Capabilities</h2>
        <div className="info-grid">
          {SKILL_CATEGORIES.map((cat) => (
            <div key={cat.id} className="info-card" style={{ borderTop: `2px solid ${cat.accentHex}` }}>
              <span className="mono" style={{ fontSize: 10, color: cat.accentHex }}>{cat.index}</span>
              <h3>{cat.title}</h3>
              <p>{cat.summary}</p>
              <div className="chip-row" style={{ marginTop: 6 }}>
                {cat.skills.map((s) => (
                  <span key={s} className="chip">{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </PortfolioSubpageShell>
  );
}
