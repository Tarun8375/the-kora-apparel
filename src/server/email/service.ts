import "server-only";
import nodemailer from "nodemailer";
import { z } from "zod";

export const emailSchema = z.object({ to: z.string().email(), subject: z.string().min(1).max(200), text: z.string().min(1), html: z.string().optional() });
export type EmailMessage = z.infer<typeof emailSchema>;

export async function sendEmail(input: EmailMessage) {
  const message = emailSchema.parse(input);
  const password = process.env.SMTP_PASSWORD;
  const user = process.env.SMTP_USER;
  const production = process.env.NODE_ENV === "production";
  if ((!user || !password) && production) throw new Error("SMTP credentials are not configured");
  const port = Number(process.env.SMTP_PORT || 465);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid SMTP port");
  const secureValue = process.env.SMTP_SECURE || "true";
  if (!["true", "false"].includes(secureValue)) throw new Error("Invalid SMTP_SECURE value");
  const transport = user && password
    ? nodemailer.createTransport({ host: process.env.SMTP_HOST || "smtp.hostinger.com", port, secure: secureValue === "true", auth: { user, pass: password } })
    : nodemailer.createTransport({ jsonTransport: true });
  const result = await transport.sendMail({ ...message, from: { name: process.env.EMAIL_FROM_NAME || "KORA APPAREL", address: process.env.EMAIL_FROM_ADDRESS || "info@thekoraapparel.com" }, replyTo: process.env.EMAIL_REPLY_TO || "info@thekoraapparel.com" });
  return { messageId: result.messageId, transport: user && password ? "smtp" : "development" };
}
