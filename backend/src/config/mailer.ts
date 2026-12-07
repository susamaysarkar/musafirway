import nodemailer from 'nodemailer';
import { env } from './env';

export interface MailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendPlatformEmail(payload: MailPayload): Promise<{ sent: boolean; driver: string }> {
  if (env.EMAIL_DRIVER === 'smtp' && env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    });
    return { sent: true, driver: 'smtp' };
  }

  if (env.EMAIL_DRIVER === 'resend' && env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
      }),
    });
    return { sent: res.ok, driver: 'resend' };
  }

  // Structured console log in development when SMTP/Resend credentials are not configured
  if (env.NODE_ENV !== 'test') {
    console.info(`[Mailer:${env.EMAIL_DRIVER}] To=${payload.to} | Subject="${payload.subject}"`);
  }
  return { sent: false, driver: 'console' };
}
