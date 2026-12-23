"use client";

import React, { useState } from "react";
import { Send, Loader2, CheckCircle2, AlertCircle, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";

export function ContactForm({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, company }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(
          data.error ??
            `Submission failed (${res.status}). Please email ${PROFILE.contact.email} directly.`
        );
        return;
      }
      setStatus("success");
      setFeedback(data.message ?? "YOUR MESSAGE HAS ENTERED THE NEXT REALITY.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      onSuccess?.();
    } catch {
      setStatus("error");
      setFeedback(
        `Network error while sending. Please email ${PROFILE.contact.email} directly.`
      );
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
      noValidate={false}
    >
      {/* Hidden honeypot for spam bots */}
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
          <span className="mono" style={{ fontSize: 10, letterSpacing: "0.14em", color: "rgba(244,241,234,0.68)" }}>NAME *</span>
          <input
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            style={inputStyle}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
          <span className="mono" style={{ fontSize: 10, letterSpacing: "0.14em", color: "rgba(244,241,234,0.68)" }}>EMAIL *</span>
          <input
            required
            type="email"
            maxLength={180}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
          />
        </label>
      </div>

      <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
        <span className="mono" style={{ fontSize: 10, letterSpacing: "0.14em", color: "rgba(244,241,234,0.68)" }}>SUBJECT *</span>
        <input
          required
          minLength={2}
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Shopify build, WordPress project, UI/UX..."
          style={inputStyle}
        />
      </label>

      <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
        <span className="mono" style={{ fontSize: 10, letterSpacing: "0.14em", color: "rgba(244,241,234,0.68)" }}>MESSAGE *</span>
        <textarea
          required
          rows={5}
          minLength={10}
          maxLength={2500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about your goals, timeline, or project..."
          style={{ ...inputStyle, borderRadius: 12, resize: "vertical" }}
        />
      </label>

      {status === "success" && (
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid rgba(34,197,94,0.5)",
            background: "rgba(34,197,94,0.12)",
            fontSize: 13,
            color: "#bbf7d0",
          }}
        >
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      {status === "error" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid rgba(255,140,90,0.55)",
            background: "rgba(255,140,90,0.12)",
            fontSize: 13,
            color: "#fed7aa",
            lineHeight: 1.5,
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{feedback}</span>
          </div>
          <a
            href={`mailto:${PROFILE.contact.email}?subject=${encodeURIComponent(subject || "Portfolio Inquiry")}`}
            className="link-btn mono"
            style={{ fontSize: 11 }}
          >
            <Mail size={12} /> Open email client directly
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="story-cta violet"
        style={{ alignSelf: "flex-start" }}
      >
        {status === "loading" ? (
          <><Loader2 size={14} className="spin" /> Sending...</>
        ) : (
          <><Send size={14} /> Send Transmission</>
        )}
      </button>
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.16)",
  background: "rgba(255,255,255,0.04)",
  color: "#f4f1ea",
  fontSize: 14,
  outline: "none",
};
