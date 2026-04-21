const nodemailer = require("nodemailer");
const env = require("../config/env");

function createGoogleTransporter(session) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: session.email,
      clientId: env.googleClientId,
      clientSecret: env.googleClientSecret,
      refreshToken: session.tokens.refresh_token,
    },
  });
}

function createSmtpTransporter({ senderEmail, senderPassword, smtpHost, smtpPort, secure }) {
  return nodemailer.createTransport({
    host: smtpHost || "smtp.gmail.com",
    port: Number(smtpPort) || 587,
    secure: secure === "true",
    auth: {
      user: senderEmail,
      pass: senderPassword,
    },
  });
}

async function sendEmail({ transporter, from, recipients, subject, content, attachments }) {
  const plainText = String(content || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

  return transporter.sendMail({
    from,
    to: recipients.join(", "),
    subject,
    text: plainText,
    html: content,
    attachments: attachments.map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      content: file.buffer,
    })),
  });
}

module.exports = { createGoogleTransporter, createSmtpTransporter, sendEmail };
