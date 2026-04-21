const { getSession } = require("../services/session.service");

function requireGoogleSession(req, res, next) {
  const googleAuthId = req.body?.googleAuthId || req.query?.googleAuthId;
  const session = getSession(googleAuthId);
  if (!session) {
    return res.status(401).json({ message: "Google login expired. Please login again." });
  }
  req.googleAuthId = googleAuthId;
  req.googleSession = session;
  return next();
}

module.exports = { requireGoogleSession };
