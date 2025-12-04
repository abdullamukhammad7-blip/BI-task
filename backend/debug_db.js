const knex = require('knex')(require('./src/db/knexfile'));

async function check() {
  try {
    console.log('Checking database connection...');
    const users = await knex('users').select('id', 'email', 'role', 'department_id').limit(5);
    console.log('Users found:', users);

    console.log('Checking departments...');
    const depts = await knex('departments').select('*').limit(5);
    console.log('Departments found:', depts);

    console.log('Database seems OK.');
  } catch (err) {
    console.error('Database check failed:', err);
  } finally {
    await knex.destroy();
  }
}

check();
