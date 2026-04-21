const templateRepo = require("../repositories/template.repository");
const templateService = require("../services/template.service");

async function listTemplates(req, res) {
  const templates = await templateService.listByOwner(req.googleSession.email);
  return res.json({ templates });
}

async function createTemplate(req, res) {
  const { title, content } = req.body || {};
  if (!title || !content) return res.status(400).json({ message: "title and content are required." });
  await templateService.create(req.googleSession.email, title, content);
  return res.json({ message: "Template saved." });
}

async function deleteTemplate(req, res) {
  const template = await templateRepo.findById(req.params.id);
  if (!template) return res.status(404).json({ message: "Template not found." });
  if (template.ownerEmail !== req.googleSession.email) return res.status(403).json({ message: "Not allowed." });
  await templateRepo.removeById(req.params.id);
  return res.json({ message: "Template deleted." });
}

module.exports = { listTemplates, createTemplate, deleteTemplate };
