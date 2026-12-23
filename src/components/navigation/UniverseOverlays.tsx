"use client";

import React from "react";
import { X, Compass, CheckCircle2, Sparkles, RotateCcw } from "lucide-react";
import { CHAPTERS, FRAGMENTS } from "@/data/story";
import { StoryState } from "@/lib/story/storyState";

export function RealityMapModal({
  open,
  onClose,
  storyState,
  onJumpChapter,
  onRestart,
}: {
  open: boolean;
  onClose: () => void;
  storyState: StoryState;
  onJumpChapter: (chapter: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8) => void;
  onRestart: () => void;
}) {
  if (!open) return null;

  const isChapterRestored = (id: number) => {
    const r = storyState.worldRestoration;
    return (
      (id === 1 && r.reflectionWorld) ||
      (id === 2 && r.creationWorld) ||
      (id === 3 && r.timelineWorld) ||
      (id === 4 && r.knowledgeWorld) ||
      (id === 5 && r.silentWorld) ||
      (id === 6 && r.memoryVault) ||
      (id === 7 && r.finalReality) ||
      (id === 8 && storyState.storyCompleted)
    );
  };

  return (
    <div
      className="modal-center-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="The Reality Map"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow mono">Universe Navigation</div>
            <h2 className="panel-title serif">The Reality Map</h2>
          </div>
          <button
            className="icon-close"
            aria-label="Close Reality Map"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Orbital SVG Constellation Map */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 220,
            minHeight: 220,
            flexShrink: 0,
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.09)",
            background:
              "radial-gradient(circle at 50% 50%, rgba(125,77,255,0.16), rgba(4,6,14,0.92))",
            overflow: "hidden",
          }}
        >
          <svg viewBox="0 0 800 220" width="100%" height="100%">
            {/* Path linking all 9 chapters — computed from identical node coordinates */}
            <polyline
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              points={CHAPTERS.map((_, idx) => `${70 + idx * 82.5},${idx % 2 === 0 ? 132 : 84}`).join(" ")}
            />
            {storyState.currentChapter >= 1 && (
              <line
                x1={70}
                y1={132}
                x2={70 + 82.5}
                y2={84}
                stroke="#9d72ff"
                strokeWidth="2.2"
                opacity={0.95}
              />
            )}
            {CHAPTERS.map((ch, idx) => {
              const x = 70 + idx * 82.5;
              const y = idx % 2 === 0 ? 132 : 84;
              const isCurrent = storyState.currentChapter === ch.id;
              const isRestored = isChapterRestored(ch.id);
              return (
                <g
                  key={ch.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    onJumpChapter(ch.id as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8);
                    onClose();
                  }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isCurrent ? 15 : 10}
                    fill={
                      isRestored
                        ? ch.accentHex
                        : ch.implemented
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(255,255,255,0.04)"
                    }
                    stroke={ch.implemented ? ch.accentHex : "rgba(255,255,255,0.22)"}
                    strokeWidth={isCurrent ? 2.5 : 1.5}
                  />
                  <text
                    x={x}
                    y={y + (idx % 2 === 0 ? 30 : -20)}
                    fill={ch.implemented ? "#f4f1ea" : "rgba(244,241,234,0.38)"}
                    fontSize="10"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    {ch.code}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="info-grid">
          {CHAPTERS.map((ch) => {
            const isCurrent = storyState.currentChapter === ch.id;
            const isRestored = isChapterRestored(ch.id);
            return (
              <div
                key={ch.id}
                className="info-card"
                style={{
                  borderColor: isCurrent
                    ? ch.accentHex
                    : "rgba(255,255,255,0.14)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: 10,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                  }}
                  className="mono"
                >
                  <span style={{ color: ch.accentHex }}>{ch.code}</span>
                  <span style={{ color: "rgba(255,255,255,0.52)" }}>
                    {isRestored ? (
                      <span style={{ display: "inline-flex", gap: 4, alignItems: "center", color: "#c4a6ff" }}>
                        <CheckCircle2 size={11} /> Restored
                      </span>
                    ) : isCurrent ? (
                      "Current"
                    ) : (
                      "Enterable"
                    )}
                  </span>
                </div>
                <h4>{ch.title}</h4>
                <p>{ch.portfolioFocus}</p>
                <button
                  className="link-btn mono"
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    whiteSpace: "nowrap",
                    alignSelf: "flex-start",
                  }}
                  onClick={() => {
                    onJumpChapter(ch.id as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8);
                    onClose();
                  }}
                >
                  <Compass size={12} /> Travel to {ch.code}
                </button>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 12,
            borderTop: "1px solid rgba(255,255,255,0.08)",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 12, color: "rgba(244,241,234,0.52)" }}>
            All 9 interconnected chapters active. Travel freely without losing story progress.
          </span>
          <button
            className="hud-btn"
            onClick={() => {
              if (window.confirm("Restart the experience from Reality Zero and clear saved progress?")) {
                onRestart();
                onClose();
              }
            }}
          >
            <RotateCcw size={13} /> Restart Experience
          </button>
        </div>
      </div>
    </div>
  );
}

export function FragmentInventoryModal({
  open,
  onClose,
  storyState,
}: {
  open: boolean;
  onClose: () => void;
  storyState: StoryState;
}) {
  if (!open) return null;

  return (
    <div
      className="modal-center-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Fragment Inventory"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow mono">
              {storyState.collectedFragments.length} / 7 Recovered
            </div>
            <h2 className="panel-title serif">Fragment Inventory</h2>
          </div>
          <button
            className="icon-close"
            aria-label="Close Fragment Inventory"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="info-grid">
          {FRAGMENTS.map((frag) => {
            const collected = storyState.collectedFragments.includes(frag.id);
            return (
              <div
                key={frag.id}
                className="info-card"
                style={{
                  borderColor: collected
                    ? frag.color
                    : "rgba(255,255,255,0.09)",
                  background: collected
                    ? `${frag.color}18`
                    : "rgba(255,255,255,0.02)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      transform: "rotate(45deg)",
                      display: "inline-block",
                      background: collected ? frag.color : "transparent",
                      border: `1.5px solid ${frag.color}`,
                      boxShadow: collected ? `0 0 14px ${frag.color}` : "none",
                    }}
                  />
                  <span
                    className="mono"
                    style={{
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: frag.color,
                    }}
                  >
                    {frag.meaning}
                  </span>
                </div>
                <h4>{frag.name}</h4>
                <p>
                  {frag.worldName} ·{" "}
                  {collected
                    ? "Recovered & integrated into world state."
                    : frag.implementedInMilestone
                      ? "Awaiting assembly in Chapter 01."
                      : "Pending upcoming chapter build."}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ObserverLogModal({
  open,
  onClose,
  storyState,
}: {
  open: boolean;
  onClose: () => void;
  storyState: StoryState;
}) {
  if (!open) return null;

  return (
    <div
      className="modal-center-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Observer Transmissions"
      onClick={onClose}
    >
      <div className="modal-card" style={{ width: "min(620px, 95vw)" }} onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow mono">Intercepted Signals</div>
            <h2 className="panel-title serif">The Observer Log</h2>
          </div>
          <button
            className="icon-close"
            aria-label="Close Observer Log"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {storyState.observerMessages.length === 0 ? (
          <p style={{ color: "rgba(244,241,234,0.62)", fontSize: 14, lineHeight: 1.6 }}>
            No transmissions recorded yet. Awaken inside Reality Zero to intercept the first anomaly.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {storyState.observerMessages.map((msg) => (
              <div key={msg.id} className="info-card">
                <span
                  className="mono"
                  style={{ fontSize: 10, color: "#4cd9ec", letterSpacing: "0.14em" }}
                >
                  CH.0{msg.chapter} · {msg.scene.toUpperCase()}
                </span>
                <p
                  className="serif"
                  style={{ fontSize: 20, color: "#f8f4ec", lineHeight: 1.35 }}
                >
                  &ldquo;{msg.text}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "rgba(244,241,234,0.52)" }}>
          <Sparkles size={13} color="#9d72ff" />
          The Observer&apos;s Guide FAQ assistant connects to verified portfolio data inside Quick Access.
        </div>
      </div>
    </div>
  );
}
