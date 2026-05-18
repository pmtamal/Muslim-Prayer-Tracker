import { Resend } from "resend";

/* ── Provider selection ────────────────────────────────────────────────
 *  Production : Resend  (requires verified domain + RESEND_API_KEY)
 *  Development: Mailtrap (sandbox inbox — emails captured, not sent)
 *  Fallback   : If no provider is configured, email throws an error.
 * ──────────────────────────────────────────────────────────────────── */

const IS_PROD = process.env.NODE_ENV === "production";

// Resend (production)
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// Mailtrap (development)
const MAILTRAP_TOKEN = process.env.MAILTRAP_TOKEN; // API token
const MAILTRAP_INBOX_ID = process.env.MAILTRAP_INBOX_ID; // e.g. 1234567

const FROM_EMAIL =
  process.env.FROM_EMAIL ??
  (IS_PROD ? "noreply@prayertracker.app" : "dev@prayertracker.app");

const APP_NAME = process.env.APP_NAME ?? "Prayer Tracker";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

async function sendViaResend(options: SendEmailOptions): Promise<void> {
  if (!resend) throw new Error("Resend is not configured (RESEND_API_KEY missing)");

  const { data, error } = await resend.emails.send({
    from: `${APP_NAME} <${FROM_EMAIL}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });

  if (error) {
    console.error("[email] Resend error:", error);
    throw new Error(error.message);
  }

  console.log("[email] Resend sent to", options.to, "— id:", data?.id);
}

async function sendViaMailtrap(options: SendEmailOptions): Promise<void> {
  if (!MAILTRAP_TOKEN) {
    throw new Error("Mailtrap is not configured (MAILTRAP_TOKEN missing)");
  }

  const recipients = Array.isArray(options.to) ? options.to : [options.to];
  const payload = JSON.stringify({
    from: { email: FROM_EMAIL, name: APP_NAME },
    to: recipients.map((email) => ({ email })),
    subject: options.subject,
    text: options.text ?? "",
    html: options.html,
    category: "activation",
  });

  // Mailtrap has two separate APIs. Pick one based on whether an inbox ID
  // is configured:
  //   - MAILTRAP_INBOX_ID set → Sandbox API (Inbox API Token)
  //   - otherwise             → Account Send API (Account API Token)

  if (MAILTRAP_INBOX_ID) {
    const sandboxRes = await fetch(
      `https://sandbox.api.mailtrap.io/api/send/${MAILTRAP_INBOX_ID}`,
      {
        method: "POST",
        headers: {
          "Api-Token": MAILTRAP_TOKEN,
          "Content-Type": "application/json",
        },
        body: payload,
      }
    );

    if (sandboxRes.ok) {
      const json = await sandboxRes.json();
      console.log("[email] Mailtrap (sandbox API) sent to", options.to, "— id:", json.message_ids?.[0] ?? json.message_id);
      return;
    }

    const sandboxErr = await sandboxRes.text();
    console.error("[email] Mailtrap sandbox API failed:", sandboxRes.status, sandboxErr);
    throw new Error(`Mailtrap sandbox API ${sandboxRes.status}: ${sandboxErr}`);
  }

  const sendRes = await fetch("https://send.api.mailtrap.io/api/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${MAILTRAP_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: payload,
  });

  if (sendRes.ok) {
    const json = await sendRes.json();
    console.log("[email] Mailtrap (send API) sent to", options.to, "— id:", json.message_ids?.[0] ?? json.message_id);
    return;
  }

  const sendErr = await sendRes.text();
  throw new Error(`Mailtrap send API ${sendRes.status}: ${sendErr}. If using an Inbox API Token, set MAILTRAP_INBOX_ID.`);
}

export async function sendEmail(options: SendEmailOptions): Promise<void> {
  if (IS_PROD) {
    return sendViaResend(options);
  }

  // Development: prefer Mailtrap if configured, otherwise try Resend, else fail.
  if (MAILTRAP_TOKEN) {
    return sendViaMailtrap(options);
  }

  if (resend) {
    return sendViaResend(options);
  }

  console.warn(
    "[email] No email provider configured. Set MAILTRAP_TOKEN (dev) or RESEND_API_KEY (prod)."
  );
  throw new Error("Email service is not configured");
}

export function sendActivationEmail({
  to,
  activationUrl,
}: {
  to: string;
  activationUrl: string;
}): Promise<void> {
  const subject = `Activate your ${APP_NAME} account`;
  const html = `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #059669;">Welcome to ${APP_NAME}!</h2>
      <p>Thanks for signing up. Please click the button below to activate your account:</p>
      <a
        href="${activationUrl}"
        style="display: inline-block; margin: 16px 0; padding: 12px 24px; background: #059669; color: #fff; text-decoration: none; border-radius: 6px;"
      >
        Activate Account
      </a>
      <p style="color: #666; font-size: 14px;">
        Or copy and paste this link into your browser:<br/>
        <a href="${activationUrl}" style="color: #059669;">${activationUrl}</a>
      </p>
      <p style="color: #999; font-size: 12px; margin-top: 24px;">
        This link will expire in 24 hours. If you did not sign up, you can safely ignore this email.
      </p>
    </div>
  `;
  const text = `Welcome to ${APP_NAME}!\n\nPlease activate your account by visiting this link:\n${activationUrl}\n\nThis link will expire in 24 hours.`;

  return sendEmail({ to, subject, html, text });
}
