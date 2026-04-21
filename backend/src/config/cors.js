const env = require("./env");

const frontendUrlAlt = env.frontendUrl.replace("localhost", "127.0.0.1");
const isVercelDomain = (origin = "") => /^https?:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(origin);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const isLocalhost =
      /^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
    const allowed = new Set([env.frontendUrl, frontendUrlAlt, "http://localhost:5173", "http://127.0.0.1:5173"]);
    if (allowed.has(origin) || isLocalhost || isVercelDomain(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = corsOptions;
