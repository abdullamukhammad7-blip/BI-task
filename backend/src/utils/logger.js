const isTest = process.env.NODE_ENV === 'test';

const log = (level, message, meta) => {
  if (isTest) return;
  const payload = { level, message, ...(meta || {}) };
  console.log(JSON.stringify(payload));
};

module.exports = {
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta)
};
