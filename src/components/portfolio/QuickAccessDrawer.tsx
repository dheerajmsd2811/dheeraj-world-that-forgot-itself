"use client";

import React, { useState } from "react";
import { X, ExternalLink, Mail, Phone, MapPin } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SKILL_CATEGORIES } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { EXPERIENCE, EDUCATION, TESTIMONIALS } from "@/data/experience";

type TabId =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "voices"
  | "contact";

export function QuickAccessDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabId>("about");
  const [projFilter, setProjFilter] = useState<string>("All");

  if (!open) return null;

  const filteredProjects =
    projFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === projFilter);

  return (
    <div
      className="panel-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Access Portfolio"
      onClick={onClose}
    >
      <div
        className="side-panel drawer-wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow mono">
              Quick Access · Verified Portfolio Data
            </div>
            <h2 className="panel-title serif">
              {PROFILE.name} — {PROFILE.liveTitle}
            </h2>
          </div>
          <button
            className="icon-close"
            aria-label="Close Quick Access"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="qa-tabs" role="tablist">
          {(
            [
              ["about", "About"],
              ["skills", "Skills"],
              ["projects", `Projects (${PROJECTS.length})`],
              ["experience", `Experience (${EXPERIENCE.length})`],
              ["education", "Education"],
              ["voices", `Voices (${TESTIMONIALS.length})`],
              ["contact", "Contact"],
            ] as [TabId, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={`qa-tab ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "about" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <p className="serif" style={{ fontSize: 22, fontStyle: "italic", color: "#e8ddff" }}>
              &ldquo;{PROFILE.philosophy}&rdquo;
            </p>
            <div className="info-grid">
              {PROFILE.metrics.map((m) => (
                <div key={m.label} className="info-card">
                  <span style={{ fontSize: 28, fontWeight: 600 }}>{m.value}</span>
                  <span style={{ fontSize: 12, color: "rgba(244,241,234,0.62)" }}>
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
            {PROFILE.bioParagraphs.map((p, i) => (
              <p key={i} style={{ fontSize: 14.5, lineHeight: 1.7, color: "rgba(244,241,234,0.82)" }}>
                {p}
              </p>
            ))}
          </div>
        )}

        {tab === "skills" && (
          <div className="info-grid">
            {SKILL_CATEGORIES.map((cat) => (
              <div key={cat.id} className="info-card">
                <span className="mono" style={{ fontSize: 10, color: cat.accentHex }}>
                  {cat.index} · VERIFIED
                </span>
                <h4>{cat.title}</h4>
                <p>{cat.summary}</p>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {cat.skills.map((s) => (
                    <span key={s} className="chip" style={{ fontSize: 11 }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "projects" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="chip-row">
              {["All", "Shopify", "Development", "UI/UX & Dev", "Design"].map((c) => (
                <button
                  key={c}
                  className={`chip clickable ${projFilter === c ? "active" : ""}`}
                  style={{
                    borderColor: projFilter === c ? "#4cd9ec" : undefined,
                  }}
                  onClick={() => setProjFilter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="info-grid">
              {filteredProjects.map((p) => (
                <div
                  key={p.id}
                  className="info-card"
                  style={{ borderTop: `2px solid ${p.accentHex}` }}
                >
                  <div
                    className="mono"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 10,
                      color: "rgba(244,241,234,0.56)",
                    }}
                  >
                    <span>{p.index} · {p.category}</span>
                    <span>{p.market}</span>
                  </div>
                  <h4>{p.title}</h4>
                  <p>{p.overview}</p>
                  <div className="chip-row">
                    {p.tags.map((t) => (
                      <span key={t} className="chip" style={{ fontSize: 10.5, padding: "4px 9px" }}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-btn mono"
                    style={{ marginTop: 6 }}
                  >
                    Visit Live Site <ExternalLink size={12} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "experience" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {EXPERIENCE.map((exp) => (
              <div key={exp.id} className="info-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <h4>{exp.company}</h4>
                  <span className="mono" style={{ fontSize: 11, color: "#ffab58" }}>
                    {exp.dates}
                  </span>
                </div>
                <span style={{ fontSize: 13, color: "#4cd9ec" }}>{exp.role}</span>
                <p>{exp.summary}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "education" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {EDUCATION.map((ed) => (
              <div key={ed.id} className="info-card">
                <span className="mono" style={{ fontSize: 10, color: "#4cd9ec" }}>
                  VERIFIED DEGREE
                </span>
                <h4>{ed.title}</h4>
                <p>{ed.summary}</p>
                <p style={{ fontSize: 12, color: "rgba(244,241,234,0.48)" }}>
                  Note: {ed.institution}.
                </p>
              </div>
            ))}
            <div className="info-card">
              <span className="mono" style={{ fontSize: 10, color: "#ffab58" }}>
                CERTIFICATIONS &amp; BLOG STATUS
              </span>
              <p>
                No certifications or blog articles are published on the current live portfolio. Editable placeholders are ready for Stage 7 (Chapter 04 &amp; Chapter 06) once supplied.
              </p>
            </div>
          </div>
        )}

        {tab === "voices" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="info-card">
                <p className="serif" style={{ fontSize: 19, fontStyle: "italic", color: "#f6f2ea", lineHeight: 1.45 }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div style={{ fontSize: 12, color: "#4cd9ec", marginTop: 4 }}>
                  — {t.author}, <span style={{ color: "rgba(244,241,234,0.62)" }}>{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "contact" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="info-card">
              <h4>Let&apos;s build something meaningful.</h4>
              <p>{PROFILE.contact.availability}</p>
            </div>
            <div className="info-grid">
              <a href={`mailto:${PROFILE.contact.email}`} className="info-card" style={{ textDecoration: "none" }}>
                <Mail size={16} color="#4cd9ec" />
                <h4>Email</h4>
                <p>{PROFILE.contact.email}</p>
              </a>
              <a href={`tel:${PROFILE.contact.phone.replace(/\s+/g, "")}`} className="info-card" style={{ textDecoration: "none" }}>
                <Phone size={16} color="#ffab58" />
                <h4>Phone</h4>
                <p>{PROFILE.contact.phone}</p>
              </a>
              <a href={PROFILE.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="info-card" style={{ textDecoration: "none" }}>
                <MapPin size={16} color="#9d72ff" />
                <h4>Location</h4>
                <p>{PROFILE.location}</p>
              </a>
            </div>
            <div className="chip-row">
              {PROFILE.contact.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chip clickable"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}
                >
                  {s.label} <ExternalLink size={11} />
                </a>
              ))}
            </div>
            <p style={{ fontSize: 12, color: "rgba(244,241,234,0.5)" }}>
              Full interactive contact doorway &amp; server-backed `/api/contact` form with spam protection arrive in Chapter 08 (The Reconstruction) after Milestone 1 review.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
