import nodemailer from "nodemailer";
import dns from "dns";

dns.setDefaultResultOrder("ipv4first");

// Two ways to send mail:
// 1. BREVO_API_KEY set  -> Brevo's HTTPS API. Works on hosts that block SMTP
//    ports (Render's free tier blocks 465 and 587).
// 2. otherwise          -> Gmail SMTP with EMAIL_USER / EMAIL_PASS (local dev).
let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

const sendMail = async ({ to, subject, html }) => {
  const fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  if (process.env.BREVO_API_KEY) {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "LedgerFlow", email: fromEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    });

    if (!res.ok) {
      throw new Error(`Brevo API error ${res.status}: ${await res.text()}`);
    }
    return;
  }

  await getTransporter().sendMail({
    from: `"LedgerFlow" <${fromEmail}>`,
    to,
    subject,
    html,
  });
};

// Send OTP email
export const sendOTPEmail = async (email, otp) => {
  await sendMail({
    to: email,
    subject: "Your LedgerFlow verification code",
    html: `<h2>Your LedgerFlow OTP is: ${otp}</h2><p>It expires in 10 minutes. If you didn't request it, ignore this email.</p>`,
  });
};

// Send Invite email
export const sendInviteEmail = async (to, link) => {
  await sendMail({
    to,
    subject: "You're invited to LedgerFlow",
    html: `
      <h2>You’ve been invited</h2>
      <p>Click below to join:</p>
      <a href="${link}">Accept Invite</a>
      <p>This link expires in 24 hours.</p>
    `,
  });
};