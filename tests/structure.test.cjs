const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const pages = ['', 'about', 'work', 'skills', 'notes', 'testimonials', 'contact', 'resume', 'ab-admin'];
for (const page of pages) {
  const html = path.join('public',page,'index.html');
  const dom = new JSDOM(fs.readFileSync(html,'utf8'));
  const d = dom.window.document;
  for (const node of d.querySelectorAll('script[src], link[href], a[href], img[src]')) {
    const value = node.getAttribute('src') || node.getAttribute('href');
    if (!value || !value.startsWith('/') || value.startsWith('//')) continue;
    const pathname = value.split(/[?#]/)[0];
    if (pathname.startsWith('/api/')) { assert.ok(fs.existsSync(path.join('.', pathname + '.js')), `${html}: missing API function ${value}`); continue; }
    const target = path.join('public', pathname);
    const resolved = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target,'index.html') : target;
    assert.ok(fs.existsSync(resolved), `${html}: ${value} not found at ${resolved}`);
  }
  if (page !== 'ab-admin') {
    const nav = d.querySelector('#primary-navigation');
    assert.ok(nav, `${html}: missing navigation`);
    assert.equal(nav.querySelectorAll('a[href="/testimonials/"]').length, 1, `${html}: testimonials link`);
  }
  dom.window.close();
}
console.log('Page URLs and local asset references passed');

{
  const notes=new JSDOM(fs.readFileSync('public/notes/index.html','utf8')).window.document;
  const notebook=[...notes.querySelectorAll('.section-kicker')].find(el=>el.textContent.includes('THE NOTEBOOK'));
  assert.equal(notebook.textContent.trim(),'THE NOTEBOOK');
  assert.match(notes.querySelector('.route-intro .section-kicker').textContent,/04/);
  const contact=new JSDOM(fs.readFileSync('public/contact/index.html','utf8')).window.document;
  assert.equal(contact.querySelector('.route-intro .section-kicker').textContent.trim(),'LET’S TALK');
}

{
  const about=new JSDOM(fs.readFileSync('public/about/index.html','utf8')).window.document;
  const education=[...about.querySelectorAll('.timeline-item')].find(el=>el.textContent.includes('B.Sc. Computer Science'));
  assert.match(education.textContent,/curriculum covers/);
  for(const topic of ['PYTHON','JAVA','SQL','DATA STRUCTURES','MACHINE LEARNING','ALGORITHMS','AI'])assert.ok(education.textContent.includes(topic),`Missing curriculum topic ${topic}`);
}

{
  const about=new JSDOM(fs.readFileSync('public/about/index.html','utf8')).window.document;
  const entry=[...about.querySelectorAll('.timeline-item')].find(el=>el.textContent.includes('LEARN2EARN'));
  assert.match(entry.textContent,/training in the Talent Nation curriculum/);
  assert.doesNotMatch(entry.textContent,/01Edu/);
  assert.match(entry.textContent,/curriculum topics/);
  assert.equal(entry.querySelectorAll('.timeline-topic-label').length,3);
  assert.match(entry.textContent,/Selected curriculum topics relevant to my field/);
  for(const topic of ['PYTHON','NUMPY','OPENAI API','FASTAPI','POSTGRESQL','DOCKER','GITHUB ACTIONS','REACT TESTING LIBRARY'])assert.ok(entry.textContent.includes(topic),`Missing relevant Talent Nation topic ${topic}`);
  for(const topic of ['ZAPIER','MAKE.COM','N8N','STRIPE','FIGMA'])assert.ok(!entry.textContent.includes(topic),`Unrelated topic remains: ${topic}`);
}

{
  const skills=new JSDOM(fs.readFileSync('public/skills/index.html','utf8')).window.document;
  assert.match(skills.querySelector('.route-intro--readable h1').textContent,/Right tool for/);
  assert.match(fs.readFileSync('public/assets/css/styles.css','utf8'),/\.route-intro--readable h1\s*\{[^}]*line-height:\s*1\.02/);
  assert.match(fs.readFileSync('public/assets/css/theme.css','utf8'),/\[data-theme="dark"\]\s+\.route-intro--readable h1 span\s*\{[^}]*text-shadow:\s*none/);
}

for (const page of ['about', 'work', 'notes', 'testimonials', 'contact', 'resume']) {
  const doc = new JSDOM(fs.readFileSync(`public/${page}/index.html`, 'utf8')).window.document;
  assert.ok(doc.querySelector('.route-intro--readable h1 span'), `${page} heading should use the readability styling`);
}

{
  const about=new JSDOM(fs.readFileSync('public/about/index.html','utf8')).window.document;
  const expected='Currently learning through TS Academy and 01Edu, while following the Talent Nation curriculum, building projects and collaborating with peers.';
  assert.ok(about.body.textContent.includes(expected));
  assert.equal(JSON.parse(fs.readFileSync('public/portfolio-seed.json','utf8')).profile.focus,expected);
}

{
  const about=new JSDOM(fs.readFileSync('public/about/index.html','utf8')).window.document;
  const portrait=about.querySelector('.about-route-intro .about-intro-photo img');
  assert.equal(portrait.getAttribute('src'),'/assets/about-portrait.jpg');
  assert.equal(portrait.getAttribute('width'),'720');assert.equal(portrait.getAttribute('height'),'1036');
  assert.match(portrait.dataset.supabaseSrc,/portfolio-media\/about-portrait\.jpg$/);
  assert.ok(portrait.getAttribute('alt'));assert.ok(fs.existsSync('public/assets/about-portrait.jpg'));
}

{
  assert.equal(fs.existsSync('public/admin'),false,'old admin route should not remain');
  const home = new JSDOM(fs.readFileSync('public/index.html','utf8')).window.document;
  assert.ok(home.querySelector('a[href="/ab-admin/"]'));
  const admin = new JSDOM(fs.readFileSync('public/ab-admin/index.html','utf8')).window.document;
  assert.ok(admin.querySelector('script[src="/ab-admin/admin.js"]'));
  assert.ok(admin.querySelector('link[href="/ab-admin/admin.css"]'));
}

{
  const home=new JSDOM(fs.readFileSync('public/index.html','utf8')).window.document;
  assert.match(home.querySelector('.hero-note--right').textContent,/GO · PYTHON · JAVASCRIPT/);
}

{
  const work=new JSDOM(fs.readFileSync('public/work/index.html','utf8')).window.document;
  const screenshot=work.querySelector('img[src="/assets/projects/247sparkle-screenshot.jpg"]');
  assert.equal(screenshot.getAttribute('src'),'/assets/projects/247sparkle-screenshot.jpg');
  assert.match(screenshot.dataset.supabaseSrc,/portfolio-media\/247sparkle-screenshot\.jpg$/);
  assert.match(screenshot.getAttribute('alt'),/247Sparkle/);
  assert.match(screenshot.closest('.case-card').textContent,/PRISMA/);
  assert.ok(fs.existsSync('public/assets/projects/247sparkle-screenshot.jpg'));
}

{
  const work=new JSDOM(fs.readFileSync('public/work/index.html','utf8')).window.document;
  const banner=work.querySelector('img[src="/assets/projects/spendly-banner.jpg"]');
  assert.ok(banner);
  assert.match(banner.dataset.supabaseSrc,/portfolio-media\/spendly-banner\.jpg$/);
  assert.match(banner.getAttribute('alt'),/Spendly/);
  assert.match(banner.closest('.case-card').querySelector('h3').textContent,/Spendly/);
  assert.ok(fs.existsSync('public/assets/projects/spendly-banner.jpg'));
}

{
  const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));
  assert.equal(config.framework,null,'static Vercel project should use the Other preset');
  assert.equal(config.buildCommand,'','static site does not need a build command');
  assert.equal(config.outputDirectory,'public');
  assert.ok(fs.existsSync('api/contact.js'),'root-level Vercel function must be preserved');
}

{
  const note = new JSDOM(fs.readFileSync('public/notes/index.html','utf8')).window.document.querySelector('#note-craft');
  const paragraphs = [...note.querySelectorAll('p')].map(p => p.textContent);
  assert.equal(note.querySelector('h3').textContent, 'Thoughtful engineering matters.');
  assert.deepEqual(paragraphs, [
    'Every API, loading state and error message is a small conversation with someone trying to get something done. Thoughtful engineering means taking that conversation seriously, even when nobody sees the code behind it.',
    'Reliability is a kind of respect. So is a clear message, a useful default or a system that fails honestly. Those details add up to trust.'
  ]);
  const notes = JSON.parse(fs.readFileSync('public/portfolio-seed.json','utf8')).notes;
  const craft = notes.find(item => item.anchor === 'note-craft');
  assert.equal(craft.title, 'Thoughtful engineering matters.');
  assert.deepEqual(craft.paragraphs, paragraphs);
}

{
  const note = new JSDOM(fs.readFileSync('public/notes/index.html','utf8')).window.document.querySelector('#note-ai');
  const paragraphs = [...note.querySelectorAll('p')].map(p => p.textContent);
  assert.deepEqual(paragraphs, [
    'The most useful AI doesn’t need to draw attention to itself. It helps people understand a situation, see their options and decide what to do next.',
    'For me, the question isn’t “Where can AI fit?” It’s “What would become simpler if the system understood a little more?” The goal should be to reduce friction while keeping the person using it informed and in control.',
    'Good AI features should support decisions, not make them for the user.'
  ]);
  const notes = JSON.parse(fs.readFileSync('public/portfolio-seed.json','utf8')).notes;
  assert.deepEqual(notes.find(item => item.anchor === 'note-ai').paragraphs, paragraphs);
}

{
  const favicon = fs.readFileSync('public/favicon.svg', 'utf8');
  assert.match(favicon, /viewBox="0 0 64 64"/);
  assert.match(favicon, /fill-rule="evenodd"/);
  assert.match(favicon, /aria-label="AD"/, 'favicon should show both initials');
  assert.ok(favicon.includes('M3 50 17 14') && favicon.includes('M35 14h9'), 'favicon should contain the A and D paths');
}

{
  const seed = JSON.parse(fs.readFileSync('public/portfolio-seed.json','utf8'));
  const spendly = seed.projects.find(item => item.title === 'Spendly');
  assert.match(spendly.description, /assistant is in development/i);
  assert.match(spendly.details, /assistant is in development/i);
  assert.ok(spendly.tags.some(tag => /AI POWERED.*IN DEVELOPMENT/i.test(tag)));
  const work = new JSDOM(fs.readFileSync('public/work/index.html','utf8')).window.document;
  const card = [...work.querySelectorAll('.case-card')].find(item => item.querySelector('h3')?.textContent.includes('Spendly'));
  assert.match(card.textContent, /assistant is in development/i);
  const home = new JSDOM(fs.readFileSync('public/index.html','utf8')).window.document;
  assert.match(home.querySelector('.home-build-card').textContent, /assistant is in development/i);
}

{
  const about = new JSDOM(fs.readFileSync('public/about/index.html','utf8')).window.document;
  const entries = [...about.querySelectorAll('.timeline .timeline-item')];
  assert.deepEqual(entries.map(e => e.querySelector('.timeline-subtitle').textContent.trim()), [
    'TS ACADEMY · NIGERIA — REMOTE',
    'UNIVERSITY OF THE PEOPLE, PASADENA · CALIFORNIA, USA — REMOTE',
    'LEARN2EARN (TALENT NATION) · NIGERIA'
  ]);
  assert.deepEqual(entries.map(e => e.querySelector('.timeline-date').textContent.trim()), [
    'OCT 2026 — PRESENT', 'JUN 2026 — PRESENT', 'FEB 2026 — PRESENT'
  ]);
}
