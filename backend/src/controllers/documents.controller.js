const documentRepo = require("../repositories/document.repository");
const documentService = require("../services/document.service");

async function listDocuments(req, res) {
  const documents = await documentService.listByOwner(req.googleSession.email);
  return res.json({ documents });
}

async function uploadDocuments(req, res) {
  if (!req.files?.length) return res.status(400).json({ message: "Please upload at least one document." });
  await documentService.saveMany(req.googleSession.email, req.files);
  return res.json({ message: "Documents uploaded successfully." });
}

async function deleteDocument(req, res) {
  const document = await documentRepo.findById(req.params.id);
  if (!document) return res.status(404).json({ message: "Document not found." });
  if (document.ownerEmail !== req.googleSession.email) return res.status(403).json({ message: "Not allowed." });
  await documentRepo.removeById(req.params.id);
  return res.json({ message: "Document deleted." });
}

module.exports = { listDocuments, uploadDocuments, deleteDocument };
