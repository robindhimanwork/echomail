const applicationRepo = require("../repositories/application.repository");

function toResponseModel(item) {
  return {
    id: item._id,
    recipients: item.recipients,
    subject: item.subject,
    content: item.content,
    attachments: (item.attachments || []).map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
    })),
    messageId: item.messageId,
    sentAt: item.createdAt,
    lastFollowUpAt: item.lastFollowUpAt || null,
  };
}

async function listByOwner(ownerEmail) {
  const items = await applicationRepo.findByOwnerEmail(ownerEmail);
  return items.map(toResponseModel);
}

async function saveSentApplication({ ownerEmail, recipients, subject, content, messageId, attachments }) {
  await applicationRepo.create({
    ownerEmail,
    recipients,
    subject,
    content,
    messageId,
    attachments: attachments.map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      dataBase64: file.buffer.toString("base64"),
    })),
  });
}

module.exports = { listByOwner, saveSentApplication };
