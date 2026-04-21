const Application = require("../models/Application");

async function findByOwnerEmail(ownerEmail) {
  return Application.find({ ownerEmail }).sort({ createdAt: -1 }).limit(200).lean();
}

async function findById(id) {
  return Application.findById(id);
}

async function create(data) {
  return Application.create(data);
}

async function removeById(id) {
  return Application.deleteOne({ _id: id });
}

module.exports = { findByOwnerEmail, findById, create, removeById };
