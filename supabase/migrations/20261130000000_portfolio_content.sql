-- Keep project demos and source repositories independently editable.
alter table public.projects add column if not exists github_url text not null default '';

-- Optional Simple Icons slug override per technology (empty = derived from name).
alter table public.tech_stack add column if not exists icon text not null default '';

insert into public.projects (title, description, tech, url, github_url, sort_order)
select p.* from (values
  ('Spendly', 'Track income and expenses, set monthly budgets and export transactions to CSV.',
   array['Go','JavaScript','libSQL'], 'https://spendli.vercel.app', 'https://github.com/cyber-gentle/Budget-tracker', 0),
  ('gen2', 'Reusable Go packages for arithmetic operations and string manipulation.',
   array['Go'], '', 'https://github.com/cyber-gentle/gen2', 1)
) as p(title, description, tech, url, github_url, sort_order)
where not exists (select from public.projects where lower(title) = lower(p.title) or github_url = p.github_url);

insert into public.tech_stack (name, short, sort_order)
select 'Python', 'Python', coalesce(max(sort_order), -1) + 1 from public.tech_stack
having not exists (select from public.tech_stack where lower(name) = 'python');

update public.experience set description = replace(description, 'B.S. in Computer Science', 'B.Sc. in Computer Science')
where description like '%B.S. in Computer Science%';

update public.about_pillars set body = regexp_replace(body, 'Started with\s+with Go', 'Started with Go')
where title = 'Journey' and body ~ 'Started with\s+with Go';
update public.about_pillars set body = replace(body, 'every line of code that ships to production', 'every line of code I write')
where title = 'Passion' and body like '%every line of code that ships to production%';
update public.about_pillars set body = 'Learning through peer reviews and collaborative projects in the 01Edu curriculum.'
where title = 'Current Focus' and body like '%mentoring the next generation of backend engineers%';
update public.about_pillars set body = 'I build backend systems and web apps in Go and JavaScript through project-based training.'
where title = 'Bio' and body = 'I am a backend-focused software engineer who loves crafting reliable, high-performance systems. From distributed APIs to data pipelines, I turn complex problems into clean, maintainable code.';

update public.contact_links set href = 'https://www.linkedin.com/in/abraham-david-cyber-gentle/',
  value = '/in/abraham-david-cyber-gentle'
where icon = 'linkedin' and (rtrim(href, '/') in ('https://linkedin.com', 'https://www.linkedin.com/in/abraham-david-cyber-gentle'));
