const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const html = fs.readFileSync('public/resume/index.html','utf8');
(async () => {
  const dom = new JSDOM(html,{url:'http://localhost/resume/',runScripts:'outside-only'}), w=dom.window, d=w.document;
  assert.match(d.querySelector('h1').textContent,/My experience/);
  assert.match(d.querySelector('[aria-labelledby=resume-education]').textContent,/Full Stack AI Engineer Programme/);
  assert.match(d.querySelector('[aria-labelledby=resume-education]').textContent,/UNIVERSITY OF THE PEOPLE, PASADENA · CALIFORNIA, USA — REMOTE/);
  assert.equal(d.querySelector('.resume-cert-link').href,'https://www.freecodecamp.org/certification/__gentle___/python-v9');
  assert.match(d.querySelector('.resume-side-card').textContent,/Junior Backend Engineer \| Full-Stack AI Engineering Trainee/);
  assert.match(d.querySelector('.resume-side-card').textContent,/Computer Science student/);
  const spendly=[...d.querySelectorAll('.resume-entry')].find(e=>e.querySelector('h3')?.textContent==='Spendly');assert.match(spendly.textContent,/AI POWERED/);assert.doesNotMatch(spendly.textContent,/Gemini/i);
  assert.equal(d.querySelector('a[download]').getAttribute('href'),'/Abraham-David-Resume.pdf');
  assert.doesNotMatch(d.querySelector('a[download]').textContent,/\(PDF\)/);
  assert.match(d.querySelector('a[download]').textContent,/DOWNLOAD RÉSUMÉ/);
  assert.equal(d.title,'Résumé — Abraham David');
  assert.equal(d.querySelector('.resume-aside').getAttribute('aria-label'),'Résumé details');
  assert.equal(d.querySelector('.resume-open'),null);
  assert.match(fs.readFileSync('public/Abraham-David-Resume.pdf').subarray(0,5).toString(),/^%PDF-/);
  w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};
  w.PortfolioData={loadPublic:async()=>({profile:{resumeUrl:'https://example.org/new-resume.pdf'},skills:[{title:'Go',status:'learned'},{title:'Private planned skill',status:'planned'},{title:'TypeScript',status:'used_learning'}]})};
  w.eval(fs.readFileSync('public/assets/js/portfolio-render.js','utf8')); await new Promise(r=>setTimeout(r,20));
  assert.equal(d.querySelector('a[download]').href,'https://example.org/new-resume.pdf');
  assert.equal(d.querySelector('.resume-button').getAttribute('href'),'/resume/');
  assert.match(d.querySelector('#resume-skills').textContent,/TypeScript/);
  assert.doesNotMatch(d.querySelector('#resume-skills').textContent,/Private planned skill/);
  for (const page of ['','about','work','skills','notes','testimonials','contact']) {
    const source=fs.readFileSync(`public/${page ? page+'/' : ''}index.html`,'utf8'), doc=new JSDOM(source).window.document;
    assert.equal(doc.querySelector('.resume-button').getAttribute('href'),'/resume/');
    assert.equal(doc.querySelector('.resume-nav-item').getAttribute('href'),'/resume/');
    assert.match(doc.querySelector('.resume-button').textContent,/RÉSUMÉ/);
    assert.match(doc.querySelector('.resume-nav-item').textContent,/RÉSUMÉ/);
    if (page==='contact') assert.match(doc.querySelector('.contact-side-links a[download]').textContent,/RÉSUMÉ/);
  }
  dom.window.close();console.log('Resume page, links, PDF and skill visibility passed');
})().catch(e=>{console.error(e);process.exit(1)});

{
  const repoResume=fs.readFileSync('docs/resume.md','utf8');
  assert.doesNotMatch(repoResume,/hello@abrahamdavid\.dev|2\+ years of full-stack engineering experience|5\+ projects built/i);
  assert.match(repoResume,/info\.abdavid@gmail\.com/);
  assert.match(repoResume,/Junior Backend Engineer \| Full-Stack AI Engineering Trainee/);
}

{
  const source=new JSDOM(fs.readFileSync('docs/resume-print.html','utf8')).window.document;
  assert.match(source.body.textContent,/Junior Backend Engineer \| Full-Stack AI Engineering Trainee/);
  for (const text of ['UNIVERSITY OF THE PEOPLE, PASADENA · CALIFORNIA, USA — REMOTE','Computer Science student','Full Stack AI Engineer Programme','Redis','FastAPI','AI POWERED']) assert.ok(source.body.textContent.includes(text),`PDF source missing ${text}`);
  assert.ok(source.querySelector('a[href="https://www.freecodecamp.org/certification/__gentle___/python-v9"]'));
  assert.ok(source.querySelector('a[href="mailto:info.abdavid@gmail.com"]'));
}

{
  for (const file of ['public/resume/index.html','docs/resume-print.html']) {
    const doc = new JSDOM(fs.readFileSync(file,'utf8')).window.document;
    assert.match(doc.body.textContent, /AI-powered assistant is in development/i, `${file} should disclose development status`);
    assert.doesNotMatch(doc.body.textContent, /assistant that explains spending and only saves changes/i);
  }
}

{
  const doc = new JSDOM(fs.readFileSync('public/resume/index.html','utf8')).window.document;
  const names = [...doc.querySelectorAll('[aria-labelledby="resume-education"] .resume-entry h3')].map(e => e.textContent);
  assert.deepEqual(names, ['Software Development', 'B.Sc. Computer Science', 'Full Stack AI Engineer Programme', 'Senior Secondary School Certificate']);
  const print = new JSDOM(fs.readFileSync('docs/resume-print.html','utf8')).window.document;
  const education = [...print.querySelectorAll('section')].find(s => s.querySelector('h2')?.textContent === 'Education');
  assert.deepEqual([...education.querySelectorAll('.entry h3')].map(e => e.textContent), names);
}
