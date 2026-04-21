const createApp = require("../backend/src/app");
const { connectDb } = require("../backend/src/config/db");

const app = createApp();
let dbConnectPromise;

function ensureDbConnected() {
  if (!dbConnectPromise) {
    dbConnectPromise = connectDb().catch((error) => {
      dbConnectPromise = null;
      throw error;
    });
  }
  return dbConnectPromise;
}

module.exports = async (req, res) => {
  try {
    await ensureDbConnected();

    if (req.url === "/api") req.url = "/";
    if (req.url.startsWith("/api/")) req.url = req.url.replace(/^\/api/, "");

    return app(req, res);
  } catch (error) {
    return res.status(500).json({
      message: "Server failed to initialize.",
      error: error.message,
    });
  }
};
