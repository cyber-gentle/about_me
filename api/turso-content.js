'use strict';
// Prepared for the migration branch; the deployed public site still uses Supabase.
module.exports = require('../migration/turso/http.cjs').handlers().content;
