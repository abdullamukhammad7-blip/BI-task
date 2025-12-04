const logger = require('../utils/logger');

const notFoundHandler = (req, res, next) => {
  if (res.headersSent) return next();
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
};

const errorHandler = (err, req, res, _next) => {
  logger.error('Unhandled error', { err: err.message, stack: err.stack });
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
};

module.exports = { notFoundHandler, errorHandler };
