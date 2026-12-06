-- Additive integration for the existing portfolio project. Never deletes existing data at setup.
-- Existing tables and their RLS policies are retained. Public signup and message policies are unchanged.
insert into public.site_settings(key, value) values ('portfolio_v2', '{}'::jsonb)
on conflict (key) do nothing;

-- All content writes happen in one transaction and under the existing admin RLS policies.
create or replace function public.save_portfolio_admin(p_data jsonb, p_deleted jsonb, p_expected timestamptz)
returns timestamptz language plpgsql security invoker set search_path = '' as $$
declare
  current_version timestamptz;
  new_version timestamptz;
  item jsonb;
  index_no integer;
  project_meta jsonb := '{}'::jsonb;
  skill_meta jsonb := '{}'::jsonb;
  item_id uuid;
begin
  if (select auth.uid()) is null or not public.is_admin() then raise exception 'Not authorized'; end if;
  if jsonb_typeof(p_data) <> 'object' or jsonb_typeof(p_data->'projects') <> 'array' or jsonb_typeof(p_data->'skills') <> 'array' or jsonb_typeof(p_data->'notes') <> 'array' then raise exception 'Invalid portfolio data'; end if;
  select s.updated_at into current_version from public.site_settings s where s.key = 'portfolio_v2' for update;
  if current_version is null or current_version is distinct from p_expected then raise exception 'Content changed elsewhere. Reload before saving.'; end if;
  for item, index_no in select value, ordinality::integer from jsonb_array_elements(p_data->'projects') with ordinality loop
    item_id := (item->>'id')::uuid;
    if nullif(btrim(item->>'title'),'') is null then raise exception 'A project needs a title'; end if;
    insert into public.projects(id,title,description,tech,image,url,github_url,sort_order)
    values(item_id,item->>'title',coalesce(item->>'description',''),array(select jsonb_array_elements_text(coalesce(item->'tags','[]'::jsonb))),coalesce(item->>'imageUrl',''),coalesce(item->>'demo',''),coalesce(item->>'github',''),index_no-1)
    on conflict(id) do update set title=excluded.title, description=excluded.description, tech=excluded.tech, image=excluded.image, url=excluded.url, github_url=excluded.github_url, sort_order=excluded.sort_order;
    project_meta := jsonb_set(project_meta,array[item_id::text],jsonb_build_object('category',coalesce(item->>'category',''),'eyebrow',coalesce(item->>'eyebrow',''),'details',coalesce(item->>'details',''),'imageAlt',coalesce(item->>'imageAlt','')),true);
  end loop;
  for item, index_no in select value, ordinality::integer from jsonb_array_elements(p_data->'skills') with ordinality loop
    item_id := (item->>'id')::uuid;
    if nullif(btrim(item->>'title'),'') is null then raise exception 'A skill needs a title'; end if;
    insert into public.tech_stack(id,name,short,sort_order) values(item_id,item->>'title',coalesce(item->>'abbreviation',''),index_no-1)
    on conflict(id) do update set name=excluded.name, short=excluded.short, sort_order=excluded.sort_order;
    skill_meta := jsonb_set(skill_meta,array[item_id::text],jsonb_build_object('category',coalesce(item->>'category','infra'),'description',coalesce(item->>'description',''),'footer',coalesce(item->>'footer',''),'learning',coalesce((item->>'learning')::boolean,false),'logoUrl',coalesce(item->>'logoUrl',''),'localLogo',coalesce(item->>'localLogo','')),true);
  end loop;
  for item in select value from jsonb_array_elements(coalesce(p_deleted->'projects','[]'::jsonb)) loop
    delete from public.projects where id=(item#>>'{}')::uuid;
  end loop;
  for item in select value from jsonb_array_elements(coalesce(p_deleted->'skills','[]'::jsonb)) loop
    delete from public.tech_stack where id=(item#>>'{}')::uuid;
  end loop;
  item := p_data->'testimonial';
  if nullif(btrim(item->>'quote'),'') is not null and nullif(btrim(item->>'name'),'') is not null and nullif(btrim(item->>'role'),'') is not null then
    item_id := (item->>'id')::uuid;
    insert into public.testimonials(id,quote,name,role,approved) values(item_id,item->>'quote',item->>'name',item->>'role',true)
    on conflict(id) do update set quote=excluded.quote,name=excluded.name,role=excluded.role;
  end if;
  update public.site_settings set value=jsonb_build_object('profile',coalesce(p_data->'profile','{}'::jsonb),'contact',coalesce(p_data->'contact','{}'::jsonb),'notes',p_data->'notes','projectMeta',project_meta,'skillMeta',skill_meta), updated_at=clock_timestamp() where key='portfolio_v2' returning updated_at into new_version;
  return new_version;
end;
$$;
revoke all on function public.save_portfolio_admin(jsonb,jsonb,timestamptz) from public, anon;
grant execute on function public.save_portfolio_admin(jsonb,jsonb,timestamptz) to authenticated;

-- Published images and résumé files only: the bucket is publicly readable by URL.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-media','portfolio-media',true,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do nothing;
drop policy if exists "Portfolio admins upload media" on storage.objects;
create policy "Portfolio admins upload media" on storage.objects for insert to authenticated with check (bucket_id='portfolio-media' and public.is_admin());
drop policy if exists "Portfolio admins view media list" on storage.objects;
create policy "Portfolio admins view media list" on storage.objects for select to authenticated using (bucket_id='portfolio-media' and public.is_admin());
drop policy if exists "Portfolio admins remove media" on storage.objects;
create policy "Portfolio admins remove media" on storage.objects for delete to authenticated using (bucket_id='portfolio-media' and public.is_admin());
