import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PROFILE } from "@/data/profile";

export function PortfolioSubpageShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        overflowY: "auto",
        background:
          "radial-gradient(ellipse at top, rgba(60, 42, 110, 0.28), #060912 52%)",
        color: "#f4f1ea",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(6, 9, 18, 0.84)",
          backdropFilter: "blur(14px)",
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/"
            className="mono"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#ffab58",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={13} /> Enter 3D Universe
          </Link>
          <nav
            aria-label="Portfolio sections"
            style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 13 }}
          >
            {[
              ["/about", "About"],
              ["/projects", "Projects"],
              ["/experience", "Experience"],
              ["/education", "Education"],
              ["/blog", "Blog"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                style={{
                  color: "rgba(244,241,234,0.78)",
                  textDecoration: "none",
                }}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "56px 24px 96px",
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span
            className="mono"
            style={{
              fontSize: 11,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#4cd9ec",
            }}
          >
            {eyebrow}
          </span>
          <h1
            className="serif"
            style={{ fontSize: "clamp(2.2rem, 5vw, 3.8rem)", lineHeight: 1.08 }}
          >
            {title}
          </h1>
          <p
            style={{
              maxWidth: 680,
              fontSize: 16,
              lineHeight: 1.68,
              color: "rgba(244,241,234,0.72)",
            }}
          >
            {subtitle}
          </p>
        </section>

        {children}

        <footer
          style={{
            marginTop: 48,
            paddingTop: 24,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12,
            color: "rgba(244,241,234,0.5)",
          }}
        >
          <span>
            © 2026 {PROFILE.name} · {PROFILE.location}
          </span>
          <Link href="/" style={{ color: "#9d72ff", textDecoration: "none" }}>
            Return to The World That Forgot Itself →
          </Link>
        </footer>
      </main>
    </div>
  );
}
