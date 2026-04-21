const templateRepo = require("../repositories/template.repository");

async function listByOwner(ownerEmail) {
  const templates = await templateRepo.findByOwnerEmail(ownerEmail);
  return templates.map((tpl) => ({
    id: tpl._id,
    title: tpl.title,
    content: tpl.content,
    createdAt: tpl.createdAt,
  }));
}

async function create(ownerEmail, title, content) {
  return templateRepo.create({
    ownerEmail,
    title: String(title).trim(),
    content: String(content),
  });
}

module.exports = { listByOwner, create };
