import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, ArrowLeft } from "lucide-react";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { PROJECTS } from "@/data/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} — Dheeraj Kumar`,
    description: project.overview,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) notFound();

  return (
    <PortfolioSubpageShell
      eyebrow={`${project.index} · ${project.category} · ${project.market}`}
      title={project.title}
      subtitle={project.scope}
    >
      <div className="info-card" style={{ borderTop: `3px solid ${project.accentHex}`, maxWidth: 740, gap: 16 }}>
        <p style={{ fontSize: 16, lineHeight: 1.75, color: "rgba(244,241,234,0.88)" }}>
          {project.overview}
        </p>
        <div className="chip-row">
          {project.tags.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="story-cta"
            style={{ borderColor: project.accentHex, textDecoration: "none" }}
          >
            Visit Live Site <ExternalLink size={14} />
          </a>
          <Link href="/projects" className="hud-btn" style={{ textDecoration: "none" }}>
            <ArrowLeft size={13} /> All Projects
          </Link>
        </div>
      </div>
    </PortfolioSubpageShell>
  );
}
