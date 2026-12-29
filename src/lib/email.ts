
import { Resend } from "resend";
import nodemailer from "nodemailer";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

function getFromEmail() {
  const from = process.env.EMAIL_FROM;

  if (!from) {
    throw new Error("EMAIL_FROM is not configured");
  }

  return from;
}

// Reuse the Mailpit SMTP transporter.
const mailpitTransporter =
  process.env.NODE_ENV === "development"
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST ?? "localhost",
        port: Number(process.env.SMTP_PORT ?? 1025),
        secure: false,
      })
    : null;

let resend: Resend | null = null;

function getResendClient() {
  if (resend) return resend;

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  resend = new Resend(apiKey);

  return resend;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: SendEmailOptions) {
  const from = getFromEmail();

  const useResend =
    process.env.NODE_ENV !== "development" ||
    process.env.USE_RESEND_IN_DEV === "true";

  if (!useResend) {
    if (!mailpitTransporter) {
      throw new Error("Mailpit transporter is not available");
    }

    const info = await mailpitTransporter.sendMail({
      from,
      to,
      subject,
      html,
      text,
    });

    return { id: info.messageId };
  }

  const client = getResendClient();

  const { data, error } = await client.emails.send({
    from,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error(`Failed to send email: ${error.message}`);
  }

  return data;
}
