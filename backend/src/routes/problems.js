const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const createSchema = Joi.object({
  task_id: Joi.string().required(),
  category: Joi.string().allow('', null),
  description: Joi.string().required()
});

router.use(auth(['employee', 'dept_head', 'manager', 'company_admin']));

router.post('/', async (req, res) => {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [problem] = await knex('problems')
    .insert({
      company_id: req.user.company_id,
      task_id: value.task_id,
      reported_by: req.user.sub,
      department_id: req.user.department_id,
      category: value.category,
      description: value.description
    })
    .returning('*');

  res.status(201).json({ problem });
});

router.get('/', async (req, res) => {
  const problems = await knex('problems')
    .where({ company_id: req.user.company_id })
    .orderBy('created_at', 'desc');

  res.json({ problems });
});

router.patch('/:id/status', async (req, res) => {
  if (!['dept_head', 'manager', 'company_admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { status } = req.body;
  if (!['confirmed', 'rejected', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const [problem] = await knex('problems')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .update({ status, updated_at: knex.fn.now() })
    .returning('*');

  if (!problem) return res.status(404).json({ error: 'Problem not found' });
  res.json({ problem });
});

module.exports = router;
