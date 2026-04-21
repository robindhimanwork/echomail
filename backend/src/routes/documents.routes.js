const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireGoogleSession } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const controller = require("../controllers/documents.controller");

const router = express.Router();

router.get("/", requireGoogleSession, asyncHandler(controller.listDocuments));
router.post("/", requireGoogleSession, upload.array("documents", 10), asyncHandler(controller.uploadDocuments));
router.delete("/:id", requireGoogleSession, asyncHandler(controller.deleteDocument));

module.exports = router;
