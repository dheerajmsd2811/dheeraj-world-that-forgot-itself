"use client";

import React, { useEffect, useState } from "react";
import { Share2, Check } from "lucide-react";
import { ArticleItem } from "@/data/articles";

export function ArticleReaderClient({ article }: { article: ArticleItem }) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const scroller = document.querySelector("[data-article-scroll]")?.closest("div[style*='overflow-y']") ?? window;
    const onScroll = () => {
      if (scroller === window) {
        const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setProgress(Math.min(100, (window.scrollY / total) * 100));
      } else {
        const el = scroller as HTMLElement;
        const total = Math.max(1, el.scrollHeight - el.clientHeight);
        setProgress(Math.min(100, (el.scrollTop / total) * 100));
      }
    };
    scroller.addEventListener("scroll", onScroll);
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div data-article-scroll style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Reading Progress Bar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          zIndex: 50,
          background: "rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            background: article.accentHex,
            transition: "width 0.1s linear",
          }}
        />
      </div>

      {/* Table of Contents + Share */}
      <div
        className="info-card"
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12 }}>
          <span className="mono" style={{ color: "rgba(244,241,234,0.48)" }}>TOC:</span>
          {article.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} style={{ color: "#4cd9ec", textDecoration: "none" }}>
              {s.heading}
            </a>
          ))}
        </div>
        <button className="hud-btn" onClick={() => void handleShare()}>
          {copied ? <><Check size={12} /> Link Copied</> : <><Share2 size={12} /> Share</>}
        </button>
      </div>

      {/* Sections with Code Syntax Styling */}
      {article.sections.map((sec) => (
        <section key={sec.id} id={sec.id} style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 740 }}>
          <h2 className="serif" style={{ fontSize: 30 }}>{sec.heading}</h2>
          {sec.body.map((p, i) => (
            <p key={i} style={{ fontSize: 15.5, lineHeight: 1.75, color: "rgba(244,241,234,0.86)" }}>
              {p}
            </p>
          ))}
          {sec.code && (
            <pre
              className="mono"
              style={{
                padding: 18,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.12)",
                background: "#0a0f1c",
                color: "#9ae8ff",
                fontSize: 13,
                lineHeight: 1.65,
                overflowX: "auto",
              }}
            >
              <div style={{ fontSize: 10, color: "#ffab58", marginBottom: 8, textTransform: "uppercase" }}>
                {sec.code.lang}
              </div>
              <code>{sec.code.snippet}</code>
            </pre>
          )}
        </section>
      ))}
    </div>
  );
}
