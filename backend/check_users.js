const knex = require('knex')(require('./src/db/knexfile'));

async function run() {
  try {
    const users = await knex('users').select('id', 'email', 'phone', 'role', 'first_name');
    console.log('Current Users:');
    users.forEach(u => {
      console.log(`${u.email} | Phone: "${u.phone}" | Role: ${u.role} | ID: ${u.id}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await knex.destroy();
  }
}

run();
