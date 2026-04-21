const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    recipients: [{ type: String, required: true }],
    subject: { type: String, required: true },
    content: { type: String, required: true },
    attachments: [
      {
        filename: String,
        contentType: String,
        dataBase64: String,
      },
    ],
    messageId: String,
    lastFollowUpAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.models.Application || mongoose.model("Application", applicationSchema);
