const express = require("express");
const upload = require("../middleware/upload.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { sendApplicationEmail } = require("../controllers/email.controller");

const router = express.Router();

router.post("/send-email", upload.array("attachments", 10), asyncHandler(sendApplicationEmail));

module.exports = router;
