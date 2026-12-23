"use client";

import React, { useState } from "react";
import { X, Send, Sparkles } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SKILL_CATEGORIES } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { EXPERIENCE, EDUCATION, TESTIMONIALS } from "@/data/experience";

interface ChatMsg {
  role: "guide" | "user";
  text: string;
}

function answerFromVerifiedData(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("who") || s.includes("about") || s.includes("dheeraj") || s.includes("location")) {
    return `${PROFILE.name} is a ${PROFILE.liveTitle} based in ${PROFILE.location} (${PROFILE.coordinates}) with 5+ years of experience and 100+ live client websites across ${PROFILE.markets}. Philosophy: "${PROFILE.philosophy}"`;
  }
  if (s.includes("skill") || s.includes("tech") || s.includes("shopify") || s.includes("wordpress") || s.includes("stack")) {
    return `Verified capability areas:\n` + SKILL_CATEGORIES.map((c) => `• ${c.title}: ${c.skills.join(", ")}`).join("\n");
  }
  if (s.includes("project") || s.includes("work") || s.includes("portfolio") || s.includes("client")) {
    return `12 verified live projects across UAE, India, and Australia:\n` + PROJECTS.map((p) => `• ${p.title} (${p.category}, ${p.market}) — ${p.liveUrl}`).join("\n");
  }
  if (s.includes("experience") || s.includes("job") || s.includes("company") || s.includes("career")) {
    return `Verified work history:\n` + EXPERIENCE.map((e) => `• ${e.company} — ${e.role} (${e.dates})`).join("\n");
  }
  if (s.includes("education") || s.includes("degree") || s.includes("cert")) {
    return `Verified degree: ${EDUCATION[0].title}. ${EDUCATION[0].summary} (University name, dates, and certifications are not listed on the live portfolio.)`;
  }
  if (s.includes("testimonial") || s.includes("review") || s.includes("feedback")) {
    return `Verified testimonials:\n` + TESTIMONIALS.map((t) => `• ${t.author} (${t.role}): "${t.quote}"`).join("\n");
  }
  if (s.includes("contact") || s.includes("email") || s.includes("hire") || s.includes("phone") || s.includes("freelance")) {
    return `Email: ${PROFILE.contact.email}\nPhone: ${PROFILE.contact.phone}\nLinkedIn: ${PROFILE.contact.socials[0].url}\n${PROFILE.contact.availability}`;
  }
  return `I only answer using verified data from https://dheeraj-the-developer.vercel.app/. Try asking about Dheeraj's bio, skills, projects, experience, education, testimonials, or contact details.`;
}

const SUGGESTIONS = [
  "Who is Dheeraj?",
  "What are his skills?",
  "Show all projects",
  "Work experience",
  "Education",
  "How to contact?",
];

export function ObserversGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "guide",
      text: "Welcome, traveller. I am The Observer's Guide — a verified portfolio FAQ assistant grounded strictly in Dheeraj Kumar's live portfolio records (no AI API keys, no invented claims).",
    },
  ]);

  if (!open) return null;

  const submit = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: clean },
      { role: "guide", text: answerFromVerifiedData(clean) },
    ]);
    setInput("");
  };

  return (
    <div
      className="modal-center-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="The Observer's Guide FAQ Assistant"
      onClick={onClose}
    >
      <div
        className="modal-card"
        style={{ width: "min(620px, 95vw)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <div className="panel-eyebrow mono" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={11} /> Verified Portfolio FAQ Assistant
            </div>
            <h2 className="panel-title serif">The Observer&apos;s Guide</h2>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Close Observer's Guide">
            <X size={16} />
          </button>
        </div>

        <div className="chip-row">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip clickable" onClick={() => submit(s)}>
              {s}
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            maxHeight: 300,
            overflowY: "auto",
            padding: 12,
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.09)",
            background: "rgba(4,6,12,0.6)",
          }}
        >
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "88%",
                padding: "10px 14px",
                borderRadius: 12,
                fontSize: 13,
                lineHeight: 1.55,
                whiteSpace: "pre-line",
                background:
                  m.role === "user"
                    ? "rgba(157,114,255,0.22)"
                    : "rgba(255,255,255,0.05)",
                border:
                  m.role === "user"
                    ? "1px solid rgba(157,114,255,0.45)"
                    : "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {m.text}
            </div>
          ))}
        </div>

        <form
          style={{ display: "flex", gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Dheeraj's skills, projects, experience..."
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.18)",
              background: "rgba(255,255,255,0.04)",
              fontSize: 13,
            }}
          />
          <button type="submit" className="story-cta violet">
            <Send size={13} /> Ask
          </button>
        </form>
      </div>
    </div>
  );
}
