exports.up = async (knex) => {
  await knex.schema.alterTable('companies', (table) => {
    table.string('contact_email');
    table.string('contact_phone');
    table.integer('max_users').defaultTo(25);
  });

  await knex('companies').whereNull('max_users').update({ max_users: 25 });
};

exports.down = async (knex) => {
  await knex.schema.alterTable('companies', (table) => {
    table.dropColumn('contact_email');
    table.dropColumn('contact_phone');
    table.dropColumn('max_users');
  });
};
