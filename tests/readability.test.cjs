'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const css=fs.readFileSync('public/assets/css/readability.css','utf8');
test('readability overrides load after page-specific styles on every public page',()=>{
 for(const p of ['public/index.html',...['about','work','skills','notes','testimonials','contact','resume'].map(x=>`public/${x}/index.html`)]){
  const html=fs.readFileSync(p,'utf8'),link=html.indexOf('/assets/css/readability.css');
  assert.ok(link>0,`${p} must load readability styles`);
  assert.ok(link>html.lastIndexOf('</style>'),`${p} must load overrides after inline styles`);
  assert.ok(link<html.indexOf('</head>'),`${p} must load them in the head`);
 }
});
test('supporting copy, controls and form fields use comfortable minimum sizes',()=>{
 const dom=new JSDOM(`<style>${css}</style><body class="theme-public"><nav><a class="nav-item">Home</a></nav><a class="button">Contact</a><div class="case-copy"><p class="case-description">Project description</p></div><article class="skill-card"><p>Skill description</p></article><div class="article-grid"><article><p>Note paragraph</p></article></div><form class="testimonial-form"><label>Name<input></label></form></body>`);
 const w=dom.window,d=w.document;for(const sel of ['.case-description','.skill-card>p','.article-grid article>p'])assert.equal(w.getComputedStyle(d.querySelector(sel)).fontSize,'15px',sel);
 for(const sel of ['.nav-item','.button'])assert.equal(w.getComputedStyle(d.querySelector(sel)).fontSize,'12px',sel);
 assert.equal(w.getComputedStyle(d.querySelector('.testimonial-form input')).fontSize,'16px');dom.window.close();
});
