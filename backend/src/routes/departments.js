const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const schema = Joi.object({
  name: Joi.string().min(2).required(),
  parent_id: Joi.string().allow(null).optional(),
  order_index: Joi.number().integer().default(0)
});

router.use(auth(['company_admin', 'manager', 'dept_head', 'employee']));

router.get('/', async (req, res) => {
  const departments = await knex('departments')
    .where({ company_id: req.user.company_id })
    .orderBy('order_index', 'asc')
    .orderBy('name', 'asc');
  res.json({ departments });
});

router.post('/', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [department] = await knex('departments')
    .insert({
      name: value.name,
      company_id: req.user.company_id,
      parent_id: value.parent_id || null,
      order_index: value.order_index || 0
    })
    .returning('*');

  res.status(201).json({ department });
});

router.put('/:id', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [department] = await knex('departments')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .update({ 
      name: value.name, 
      parent_id: value.parent_id !== undefined ? value.parent_id : undefined,
      order_index: value.order_index
    })
    .returning('*');

  if (!department) return res.status(404).json({ error: 'Department not found' });
  res.json({ department });
});

router.delete('/:id', async (req, res) => {
  if (!['company_admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const deleted = await knex('departments')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .del();

  if (!deleted) return res.status(404).json({ error: 'Department not found' });
  res.json({ ok: true });
});

module.exports = router;
