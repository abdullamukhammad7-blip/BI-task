const uuid = (knex) => {
  return knex.client.config.client === 'sqlite3'
    ? knex.raw("(lower(hex(randomblob(16))))")
    : knex.raw('gen_random_uuid()');
};

exports.up = async (knex) => {
  if (knex.client.config.client !== 'sqlite3') {
    await knex.raw('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
  }

  await knex.schema.createTable('companies', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.string('name').notNullable();
    table.boolean('is_active').defaultTo(true);
    table.jsonb('settings').defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('departments', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.string('name').notNullable();
    table.uuid('manager_id').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('department_id').references('departments.id').onDelete('SET NULL');
    table.string('first_name').notNullable();
    table.string('last_name').notNullable();
    table.string('email').notNullable().unique();
    table.string('phone').nullable();
    table.string('password_hash').notNullable();
    table.enu('role', ['superadmin', 'company_admin', 'manager', 'dept_head', 'employee']).notNullable();
    table.boolean('is_active').defaultTo(true);
    table.timestamp('last_login_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('tasks', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('created_by').references('users.id').onDelete('SET NULL');
    table.uuid('department_id').references('departments.id').onDelete('SET NULL');
    table.uuid('parent_task_id').references('tasks.id').onDelete('SET NULL');
    table.string('title').notNullable();
    table.text('description');
    table.enu('priority', ['low', 'normal', 'high', 'urgent']).defaultTo('normal');
    table.enu('status', ['pending', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled']).defaultTo('pending');
    table.timestamp('due_date').nullable();
    table.timestamp('completed_at').nullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable('task_assignments', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('task_id').references('tasks.id').onDelete('CASCADE');
    table.uuid('assignee_user_id').references('users.id').onDelete('CASCADE');
    table.enu('status', ['pending', 'accepted', 'in_progress', 'completed', 'rejected']).defaultTo('pending');
    table.text('rejection_reason');
    table.timestamp('accepted_at');
    table.timestamp('completed_at');
    table.timestamps(true, true);
  });

  await knex.schema.createTable('problems', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.uuid('company_id').references('companies.id').onDelete('CASCADE');
    table.uuid('task_id').references('tasks.id').onDelete('SET NULL');
    table.uuid('reported_by').references('users.id').onDelete('SET NULL');
    table.uuid('department_id').references('departments.id').onDelete('SET NULL');
    table.string('category');
    table.text('description');
    table.enu('status', ['pending', 'confirmed', 'rejected', 'resolved']).defaultTo('pending');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('audit_logs', (table) => {
    table.uuid('id').primary().defaultTo(uuid(knex));
    table.string('entity');
    table.uuid('entity_id');
    table.string('action');
    table.uuid('performed_by').references('users.id').onDelete('SET NULL');
    table.jsonb('before');
    table.jsonb('after');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('problems');
  await knex.schema.dropTableIfExists('task_assignments');
  await knex.schema.dropTableIfExists('tasks');
  await knex.schema.dropTableIfExists('users');
  await knex.schema.dropTableIfExists('departments');
  await knex.schema.dropTableIfExists('companies');
};
