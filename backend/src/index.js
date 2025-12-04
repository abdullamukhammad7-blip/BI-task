const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  logger.info(`BI Task backend running on http://${HOST}:${PORT}`);
});
