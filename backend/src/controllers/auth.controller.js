const env = require("../config/env");
const { getAuthUrl, getTokensAndEmailFromCode } = require("../services/googleOAuth.service");
const { createSession, removeSession } = require("../services/session.service");

function getGoogleUrl(req, res) {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  if (!env.googleClientId || !env.googleClientSecret || !env.googleRedirectUri) {
    return res.status(500).json({ message: "Google OAuth env vars are missing." });
  }
  return res.json({ url: getAuthUrl() });
}

function startGoogleAuth(req, res) {
  if (!env.googleClientId || !env.googleClientSecret || !env.googleRedirectUri) {
    return res.status(500).send("Google OAuth env vars are missing.");
  }
  return res.redirect(getAuthUrl());
}

async function googleCallback(req, res) {
  const { code } = req.query;
  if (!code) return res.status(400).send("Missing code.");
  const { tokens, email } = await getTokensAndEmailFromCode(code);
  const googleAuthId = createSession({ email, tokens });
  const redirectUrl = `${env.frontendUrl}?googleAuthId=${encodeURIComponent(googleAuthId)}&googleEmail=${encodeURIComponent(
    email || ""
  )}`;
  return res.redirect(redirectUrl);
}

function logout(req, res) {
  removeSession(req.body?.googleAuthId);
  return res.json({ message: "Logged out." });
}

module.exports = { getGoogleUrl, startGoogleAuth, googleCallback, logout };
