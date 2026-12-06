import crypto from "node:crypto";
import nodemailer from "nodemailer";

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(code.trim()).digest("hex");
}

function buildOtpHtml(code: string, purpose: "login" | "signup"): string {
  return `<div style="font-family:Inter,system-ui,sans-serif;padding:24px;background:#050212;color:#f8fafc;border-radius:14px;max-width:480px;">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#00a5c9;margin-bottom:8px;">AegisHub Security</div>
    <h2 style="color:#ffffff;margin:0 0 12px;font-size:20px;">Your Verification Code</h2>
    <p style="color:#cbd5e1;font-size:14px;line-height:1.5;">Use this 6-digit OTP to complete your ${purpose}:</p>
    <div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:14px 20px;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:10px;display:inline-block;color:#34d399;margin:12px 0;">${code}</div>
    <p style="color:#94a3b8;font-size:12px;margin-top:16px;">Expires in 5 minutes. Never share this code with anyone.</p>
  </div>`;
}

export async function sendOtpEmail(
  toEmail: string,
  code: string,
  purpose: "login" | "signup"
): Promise<{ deliveredVia: "resend" | "smtp" | "dev_preview" }> {
  const subject = `Your AegisHub ${purpose === "signup" ? "Verification" : "Login"} OTP: ${code}`;
  const text = `Your 6-digit AegisHub OTP is: ${code}\n\nThis code expires in 5 minutes. Never share this code with anyone.`;
  const html = buildOtpHtml(code, purpose);

  // 1. Resend HTTPS API (recommended for Render / cloud hosting — no SMTP port blocks)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const resendFrom = process.env.RESEND_FROM || process.env.SMTP_FROM || "AegisHub <onboarding@resend.dev>";
    const idempotencyKey = `otp-${purpose}-${crypto.createHash("sha256").update(`${toEmail}:${code}`).digest("hex").slice(0, 24)}`;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": idempotencyKey,
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [toEmail],
            subject,
            text,
            html,
          }),
        });

        if (res.ok) {
          return { deliveredVia: "resend" };
        }

        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt === 2) {
          const errBody = await res.text();
          throw new Error(`Resend API error (${res.status}): ${errBody}`);
        }

        const retryAfterSec = Number(res.headers.get("retry-after") || "0");
        const delayMs = retryAfterSec > 0 ? retryAfterSec * 1000 : 400 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
      } catch (err) {
        if (attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
      }
    }
    return { deliveredVia: "resend" };
  }

  // 2. Standard SMTP (Gmail App Password, Brevo, SendGrid, Mailgun, etc.)
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || "587");
  const from = process.env.SMTP_FROM || user || "no-reply@aegishub.io";

  if (host && user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `AegisHub Security <${from}>`,
      to: toEmail,
      subject,
      text,
      html,
    });
    return { deliveredVia: "smtp" };
  }

  console.log(`[AegisHub OTP] ${purpose.toUpperCase()} code for ${toEmail}: ${code}`);
  return { deliveredVia: "dev_preview" };
}
