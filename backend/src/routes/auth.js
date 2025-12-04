const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const logger = require('../utils/logger');

const signToken = (payload, ttl, secret) =>
  jwt.sign(payload, secret, { expiresIn: ttl });

const loginSchema = Joi.object({
  login: Joi.string().required(),
  password: Joi.string().min(6).required()
});

router.post('/login', async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const user = await knex('users')
    .leftJoin('companies', 'users.company_id', 'companies.id')
    .where(function () {
      this.where('users.email', value.login).orWhere('users.phone', value.login);
    })
    .select('users.*', 'companies.name as company_name', 'companies.is_active as company_is_active')
    .first();

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  if (user.role !== 'superadmin' && user.company_id && !user.company_is_active) {
    return res.status(403).json({ error: 'Your company stopped by BI task company' });
  }

  if (!user.is_active) return res.status(403).json({ error: 'User disabled' });

  const ok = await bcrypt.compare(value.password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const basePayload = {
    sub: user.id,
    role: user.role,
    company_id: user.company_id,
    department_id: user.department_id
  };

  const accessToken = signToken(basePayload, process.env.ACCESS_TOKEN_TTL || '1h', process.env.JWT_SECRET);
  const refreshToken = signToken(basePayload, process.env.REFRESH_TOKEN_TTL || '7d', process.env.REFRESH_SECRET || process.env.JWT_SECRET);

  await knex('users').where({ id: user.id }).update({ last_login_at: knex.fn.now() });
  logger.info('User login', { user: user.id });

  res.json({
    token: accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
      company_name: user.role === 'superadmin' ? 'BI TASK' : user.company_name
    }
  });
});

module.exports = router;
