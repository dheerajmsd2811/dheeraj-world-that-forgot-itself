import { NextRequest, NextResponse } from "next/server";
import { PROFILE } from "@/data/profile";

const rateMap = new Map<string, { count: number; ts: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = rateMap.get(ip);
  if (!prev || now - prev.ts > 60_000) {
    rateMap.set(ip, { count: 1, ts: now });
    return false;
  }
  prev.count += 1;
  return prev.count > 5;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many attempts. Please wait a minute before trying again.",
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
      company?: string; // honeypot
    };

    // Spam honeypot check — quietly reject bots
    if (body.company && body.company.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "Spam check failed." },
        { status: 400 }
      );
    }

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const subject = (body.subject ?? "").trim();
    const message = (body.message ?? "").trim();

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name (2–120 characters)." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (subject.length < 2 || subject.length > 160) {
      return NextResponse.json(
        { ok: false, error: "Please enter a subject (2–160 characters)." },
        { status: 400 }
      );
    }
    if (message.length < 10 || message.length > 2500) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please include a message (10–2500 characters).",
        },
        { status: 400 }
      );
    }

    // Real delivery path 1: Resend API if configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const fromAddr =
        process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [PROFILE.contact.email],
          reply_to: email,
          subject: `[Portfolio] ${subject} — ${name}`,
          text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Mail relay returned ${res.status}. Please email ${PROFILE.contact.email} directly.`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: "YOUR MESSAGE HAS ENTERED THE NEXT REALITY.",
      });
    }

    // Real delivery path 2: Custom webhook (e.g., Formspree / Zapier / n8n) if configured
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Webhook returned ${res.status}. Please email ${PROFILE.contact.email} directly.`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: "YOUR MESSAGE HAS ENTERED THE NEXT REALITY.",
      });
    }

    // Never fake success when no delivery provider is configured!
    return NextResponse.json(
      {
        ok: false,
        code: "EMAIL_NOT_CONFIGURED",
        error: `Live email dispatch is not configured in this environment (set RESEND_API_KEY or CONTACT_WEBHOOK_URL). Please reach Dheeraj directly at ${PROFILE.contact.email}.`,
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid request payload. Please check your inputs and try again.",
      },
      { status: 400 }
    );
  }
}
