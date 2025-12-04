const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const projectSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow('', null),
  start_date: Joi.date().allow(null),
  deadline: Joi.date().allow(null),
  status: Joi.string().valid('active', 'completed', 'on_hold', 'cancelled').default('active'),
  owner_id: Joi.string().uuid().allow(null)
});

const milestoneSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow('', null),
  deadline: Joi.date().allow(null),
  status: Joi.string().valid('pending', 'in_progress', 'completed').default('pending'),
  order_index: Joi.number().integer().default(0)
});

router.use(auth(['company_admin', 'manager', 'dept_head', 'employee']));

// GET /projects - List projects with progress
router.get('/', async (req, res) => {
  const projects = await knex('projects as p')
    .where('p.company_id', req.user.company_id)
    .leftJoin('users as u', 'p.owner_id', 'u.id')
    .select('p.*', knex.raw("concat(u.first_name, ' ', u.last_name) as owner_name"))
    .orderBy('p.created_at', 'desc');

  // Calculate progress for each project
  for (const project of projects) {
    const milestones = await knex('milestones').where({ project_id: project.id });
    const total = milestones.length;
    const completed = milestones.filter(m => m.status === 'completed').length;
    project.progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    project.milestones_total = total;
    project.milestones_completed = completed;
    
    // Count active tasks (linked to milestones)
    const activeTasks = await knex('milestone_tasks as mt')
      .join('milestones as m', 'mt.milestone_id', 'm.id')
      .join('tasks as t', 'mt.task_id', 't.id')
      .where('m.project_id', project.id)
      .whereIn('t.status', ['pending', 'in_progress'])
      .countDistinct('t.id as count')
      .first();
      
    project.active_tasks_count = activeTasks.count;
  }

  res.json({ projects });
});

// GET /projects/:id - Project detail
router.get('/:id', async (req, res) => {
  const project = await knex('projects as p')
    .where({ 'p.id': req.params.id, 'p.company_id': req.user.company_id })
    .leftJoin('users as u', 'p.owner_id', 'u.id')
    .select('p.*', knex.raw("concat(u.first_name, ' ', u.last_name) as owner_name"))
    .first();

  if (!project) return res.status(404).json({ error: 'Project not found' });

  const milestones = await knex('milestones')
    .where({ project_id: project.id })
    .orderBy('order_index', 'asc')
    .orderBy('created_at', 'asc');

  // Calculate progress
  const total = milestones.length;
  const completed = milestones.filter(m => m.status === 'completed').length;
  project.progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Fetch tasks for each milestone
  for (const milestone of milestones) {
    milestone.tasks = await knex('milestone_tasks as mt')
      .join('tasks as t', 'mt.task_id', 't.id')
      .where('mt.milestone_id', milestone.id)
      .select('t.id', 't.title', 't.status', 't.priority');
  }

  res.json({ project, milestones });
});

// POST /projects - Create project
router.post('/', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = projectSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [project] = await knex('projects')
    .insert({
      ...value,
      company_id: req.user.company_id,
      owner_id: value.owner_id || req.user.sub
    })
    .returning('*');

  res.status(201).json({ project });
});

// PUT /projects/:id - Update project
router.put('/:id', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = projectSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const project = await knex('projects')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!project) return res.status(404).json({ error: 'Project not found' });

  const [updated] = await knex('projects')
    .where({ id: req.params.id })
    .update(value)
    .returning('*');

  res.json({ project: updated });
});

// POST /projects/:id/milestones - Create milestone
router.post('/:id/milestones', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = milestoneSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const project = await knex('projects')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!project) return res.status(404).json({ error: 'Project not found' });

  const [milestone] = await knex('milestones')
    .insert({
      ...value,
      project_id: project.id
    })
    .returning('*');

  res.status(201).json({ milestone });
});

// PUT /milestones/:id - Update milestone
router.put('/milestones/:id', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // Allow partial updates by making keys optional
  const updateSchema = milestoneSchema.fork(Object.keys(milestoneSchema.describe().keys), (schema) => schema.optional());
  
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const milestone = await knex('milestones')
    .join('projects', 'milestones.project_id', 'projects.id')
    .where('milestones.id', req.params.id)
    .andWhere('projects.company_id', req.user.company_id)
    .select('milestones.*')
    .first();

  if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

  const [updated] = await knex('milestones')
    .where({ id: req.params.id })
    .update(value)
    .returning('*');

  res.json({ milestone: updated });
});

// POST /milestones/:id/tasks - Link tasks
router.post('/milestones/:id/tasks', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { task_ids } = req.body; // Array of task UUIDs
  if (!Array.isArray(task_ids)) return res.status(400).json({ error: 'task_ids must be an array' });

  const milestone = await knex('milestones')
    .join('projects', 'milestones.project_id', 'projects.id')
    .where('milestones.id', req.params.id)
    .andWhere('projects.company_id', req.user.company_id)
    .select('milestones.*')
    .first();

  if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

  // Clear existing links if needed or just add new ones? 
  // Prompt says "Link tasks to milestone". Let's assume adding.
  // But usually we might want to sync. Let's just insert ignoring duplicates.
  
  for (const taskId of task_ids) {
    // Verify task exists and belongs to company
    const task = await knex('tasks').where({ id: taskId, company_id: req.user.company_id }).first();
    if (task) {
      await knex('milestone_tasks')
        .insert({ milestone_id: milestone.id, task_id: taskId })
        .onConflict(['milestone_id', 'task_id'])
        .ignore();
    }
  }

  res.json({ ok: true });
});

// DELETE /milestones/:id/tasks/:taskId - Unlink task
router.delete('/milestones/:id/tasks/:taskId', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  await knex('milestone_tasks')
    .where({ milestone_id: req.params.id, task_id: req.params.taskId })
    .del();

  res.json({ ok: true });
});

// DELETE /projects/:id
router.delete('/:id', async (req, res) => {
  if (!['company_admin', 'manager', 'dept_head'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const project = await knex('projects')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!project) return res.status(404).json({ error: 'Project not found' });

  await knex('projects').where({ id: req.params.id }).del();
  res.json({ ok: true });
});

module.exports = router;
