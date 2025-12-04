const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const bcrypt = require('bcrypt');
const auth = require('../middlewares/auth');

const updateProfileSchema = Joi.object({
  first_name: Joi.string().min(2),
  last_name: Joi.string().min(2),
  email: Joi.string().email(),
  phone: Joi.string().allow('', null),
  password: Joi.string().min(6).allow('', null)
});

// Allow all authenticated users
router.use(auth());

router.get('/', async (req, res) => {
  const userId = req.user.sub || req.user.id;
  const user = await knex('users').where({ id: userId }).first();
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  const { password_hash, ...safeUser } = user;
  res.json({ user: safeUser });
});

router.patch('/', async (req, res) => {
  const userId = req.user.sub || req.user.id;
  const { error, value } = updateProfileSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  if (value.phone) {
    const existing = await knex('users')
      .where({ phone: value.phone })
      .whereNot({ id: userId })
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

  const [user] = await knex('users')
    .where({ id: userId })
    .update({ ...updates, updated_at: knex.fn.now() })
    .returning(['id', 'first_name', 'last_name', 'email', 'phone', 'role']);

  res.json({ user });
});

module.exports = router;
