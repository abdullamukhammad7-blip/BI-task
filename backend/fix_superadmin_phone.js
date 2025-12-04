const knex = require('knex')(require('./src/db/knexfile'));

async function run() {
  try {
    await knex('users')
      .where({ email: 'superadmin@demo.com' })
      .update({ phone: null });
    console.log('Successfully cleared phone number for superadmin@demo.com');
  } catch (err) {
    console.error(err);
  } finally {
    await knex.destroy();
  }
}

run();
