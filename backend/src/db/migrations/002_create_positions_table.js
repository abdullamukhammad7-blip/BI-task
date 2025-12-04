
exports.up = async (knex) => {
  const uuid = (knex) => {
    return knex.client.config.client === 'sqlite3'
      ? knex.raw("(lower(hex(randomblob(16))))")
      : knex.raw('gen_random_uuid()');
  };

  await knex.schema.createTable('positions', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('department_id').references('departments.id').onDelete('SET NULL');
    table.string('name').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.table('users', (table) => {
    table.uuid('position_id').references('positions.id').onDelete('SET NULL');
  });
};

exports.down = async (knex) => {
  await knex.schema.table('users', (table) => {
    table.dropColumn('position_id');
  });
  await knex.schema.dropTableIfExists('positions');
};
