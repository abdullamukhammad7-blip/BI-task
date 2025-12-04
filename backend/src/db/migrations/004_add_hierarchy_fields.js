
exports.up = async (knex) => {
  await knex.schema.table('departments', (table) => {
    table.uuid('parent_id').references('departments.id').onDelete('SET NULL');
    table.integer('order_index').defaultTo(0);
  });

  await knex.schema.table('positions', (table) => {
    table.integer('order_index').defaultTo(0);
  });
};

exports.down = async (knex) => {
  await knex.schema.table('positions', (table) => {
    table.dropColumn('order_index');
  });

  await knex.schema.table('departments', (table) => {
    table.dropColumn('order_index');
    table.dropColumn('parent_id');
  });
};
