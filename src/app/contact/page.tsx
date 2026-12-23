import type { Metadata } from "next";
import { Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { PortfolioSubpageShell } from "@/components/layout/PortfolioSubpageShell";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { PROFILE } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact — Dheeraj Kumar",
  description: PROFILE.contact.availability,
};

export default function ContactPage() {
  return (
    <PortfolioSubpageShell
      eyebrow="Chapter 08 · The Reconstruction"
      title="Let's build something meaningful."
      subtitle={PROFILE.contact.availability}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 24 }}>
        <div className="info-card" style={{ padding: 24 }}>
          <ContactForm />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <a href={`mailto:${PROFILE.contact.email}`} className="info-card" style={{ textDecoration: "none" }}>
            <Mail size={16} color="#4cd9ec" />
            <h3>Email</h3>
            <p>{PROFILE.contact.email}</p>
          </a>
          <a href={`tel:${PROFILE.contact.phone.replace(/\s+/g, "")}`} className="info-card" style={{ textDecoration: "none" }}>
            <Phone size={16} color="#ffab58" />
            <h3>Phone</h3>
            <p>{PROFILE.contact.phone}</p>
          </a>
          <a href={PROFILE.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="info-card" style={{ textDecoration: "none" }}>
            <MapPin size={16} color="#9d72ff" />
            <h3>Location</h3>
            <p>{PROFILE.location} ({PROFILE.coordinates})</p>
          </a>
          <div className="chip-row">
            {PROFILE.contact.socials.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="chip clickable" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
                {s.label} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </PortfolioSubpageShell>
  );
}
