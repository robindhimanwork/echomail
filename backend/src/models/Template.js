const mongoose = require("mongoose");

const templateSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Template || mongoose.model("Template", templateSchema);
