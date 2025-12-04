
exports.up = async function(knex) {
  await knex.schema.alterTable('users', (table) => {
    table.string('email').nullable().alter();
  });
};

exports.down = async function(knex) {
  // SQLite doesn't support altering column constraints easily
};
