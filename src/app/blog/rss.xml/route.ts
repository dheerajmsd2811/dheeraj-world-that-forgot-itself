import { ARTICLES } from "@/data/articles";
import { PROFILE } from "@/data/profile";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dheeraj-the-developer.vercel.app";

export function GET() {
  const items = ARTICLES.map(
    (a) => `
    <item>
      <title><![CDATA[${a.title}]]></title>
      <link>${SITE_URL}/blog/${a.slug}</link>
      <guid>${SITE_URL}/blog/${a.slug}</guid>
      <description><![CDATA[${a.excerpt}]]></description>
      <category>${a.category}</category>
    </item>`
  ).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${PROFILE.name} — Memory Vault</title>
    <link>${SITE_URL}/blog</link>
    <description>Articles and technical templates from ${PROFILE.name}</description>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
