const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireGoogleSession } = require("../middleware/auth.middleware");
const controller = require("../controllers/templates.controller");

const router = express.Router();

router.get("/", requireGoogleSession, asyncHandler(controller.listTemplates));
router.post("/", requireGoogleSession, asyncHandler(controller.createTemplate));
router.delete("/:id", requireGoogleSession, asyncHandler(controller.deleteTemplate));

module.exports = router;
