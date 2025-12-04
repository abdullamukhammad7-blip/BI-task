const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const bcrypt = require('bcrypt');
const auth = require('../middlewares/auth');

const createSchema = Joi.object({
  first_name: Joi.string().required(),
  last_name: Joi.string().required(),
  email: Joi.string().email().allow('', null),
  phone: Joi.string().required(),
  role: Joi.string().valid('company_admin', 'manager', 'dept_head', 'employee').required(),
  department_id: Joi.string().allow(null, '').optional(),
  position_id: Joi.string().allow(null, '').optional(),
  password: Joi.string().min(6).required()
});

const updateSchema = Joi.object({
  first_name: Joi.string(),
  last_name: Joi.string(),
  email: Joi.string().email().allow('', null),
  phone: Joi.string(),
  role: Joi.string().valid('company_admin', 'manager', 'dept_head', 'employee'),
  department_id: Joi.string().allow(null, '').optional(),
  position_id: Joi.string().allow(null, '').optional(),
  password: Joi.string().min(6)
});

router.use(auth(['company_admin', 'manager', 'dept_head']));

router.get('/', async (req, res) => {
  const company_id = req.user.company_id;
  const users = await knex('users')
    .leftJoin('departments', 'users.department_id', 'departments.id')
    .leftJoin('positions', 'users.position_id', 'positions.id')
    .where('users.company_id', company_id)
    .select(
      'users.id',
      'users.first_name',
      'users.last_name',
      'users.email',
      'users.phone',
      'users.role',
      'users.department_id',
      'users.position_id',
      'users.is_active',
      'departments.name as department_name',
      'positions.name as position_name'
    );
  res.json({ users });
});

router.post('/', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });

  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  if (value.phone) {
    const existing = await knex('users').where({ phone: value.phone }).first();
    if (existing) {
      return res.status(400).json({ error: 'Phone number already in use' });
    }
  }

  const { password, ...userData } = value;
  const password_hash = await bcrypt.hash(password, 10);
  
  // Clean up empty strings to null
  if (!userData.department_id) userData.department_id = null;
  if (!userData.position_id) userData.position_id = null;
  if (!userData.email) userData.email = null;

  const [user] = await knex('users')
    .insert({
      ...userData,
      company_id: req.user.company_id,
      password_hash
    })
    .returning(['id', 'first_name', 'last_name', 'email', 'role']);

  res.status(201).json({ user });
});

router.patch('/:id', async (req, res) => {
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  if (value.phone) {
    const existing = await knex('users')
      .where({ phone: value.phone })
      .whereNot({ id: req.params.id })
      .first();
    if (existing) {
      return res.status(400).json({ error: 'Phone number already in use' });
    }
  }

  const updates = { ...value };
  if (updates.password) {
    updates.password_hash = await bcrypt.hash(updates.password, 10);
    delete updates.password;
  }

  // Clean up empty strings to null
  if (updates.department_id === '') updates.department_id = null;
  if (updates.position_id === '') updates.position_id = null;
  if (updates.email === '') updates.email = null;

  const [user] = await knex('users')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .update({ ...updates, updated_at: knex.fn.now() })
    .returning(['id', 'first_name', 'last_name', 'email', 'role']);

  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

router.delete('/:id', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });

  const deleted = await knex('users')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .del();

  if (!deleted) return res.status(404).json({ error: 'User not found' });
  res.json({ message: 'User deleted' });
});

module.exports = router;
