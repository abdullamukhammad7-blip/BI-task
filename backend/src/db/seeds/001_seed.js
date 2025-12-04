const bcrypt = require('bcrypt');

exports.seed = async function seed(knex) {
  await knex('audit_logs').del();
  await knex('problems').del();
  await knex('task_assignments').del();
  await knex('tasks').del();
  await knex('users').del();
  await knex('departments').del();
  await knex('companies').del();

  const companyData = [
    {
      name: 'Demo Corp',
      contact_email: 'contact@demo.com',
      contact_phone: '+1 555 0100',
      max_users: 50
    },
    {
      name: 'Apex Logistics',
      contact_email: 'hq@apexlogi.com',
      contact_phone: '+971 4 123 4567',
      max_users: 120
    },
    {
      name: 'Northwind Analytics',
      contact_email: 'ops@northwind.ai',
      contact_phone: '+44 20 7946 1234',
      max_users: 75
    }
  ];

  let companies = await knex('companies')
    .insert(companyData)
    .returning('*');

  if (!companies.length) {
    companies = await knex('companies')
      .whereIn('name', companyData.map((c) => c.name))
      .orderBy('created_at', 'desc');
  }

  const demoCompany = companies.find((c) => c.name === 'Demo Corp');
  if (!demoCompany) {
    throw new Error('Failed to seed demo company');
  }

  const [dept] = await knex('departments')
    .insert({ name: 'Operations', company_id: demoCompany.id })
    .returning('*');

  const password = await bcrypt.hash('Password123!', 10);

  const users = await knex('users')
    .insert([
      {
        company_id: demoCompany.id,
        first_name: 'Sara',
        last_name: 'Root',
        email: 'superadmin@demo.com',
        password_hash: password,
        role: 'superadmin'
      },
      {
        company_id: demoCompany.id,
        first_name: 'Amin',
        last_name: 'Admin',
        email: 'admin@demo.com',
        password_hash: password,
        role: 'company_admin'
      },
      {
        company_id: demoCompany.id,
        department_id: dept.id,
        first_name: 'Maya',
        last_name: 'Manager',
        email: 'manager@demo.com',
        password_hash: password,
        role: 'manager'
      },
      {
        company_id: demoCompany.id,
        department_id: dept.id,
        first_name: 'Hadi',
        last_name: 'Head',
        email: 'dept@demo.com',
        password_hash: password,
        role: 'dept_head'
      },
      {
        company_id: demoCompany.id,
        department_id: dept.id,
        first_name: 'Emma',
        last_name: 'Employee',
        email: 'employee@demo.com',
        password_hash: password,
        role: 'employee'
      }
    ])
    .returning('*');

  const manager = users.find((u) => u.role === 'manager');
  const employee = users.find((u) => u.role === 'employee');

  const [task] = await knex('tasks')
    .insert({
      company_id: demoCompany.id,
      created_by: manager.id,
      department_id: dept.id,
      title: 'Prepare weekly report',
      description: 'Collect KPI metrics and compile into template',
      priority: 'high'
    })
    .returning('*');

  await knex('task_assignments').insert({
    task_id: task.id,
    assignee_user_id: employee.id
  });
};
