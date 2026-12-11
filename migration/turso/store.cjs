'use strict';

// Staging-only data layer. Never import this module into browser code.
// The authenticated application layer must authorize admin operations, and the
// HTTP contact handler must verify Turnstile before it calls insertInquiry.
const { createClient } = require('@libsql/client');
const { randomUUID } = require('node:crypto');
const { mapMedia } = require('./media.cjs');

function createTursoClient(env = process.env) {
  const url = env.ABOUT_ME_TURSO_DATABASE_URL || '';
  const authToken = env.ABOUT_ME_TURSO_AUTH_TOKEN || '';
  // Production and preview must use remote TLS only; no file URLs or localhost.
  if (!/^libsql:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(url) || !authToken) {
    throw new Error('Turso is not configured');
  }
  return createClient({ url, authToken });
}

function json(value, fallback) {
  try { return JSON.parse(value); } catch (_) { return fallback; }
}

function publicSettings(value) {
  const settings = json(value, {});
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('Invalid portfolio settings');
  const result = {};
  // Only expose content the public renderer needs, never arbitrary metadata.
  for (const key of ['profile','contact','notes','projectMeta','skillMeta']) {
    if (Object.prototype.hasOwnProperty.call(settings, key)) result[key] = settings[key];
  }
  if (Array.isArray(settings.portfolioSkills)) {
    result.portfolioSkills = settings.portfolioSkills.filter(item => item && item.status !== 'planned');
  }
  return result;
}

async function readPublicSnapshot(client) {
  // A single read batch keeps these related views of the data consistent.
  const [settings, projects, skills, testimonials] = await client.batch([
    {sql:"SELECT value FROM site_settings WHERE key = ?",args:['portfolio_v2']},
    {sql:'SELECT id,title,description,tech,image,url,github_url,sort_order FROM projects ORDER BY sort_order,id',args:[]},
    {sql:'SELECT id,name,short,icon,sort_order FROM tech_stack ORDER BY sort_order,id',args:[]},
    {sql:'SELECT id,quote,name,role,relationship,sort_order FROM testimonials WHERE approved = 1 ORDER BY sort_order,id',args:[]},
  ], 'read');
  if (settings.rows.length !== 1) throw new Error('Portfolio settings unavailable');
  return {
    settings: mapMedia(publicSettings(settings.rows[0].value)),
    projects: projects.rows.map(row => ({...row, image:mapMedia(row.image), tech:json(row.tech, [])})),
    skills: skills.rows.map(row => ({...row})),
    testimonials: testimonials.rows.map(row => ({...row})),
  };
}

function trimmed(value, max) {
  if (typeof value !== 'string' || value.length > max || !value.trim()) throw new Error('Invalid input');
  return value.trim();
}

// This is not a public endpoint: callers MUST validate the Turnstile response first.
async function insertInquiry(client, input) {
  if (!input || typeof input !== 'object') throw new Error('Invalid input');
  const name = trimmed(input.name,150), email = trimmed(input.email,254), message = trimmed(input.message,5000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid input');
  await client.execute({sql:'INSERT INTO portfolio_inquiries (id,created_at,name,email,message) VALUES (?,?,?,?,?)',args:[randomUUID(),new Date().toISOString(),name,email,message]});
}

// Moderation status is always assigned by the server, never by the submitter.
// Like the existing testimonial form, this alone does not prevent spam.
async function insertTestimonial(client, input) {
  if (!input || typeof input !== 'object') throw new Error('Invalid input');
  const name = trimmed(input.name,150), role = trimmed(input.role,150), quote = trimmed(input.quote,5000);
  if (!['client','colleague','collaborator','other'].includes(input.relationship)) throw new Error('Invalid input');
  await client.execute({sql:'INSERT INTO testimonials (id,quote,name,role,sort_order,created_at,approved,relationship) VALUES (?,?,?,?,?,?,0,?)',args:[randomUUID(),quote,name,role,0,new Date().toISOString(),input.relationship]});
}

module.exports = { createTursoClient, readPublicSnapshot, insertInquiry, insertTestimonial };
