import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.FROM_EMAIL ?? "noreply@prayertracker.app";
const APP_NAME = process.env.APP_NAME ?? "Prayer Tracker";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<void> {
  if (!resend) {
    console.warn("[email] RESEND_API_KEY is not set. Email not sent.");
    throw new Error("Email service is not configured");
  }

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

  console.log("[email] Sent to", options.to, "— id:", data?.id);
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
