const jwt = require('jsonwebtoken');
const knex = require('knex')(require('../db/knexfile'));

module.exports = (roles = []) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  return async (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing access token' });

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (allowedRoles.length && !allowedRoles.includes(payload.role)) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const user = await knex('users')
        .leftJoin('companies', 'users.company_id', 'companies.id')
        .select('users.is_active', 'companies.is_active as company_is_active')
        .where('users.id', payload.sub)
        .first();

      if (!user) return res.status(401).json({ error: 'User not found' });
      if (!user.is_active) return res.status(403).json({ error: 'User disabled' });

      if (payload.role !== 'superadmin' && payload.company_id && !user.company_is_active) {
        return res.status(403).json({ error: 'Your company stopped by BI task company' });
      }

      req.user = payload;
      return next();
    } catch (err) {
      if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      console.error(err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  };
};
