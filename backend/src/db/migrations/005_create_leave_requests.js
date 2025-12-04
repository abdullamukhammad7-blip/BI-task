
const uuid = (knex) => {
  return knex.client.config.client === 'sqlite3'
    ? knex.raw("(lower(hex(randomblob(16))))")
    : knex.raw('gen_random_uuid()');
};

exports.up = async (knex) => {
  await knex.schema.createTable('leave_requests', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('user_id').references('users.id').onDelete('CASCADE');
    table.enu('type', ['sick', 'vacation', 'family', 'one_day']).notNullable();
    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.text('reason');
    table.enu('status', ['pending', 'approved', 'rejected']).defaultTo('pending');
    table.text('manager_comment');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('leave_requests');
};
