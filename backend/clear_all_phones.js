const knex = require('knex')(require('./src/db/knexfile'));

async function run() {
  try {
    await knex('users').update({ phone: null });
    console.log('Successfully cleared phone numbers for ALL users.');
  } catch (err) {
    console.error(err);
  } finally {
    await knex.destroy();
  }
}

run();
