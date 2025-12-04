const router = require('express').Router();
const knex = require('knex')(require('../db/knexfile'));
const Joi = require('joi');
const auth = require('../middlewares/auth');

const createSchema = Joi.object({
  type: Joi.string().valid('sick', 'vacation', 'family', 'one_day').required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().required(),
  reason: Joi.string().allow('', null)
});

const statusSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
  manager_comment: Joi.string().allow('', null)
});

router.use(auth(['company_admin', 'manager', 'dept_head', 'employee']));

// Get leaves
router.get('/', async (req, res) => {
  const query = knex('leave_requests as l')
    .leftJoin('users as u', 'l.user_id', 'u.id')
    .where('l.company_id', req.user.company_id)
    .select(
      'l.*',
      'u.first_name',
      'u.last_name',
      'u.department_id'
    )
    .orderBy('l.created_at', 'desc');

  // Employees only see their own
  if (req.user.role === 'employee') {
    query.where('l.user_id', req.user.sub);
  }
  // Managers/Dept Heads see their department (and their own)
  else if (['manager', 'dept_head'].includes(req.user.role)) {
    // Get user's department
    const user = await knex('users').where('id', req.user.sub).first();
    if (user.department_id) {
      query.where(builder => {
        builder.where('u.department_id', user.department_id)
          .orWhere('l.user_id', req.user.sub);
      });
    } else {
      // If manager has no department, maybe they see everything or just their own? 
      // For simplicity, let's assume they see their own if no dept assigned, 
      // or we could show all if they are "manager" role generally.
      // Let's stick to: if no dept, only own.
      query.where('l.user_id', req.user.sub);
    }
  }
  // Company Admin sees all (already filtered by company_id)

  const leaves = await query;
  res.json({ leaves });
});

// Create leave request
router.post('/', async (req, res) => {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const [leave] = await knex('leave_requests')
    .insert({
      company_id: req.user.company_id,
      user_id: req.user.sub,
      type: value.type,
      start_date: value.start_date,
      end_date: value.end_date,
      reason: value.reason,
      status: 'pending'
    })
    .returning('*');

  res.status(201).json({ leave });
});

// Update status (Approve/Reject)
router.patch('/:id/status', async (req, res) => {
  if (['employee'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { error, value } = statusSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const leave = await knex('leave_requests')
    .where({ id: req.params.id, company_id: req.user.company_id })
    .first();

  if (!leave) return res.status(404).json({ error: 'Leave request not found' });

  // Check permissions (Manager can only approve own dept)
  if (['manager', 'dept_head'].includes(req.user.role)) {
    const requester = await knex('users').where('id', leave.user_id).first();
    const approver = await knex('users').where('id', req.user.sub).first();
    
    if (requester.department_id !== approver.department_id) {
      return res.status(403).json({ error: 'Cannot manage leaves from other departments' });
    }
  }

  const [updated] = await knex('leave_requests')
    .where({ id: req.params.id })
    .update({
      status: value.status,
      manager_comment: value.manager_comment,
      updated_at: knex.fn.now()
    })
    .returning('*');

  res.json({ leave: updated });
});

module.exports = router;
