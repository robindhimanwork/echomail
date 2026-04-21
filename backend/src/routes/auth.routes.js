const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const authController = require("../controllers/auth.controller");

const router = express.Router();

router.get("/google/url", authController.getGoogleUrl);
router.get("/google/start", authController.startGoogleAuth);
router.get("/google/callback", asyncHandler(authController.googleCallback));
router.post("/logout", authController.logout);

module.exports = router;
