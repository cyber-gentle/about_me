'use strict';
// Avoid accepting submissions into an inbox the current admin cannot review.
module.exports = async function handler(req, res) {
  if (process.env.PORTFOLIO_BACKEND !== 'turso') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({error: 'Testimonial submissions are unavailable.'});
  }
  return require('../migration/turso/http.cjs').handlers().testimonial(req, res);
};
