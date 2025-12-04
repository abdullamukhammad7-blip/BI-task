const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const schema = Joi.object({
  name: Joi.string().min(2).required(),
  department_id: Joi.string().allow(null, '').optional(),
  order_index: Joi.number().integer().default(0)
});

router.use(auth(['company_admin', 'manager', 'dept_head', 'employee']));

router.get('/', async (req, res) => {
  const positions = await knex('positions')
    .leftJoin('departments', 'positions.department_id', 'departments.id')
    .where('positions.company_id', req.user.company_id)
    .select('positions.*', 'departments.name as department_name')
    .orderBy('positions.order_index', 'asc')
    .orderBy('positions.name', 'asc');
  res.json({ positions });
});

router.post('/', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [position] = await knex('positions')
    .insert({
      name: value.name,
      department_id: value.department_id || null,
      company_id: req.user.company_id,
      order_index: value.order_index || 0
    })
    .returning('*');

  res.status(201).json({ position });
});

router.put('/:id', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [position] = await knex('positions')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .update({
      name: value.name,
      department_id: value.department_id || null,
      order_index: value.order_index,
      updated_at: knex.fn.now()
    })
    .returning('*');

  if (!position) return res.status(404).json({ error: 'Position not found' });
  res.json({ position });
});

router.delete('/:id', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const deleted = await knex('positions')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .del();

  if (!deleted) return res.status(404).json({ error: 'Position not found' });
  res.json({ ok: true });
});

module.exports = router;
