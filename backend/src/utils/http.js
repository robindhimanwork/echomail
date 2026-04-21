class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const ok = (res, payload = {}) => res.json(payload);

const fail = (res, statusCode, message, extra = {}) =>
  res.status(statusCode).json({
    message,
    ...extra,
  });

module.exports = { HttpError, ok, fail };
