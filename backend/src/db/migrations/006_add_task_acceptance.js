
exports.up = async (knex) => {
  await knex.schema.table('tasks', (table) => {
    table.timestamp('accepted_at').nullable();
    table.uuid('accepted_by').references('users.id').onDelete('SET NULL');
  });
};

exports.down = async (knex) => {
  await knex.schema.table('tasks', (table) => {
    table.dropColumn('accepted_by');
    table.dropColumn('accepted_at');
  });
};
