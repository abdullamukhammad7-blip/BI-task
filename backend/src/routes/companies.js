const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const bcrypt = require('bcrypt');
const auth = require('../middlewares/auth');

const baseFields = {
  name: Joi.string().min(3),
  contact_email: Joi.string().email().allow(null, ''),
  contact_phone: Joi.string().max(30).allow(null, ''),
  max_users: Joi.number().integer().min(1).max(100000),
  is_active: Joi.boolean()
};

const createSchema = Joi.object({
  ...baseFields,
  name: baseFields.name.required(),
  max_users: baseFields.max_users.default(25),
  is_active: baseFields.is_active.default(true)
});

const updateSchema = Joi.object(baseFields).min(1);

const sanitizeCompanyPayload = (payload) => {
  const cleaned = { ...payload };
  ['contact_email', 'contact_phone'].forEach((field) => {
    if (cleaned[field] === '') cleaned[field] = null;
  });
  return cleaned;
};

const adminSelection = ['id', 'first_name', 'last_name', 'email', 'phone', 'is_active', 'company_id'];

const serializeAdmin = (admin) =>
  admin
    ? {
        id: admin.id,
        first_name: admin.first_name,
        last_name: admin.last_name,
        email: admin.email,
        phone: admin.phone,
        is_active: admin.is_active
      }
    : null;

const attachAdmins = async (companies) => {
  const companyIds = companies.map((company) => company.id);
  if (!companyIds.length) return companies.map((company) => ({ ...company, admin: null }));

  const admins = await knex('users')
    .whereIn('company_id', companyIds)
    .andWhere({ role: 'company_admin' })
    .orderBy('created_at', 'asc');

  const adminMap = admins.reduce((acc, admin) => {
    if (!acc[admin.company_id]) acc[admin.company_id] = admin;
    return acc;
  }, {});

  return companies.map((company) => ({
    ...company,
    admin: serializeAdmin(adminMap[company.id])
  }));
};

const companyAdminSchema = Joi.object({
  first_name: Joi.string().min(2).required(),
  last_name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow('', null),
  is_active: Joi.boolean().optional(),
  password: Joi.string().min(6).allow('', null)
});

// Remove global superadmin check to allow granular control
// router.use(auth(['superadmin']));

router.get('/', auth(['superadmin']), async (_req, res) => {
  const companies = await knex('companies').orderBy('created_at', 'desc');
  
  // Get user counts
  const userCounts = await knex('users')
    .select('company_id')
    .count('id as count')
    .groupBy('company_id');
    
  const countMap = userCounts.reduce((acc, curr) => {
    acc[curr.company_id] = parseInt(curr.count);
    return acc;
  }, {});

  const enriched = await attachAdmins(companies);
  
  const final = enriched.map(c => ({
    ...c,
    user_count: countMap[c.id] || 0
  }));

  res.json({ companies: final });
});

router.get('/:id/stats', auth(['superadmin']), async (req, res) => {
  const company = await knex('companies').where({ id: req.params.id }).first();
  if (!company) return res.status(404).json({ error: 'Company not found' });

  const [enriched] = await attachAdmins([company]);

  // User stats
  const users = await knex('users')
    .where({ company_id: company.id })
    .whereNot({ role: 'superadmin' }) // Exclude superadmin from company stats
    .select('id', 'first_name', 'last_name', 'email', 'role', 'is_active', 'created_at')
    .orderBy('created_at', 'desc');
    
  const userStats = {
    total: users.length,
    active: users.filter(u => u.is_active).length,
    inactive: users.filter(u => !u.is_active).length,
    byRole: users.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {})
  };

  // Task stats
  const tasks = await knex('tasks')
    .where({ company_id: company.id })
    .select('status');
    
  const taskStats = {
    total: tasks.length,
    byStatus: tasks.reduce((acc, t) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    }, {})
  };

  res.json({
    company: enriched,
    stats: {
      users: userStats,
      tasks: taskStats
    },
    usersList: users
  });
});

router.post('/', auth(['superadmin']), async (req, res) => {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [company] = await knex('companies').insert(sanitizeCompanyPayload(value)).returning('*');
  res.status(201).json({ company });
});

router.get('/:id', auth(['superadmin', 'company_admin']), async (req, res) => {
  if (req.user.role === 'company_admin' && req.user.company_id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const company = await knex('companies').where({ id: req.params.id }).first();
  if (!company) return res.status(404).json({ error: 'Company not found' });
  const [enriched] = await attachAdmins([company]);
  res.json({ company: enriched });
});

router.put('/:id', auth(['superadmin', 'company_admin']), async (req, res) => {
  if (req.user.role === 'company_admin' && req.user.company_id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  // If company_admin, prevent changing max_users or is_active
  let payload = sanitizeCompanyPayload(value);
  if (req.user.role === 'company_admin') {
    delete payload.max_users;
    delete payload.is_active;
  }

  const [company] = await knex('companies')
    .where({ id: req.params.id })
    .update({ ...payload, updated_at: knex.fn.now() })
    .returning('*');

  if (!company) return res.status(404).json({ error: 'Company not found' });
  res.json({ company });
});

router.patch('/:id', auth(['superadmin']), async (req, res) => {
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [company] = await knex('companies')
    .where({ id: req.params.id })
    .update({ ...sanitizeCompanyPayload(value), updated_at: knex.fn.now() })
    .returning('*');

  if (!company) return res.status(404).json({ error: 'Company not found' });
  const [enriched] = await attachAdmins([company]);
  res.json({ company: enriched });
});

router.delete('/:id', auth(['superadmin']), async (req, res) => {
  const company = await knex('companies').where({ id: req.params.id }).first();
  if (!company) return res.status(404).json({ error: 'Company not found' });

  // Delete related data first (cascade usually handles this but let's be safe or rely on DB)
  // Assuming DB has foreign keys with ON DELETE CASCADE, otherwise we need to delete manually.
  // For now, let's try deleting the company.
  await knex('companies').where({ id: req.params.id }).del();
  res.json({ ok: true });
});

router.put('/:id/admin', auth(['superadmin']), async (req, res) => {
  const { error, value } = companyAdminSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const company = await knex('companies').where({ id: req.params.id }).first();
  if (!company) return res.status(404).json({ error: 'Company not found' });

  const existingAdmin = await knex('users')
    .where({ company_id: company.id, role: 'company_admin' })
    .orderBy('created_at', 'asc')
    .first();

  if (!existingAdmin && !value.password) {
    return res.status(400).json({ error: 'Password is required when creating a new company admin' });
  }

  const payload = {
    first_name: value.first_name,
    last_name: value.last_name,
    email: value.email,
    phone: value.phone || null,
    is_active: typeof value.is_active === 'boolean' ? value.is_active : true,
    updated_at: knex.fn.now()
  };

  if (value.password) {
    payload.password_hash = await bcrypt.hash(value.password, 10);
  }

  let admin;
  if (existingAdmin) {
    const [updated] = await knex('users')
      .where({ id: existingAdmin.id })
      .update(payload)
      .returning(adminSelection);
    admin = updated || existingAdmin;
  } else {
    const [created] = await knex('users')
      .insert({
        ...payload,
        role: 'company_admin',
        company_id: company.id,
        password_hash: payload.password_hash
      })
      .returning(adminSelection);
    admin = created;
  }

  res.json({ admin: serializeAdmin(admin) });
});

module.exports = router;
