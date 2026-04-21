const documentRepo = require("../repositories/document.repository");

async function listByOwner(ownerEmail) {
  const docs = await documentRepo.findByOwnerEmail(ownerEmail);
  return docs.map((doc) => ({
    id: doc._id,
    filename: doc.filename,
    contentType: doc.contentType,
    createdAt: doc.createdAt,
  }));
}

async function saveMany(ownerEmail, files) {
  return documentRepo.createMany(
    files.map((file) => ({
      ownerEmail,
      filename: file.originalname,
      contentType: file.mimetype,
      dataBase64: file.buffer.toString("base64"),
    }))
  );
}

async function getAttachmentsByIdsAndOwner(ids, ownerEmail) {
  const docs = await documentRepo.findByIdsAndOwner(ids, ownerEmail);
  return docs.map((doc) => ({
    filename: doc.filename,
    contentType: doc.contentType,
    buffer: Buffer.from(doc.dataBase64 || "", "base64"),
  }));
}

module.exports = { listByOwner, saveMany, getAttachmentsByIdsAndOwner };
