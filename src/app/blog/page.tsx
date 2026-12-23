import type { Metadata } from "next";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { BlogListingClient } from "@/components/blog/BlogListingClient";

export const metadata: Metadata = {
  title: "Blog & Memory Vault — Dheeraj Kumar",
  description:
    "Memory Vault blog architecture with search, categories, tags, reading progress, RSS feed, and draft templates ready for published writing.",
};

export default function BlogPage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 06 · The Memory Vault"
      title="Blog & Technical Notes"
      subtitle="Full blog infrastructure ready for published articles — currently populated strictly with clearly labelled draft templates."
    >
      <BlogListingClient />
    </PortfolioSubpageShell>
  );
}
