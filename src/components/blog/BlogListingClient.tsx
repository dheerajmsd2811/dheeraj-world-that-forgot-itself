"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Rss } from "lucide-react";
import { ARTICLES } from "@/data/articles";

export function BlogListingClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tag, setTag] = useState("All");
  const [page, setPage] = useState(1);
  const perPage = 6;

  const allCategories = ["All", "Shopify", "UI/UX", "WordPress", "Architecture"];
  const allTags = useMemo(
    () => ["All", ...Array.from(new Set(ARTICLES.flatMap((a) => a.tags)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      if (category !== "All" && a.category !== category) return false;
      if (tag !== "All" && !a.tags.includes(tag)) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category, tag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const featured = ARTICLES.find((a) => a.featured);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div
        className="info-card"
        style={{
          borderLeft: "3px solid #22c55e",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <p style={{ fontSize: 13.5, maxWidth: 680 }}>
          No articles were published on the live portfolio yet. These entries are clearly labelled{" "}
          <strong>draft templates</strong> demonstrating search, filters, tags, pagination, reading progress, TOC, syntax highlighting, Article schema, and RSS.
        </p>
        <a href="/blog/rss.xml" className="link-btn mono" style={{ color: "#22c55e" }}>
          <Rss size={13} /> RSS Feed
        </a>
      </div>

      {featured && (
        <article
          className="info-card"
          style={{
            borderTop: `2px solid ${featured.accentHex}`,
            padding: 24,
          }}
        >
          <span className="mono" style={{ fontSize: 10, color: featured.accentHex, letterSpacing: "0.18em" }}>
            FEATURED TEMPLATE · {featured.category}
          </span>
          <h2 className="serif" style={{ fontSize: 30 }}>
            <Link href={`/blog/${featured.slug}`} style={{ color: "#fff", textDecoration: "none" }}>
              {featured.title}
            </Link>
          </h2>
          <p>{featured.excerpt}</p>
          <Link href={`/blog/${featured.slug}`} className="link-btn mono">
            Open Template →
          </Link>
        </article>
      )}

      {/* Search & Filters */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ position: "relative", maxWidth: 420 }}>
          <Search size={14} style={{ position: "absolute", left: 14, top: 13, color: "rgba(244,241,234,0.45)" }} />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search articles or tags..."
            aria-label="Search articles"
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.04)",
              fontSize: 13.5,
            }}
          />
        </div>
        <div className="chip-row">
          {allCategories.map((c) => (
            <button
              key={c}
              className="chip clickable"
              style={{ borderColor: category === c ? "#22c55e" : undefined }}
              onClick={() => { setCategory(c); setPage(1); }}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="chip-row">
          {allTags.map((t) => (
            <button
              key={t}
              className="chip clickable"
              style={{
                fontSize: 11,
                borderColor: tag === t ? "#4cd9ec" : undefined,
              }}
              onClick={() => { setTag(t); setPage(1); }}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>

      {/* Article Cards */}
      <div className="info-grid">
        {paged.map((a) => (
          <article key={a.slug} className="info-card" style={{ borderTop: `2px solid ${a.accentHex}` }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "rgba(244,241,234,0.55)" }}>
              <span>{a.category}</span>
              <span>{a.date}</span>
            </div>
            <h3 style={{ fontSize: 19, fontWeight: 500 }}>
              <Link href={`/blog/${a.slug}`} style={{ color: "#fff", textDecoration: "none" }}>
                {a.title}
              </Link>
            </h3>
            <p>{a.excerpt}</p>
            <div className="chip-row">
              {a.tags.map((t) => <span key={t} className="chip" style={{ fontSize: 10.5 }}>{t}</span>)}
            </div>
            <Link href={`/blog/${a.slug}`} className="link-btn mono" style={{ marginTop: 4 }}>
              Read Template →
            </Link>
          </article>
        ))}
        {paged.length === 0 && (
          <p style={{ color: "rgba(244,241,234,0.6)" }}>No templates match your filter.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="hud-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span className="mono" style={{ fontSize: 11 }}>Page {page} / {totalPages}</span>
          <button className="hud-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
