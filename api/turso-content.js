'use strict';
// Fail closed until the migration is deliberately enabled in this environment.
module.exports = async function handler(req, res) {
  if (process.env.PORTFOLIO_BACKEND !== 'turso') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({error: 'Portfolio content is unavailable.'});
  }
  return require('../migration/turso/http.cjs').handlers().content(req, res);
};
