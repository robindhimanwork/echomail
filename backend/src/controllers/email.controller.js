const applicationService = require("../services/application.service");
const documentService = require("../services/document.service");
const { getSession } = require("../services/session.service");
const { createGoogleTransporter, createSmtpTransporter, sendEmail } = require("../services/email.service");

async function sendApplicationEmail(req, res) {
  try {
    const {
      senderEmail,
      senderPassword,
      googleAuthId,
      recipients,
      subject,
      content,
      smtpHost,
      smtpPort,
      secure,
      selectedDocumentIds,
    } = req.body;

    if (!recipients || !subject || !content) {
      return res.status(400).json({ message: "recipients, subject, and content are required." });
    }

    const recipientList = String(recipients)
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);
    if (!recipientList.length) {
      return res.status(400).json({ message: "Provide at least one recipient email." });
    }

    let fromEmail = senderEmail;
    let transporter;
    if (googleAuthId) {
      const session = getSession(googleAuthId);
      if (!session) {
        return res.status(401).json({ message: "Google login expired. Please login again." });
      }
      fromEmail = session.email;
      transporter = createGoogleTransporter(session);
    } else {
      if (!senderEmail || !senderPassword) {
        return res.status(400).json({ message: "For manual SMTP, senderEmail and senderPassword are required." });
      }
      transporter = createSmtpTransporter({ senderEmail, senderPassword, smtpHost, smtpPort, secure });
    }

    const uploadedAttachments = (req.files || []).map((file) => ({
      filename: file.originalname,
      contentType: file.mimetype,
      buffer: file.buffer,
    }));

    const selectedDocIds = Array.isArray(selectedDocumentIds)
      ? selectedDocumentIds
      : selectedDocumentIds
        ? [selectedDocumentIds]
        : [];
    const storedAttachments =
      googleAuthId && selectedDocIds.length
        ? await documentService.getAttachmentsByIdsAndOwner(selectedDocIds, fromEmail)
        : [];

    const allAttachments = [...uploadedAttachments, ...storedAttachments];
    const info = await sendEmail({
      transporter,
      from: fromEmail,
      recipients: recipientList,
      subject,
      content,
      attachments: allAttachments,
    });

    if (googleAuthId) {
      await applicationService.saveSentApplication({
        ownerEmail: fromEmail,
        recipients: recipientList,
        subject,
        content,
        messageId: info.messageId,
        attachments: allAttachments,
      });
    }

    return res.json({
      message: "Email sent successfully.",
      messageId: info.messageId,
      from: fromEmail,
      accepted: info.accepted,
      rejected: info.rejected,
    });
  } catch (error) {
    const smtpCode = error.responseCode || null;
    const isAuthError =
      smtpCode === 535 ||
      smtpCode === 534 ||
      /auth|credential|username|password|login/i.test(error.message || "");
    const isForbidden = smtpCode === 403 || /forbidden|not allowed|denied/i.test(error.message || "");
    const statusCode = isAuthError ? 401 : isForbidden ? 403 : 500;
    return res.status(statusCode).json({
      message: "Failed to send email.",
      error: error.message,
      smtpResponseCode: smtpCode,
    });
  }
}

module.exports = { sendApplicationEmail };
