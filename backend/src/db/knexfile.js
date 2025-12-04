const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const client = process.env.DB_CLIENT || 'pg';

const rootDir = path.resolve(__dirname, '../../');

const connection =
  client === 'sqlite3'
    ? { filename: path.join(rootDir, 'dev.sqlite3') }
    : {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      };

module.exports = {
  client,
  connection,
  pool: { min: 2, max: 10 },
  migrations: {
    directory: __dirname + '/migrations',
    tableName: 'knex_migrations'
  },
  seeds: {
    directory: __dirname + '/seeds'
  },
  useNullAsDefault: client === 'sqlite3'
};
