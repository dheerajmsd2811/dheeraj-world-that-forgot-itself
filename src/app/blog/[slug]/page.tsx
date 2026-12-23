import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { ArticleReaderClient } from "@/components/blog/ArticleReaderClient";
import { ARTICLES } from "@/data/articles";
import { PROFILE } from "@/data/profile";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: `${article.title} — ${PROFILE.name}`,
    description: article.excerpt,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    author: { "@type": "Person", name: PROFILE.name },
    genre: article.category,
  };

  return (
    <PortfolioSubpageShell
      eyebrow={`${article.category} · ${article.date} · ${article.readingTime}`}
      title={article.title}
      subtitle={article.excerpt}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <ArticleReaderClient article={article} />

      <section style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 className="serif" style={{ fontSize: 28 }}>Related Templates</h2>
        <div className="info-grid">
          {related.map((r) => (
            <div key={r.slug} className="info-card">
              <span className="mono" style={{ fontSize: 10, color: r.accentHex }}>{r.category}</span>
              <h4>
                <Link href={`/blog/${r.slug}`} style={{ color: "#fff", textDecoration: "none" }}>
                  {r.title}
                </Link>
              </h4>
              <p>{r.excerpt}</p>
            </div>
          ))}
        </div>
      </section>
    </PortfolioSubpageShell>
  );
}
