const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const createSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow('', null),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
  due_date: Joi.date().allow(null),
  department_id: Joi.string().allow(null),
  assignees: Joi.array().items(Joi.string()).default([])
});

router.use(auth(['company_admin', 'manager', 'dept_head', 'employee']));

router.post('/', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only managers can create tasks' });
  }

  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [task] = await knex('tasks')
    .insert({
      company_id: req.user.company_id,
      created_by: req.user.sub,
      department_id: value.department_id,
      title: value.title,
      description: value.description,
      priority: value.priority,
      due_date: value.due_date
    })
    .returning('*');

  if (value.assignees.length) {
    await knex('task_assignments').insert(
      value.assignees.map((assignee_user_id) => ({ task_id: task.id, assignee_user_id }))
    );
  }

  res.status(201).json({ task });
});

router.get('/', async (req, res) => {
  const query = knex('tasks as t')
    .leftJoin('users as u', 't.created_by', 'u.id')
    .where('t.company_id', req.user.company_id)
    .select('t.*', knex.raw("concat(u.first_name, ' ', u.last_name) as creator"))
    .orderBy('t.created_at', 'desc');

  if (req.query.status) query.andWhere('t.status', req.query.status);
  if (req.user.role === 'employee') {
    query.whereExists(function () {
      this.select('*')
        .from('task_assignments as ta')
        .whereRaw('ta.task_id = t.id')
        .andWhere('ta.assignee_user_id', req.user.sub);
    });
  }

  const tasks = await query;
  res.json({ tasks });
});

router.get('/:id', async (req, res) => {
  const task = await knex('tasks').where({ id: req.params.id, company_id: req.user.company_id }).first();
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const assignments = await knex('task_assignments')
    .where({ task_id: task.id })
    .leftJoin('users', 'users.id', 'task_assignments.assignee_user_id')
    .select('task_assignments.*', 'users.first_name', 'users.last_name');

  res.json({ task, assignments });
});

// Update task status (Drag & Drop)
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'in_progress', 'completed', 'accepted'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const task = await knex('tasks')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Check permissions: Creator, Admin, or Assignee can update status
  let canUpdate = false;
  if (['company_admin', 'manager', 'dept_head'].includes(req.user.role)) canUpdate = true;
  if (task.created_by === req.user.sub) canUpdate = true;
  
  if (!canUpdate) {
    const assignment = await knex('task_assignments')
      .where({ task_id: task.id, assignee_user_id: req.user.sub })
      .first();
    if (assignment) canUpdate = true;
  }

  if (!canUpdate) return res.status(403).json({ error: 'Forbidden' });

  const updateData = {
    status,
    updated_at: knex.fn.now(),
    completed_at: status === 'completed' ? knex.fn.now() : (status === 'accepted' ? (task.completed_at || knex.fn.now()) : null)
  };

  // If moving to accepted, set accepted fields
  if (status === 'accepted') {
    updateData.accepted_at = knex.fn.now();
    updateData.accepted_by = req.user.sub;
  } 
  // If moving out of completed/accepted, clear acceptance
  else if (status !== 'completed') {
    updateData.accepted_at = null;
    updateData.accepted_by = null;
  }

  await knex('tasks')
    .where({ id: task.id })
    .update(updateData);

  res.json({ ok: true });
});

// Accept task (Manager only)
router.patch('/:id/accept', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const task = await knex('tasks')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!task) return res.status(404).json({ error: 'Task not found' });

  await knex('tasks')
    .where({ id: task.id })
    .update({
      status: 'accepted',
      accepted_at: knex.fn.now(),
      accepted_by: req.user.sub,
      updated_at: knex.fn.now()
    });

  res.json({ ok: true });
});

// Update task details
router.put('/:id', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const task = await knex('tasks')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!task) return res.status(404).json({ error: 'Task not found' });

  await knex('tasks')
    .where({ id: task.id })
    .update({
      title: value.title,
      description: value.description,
      priority: value.priority,
      due_date: value.due_date,
      updated_at: knex.fn.now()
    });

  // Update assignments
  await knex('task_assignments').where({ task_id: task.id }).del();
  if (value.assignees.length) {
    await knex('task_assignments').insert(
      value.assignees.map((assignee_user_id) => ({ task_id: task.id, assignee_user_id }))
    );
  }

  res.json({ ok: true });
});

// Delete task
router.delete('/:id', async (req, res) => {
  const task = await knex('tasks')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Only creator or admin/manager can delete
  let canDelete = false;
  if (['company_admin', 'manager', 'dept_head'].includes(req.user.role)) canDelete = true;
  if (task.created_by === req.user.sub) canDelete = true;

  if (!canDelete) return res.status(403).json({ error: 'Forbidden' });

  await knex('tasks').where({ id: task.id }).del();
  res.json({ ok: true });
});

router.post('/:id/assignments/:assignmentId/status', async (req, res) => {
  if (!['employee', 'manager', 'dept_head', 'company_admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { status, rejection_reason } = req.body;
  if (!['accepted', 'rejected', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const assignment = await knex('task_assignments')
    .where({ id: req.params.assignmentId })
    .first();

  if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

  if (req.user.role === 'employee' && assignment.assignee_user_id !== req.user.sub) {
    return res.status(403).json({ error: 'Cannot update others assignments' });
  }

  await knex('task_assignments')
    .where({ id: assignment.id })
    .update({ status, rejection_reason, updated_at: knex.fn.now() });

  res.json({ ok: true });
});

module.exports = router;
