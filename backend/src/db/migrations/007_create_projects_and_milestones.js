const uuid = (knex) => {
  return knex.client.config.client === 'sqlite3'
    ? knex.raw("(lower(hex(randomblob(16))))")
    : knex.raw('gen_random_uuid()');
};

exports.up = async (knex) => {
  await knex.schema.createTable('projects', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('owner_id').references('users.id').onDelete('SET NULL');
    table.string('name').notNullable();
    table.text('description');
    table.timestamp('start_date').nullable();
    table.timestamp('deadline').nullable();
    table.enu('status', ['active', 'completed', 'on_hold', 'cancelled']).defaultTo('active');
    table.timestamps(true, true);
  });

  await knex.schema.createTable('milestones', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('project_id').references('projects.id').onDelete('CASCADE');
    table.string('title').notNullable();
    table.text('description');
    table.timestamp('deadline').nullable();
    table.enu('status', ['pending', 'in_progress', 'completed']).defaultTo('pending');
    table.integer('order_index').defaultTo(0);
    table.timestamps(true, true);
  });

  await knex.schema.createTable('milestone_tasks', (table) => {
    table.uuid('milestone_id').references('milestones.id').onDelete('CASCADE');
    table.uuid('task_id').references('tasks.id').onDelete('CASCADE');
    table.primary(['milestone_id', 'task_id']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('milestone_tasks');
  await knex.schema.dropTableIfExists('milestones');
  await knex.schema.dropTableIfExists('projects');
};
