const Template = require("../models/Template");

async function findByOwnerEmail(ownerEmail) {
  return Template.find({ ownerEmail }).sort({ createdAt: -1 }).lean();
}

async function findById(id) {
  return Template.findById(id);
}

async function create(data) {
  return Template.create(data);
}

async function removeById(id) {
  return Template.deleteOne({ _id: id });
}

module.exports = { findByOwnerEmail, findById, create, removeById };
