"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { headers } from "next/headers";

// Best-effort per-instance sliding window limiter (serverless instances are isolated)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 min
const RATE_LIMIT_MAX = 5;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  // Prevent unbounded growth
  if (rateLimitMap.size > 500) {
    const oldestKey = rateLimitMap.keys().next().value;
    if (oldestKey) rateLimitMap.delete(oldestKey);
  }
  return false;
}

export async function submitContactFormAction(formData: FormData) {
  // 1. Honeypot spam trap
  const honeypot = (formData.get("company_website") as string)?.trim();
  if (honeypot) {
    return {
      success: true,
      message: "Thank you for reaching out. Your submission has been received.",
    };
  }

  // 2. Minimum form fill elapsed time check (rejects instant automated posts)
  const formStartedAtRaw = formData.get("form_started_at") as string | null;
  if (formStartedAtRaw) {
    const startedAt = Number(formStartedAtRaw);
    if (Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < 1500) {
      return {
        success: false,
        error: "Submission was sent too quickly. Please review your message and try again.",
      };
    }
  }

  // 3. Strict server-side field validation and length limits
  const fullName = ((formData.get("full_name") as string) || "").trim();
  const email = ((formData.get("email") as string) || "").trim().toLowerCase();
  const subject = ((formData.get("subject") as string) || "").trim();
  const message = ((formData.get("message") as string) || "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return {
      success: false,
      error: "Please enter your full name (2 to 120 characters).",
    };
  }
  if (
    email.length < 5 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return {
      success: false,
      error: "Please enter a valid email address.",
    };
  }
  if (subject.length < 3 || subject.length > 200) {
    return {
      success: false,
      error: "Please enter a subject (3 to 200 characters).",
    };
  }
  if (message.length < 10 || message.length > 5000) {
    return {
      success: false,
      error: "Please enter a message (10 to 5,000 characters).",
    };
  }

  // 4. Require real Supabase configuration — NEVER return fake success
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "The contact inbox backend is not configured yet. Please reach out directly via email.",
    };
  }

  try {
    const headerList = await headers();
    const userAgent = headerList.get("user-agent")?.slice(0, 500) || null;
    const forwardedFor = headerList.get("x-forwarded-for");
    const ipAddress =
      (forwardedFor ? forwardedFor.split(",")[0].trim() : null) ||
      headerList.get("x-real-ip")?.trim() ||
      null;

    if (isRateLimited(ipAddress || email)) {
      return {
        success: false,
        error: "Too many messages submitted recently. Please wait a few minutes and try again.",
      };
    }

    const supabase = await createClient();

    // IMPORTANT: Do NOT chain .select() here because anon does not have SELECT privilege
    // on public.contact_messages (RLS forbids reading private inquiries).
    const { error } = await supabase.from("contact_messages").insert({
      full_name: fullName,
      email,
      subject,
      message,
      status: "unread",
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    if (error) {
      console.error("[contact] Supabase insert failed:", error.code, error.message);
      return {
        success: false,
        error:
          "Unable to save your message right now due to a database error. Please try again later or send an email directly.",
      };
    }

    return {
      success: true,
      message:
        "Your message has been saved to the portfolio inbox. I will review it and reply by email soon.",
    };
  } catch (error) {
    console.error("[contact] Unexpected error:", error instanceof Error ? error.message : "unknown");
    return {
      success: false,
      error:
        "A server error prevented saving your message. Please try again or reach out via email.",
    };
  }
}
