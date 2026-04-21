const express = require("express");
const cors = require("cors");
const corsOptions = require("./config/cors");
const errorMiddleware = require("./middleware/error.middleware");

const authRoutes = require("./routes/auth.routes");
const emailRoutes = require("./routes/email.routes");
const applicationRoutes = require("./routes/applications.routes");
const documentRoutes = require("./routes/documents.routes");
const templateRoutes = require("./routes/templates.routes");

function createApp() {
  const app = express();

  app.use(cors(corsOptions));
  app.options(/.*/, cors(corsOptions));
  app.use(express.json());

  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });

  app.get("/health", (req, res) => res.json({ ok: true }));
  app.use("/auth", authRoutes);
  app.use(emailRoutes);
  app.use("/applications", applicationRoutes);
  app.use("/documents", documentRoutes);
  app.use("/templates", templateRoutes);
  app.use(errorMiddleware);

  return app;
}

module.exports = createApp;
