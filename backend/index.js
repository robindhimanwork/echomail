require("./src/server");
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const multer = require("multer");
const dotenv = require("dotenv");
const { google } = require("googleapis");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

dotenv.config();

const app = express();
const port = process.env.PORT || 5050;
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
const frontendUrlAlt = frontendUrl.replace("localhost", "127.0.0.1");

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }
    const isLocalhost =
      /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
    const allowed = new Set([frontendUrl, frontendUrlAlt, "http://localhost:5173", "http://127.0.0.1:5173"]);
    if (allowed.has(origin) || isLocalhost) {
      return callback(null, true);
    }
    // Return a normal CORS denial instead of throwing, which appears as "Failed to fetch" in browser.
    return callback(null, false);
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

const sessionFilePath = path.join(__dirname, ".google-sessions.json");
const googleAuthSessions = new Map();
let ApplicationModel;
let DocumentModel;
let TemplateModel;

const loadGoogleSessions = () => {
  if (!fs.existsSync(sessionFilePath)) {
    return;
  }
  try {
    const raw = fs.readFileSync(sessionFilePath, "utf8");
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.entries(data).forEach(([id, value]) => {
      googleAuthSessions.set(id, value);
    });
  } catch (error) {
    console.warn("Could not load persisted Google sessions:", error.message);
  }
};

const persistGoogleSessions = () => {
  try {
    const asObject = Object.fromEntries(googleAuthSessions.entries());
    fs.writeFileSync(sessionFilePath, JSON.stringify(asObject, null, 2), "utf8");
  } catch (error) {
    console.warn("Could not persist Google sessions:", error.message);
  }
};

const getExistingRefreshTokenForEmail = (email) => {
  for (const [, session] of googleAuthSessions.entries()) {
    if (session?.email === email && session?.tokens?.refresh_token) {
      return session.tokens.refresh_token;
    }
  }
  return null;
};

loadGoogleSessions();

if (process.env.MONGODB_URI) {
  const applicationSchema = new mongoose.Schema(
    {
      ownerEmail: { type: String, required: true, index: true },
      recipients: [{ type: String, required: true }],
      subject: { type: String, required: true },
      content: { type: String, required: true },
      attachments: [
        {
          filename: String,
          contentType: String,
          dataBase64: String,
        },
      ],
      messageId: String,
      lastFollowUpAt: Date,
    },
    { timestamps: true }
  );
  const documentSchema = new mongoose.Schema(
    {
      ownerEmail: { type: String, required: true, index: true },
      filename: { type: String, required: true },
      contentType: { type: String, required: true },
      dataBase64: { type: String, required: true },
    },
    { timestamps: true }
  );
  const templateSchema = new mongoose.Schema(
    {
      ownerEmail: { type: String, required: true, index: true },
      title: { type: String, required: true },
      content: { type: String, required: true },
    },
    { timestamps: true }
  );

  ApplicationModel = mongoose.model("Application", applicationSchema);
  DocumentModel = mongoose.model("Document", documentSchema);
  TemplateModel = mongoose.model("Template", templateSchema);
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((error) => console.error("MongoDB connection failed:", error.message));
}

const getGoogleClient = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = new Set([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]);
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error("Only PDF, DOC, and DOCX files are allowed."));
    }
    cb(null, true);
  },
});

const getGoogleSession = (googleAuthId) => {
  if (!googleAuthId) return null;
  const session = googleAuthSessions.get(googleAuthId);
  if (!session) return null;
  if (!String(session.tokens?.scope || "").includes("https://mail.google.com/")) return null;
  if (!session.tokens?.refresh_token) return null;
  return session;
};

const createGmailTransporter = (session) =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: session.email,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: session.tokens.refresh_token,
    },
  });

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/auth/google/url", (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_REDIRECT_URI) {
    return res.status(500).json({
      message: "Google OAuth env vars are missing.",
    });
  }

  const client = getGoogleClient();
  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://mail.google.com/",
      "https://www.googleapis.com/auth/userinfo.email",
      "openid",
    ],
  });

  return res.json({ url });
});

app.get("/auth/google/start", (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_REDIRECT_URI) {
    return res.status(500).send("Google OAuth env vars are missing.");
  }

  const client = getGoogleClient();
  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://mail.google.com/",
      "https://www.googleapis.com/auth/userinfo.email",
      "openid",
    ],
  });

  return res.redirect(url);
});


app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) {
      return res.status(400).send("Missing code.");
    }

    const client = getGoogleClient();
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    const oauth2 = google.oauth2({ auth: client, version: "v2" });
    const { data } = await oauth2.userinfo.get();
    const email = data.email;
    const existingRefreshToken = getExistingRefreshTokenForEmail(email);
    const mergedTokens = {
      ...tokens,
      refresh_token: tokens.refresh_token || existingRefreshToken || null,
    };

    const googleAuthId = crypto.randomUUID();
    googleAuthSessions.set(googleAuthId, {
      tokens: mergedTokens,
      email,
      createdAt: Date.now(),
    });
    persistGoogleSessions();

    const redirectUrl = `${frontendUrl}?googleAuthId=${encodeURIComponent(googleAuthId)}&googleEmail=${encodeURIComponent(email || "")}`;
    return res.redirect(redirectUrl);
  } catch (error) {
    return res.status(500).send(`Google auth failed: ${error.message}`);
  }
});

app.post("/auth/logout", (req, res) => {
  const { googleAuthId } = req.body || {};
  if (googleAuthId) {
    googleAuthSessions.delete(googleAuthId);
    persistGoogleSessions();
  }
  return res.json({ message: "Logged out." });
});

app.get("/applications", async (req, res) => {
  try {
    if (!ApplicationModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.query.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const applications = await ApplicationModel.find({ ownerEmail: session.email })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.json({
      applications: applications.map((item) => ({
        id: item._id,
        recipients: item.recipients,
        subject: item.subject,
        content: item.content,
        attachments: (item.attachments || []).map((file) => ({
          filename: file.filename,
          contentType: file.contentType,
        })),
        messageId: item.messageId,
        sentAt: item.createdAt,
        lastFollowUpAt: item.lastFollowUpAt || null,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load applications.", error: error.message });
  }
});

app.get("/documents", async (req, res) => {
  try {
    if (!DocumentModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.query.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const documents = await DocumentModel.find({ ownerEmail: session.email })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({
      documents: documents.map((item) => ({
        id: item._id,
        filename: item.filename,
        contentType: item.contentType,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load documents.", error: error.message });
  }
});

app.post("/documents", upload.array("documents", 10), async (req, res) => {
  try {
    if (!DocumentModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    if (!req.files?.length) {
      return res.status(400).json({ message: "Please upload at least one document." });
    }
    await DocumentModel.insertMany(
      req.files.map((file) => ({
        ownerEmail: session.email,
        filename: file.originalname,
        contentType: file.mimetype,
        dataBase64: file.buffer.toString("base64"),
      }))
    );
    return res.json({ message: "Documents uploaded successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to upload documents.", error: error.message });
  }
});

app.delete("/documents/:id", async (req, res) => {
  try {
    if (!DocumentModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const document = await DocumentModel.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found." });
    }
    if (document.ownerEmail !== session.email) {
      return res.status(403).json({ message: "Not allowed." });
    }
    await DocumentModel.deleteOne({ _id: req.params.id });
    return res.json({ message: "Document deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete document.", error: error.message });
  }
});

app.get("/templates", async (req, res) => {
  try {
    if (!TemplateModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.query.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const templates = await TemplateModel.find({ ownerEmail: session.email })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({
      templates: templates.map((item) => ({
        id: item._id,
        title: item.title,
        content: item.content,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load templates.", error: error.message });
  }
});

app.post("/templates", async (req, res) => {
  try {
    if (!TemplateModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const { title, content } = req.body || {};
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required." });
    }
    await TemplateModel.create({
      ownerEmail: session.email,
      title: String(title).trim(),
      content: String(content),
    });
    return res.json({ message: "Template saved." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to save template.", error: error.message });
  }
});

app.delete("/templates/:id", async (req, res) => {
  try {
    if (!TemplateModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const template = await TemplateModel.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: "Template not found." });
    }
    if (template.ownerEmail !== session.email) {
      return res.status(403).json({ message: "Not allowed." });
    }
    await TemplateModel.deleteOne({ _id: req.params.id });
    return res.json({ message: "Template deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete template.", error: error.message });
  }
});

app.delete("/applications/:id", async (req, res) => {
  try {
    if (!ApplicationModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const application = await ApplicationModel.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }
    if (application.ownerEmail !== session.email) {
      return res.status(403).json({ message: "Not allowed." });
    }
    await ApplicationModel.deleteOne({ _id: req.params.id });
    return res.json({ message: "Application deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete application.", error: error.message });
  }
});

app.post("/applications/:id/follow-up", async (req, res) => {
  try {
    if (!ApplicationModel) {
      return res.status(500).json({ message: "MongoDB is not configured." });
    }
    const session = getGoogleSession(req.body?.googleAuthId);
    if (!session) {
      return res.status(401).json({ message: "Google login expired. Please login again." });
    }
    const application = await ApplicationModel.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }
    if (application.ownerEmail !== session.email) {
      return res.status(403).json({ message: "Not allowed." });
    }

    const transporter = createGmailTransporter(session);
    const info = await transporter.sendMail({
      from: session.email,
      to: application.recipients.join(", "),
      subject: application.subject,
      text: application.content,
      attachments: (application.attachments || []).map((file) => ({
        filename: file.filename,
        contentType: file.contentType,
        content: Buffer.from(file.dataBase64 || "", "base64"),
      })),
    });

    application.lastFollowUpAt = new Date();
    await application.save();

    return res.json({
      message: "Follow-up sent successfully.",
      messageId: info.messageId,
      lastFollowUpAt: application.lastFollowUpAt,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to send follow-up.", error: error.message });
  }
});

app.post("/send-email", upload.array("attachments", 10), async (req, res) => {
  try {
    const {
      senderEmail,
      senderPassword,
      googleAuthId,
      recipients,
      subject,
      content,
      smtpHost,
      smtpPort,
      secure,
      selectedDocumentIds,
    } = req.body;
    

    if (!recipients || !subject || !content) {
      return res.status(400).json({
        message: "recipients, subject, and content are required.",
      });
    }

    const recipientList = recipients
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);

    if (recipientList.length === 0) {
      return res.status(400).json({ message: "Provide at least one recipient email." });
    }

    let fromEmail = senderEmail;
    let transporter;

    if (googleAuthId) {
      const session = getGoogleSession(googleAuthId);
      if (!session) {
        return res.status(401).json({ message: "Google login expired. Please login again." });
      }

      fromEmail = session.email;
      transporter = createGmailTransporter(session);
    } else {
      if (!senderEmail || !senderPassword) {
        return res.status(400).json({
          message: "For manual SMTP, senderEmail and senderPassword are required.",
        });
      }

      transporter = nodemailer.createTransport({
        host: smtpHost || "smtp.gmail.com",
        port: Number(smtpPort) || 587,
        secure: secure === "true",
        auth: {
          user: senderEmail,
          pass: senderPassword,
        },
      });
    }

    const normalizedAttachments = req.files?.length
      ? req.files.map((file) => ({
          filename: file.originalname,
          contentType: file.mimetype,
          buffer: file.buffer,
        }))
      : [];

    const selectedDocIds = Array.isArray(selectedDocumentIds)
      ? selectedDocumentIds
      : selectedDocumentIds
        ? [selectedDocumentIds]
        : [];
    let storedDocumentAttachments = [];
    if (DocumentModel && selectedDocIds.length && googleAuthId) {
      const docs = await DocumentModel.find({
        _id: { $in: selectedDocIds },
        ownerEmail: fromEmail,
      }).lean();
      storedDocumentAttachments = docs.map((doc) => ({
        filename: doc.filename,
        contentType: doc.contentType,
        buffer: Buffer.from(doc.dataBase64 || "", "base64"),
      }));
    }
    const allAttachments = [...normalizedAttachments, ...storedDocumentAttachments];

    const mailOptions = {
      from: fromEmail,
      to: recipientList.join(", "),
      subject,
      text: content,
      attachments: allAttachments.map((file) => ({
        filename: file.filename,
        contentType: file.contentType,
        content: file.buffer,
      })),
    };

    const info = await transporter.sendMail(mailOptions);

    if (ApplicationModel && googleAuthId) {
      await ApplicationModel.create({
        ownerEmail: fromEmail,
        recipients: recipientList,
        subject,
        content,
        messageId: info.messageId,
        attachments: allAttachments.map((file) => ({
          filename: file.filename,
          contentType: file.contentType,
          dataBase64: file.buffer.toString("base64"),
        })),
      });
    }

    return res.json({
      message: "Email sent successfully.",
      messageId: info.messageId,
      from: fromEmail,
      accepted: info.accepted,
      rejected: info.rejected,
    });
  } catch (error) {
    const smtpCode = error.responseCode || null;
    const isAuthError =
      smtpCode === 535 ||
      smtpCode === 534 ||
      /auth|credential|username|password|login/i.test(error.message || "");
    const isForbidden = smtpCode === 403 || /forbidden|not allowed|denied/i.test(error.message || "");
    const statusCode = isAuthError ? 401 : isForbidden ? 403 : 500;

    return res.status(statusCode).json({
      message: "Failed to send email.",
      error: error.message,
      smtpResponseCode: smtpCode,
    });
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }
  if (error) {
    return res.status(400).json({ message: error.message });
  }
  next();
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
