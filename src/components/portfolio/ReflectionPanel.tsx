"use client";

import React from "react";
import { X, ArrowRight, CheckCircle2 } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SKILL_CATEGORIES } from "@/data/skills";
import { ReflectionFacetId } from "@/lib/engine/reflectionWorld";

export function ReflectionPanel({
  facetId,
  onClose,
  onJumpFacet,
  visitedFacets,
}: {
  facetId: ReflectionFacetId | null;
  onClose: () => void;
  onJumpFacet: (id: ReflectionFacetId) => void;
  visitedFacets: string[];
}) {
  if (!facetId) return null;

  if (facetId === "about") {
    return (
      <div
        className="panel-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="About Dheeraj Kumar"
        onClick={onClose}
      >
        <div className="side-panel" onClick={(e) => e.stopPropagation()}>
          <div className="panel-header">
            <div>
              <div className="panel-eyebrow mono">Reflection 00 · Identity</div>
              <h2 className="panel-title serif">{PROFILE.name}</h2>
              <p style={{ marginTop: 4, fontSize: 13, color: "rgba(244,241,234,0.68)" }}>
                {PROFILE.liveTitle} · {PROFILE.location}
              </p>
            </div>
            <button className="icon-close" onClick={onClose} aria-label="Close reflection">
              <X size={16} />
            </button>
          </div>

          <blockquote
            className="serif"
            style={{
              fontSize: 22,
              fontStyle: "italic",
              lineHeight: 1.35,
              color: "#e2d4ff",
              borderLeft: "2px solid #9d72ff",
              paddingLeft: 16,
            }}
          >
            &ldquo;{PROFILE.philosophy}&rdquo;
          </blockquote>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 10,
            }}
          >
            {PROFILE.metrics.map((m) => (
              <div key={m.label} className="info-card" style={{ padding: 12 }}>
                <span style={{ fontSize: 22, fontWeight: 600, color: "#fff" }}>
                  {m.value}
                </span>
                <span style={{ fontSize: 11, color: "rgba(244,241,234,0.58)" }}>
                  {m.label}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {PROFILE.bioParagraphs.map((p, i) => (
              <p
                key={i}
                style={{ fontSize: 14, lineHeight: 1.68, color: "rgba(244,241,234,0.82)" }}
              >
                {p}
              </p>
            ))}
          </div>

          <div className="info-card">
            <span className="mono" style={{ fontSize: 10, color: "#4cd9ec", letterSpacing: "0.14em" }}>
              VERIFIED COORDINATES &amp; PROFILE
            </span>
            <p>Based in {PROFILE.location} ({PROFILE.coordinates})</p>
            <p>Born: {PROFILE.born}</p>
            <p>Markets served: {PROFILE.markets}</p>
            <p>Education: {PROFILE.educationShort}</p>
          </div>

          <div>
            <div className="mono" style={{ fontSize: 10, letterSpacing: "0.16em", color: "rgba(244,241,234,0.5)", marginBottom: 10 }}>
              CONNECTED SKILL MIRRORS
            </div>
            <div className="chip-row">
              {SKILL_CATEGORIES.map((s) => (
                <button
                  key={s.id}
                  className="chip clickable"
                  onClick={() => onJumpFacet(s.id)}
                >
                  {s.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <button className="story-cta violet" style={{ alignSelf: "flex-start" }} onClick={onClose}>
            Return to Mirror Landscape <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  const skill = SKILL_CATEGORIES.find((c) => c.id === facetId);
  if (!skill) return null;

  return (
    <div
      className="panel-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={skill.title}
      onClick={onClose}
    >
      <div className="side-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <div
              className="panel-eyebrow mono"
              style={{ color: skill.accentHex }}
            >
              Reflection {skill.index} · {skill.microSceneLabel}
            </div>
            <h2 className="panel-title serif">{skill.title}</h2>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Close skill reflection">
            <X size={16} />
          </button>
        </div>

        <p style={{ fontSize: 15, lineHeight: 1.68, color: "rgba(244,241,234,0.86)" }}>
          {skill.summary}
        </p>

        <div>
          <div className="mono" style={{ fontSize: 10, letterSpacing: "0.16em", color: "rgba(244,241,234,0.5)", marginBottom: 10 }}>
            VERIFIED CAPABILITIES
          </div>
          <div className="chip-row">
            {skill.skills.map((item) => (
              <span
                key={item}
                className="chip"
                style={{ borderColor: `${skill.accentHex}55` }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="info-card">
          <div className="mono" style={{ fontSize: 10, letterSpacing: "0.16em", color: skill.accentHex }}>
            TYPICAL DELIVERABLES
          </div>
          {skill.deliverables.map((d) => (
            <div key={d} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13.5, color: "rgba(244,241,234,0.84)" }}>
              <CheckCircle2 size={14} color={skill.accentHex} />
              <span>{d}</span>
            </div>
          ))}
        </div>

        <div>
          <div className="mono" style={{ fontSize: 10, letterSpacing: "0.16em", color: "rgba(244,241,234,0.5)", marginBottom: 10 }}>
            ILLUMINATED ADJACENT MIRRORS
          </div>
          <div className="chip-row">
            <button className="chip clickable" onClick={() => onJumpFacet("about")}>
              Identity · About
            </button>
            {skill.relatedIds.map((rid) => {
              const rel = SKILL_CATEGORIES.find((x) => x.id === rid);
              if (!rel) return null;
              const seen = visitedFacets.includes(rel.id);
              return (
                <button
                  key={rel.id}
                  className="chip clickable"
                  onClick={() => onJumpFacet(rel.id)}
                >
                  {rel.shortTitle} {seen ? "✓" : ""}
                </button>
              );
            })}
          </div>
        </div>

        <button className="story-cta" style={{ alignSelf: "flex-start" }} onClick={onClose}>
          Return to Mirror Landscape <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
