const applicationRepo = require("../repositories/application.repository");
const applicationService = require("../services/application.service");
const { createGoogleTransporter, sendEmail } = require("../services/email.service");

async function listApplications(req, res) {
  const applications = await applicationService.listByOwner(req.googleSession.email);
  return res.json({ applications });
}

async function deleteApplication(req, res) {
  const application = await applicationRepo.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (application.ownerEmail !== req.googleSession.email) return res.status(403).json({ message: "Not allowed." });
  await applicationRepo.removeById(req.params.id);
  return res.json({ message: "Application deleted." });
}

async function sendFollowUp(req, res) {
  const application = await applicationRepo.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found." });
  if (application.ownerEmail !== req.googleSession.email) return res.status(403).json({ message: "Not allowed." });

  const transporter = createGoogleTransporter(req.googleSession);
  const info = await sendEmail({
    transporter,
    from: req.googleSession.email,
    recipients: application.recipients,
    subject: application.subject,
    content: application.content,
    attachments: (application.attachments || []).map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      buffer: Buffer.from(file.dataBase64 || "", "base64"),
    })),
  });

  application.lastFollowUpAt = new Date();
  await application.save();
  return res.json({
    message: "Follow-up sent successfully.",
    messageId: info.messageId,
    lastFollowUpAt: application.lastFollowUpAt,
  });
}

module.exports = { listApplications, deleteApplication, sendFollowUp };
