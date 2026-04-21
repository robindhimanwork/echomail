const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { requireGoogleSession } = require("../middleware/auth.middleware");
const controller = require("../controllers/applications.controller");

const router = express.Router();

router.get("/", requireGoogleSession, asyncHandler(controller.listApplications));
router.delete("/:id", requireGoogleSession, asyncHandler(controller.deleteApplication));
router.post("/:id/follow-up", requireGoogleSession, asyncHandler(controller.sendFollowUp));

module.exports = router;
