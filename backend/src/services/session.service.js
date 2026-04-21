const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const sessionFilePath = path.join(__dirname, "../../.google-sessions.json");
const googleAuthSessions = new Map();

function loadSessions() {
  if (!fs.existsSync(sessionFilePath)) return;
  try {
    const raw = fs.readFileSync(sessionFilePath, "utf8");
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.entries(data).forEach(([id, value]) => googleAuthSessions.set(id, value));
  } catch (error) {
    console.warn("Could not load persisted Google sessions:", error.message);
  }
}

function persistSessions() {
  try {
    const data = Object.fromEntries(googleAuthSessions.entries());
    fs.writeFileSync(sessionFilePath, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.warn("Could not persist Google sessions:", error.message);
  }
}

function getExistingRefreshTokenByEmail(email) {
  for (const [, session] of googleAuthSessions.entries()) {
    if (session?.email === email && session?.tokens?.refresh_token) {
      return session.tokens.refresh_token;
    }
  }
  return null;
}

function createSession({ email, tokens }) {
  const refreshToken = tokens.refresh_token || getExistingRefreshTokenByEmail(email) || null;
  const mergedTokens = { ...tokens, refresh_token: refreshToken };
  const googleAuthId = crypto.randomUUID();
  googleAuthSessions.set(googleAuthId, {
    email,
    tokens: mergedTokens,
    createdAt: Date.now(),
  });
  persistSessions();
  return googleAuthId;
}

function getSession(googleAuthId) {
  if (!googleAuthId) return null;
  const session = googleAuthSessions.get(googleAuthId);
  if (!session) return null;
  if (!String(session.tokens?.scope || "").includes("https://mail.google.com/")) return null;
  if (!session.tokens?.refresh_token) return null;
  return session;
}

function removeSession(googleAuthId) {
  if (!googleAuthId) return;
  googleAuthSessions.delete(googleAuthId);
  persistSessions();
}

loadSessions();

module.exports = { createSession, getSession, removeSession };
