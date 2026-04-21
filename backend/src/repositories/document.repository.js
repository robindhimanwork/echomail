const Document = require("../models/Document");

async function findByOwnerEmail(ownerEmail) {
  return Document.find({ ownerEmail }).sort({ createdAt: -1 }).lean();
}

async function findById(id) {
  return Document.findById(id);
}

async function findByIdsAndOwner(ids, ownerEmail) {
  return Document.find({ _id: { $in: ids }, ownerEmail }).lean();
}

async function createMany(data) {
  return Document.insertMany(data);
}

async function removeById(id) {
  return Document.deleteOne({ _id: id });
}

module.exports = { findByOwnerEmail, findById, findByIdsAndOwner, createMany, removeById };
