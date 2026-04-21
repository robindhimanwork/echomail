const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    dataBase64: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Document || mongoose.model("Document", documentSchema);
